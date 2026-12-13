migrate((app) => {
    const users = app.findCollectionByNameOrId("users");
    if (!users.fields.getByName("idioma")) {
        users.fields.add(new TextField({
            name: "idioma",
            max: 2,
            pattern: "^(es|en)$"
        }));
        app.save(users);
    }
}, (app) => {
    const users = app.findCollectionByNameOrId("users");
    if (users.fields.getByName("idioma")) {
        users.fields.removeByName("idioma");
        app.save(users);
    }
});
