/**
 * @param {import("knex").Knex} knex The Knex.js instance for database interaction.
 * @returns {Promise<void>}
 */
exports.up = async (knex) => {
    // Add columns to the monitor table
    await knex.schema.alterTable("monitor", (table) => {
        table.boolean("predictive_enabled").defaultTo(false);
        table.string("metrics_source", 50).defaultTo("local");
        table.string("metrics_url", 255).nullable();
        table.string("log_path", 512).nullable();
        table.string("git_repo_path", 512).nullable();
    });

    // Add metric columns to the heartbeat table to store time-series logs
    await knex.schema.alterTable("heartbeat", (table) => {
        table.float("cpu").nullable().defaultTo(null);
        table.float("memory").nullable().defaultTo(null);
        table.float("disk").nullable().defaultTo(null);
        table.float("network_latency").nullable().defaultTo(null);
    });
};

/**
 * @param {import("knex").Knex} knex The Knex.js instance for database interaction.
 * @returns {Promise<void>}
 */
exports.down = async (knex) => {
    await knex.schema.alterTable("monitor", (table) => {
        table.dropColumn("predictive_enabled");
        table.dropColumn("metrics_source");
        table.dropColumn("metrics_url");
        table.dropColumn("log_path");
        table.dropColumn("git_repo_path");
    });

    await knex.schema.alterTable("heartbeat", (table) => {
        table.dropColumn("cpu");
        table.dropColumn("memory");
        table.dropColumn("disk");
        table.dropColumn("network_latency");
    });
};
