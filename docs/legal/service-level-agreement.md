# Service Level Agreement (SLA)

**Last Updated:** September 12, 2026  
**Applies To:** Pro, Business, and Enterprise Tier Subscriptions

This Service Level Agreement ("SLA") defines the platform uptime commitments, maintenance policies, support response tiers, and financial service credits provided by **syncEngines** to eligible customers.

---

## ⚡ 1. Service Availability Commitment

syncEngines commits to providing an **Uptime Percentage of at least 99.9%** during each calendar month ("Monthly Uptime Commitment").

$$\text{Monthly Uptime \%} = \frac{\text{Total Minutes in Month} - \text{Downtime Minutes}}{\text{Total Minutes in Month}} \times 100$$

### Scope of Coverage
* **Dashboard & API Availability:** Access to the syncEngines web UI, WebSocket real-time stream, and REST API.
* **Probe Dispatch Engine:** Timely execution of scheduled heartbeats according to configured monitor intervals.

---

## 💰 2. Service Credits for SLA Breaches

If syncEngines fails to meet the 99.9% Monthly Uptime Commitment, Customer is entitled to claim Service Credits applied toward future invoice billings:

| Monthly Uptime Percentage | Service Credit Percentage (% of Monthly Fee) |
| :--- | :--- |
| **< 99.9% but $\ge$ 99.0%** | **10% Credit** |
| **< 99.0% but $\ge$ 95.0%** | **25% Credit** |
| **< 95.0%** | **50% Credit** |

### Claiming Service Credits
* To receive a credit, Customer must submit a claim to `billing@syncengines.com` within **thirty (30) days** of the month in which the downtime occurred, including incident timestamps.
* Service credits are non-refundable, non-transferable, and constitute Customer's sole and exclusive remedy for availability breaches.

---

## 🛑 3. Exclusions from Downtime Calculations

The following events do not count toward Downtime calculations:
1. **Scheduled Maintenance:** Planned maintenance windows communicated at least **48 hours** in advance via email or status page announcements (typically scheduled during low-traffic windows: Sundays 02:00–06:00 UTC).
2. **Third-Party Upstream Outages:** Delivery failures caused by downstream notification providers (e.g., Discord/Slack webhook outages, Telegram API blocks, SMS carrier rate limits).
3. **Customer Misconfigurations:** Incorrectly formatted regex queries, invalid basic auth credentials, or target host DNS misconfigurations.
4. **Force Majeure:** Catastrophic natural events, war, government sanctions, or major ISP back-bone routing failures.

---

## 🎧 4. Support Response-Time Tiers

syncEngines provides prioritized technical support based on incident severity:

| Severity Level | Definition | First Response Target (Enterprise Tier) | Standard Tier Target |
| :--- | :--- | :--- | :--- |
| **P1 - Critical** | Platform is completely inaccessible; all probe dispatching is halted; data loss risk. | **< 30 Minutes** (24/7/365) | < 2 Hours |
| **P2 - High** | Major feature degraded (e.g., status pages down or AI diagnostics failing), but probe engine is active. | **< 2 Hours** (24/7) | < 8 Hours |
| **P3 - Normal** | Minor issue, non-critical UI bug, or monitor configuration question. | **< 8 Hours** (Business Hours) | < 24 Hours |
| **P4 - Low** | General inquiries, feature requests, or documentation clarification. | **< 24 Hours** (Business Hours) | < 48 Hours |

---

## 📡 Live System Status

Real-time and historical platform performance metrics are publicly accessible at:  
**Live Status Page:** `https://status.syncengines.com`
