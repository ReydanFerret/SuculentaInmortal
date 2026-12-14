migrate((app) => {
    const plantas = app.findCollectionByNameOrId("plantas");
    if (!plantas.fields.getByName("fotosgaleriafechas")) {
        plantas.fields.add(new JSONField({ name: "fotosgaleriafechas" }));
        app.save(plantas);
    }

    const salud = app.findCollectionByNameOrId("incidentes_salud");
    if (!salud.fields.getByName("fotos")) {
        salud.fields.add(new FileField({
            name: "fotos",
            maxSelect: 10,
            maxSize: 10485760,
            mimeTypes: ["image/jpeg", "image/png", "image/webp"]
        }));
        app.save(salud);
    }
}, (app) => {
    const plantas = app.findCollectionByNameOrId("plantas");
    if (plantas.fields.getByName("fotosgaleriafechas")) {
        plantas.fields.removeByName("fotosgaleriafechas");
        app.save(plantas);
    }

    const salud = app.findCollectionByNameOrId("incidentes_salud");
    if (salud.fields.getByName("fotos")) {
        salud.fields.removeByName("fotos");
        app.save(salud);
    }
});
