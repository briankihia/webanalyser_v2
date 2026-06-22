exports.up = function (knex) {
    return knex.schema.alterTable("monitor", function (table) {
        table.text("browser_steps").nullable().defaultTo(null);
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable("monitor", function (table) {
        table.dropColumn("browser_steps");
    });
};
