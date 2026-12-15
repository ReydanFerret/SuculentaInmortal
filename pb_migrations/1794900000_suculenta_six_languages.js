migrate((app) => {
    const users = app.findCollectionByNameOrId("users");
    const language = users.fields.getByName("idioma");
    if (language) {
        language.pattern = "^(es|en|fr|it|eo|ia)$";
        language.max = 2;
    } else {
        users.fields.add(new TextField({
            name: "idioma",
            max: 2,
            pattern: "^(es|en|fr|it|eo|ia)$"
        }));
    }
    app.save(users);
}, (app) => {
    const users = app.findCollectionByNameOrId("users");
    const language = users.fields.getByName("idioma");
    if (language) {
        language.pattern = "^(es|en|fr)$";
        language.max = 2;
        app.save(users);
    }
});
