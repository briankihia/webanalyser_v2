let express = require("express");
const apicache = require("../modules/apicache");
const { UptimeKumaServer } = require("../uptime-kuma-server");
const StatusPage = require("../model/status_page");
const { allowDevAllOrigin, sendHttpError } = require("../util-server");
const { R } = require("redbean-node");
const { badgeConstants } = require("../../src/util");
const { makeBadge } = require("badge-maker");
const { UptimeCalculator } = require("../uptime-calculator");

let router = express.Router();

let cache = apicache.middleware;
const server = UptimeKumaServer.getInstance();

/**
 * Retrieve status page by slug and optional tenantSlug
 * @param {string} slug Slug of the status page
 * @param {?string} tenantSlug Optional tenant slug
 * @returns {Promise<Bean|null>} Status page bean
 */
async function getStatusPageByParams(slug, tenantSlug = null) {
    if (tenantSlug) {
        let user = await R.findOne("user", " tenant_slug = ? ", [tenantSlug.toLowerCase()]);
        if (!user) {
            return null;
        }
        return await R.findOne("status_page", " slug = ? AND user_id = ? ", [slug.toLowerCase(), user.id]);
    } else {
        return await R.findOne("status_page", " slug = ? ", [slug.toLowerCase()]);
    }
}

// Render status page (HTML)
async function renderStatusPageHTML(request, response, tenantSlug = null) {
    let slug = request.params.slug;
    if (slug === "index.html") {
        slug = "default";
    }
    slug = slug.toLowerCase();

    let statusPage = await getStatusPageByParams(slug, tenantSlug);

    if (statusPage) {
        response.send(await StatusPage.renderHTML(server.indexHTML, statusPage));
    } else {
        response.status(404).send(server.indexHTML);
    }
}

// RSS feed rendering
async function renderStatusPageRSS(request, response, tenantSlug = null) {
    let slug = request.params.slug;
    slug = slug.toLowerCase();

    let statusPage = await getStatusPageByParams(slug, tenantSlug);

    if (statusPage) {
        const feedUrl = request.protocol + "://" + request.get("host") + request.originalUrl;
        const xml = await StatusPage.renderRSS(statusPage, feedUrl);
        response.type("application/xml");
        response.send(xml);
    } else {
        response.status(404).send("Not Found");
    }
}

// Router routes mapping to both tenant-scoped and global paths
router.get("/status/:slug", cache("5 minutes"), async (request, response) => {
    await renderStatusPageHTML(request, response);
});

router.get("/status/:tenantSlug/:slug", cache("5 minutes"), async (request, response) => {
    await renderStatusPageHTML(request, response, request.params.tenantSlug);
});

router.get("/status/:slug/rss", cache("5 minutes"), async (request, response) => {
    await renderStatusPageRSS(request, response);
});

router.get("/status/:tenantSlug/:slug/rss", cache("5 minutes"), async (request, response) => {
    await renderStatusPageRSS(request, response, request.params.tenantSlug);
});

router.get("/status", cache("5 minutes"), async (request, response) => {
    await renderStatusPageHTML({ params: { slug: "default" } }, response);
});

router.get("/status-page", cache("5 minutes"), async (request, response) => {
    await renderStatusPageHTML({ params: { slug: "default" } }, response);
});

// Helper for status page config payload
async function getStatusPageJSON(request, response, tenantSlug = null) {
    allowDevAllOrigin(response);
    let slug = request.params.slug.toLowerCase();

    try {
        let statusPage = await getStatusPageByParams(slug, tenantSlug);

        if (!statusPage) {
            sendHttpError(response, "Status Page Not Found");
            return;
        }

        let statusPageData = await StatusPage.getStatusPageData(statusPage);
        response.json(statusPageData);
    } catch (error) {
        sendHttpError(response, error.message);
    }
}

router.get("/api/status-page/:slug", cache("5 minutes"), async (request, response) => {
    await getStatusPageJSON(request, response);
});

router.get("/api/status-page/:tenantSlug/:slug", cache("5 minutes"), async (request, response) => {
    await getStatusPageJSON(request, response, request.params.tenantSlug);
});

// Polling Data
async function getStatusPageHeartbeats(request, response, tenantSlug = null) {
    allowDevAllOrigin(response);

    try {
        let heartbeatList = {};
        let uptimeList = {};
        let slug = request.params.slug.toLowerCase();

        let statusPage = await getStatusPageByParams(slug, tenantSlug);
        if (!statusPage) {
            sendHttpError(response, "Status Page Not Found");
            return;
        }
        let statusPageID = statusPage.id;

        let monitorIDList = await R.getCol(
            `
            SELECT monitor_group.monitor_id FROM monitor_group, \`group\`
            WHERE monitor_group.group_id = \`group\`.id
            AND public = 1
            AND \`group\`.status_page_id = ?
        `,
            [statusPageID]
        );

        for (let monitorID of monitorIDList) {
            let list = await R.getAll(
                `
                    SELECT * FROM heartbeat
                    WHERE monitor_id = ?
                    ORDER BY time DESC
                    LIMIT 100
            `,
                [monitorID]
            );

            list = R.convertToBeans("heartbeat", list);
            heartbeatList[monitorID] = list.reverse().map((row) => row.toPublicJSON());

            const uptimeCalculator = await UptimeCalculator.getUptimeCalculator(monitorID);
            uptimeList[`${monitorID}_24`] = uptimeCalculator.get24Hour().uptime;
        }

        response.json({
            heartbeatList,
            uptimeList,
        });
    } catch (error) {
        sendHttpError(response, error.message);
    }
}

router.get("/api/status-page/heartbeat/:slug", cache("1 minutes"), async (request, response) => {
    await getStatusPageHeartbeats(request, response);
});

router.get("/api/status-page/heartbeat/:tenantSlug/:slug", cache("1 minutes"), async (request, response) => {
    await getStatusPageHeartbeats(request, response, request.params.tenantSlug);
});

// Manifest.json
async function getStatusPageManifest(request, response, tenantSlug = null) {
    allowDevAllOrigin(response);
    let slug = request.params.slug.toLowerCase();

    try {
        let statusPage = await getStatusPageByParams(slug, tenantSlug);

        if (!statusPage) {
            sendHttpError(response, "Not Found");
            return;
        }

        const startUrl = tenantSlug ? `/status/${tenantSlug}/${statusPage.slug}` : `/status/${statusPage.slug}`;

        response.json({
            name: statusPage.title,
            start_url: startUrl,
            display: "standalone",
            icons: [
                {
                    src: statusPage.icon || "/icon.svg",
                    sizes: "128x128",
                    type: "image/png",
                },
            ],
        });
    } catch (error) {
        sendHttpError(response, error.message);
    }
}

router.get("/api/status-page/:slug/manifest.json", cache("1440 minutes"), async (request, response) => {
    await getStatusPageManifest(request, response);
});

router.get("/api/status-page/:tenantSlug/:slug/manifest.json", cache("1440 minutes"), async (request, response) => {
    await getStatusPageManifest(request, response, request.params.tenantSlug);
});

// Incident History
async function getStatusPageIncidents(request, response, tenantSlug = null) {
    allowDevAllOrigin(response);

    try {
        let slug = request.params.slug.toLowerCase();
        let statusPage = await getStatusPageByParams(slug, tenantSlug);

        if (!statusPage) {
            sendHttpError(response, "Status Page Not Found");
            return;
        }

        const cursor = request.query.cursor || null;
        const result = await StatusPage.getIncidentHistory(statusPage.id, cursor, true);
        response.json({
            ok: true,
            ...result,
        });
    } catch (error) {
        sendHttpError(response, error.message);
    }
}

router.get("/api/status-page/:slug/incident-history", cache("5 minutes"), async (request, response) => {
    await getStatusPageIncidents(request, response);
});

router.get("/api/status-page/:tenantSlug/:slug/incident-history", cache("5 minutes"), async (request, response) => {
    await getStatusPageIncidents(request, response, request.params.tenantSlug);
});

// Badge
async function getStatusPageBadge(request, response, tenantSlug = null) {
    allowDevAllOrigin(response);
    let slug = request.params.slug.toLowerCase();
    
    let statusPage = await getStatusPageByParams(slug, tenantSlug);
    if (!statusPage) {
        sendHttpError(response, "Status Page Not Found");
        return;
    }
    const statusPageID = statusPage.id;

    const {
        label,
        upColor = badgeConstants.defaultUpColor,
        downColor = badgeConstants.defaultDownColor,
        partialColor = "#F6BE00",
        maintenanceColor = "#808080",
        style = badgeConstants.defaultStyle,
    } = request.query;

    try {
        let monitorIDList = await R.getCol(
            `
            SELECT monitor_group.monitor_id FROM monitor_group, \`group\`
            WHERE monitor_group.group_id = \`group\`.id
            AND public = 1
            AND \`group\`.status_page_id = ?
        `,
            [statusPageID]
        );

        let hasUp = false;
        let hasDown = false;
        let hasMaintenance = false;

        for (let monitorID of monitorIDList) {
            let beat = await R.getAll(
                `
                    SELECT * FROM heartbeat
                    WHERE monitor_id = ?
                    ORDER BY time DESC
                    LIMIT 1
            `,
                [monitorID]
            );

            if (beat.length === 0) {
                continue;
            }
            if (beat[0].status === 3) {
                hasMaintenance = true;
            } else if (beat[0].status === 2) {
                // ignored
            } else if (beat[0].status === 1) {
                hasUp = true;
            } else {
                hasDown = true;
            }
        }

        const badgeValues = { style };

        if (!hasUp && !hasDown && !hasMaintenance) {
            badgeValues.message = "N/A";
            badgeValues.color = badgeConstants.naColor;
        } else {
            if (hasMaintenance) {
                badgeValues.label = label ? label : "";
                badgeValues.color = maintenanceColor;
                badgeValues.message = "Maintenance";
            } else if (hasUp && !hasDown) {
                badgeValues.label = label ? label : "";
                badgeValues.color = upColor;
                badgeValues.message = "Up";
            } else if (hasUp && hasDown) {
                badgeValues.label = label ? label : "";
                badgeValues.color = partialColor;
                badgeValues.message = "Degraded";
            } else {
                badgeValues.label = label ? label : "";
                badgeValues.color = downColor;
                badgeValues.message = "Down";
            }
        }

        const svg = makeBadge(badgeValues);
        response.type("image/svg+xml");
        response.send(svg);
    } catch (error) {
        sendHttpError(response, error.message);
    }
}

router.get("/api/status-page/:slug/badge", cache("5 minutes"), async (request, response) => {
    await getStatusPageBadge(request, response);
});

router.get("/api/status-page/:tenantSlug/:slug/badge", cache("5 minutes"), async (request, response) => {
    await getStatusPageBadge(request, response, request.params.tenantSlug);
});

module.exports = router;
