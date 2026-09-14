const { setSetting } = require("./util-server");

exports.version = require("../package.json").version;
exports.latestVersion = null;

let interval;

exports.startInterval = () => {
    // Disabled upstream update checking
};

/**
 * Enable the check update feature
 * @param {boolean} value Should the check update feature be enabled?
 * @returns {Promise<void>}
 */
exports.enableCheckUpdate = async (value) => {
    await setSetting("checkUpdate", value);
    clearInterval(interval);
};

exports.socket = null;
