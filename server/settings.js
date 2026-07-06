const { R } = require("redbean-node");
const { log } = require("../src/util");

class Settings {
    /**
     *  Example:
     *      {
     *         key1: {
     *             value: "value2",
     *             timestamp: 12345678
     *         },
     *         key2: {
     *             value: 2,
     *             timestamp: 12345678
     *         },
     *     }
     * @type {{}}
     */
    static cacheList = {};

    static cacheCleaner = null;

    /**
     * Retrieve value of setting based on key and optional tenantID
     * @param {string} key Key of setting to retrieve
     * @param {?number} tenantID Optional tenant ID for organization scoping
     * @returns {Promise<any>} Value
     */
    static async get(key, tenantID = null) {
        // Start cache clear if not started yet
        if (!Settings.cacheCleaner) {
            Settings.cacheCleaner = setInterval(() => {
                log.debug("settings", "Cache Cleaner is just started.");
                for (const cacheKey in Settings.cacheList) {
                    if (Date.now() - Settings.cacheList[cacheKey].timestamp > 60 * 1000) {
                        log.debug("settings", "Cache Cleaner deleted: " + cacheKey);
                        delete Settings.cacheList[cacheKey];
                    }
                }
            }, 60 * 1000);
        }

        const cacheKey = tenantID ? `${tenantID}_${key}` : key;

        // Query from cache
        if (cacheKey in Settings.cacheList) {
            const v = Settings.cacheList[cacheKey].value;
            return v;
        }

        let value;
        if (tenantID) {
            try {
                value = await R.getCell("SELECT `value` FROM setting WHERE `key` = ? AND `tenant_id` = ? ", [key, tenantID]);
            } catch (err) {
                // Fallback for settings during migrations where tenant_id column doesn't exist yet
                if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                    value = await R.getCell("SELECT `value` FROM setting WHERE `key` = ? ", [key]);
                } else {
                    throw err;
                }
            }
        } else {
            try {
                value = await R.getCell("SELECT `value` FROM setting WHERE `key` = ? AND `tenant_id` IS NULL ", [key]);
            } catch (err) {
                // Fallback for bootstrap phase where tenant_id column doesn't exist yet
                if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                    try {
                        value = await R.getCell("SELECT `value` FROM setting WHERE `key` = ? AND `user_id` IS NULL ", [key]);
                    } catch (err2) {
                        value = await R.getCell("SELECT `value` FROM setting WHERE `key` = ? ", [key]);
                    }
                } else {
                    throw err;
                }
            }
        }

        try {
            const v = JSON.parse(value);

            Settings.cacheList[cacheKey] = {
                value: v,
                timestamp: Date.now(),
            };

            return v;
        } catch (e) {
            return value;
        }
    }

    /**
     * Sets the specified setting to specified value
     * @param {string} key Key of setting to set
     * @param {any} value Value to set to
     * @param {?string} type Type of setting
     * @param {?number} tenantID Optional tenant ID for organization scoping
     * @returns {Promise<void>}
     */
    static async set(key, value, type = null, tenantID = null) {
        let bean;
        if (tenantID) {
            try {
                bean = await R.findOne("setting", " `key` = ? AND `tenant_id` = ? ", [key, tenantID]);
            } catch (err) {
                if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                    bean = await R.findOne("setting", " `key` = ? ", [key]);
                } else {
                    throw err;
                }
            }
        } else {
            try {
                bean = await R.findOne("setting", " `key` = ? AND `tenant_id` IS NULL ", [key]);
            } catch (err) {
                if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                    try {
                        bean = await R.findOne("setting", " `key` = ? AND `user_id` IS NULL ", [key]);
                    } catch (err2) {
                        bean = await R.findOne("setting", " `key` = ? ", [key]);
                    }
                } else {
                    throw err;
                }
            }
        }

        if (!bean) {
            bean = R.dispense("setting");
            bean.key = key;
            if (tenantID) {
                try {
                    bean.tenant_id = tenantID;
                } catch (err) {}
            }
        }
        bean.type = type;
        bean.value = JSON.stringify(value);
        await R.store(bean);

        Settings.deleteCache([key], tenantID);
    }

    /**
     * Get settings based on type
     * @param {string} type The type of setting
     * @param {?number} tenantID Optional tenant ID for organization scoping
     * @returns {Promise<object>} Settings
     */
    static async getSettings(type, tenantID = null) {
        let list;
        if (tenantID) {
            try {
                list = await R.getAll("SELECT `key`, `value` FROM setting WHERE `type` = ? AND `tenant_id` = ? ", [type, tenantID]);
            } catch (err) {
                if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                    list = await R.getAll("SELECT `key`, `value` FROM setting WHERE `type` = ? ", [type]);
                } else {
                    throw err;
                }
            }
        } else {
            try {
                list = await R.getAll("SELECT `key`, `value` FROM setting WHERE `type` = ? AND `tenant_id` IS NULL ", [type]);
            } catch (err) {
                if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                    try {
                        list = await R.getAll("SELECT `key`, `value` FROM setting WHERE `type` = ? AND `user_id` IS NULL ", [type]);
                    } catch (err2) {
                        list = await R.getAll("SELECT `key`, `value` FROM setting WHERE `type` = ? ", [type]);
                    }
                } else {
                    throw err;
                }
            }
        }

        let result = {};

        for (let row of list) {
            try {
                result[row.key] = JSON.parse(row.value);
            } catch (e) {
                result[row.key] = row.value;
            }
        }

        return result;
    }

    /**
     * Set settings based on type
     * @param {string} type Type of settings to set
     * @param {object} data Values of settings
     * @param {?number} tenantID Optional tenant ID for organization scoping
     * @returns {Promise<void>}
     */
    static async setSettings(type, data, tenantID = null) {
        let keyList = Object.keys(data);

        let promiseList = [];

        for (let key of keyList) {
            let bean;
            if (tenantID) {
                try {
                    bean = await R.findOne("setting", " `key` = ? AND `tenant_id` = ? ", [key, tenantID]);
                } catch (err) {
                    if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                        bean = await R.findOne("setting", " `key` = ? ", [key]);
                    } else {
                        throw err;
                    }
                }
            } else {
                try {
                    bean = await R.findOne("setting", " `key` = ? AND `tenant_id` IS NULL ", [key]);
                } catch (err) {
                    if (err.message.includes("no such column: tenant_id") || err.message.includes("Unknown column 'tenant_id'")) {
                        try {
                            bean = await R.findOne("setting", " `key` = ? AND `user_id` IS NULL ", [key]);
                        } catch (err2) {
                            bean = await R.findOne("setting", " `key` = ? ", [key]);
                        }
                    } else {
                        throw err;
                    }
                }
            }

            if (bean == null) {
                bean = R.dispense("setting");
                bean.type = type;
                bean.key = key;
                if (tenantID) {
                    try {
                        bean.tenant_id = tenantID;
                    } catch (err) {}
                }
            }

            if (bean.type === type) {
                bean.value = JSON.stringify(data[key]);
                promiseList.push(R.store(bean));
            }
        }

        await Promise.all(promiseList);

        Settings.deleteCache(keyList, tenantID);
    }

    /**
     * Delete selected keys from settings cache
     * @param {string[]} keyList Keys to remove
     * @param {?number} tenantID Optional tenant ID for organization scoping
     * @returns {void}
     */
    static deleteCache(keyList, tenantID = null) {
        for (let key of keyList) {
            const cacheKey = tenantID ? `${tenantID}_${key}` : key;
            delete Settings.cacheList[cacheKey];
        }
    }

    /**
     * Stop the cache cleaner if running
     * @returns {void}
     */
    static stopCacheCleaner() {
        if (Settings.cacheCleaner) {
            clearInterval(Settings.cacheCleaner);
            Settings.cacheCleaner = null;
        }
    }
}

module.exports = {
    Settings,
};
