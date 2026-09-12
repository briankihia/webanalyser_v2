# Product Changelog & Release Notes

syncEngines follows **Semantic Versioning (SemVer 2.0.0)** (`MAJOR.MINOR.PATCH`) to communicate feature releases, performance optimizations, bug fixes, and security patches.

---

## 📢 Release Communication Channels

* **In-App Notification Banner:** Prompts Workspace Admins when a new version or security update is available.
* **RSS / Atom Feed:** Subscribe to automated release feeds at `https://app.syncengines.com/releases.atom`.
* **Public GitHub Releases:** Track source distributions, Docker tags, and checksums.

---

## 🚀 Release History

### [v2.2.0] — 2026-08-15
#### 🌟 New Features
* **Google Gemini 2.0 AI Integration:** Upgraded the root-cause diagnostics engine to utilize multi-modal reasoning and automated remediation runbooks.
* **Tailscale & WireGuard Monitors:** Added native node ping and handshake verification across private mesh networks.
* **Enhanced Multi-Tenant RBAC:** Added the `Read-Only Viewer` role and granular per-monitor permission assignments.

#### ⚡ Improvements & Optimizations
* Optimized WebSocket connection pool handling for instances monitoring over 5,000+ endpoints.
* Reduced SQLite WAL checkpoint latency during heavy 10-second heartbeat write cycles.
* Upgraded Chart.js to enhance 365-day uptime heatmap rendering performance.

#### 🐛 Bug Fixes
* Fixed an issue where Push Monitors with long grace periods could miscalculate incident duration.
* Corrected SSL certificate expiration calculation for certificates using custom intermediate CAs.
* Resolved a race condition during rapid consecutive maintenance window edits.

---

### [v2.1.0] — 2026-05-10
#### 🌟 New Features
* **Enterprise Status Pages:** Added support for custom CSS/JS styling, multi-language localization, and private password-protected status pages.
* **90+ Notification Providers:** Integrated Microsoft Teams Adaptive Cards, Gotify, Web Push, and Matrix.
* **Automated SSL Renewal Alerts:** Added 30-day and 7-day notification triggers prior to domain certificate expiry.

#### ⚡ Improvements & Optimizations
* Implemented exponential backoff for notification delivery retries on rate-limited webhooks (Discord, Telegram).
* Added automated database vacuuming cron jobs to prune heartbeats older than customer retention limits.

---

### [v2.0.0] — 2026-01-20
#### 🚀 Major Milestone: Multi-Tenant Architecture
* **Multi-Tenancy Engine:** Introduced complete workspace isolation, tenant-specific settings, and `/admin/tenants` portal.
* **Vue 3 & Vite Migration:** Modernized frontend framework with real-time reactive UI components.
* **Modern Docker Support:** Multi-arch container builds (`linux/amd64`, `linux/arm64`) with minimal Alpine base.

---

## 🔄 Upgrade Guidelines & Deprecation Policy

* **Backward Compatibility:** All minor and patch releases (`2.x.x`) maintain 100% backward compatibility for configuration files, database schemas, and API endpoints.
* **Database Migrations:** Schema migrations run automatically upon startup using Knex/RedBean ORM. We recommend executing a database backup prior to major version upgrades.
* **Deprecation Notice Window:** Any API endpoint or configuration flag scheduled for removal will be marked as deprecated for a minimum of **2 minor releases (6 months)** before removal in the next major version.
