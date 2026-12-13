package com.suculenta.inmortal;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;

@CapacitorPlugin(name = "AppUpdater")
// Descarga la APK oficial, comprueba su huella y abre el instalador de Android.
public class AppUpdaterPlugin extends Plugin {
    private static final String RELEASES_PREFIX = "https://github.com/ReydanFerret/SuculentaInmortal/releases/download/";
    private static final long MAX_APK_SIZE = 200L * 1024L * 1024L;

    @PluginMethod
    public void canInstallPackages(PluginCall call) {
        boolean allowed = Build.VERSION.SDK_INT < Build.VERSION_CODES.O
            || getContext().getPackageManager().canRequestPackageInstalls();
        JSObject result = new JSObject();
        result.put("allowed", allowed);
        call.resolve(result);
    }

    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.resolve();
            return;
        }
        try {
            Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName()));
            getActivity().startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("No se pudieron abrir los ajustes de instalación.", error);
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String downloadUrl = call.getString("url");
        String expectedDigest = call.getString("sha256");
        if (downloadUrl == null || !downloadUrl.startsWith(RELEASES_PREFIX)) {
            call.reject("La URL de actualización no pertenece a las versiones oficiales.");
            return;
        }
        if (expectedDigest == null || !expectedDigest.matches("(?i)[a-f0-9]{64}")) {
            call.reject("La versión no incluye una huella SHA-256 válida.");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            && !getContext().getPackageManager().canRequestPackageInstalls()) {
            call.reject("INSTALL_PERMISSION_REQUIRED");
            return;
        }

        new Thread(() -> downloadAndLaunch(call, downloadUrl, expectedDigest), "app-update-download").start();
    }

    private void downloadAndLaunch(PluginCall call, String downloadUrl, String expectedDigest) {
        File partialFile = null;
        HttpURLConnection connection = null;
        try {
            URL url = new URL(downloadUrl);
            connection = (HttpURLConnection) url.openConnection();
            connection.setInstanceFollowRedirects(true);
            connection.setConnectTimeout(20000);
            connection.setReadTimeout(60000);
            connection.setRequestProperty("User-Agent", "SuculentaInmortal-Android");
            connection.setRequestProperty("Accept", "application/octet-stream");

            int status = connection.getResponseCode();
            if (status != HttpURLConnection.HTTP_OK) throw new Exception("Descarga fallida (HTTP " + status + ").");
            long contentLength = connection.getContentLengthLong();
            if (contentLength <= 0 || contentLength > MAX_APK_SIZE) throw new Exception("El tamaño de la APK no es válido.");

            File downloadDirectory = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (downloadDirectory == null) downloadDirectory = getContext().getCacheDir();
            if (!downloadDirectory.exists() && !downloadDirectory.mkdirs()) throw new Exception("No se pudo preparar la carpeta de actualización.");
            partialFile = new File(downloadDirectory, "suculenta-update.apk.part");
            File apkFile = new File(downloadDirectory, "suculenta-update.apk");
            if (apkFile.exists() && !apkFile.delete()) throw new Exception("No se pudo reemplazar la APK de actualización anterior.");

            MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
            long downloaded = 0;
            try (InputStream input = connection.getInputStream(); FileOutputStream output = new FileOutputStream(partialFile)) {
                byte[] buffer = new byte[64 * 1024];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    downloaded += count;
                    if (downloaded > MAX_APK_SIZE) throw new Exception("La APK supera el tamaño permitido.");
                    output.write(buffer, 0, count);
                    sha256.update(buffer, 0, count);
                }
            }

            String actualDigest = toHex(sha256.digest());
            if (!actualDigest.equalsIgnoreCase(expectedDigest)) throw new Exception("La verificación de la descarga falló.");
            if (!partialFile.renameTo(apkFile)) throw new Exception("No se pudo guardar la APK descargada.");

            Uri apkUri = FileProvider.getUriForFile(getContext(),
                getContext().getPackageName() + ".fileprovider", apkFile);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            Intent installIntent = intent;
            getActivity().runOnUiThread(() -> {
                try {
                    getActivity().startActivity(installIntent);
                    call.resolve();
                } catch (Exception error) {
                    call.reject("No se pudo abrir el instalador de Android.", error);
                }
            });
        } catch (Exception error) {
            if (partialFile != null) partialFile.delete();
            call.reject(error.getMessage() == null ? "No se pudo descargar la actualización." : error.getMessage(), error);
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private static String toHex(byte[] bytes) {
        StringBuilder result = new StringBuilder(bytes.length * 2);
        for (byte value : bytes) result.append(String.format(Locale.ROOT, "%02x", value));
        return result.toString();
    }
}
