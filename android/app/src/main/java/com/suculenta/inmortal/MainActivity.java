package com.suculenta.inmortal;

import com.getcapacitor.BridgeActivity;

// Registra los complementos nativos que usa la aplicación Android.
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        // Añade el complemento de actualización antes de crear el puente web.
        registerPlugin(AppUpdaterPlugin.class);
        registerPlugin(BackupExportPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
