# User Manual & Knowledge Base

This manual provides an in-depth operational reference for **syncEngines (WebAnalyser)**, covering all monitor types, AI-assisted diagnostics, incident workflows, and edge-case troubleshooting.

---

## 📑 Table of Contents
1. [Supported Monitor Types](#supported-monitor-types)
   - [Web & API Monitors](#1-web--api-monitors)
   - [Network & Infrastructure Monitors](#2-network--infrastructure-monitors)
   - [Database & Cache Monitors](#3-database--cache-monitors)
   - [Message Queues & Streaming](#4-message-queues--streaming)
   - [Containers & Host Systems](#5-containers--host-systems)
   - [Push / Heartbeat Monitors (Cron Jobs)](#6-push--heartbeat-monitors-cron-jobs)
2. [AI-Powered Root-Cause Diagnostics (Gemini)](#ai-powered-root-cause-diagnostics)
3. [Topology & Monitor Dependencies](#topology--monitor-dependencies)
4. [Public & Private Status Pages](#public--private-status-pages)
5. [Maintenance Windows & Incident Management](#maintenance-windows--incident-management)
6. [SSL / TLS Certificate Monitoring](#ssl--tls-certificate-monitoring)
7. [Troubleshooting & Common Edge Cases](#troubleshooting--common-edge-cases)

---

## Supported Monitor Types

### 1. Web & API Monitors
* **HTTP(s):** Verifies that a web endpoint responds with an expected HTTP status code (default `200-299`).
  * *Authentication:* Supports Basic Auth, Bearer Token, OAuth headers, and NTLM.
  * *Body & Method:* Supports `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, and custom JSON/XML request bodies.
* **HTTP(s) - Keyword:** Probes the HTTP endpoint and asserts that a specific string or regex pattern is present (or absent) in the HTML/JSON response body.
* **HTTP(s) - JSON Query:** Evaluates a JSONPath query against the JSON response (e.g., asserting `$.status == "healthy"`).
* **WebSocket Upgrade:** Establishes a WebSocket handshake (`ws://` or `wss://`), sends an optional ping frame, and verifies the connection.

### 2. Network & Infrastructure Monitors
* **Ping (ICMP):** Measures round-trip packet latency and packet loss. Ideal for bare-metal servers, VPN endpoints, and routers.
* **TCP Port:** Attempts a three-way TCP handshake on a designated port (e.g., PostgreSQL `5432`, Redis `6379`, SSH `22`).
* **DNS Records:** Queries a specific nameserver (or system resolver) for `A`, `AAAA`, `CNAME`, `MX`, `TXT`, or `SOA` records and asserts the expected return values.
* **SNMP:** Queries SNMP v1, v2c, or v3 OIDs to monitor hardware metrics (CPU load, interface bandwidth, temperature).
* **SIP Options:** Verifies VoIP and PBX telecommunications infrastructure by dispatching SIP `OPTIONS` packets.

### 3. Database & Cache Monitors
Connects securely and runs lightweight validation queries:
* **PostgreSQL / MySQL / MariaDB / MSSQL / Oracle DB:** Executes a lightweight query (e.g., `SELECT 1;`) and validates execution time and return values.
* **Redis:** Connects with optional `AUTH` and issues a `PING` command, validating the `PONG` response.
* **MongoDB:** Connects to a cluster connection string and issues a `ping` command to the admin database.

> [!TIP]
> Always create a dedicated, read-only database user with minimal privileges for monitoring probes.

### 4. Message Queues & Streaming
* **RabbitMQ:** Probes the AMQP broker or the management HTTP API to verify queue responsiveness.
* **Kafka:** Connects to broker bootstrap servers and verifies topic metadata availability.
* **MQTT:** Connects to an MQTT broker and validates topic subscriptions.

### 5. Containers & Host Systems
* **Docker Container:** Connects to a local Docker socket (`/var/run/docker.sock`) or remote Docker daemon over TLS to verify container running state, restart counts, and health status.
* **System Service:** Validates the active state of `systemd` services on Linux hosts.
* **Tailscale Ping:** Verifies connectivity across Tailscale VPN mesh nodes.

### 6. Push / Heartbeat Monitors (Cron Jobs)
For backup scripts, batch ETL pipelines, and internal background workers that cannot accept inbound traffic:
1. Create a **Push Monitor** in syncEngines to generate a unique webhook URL:
   `https://app.syncengines.com/api/push/kUmA_xYz123?status=up&msg=OK&ping=12`
2. Configure your cron job or worker script to send an HTTP GET request to this URL upon completion.
3. If syncEngines does not receive a ping within the configured timeframe (plus grace period), the monitor is marked DOWN and an alert fires.

---

## AI-Powered Root-Cause Diagnostics

syncEngines integrates **Google Gemini** to accelerate incident triage and minimize Mean Time to Resolution (MTTR).

### How to Diagnose an Incident:
1. When a monitor turns **DOWN**, open the monitor detail page.
2. In the **AI Root-Cause Diagnosis** panel, click **Diagnose Incident**.
3. Gemini analyzes:
   * Recent HTTP status codes, socket error codes (e.g., `ECONNREFUSED`, `ETIMEDOUT`), and DNS resolution logs.
   * Day-of-week and hour-of-day downtime frequency patterns.
   * Upstream and downstream monitor dependencies.
4. **Output:** Gemini provides:
   * **Root Cause Hypothesis:** Why the outage likely occurred.
   * **Blast Radius Assessment:** What services are impacted.
   * **Step-by-Step Runbook:** Actionable CLI commands and remediation steps to restore service.

---

## Topology & Monitor Dependencies

Avoid alert floods during upstream network failures using Parent-Child monitor relationships:
* If a parent monitor (e.g., `Core Switch` or `Edge Gateway`) goes **DOWN**, child monitors (e.g., `Web Server 1`, `Web Server 2`) are temporarily paused from dispatching redundant alerts.
* Set the **Parent Monitor** dropdown in any monitor's advanced settings.

---

## Public & Private Status Pages

Status pages provide transparent communication to internal teams and external customers.

* **Components & Groups:** Organize monitors into logical groups (e.g., "North America Services", "Payment Gateways", "Customer API").
* **Incident Announcements:** Post real-time updates during active outages (`Investigating`, `Identified`, `Monitoring`, `Resolved`).
* **Custom Domain & SSL:** Map custom subdomains (`status.yourcompany.com`) with automated SSL certification.
* **Privacy Controls:** Protect internal status pages with password authentication or restrict access to authenticated tenant users.

---

## Maintenance Windows & Incident Management

Prevent false alarms during planned maintenance:
1. Navigate to **Maintenance** and click **Schedule Maintenance**.
2. Select target monitors and set the start time, duration, and recurrence (one-time, weekly, monthly).
3. During active maintenance, monitors are placed in a **Maintenance** state: data collection continues, but notification alerts are suppressed.

---

## SSL / TLS Certificate Monitoring

For all HTTP(s) and TLS-enabled monitors:
* syncEngines inspects the TLS certificate handshake on every check.
* Displays certificate issuer, subject, and expiration date.
* Generates proactive alerts **30 days, 14 days, and 7 days** before certificate expiration so teams can renew certificates before customer-facing outages occur.

---

## Troubleshooting & Common Edge Cases

| Issue / Error | Likely Cause | Resolution |
| :--- | :--- | :--- |
| `CERT_HAS_EXPIRED` or `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | Target server has an expired SSL certificate or missing intermediate CA certificate. | Renew certificate or configure full-chain certificate bundle on the target server. |
| `ETIMEDOUT` / `ECONNREFUSED` | Target port is blocked by firewall/security group or service is down. | Verify target service is running; allowlist syncEngines egress IP addresses in your firewall. |
| Monitor shows flapping (intermittent UP/DOWN) | Heartbeat interval is too aggressive or target server is throttling requests. | Increase monitor interval (e.g., from 20s to 60s) and set **Retries** to `2` or `3`. |
| Push monitor triggers false alarm | Cron job runtime exceeds the configured interval. | Increase the **Grace Period** setting on the Push monitor to accommodate long-running batch jobs. |
