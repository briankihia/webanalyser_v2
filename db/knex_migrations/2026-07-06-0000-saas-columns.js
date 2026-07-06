/**
 * @param {import("knex").Knex} knex The Knex.js instance for database interaction.
 * @returns {Promise<void>}
 */
exports.up = async (knex) => {
    const isSqlite = knex.client.dialect === "sqlite3";

    // 1. Alter setting table to add user_id and make key unique per user
    const hasUserId = await knex.schema.hasColumn("setting", "user_id");
    if (!hasUserId) {
        await knex.schema.alterTable("setting", (table) => {
            const col = table.integer("user_id").unsigned().nullable();
            if (!isSqlite) {
                col.references("id").inTable("user").onDelete("SET NULL").onUpdate("CASCADE");
            }
        });

        // Drop the unique constraint on key and add a composite unique constraint on (key, user_id)
        // Wrapped in try/catch to handle SQLite variations smoothly
        try {
            await knex.schema.alterTable("setting", (table) => {
                table.dropUnique(["key"]);
            });
        } catch (err) {
            // SQLite might throw if constraint name is not matched or unsupported
        }

        try {
            await knex.schema.alterTable("setting", (table) => {
                table.unique(["key", "user_id"]);
            });
        } catch (err) {
            // Fallback for database engines where dropUnique didn't work and we can't add composite unique
        }
    }

    // 2. Alter user table to add SaaS and billing fields
    await knex.schema.alterTable("user", (table) => {
        table.string("tenant_slug", 255).nullable().unique();
        table.string("stripe_customer_id", 255).nullable();
        table.string("stripe_subscription_id", 255).nullable();
        table.integer("max_monitors").notNullable().defaultTo(5);
    });

    // 3. Alter status_page table to add user_id and make slug unique per user
    const hasStatusPageUserId = await knex.schema.hasColumn("status_page", "user_id");
    if (!hasStatusPageUserId) {
        await knex.schema.alterTable("status_page", (table) => {
            const col = table.integer("user_id").unsigned().nullable();
            if (!isSqlite) {
                col.references("id").inTable("user").onDelete("SET NULL").onUpdate("CASCADE");
            }
        });

        try {
            await knex.schema.alterTable("status_page", (table) => {
                table.dropUnique(["slug"]);
            });
        } catch (err) {}

        try {
            await knex.schema.alterTable("status_page", (table) => {
                table.unique(["slug", "user_id"]);
            });
        } catch (err) {}
    }
};

/**
 * @param {import("knex").Knex} knex The Knex.js instance for database interaction.
 * @returns {Promise<void>}
 */
exports.down = async (knex) => {
    await knex.schema.alterTable("setting", (table) => {
        try {
            table.dropUnique(["key", "user_id"]);
            table.unique(["key"]);
        } catch (err) {}
        table.dropColumn("user_id");
    });

    await knex.schema.alterTable("user", (table) => {
        table.dropColumn("tenant_slug");
        table.dropColumn("stripe_customer_id");
        table.dropColumn("stripe_subscription_id");
        table.dropColumn("max_monitors");
    });

    await knex.schema.alterTable("status_page", (table) => {
        try {
            table.dropUnique(["slug", "user_id"]);
            table.unique(["slug"]);
        } catch (err) {}
        table.dropColumn("user_id");
    });
};
