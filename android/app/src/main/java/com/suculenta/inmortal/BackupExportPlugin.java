package com.suculenta.inmortal;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "BackupExport")
public class BackupExportPlugin extends Plugin {
    @PluginMethod
    public void saveJson(PluginCall call) {
        String filename = call.getString("filename");
        String contents = call.getString("contents");
        if (filename == null || contents == null) {
            call.reject("Falta el nombre o el contenido del respaldo.");
            return;
        }
        if (contents.length() > 60 * 1024 * 1024) {
            call.reject("El respaldo supera el tamaño permitido para guardarlo en Android.");
            return;
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, filename.replaceAll("[\\\\/:*?\"<>|]", "_"));
        startActivityForResult(call, intent, "handleSaveJson");
    }

    @ActivityCallback
    private void handleSaveJson(PluginCall call, ActivityResult result) {
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject cancelled = new JSObject();
            cancelled.put("saved", false);
            call.resolve(cancelled);
            return;
        }

        Uri destination = result.getData().getData();
        if (destination == null) {
            call.reject("Android no devolvió una ubicación para guardar el respaldo.");
            return;
        }

        String contents = call.getString("contents");
        new Thread(() -> {
            try (OutputStream output = getContext().getContentResolver().openOutputStream(destination, "wt")) {
                if (output == null) throw new IllegalStateException("No se pudo abrir el archivo elegido.");
                output.write(contents.getBytes(StandardCharsets.UTF_8));
                JSObject saved = new JSObject();
                saved.put("saved", true);
                getActivity().runOnUiThread(() -> call.resolve(saved));
            } catch (Exception error) {
                getActivity().runOnUiThread(() -> call.reject("No se pudo guardar el respaldo en Android.", error));
            }
        }, "suculenta-backup-save").start();
    }
}
