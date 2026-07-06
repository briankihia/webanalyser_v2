/**
 * @param {import("knex").Knex} knex The Knex.js instance for database interaction.
 * @returns {Promise<void>}
 */
exports.up = async (knex) => {
    const isSqlite = knex.client.dialect === "sqlite3";

    // 1. Create tenant table
    const hasTenantTable = await knex.schema.hasTable("tenant");
    if (!hasTenantTable) {
        await knex.schema.createTable("tenant", (table) => {
            table.increments("id");
            table.string("name", 255).notNullable();
            table.string("slug", 255).notNullable().unique();
            table.string("stripe_customer_id", 255).nullable();
            table.string("stripe_subscription_id", 255).nullable();
            table.integer("max_monitors").notNullable().defaultTo(5);
            table.datetime("created_date").notNullable().defaultTo(knex.fn.now());
        });
    }

    // 2. Alter user table
    const hasTenantIdUser = await knex.schema.hasColumn("user", "tenant_id");
    if (!hasTenantIdUser) {
        await knex.schema.alterTable("user", (table) => {
            const col = table.integer("tenant_id").unsigned().nullable();
            if (!isSqlite) {
                col.references("id").inTable("tenant").onDelete("SET NULL").onUpdate("CASCADE");
            }
            table.string("role", 50).notNullable().defaultTo("member");
        });
    }

    // 3. Add tenant_id to scoped tables
    const tablesToScope = ["monitor", "status_page", "setting", "proxy", "docker_host", "maintenance", "api_key", "remote_browser"];
    for (const tableName of tablesToScope) {
        const hasTenantId = await knex.schema.hasColumn(tableName, "tenant_id");
        if (!hasTenantId) {
            await knex.schema.alterTable(tableName, (table) => {
                const col = table.integer("tenant_id").unsigned().nullable();
                if (!isSqlite) {
                    col.references("id").inTable("tenant").onDelete("SET NULL").onUpdate("CASCADE");
                }
            });
        }
    }

    // 4. Migrate existing user accounts to their own tenants automatically
    const users = await knex("user").select("id", "username", "tenant_slug", "max_monitors", "stripe_customer_id", "stripe_subscription_id");
    for (const u of users) {
        // If the user already has a tenant_id, skip
        const currentUser = await knex("user").where("id", u.id).first();
        if (currentUser && currentUser.tenant_id) {
            continue;
        }

        const tenantSlug = u.tenant_slug || `${u.username.toLowerCase()}-org`;
        
        // Check if tenant slug already exists
        let tenant = await knex("tenant").where("slug", tenantSlug).first();
        let tenantId;
        if (!tenant) {
            // Create tenant
            const result = await knex("tenant").insert({
                name: `${u.username} Organization`,
                slug: tenantSlug,
                stripe_customer_id: u.stripe_customer_id,
                stripe_subscription_id: u.stripe_subscription_id,
                max_monitors: u.max_monitors || 5
            });
            tenantId = isSqlite ? result[0] : result[0].id || result[0];
        } else {
            tenantId = tenant.id;
        }

        // Determine role: The first user (ID: 1) or users without tenant_id should be admin of their own tenant
        const userRole = u.id === 1 ? "system_admin" : "admin";

        // Link user to tenant and set role
        await knex("user").where("id", u.id).update({
            tenant_id: tenantId,
            role: userRole
        });

        // Link existing entities of this user to their new tenant
        for (const tableName of tablesToScope) {
            if (await knex.schema.hasColumn(tableName, "user_id")) {
                await knex(tableName).where("user_id", u.id).update({
                    tenant_id: tenantId
                });
            }
        }
    }
};

/**
 * @param {import("knex").Knex} knex The Knex.js instance for database interaction.
 * @returns {Promise<void>}
 */
exports.down = async (knex) => {
    const tablesToScope = ["monitor", "status_page", "setting", "proxy", "docker_host", "maintenance", "api_key", "remote_browser"];
    for (const tableName of tablesToScope) {
        try {
            await knex.schema.alterTable(tableName, (table) => {
                table.dropColumn("tenant_id");
            });
        } catch (err) {}
    }

    try {
        await knex.schema.alterTable("user", (table) => {
            table.dropColumn("tenant_id");
            table.dropColumn("role");
        });
    } catch (err) {}

    await knex.schema.dropTableIfExists("tenant");
};
