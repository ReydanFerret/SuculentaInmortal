migrate((app) => {
    const users = app.findCollectionByNameOrId("users");
    users.updateRule = '@request.auth.id != "" && id = @request.auth.id';
    app.save(users);
}, (app) => {
    // Conserva la regla de propietario; así el rollback no elimina permisos de perfil ya existentes.
});
