# Business Continuity & Disaster Recovery (BCDR) Policy

This document defines the Business Continuity and Disaster Recovery (BCDR) plan for **syncEngines (WebAnalyser)**, ensuring high platform availability, data integrity, and rapid recovery in the event of infrastructure failure or regional catastrophe.

---

## 🎯 Target Benchmarks (RTO & RPO)

| Metric | Benchmark Target | Description |
| :--- | :--- | :--- |
| **RPO (Recovery Point Objective)** | **< 15 Minutes** | The maximum acceptable data loss window in the event of a catastrophic database failure. |
| **RTO (Recovery Time Objective)** | **< 1 Hour** | The maximum acceptable duration to restore full monitoring and alerting services. |

---

## 💾 1. Backup Cadence & Storage Redundancy

```
   ┌────────────────────────────────────────┐
   │    Primary syncEngines Cluster         │
   │  (Active SQLite WAL / PostgreSQL DB)   │
   └───────────────────┬────────────────────┘
                       │ Continuous WAL Archiving / Hourly Snapshots
                       ▼
   ┌────────────────────────────────────────┐
   │     Encrypted Primary Backup Store     │
   │      (AWS S3 / GCS - US Region)        │
   └───────────────────┬────────────────────┘
                       │ Cross-Region Replication (CRR)
                       ▼
   ┌────────────────────────────────────────┐
   │     Off-Site Geo-Replicated Vault      │
   │      (AWS S3 / GCS - EU Region)        │
   └────────────────────────────────────────┘
```

### Backup Schedule
* **Continuous / Real-Time:** Write-Ahead Logging (WAL) stream continuous incremental state updates to durable object storage.
* **Hourly Incremental Snapshots:** Point-in-time incremental database state captures.
* **Daily Full Snapshots:** Comprehensive database dumps executed daily at 02:00 UTC.

### Storage & Retention
* **Encryption:** All backups are encrypted using **AES-256** prior to storage.
* **Geographic Redundancy:** Backups are replicated across geographically distinct cloud regions (e.g., US-East to EU-West) with 99.999999999% (11 9s) object durability.
* **Retention Policy:**
  * Hourly backups retained for 7 days.
  * Daily backups retained for 30 days.
  * Monthly archival snapshots retained for 1 year.

---

## 🚨 2. Disaster Recovery Scenarios & Runbooks

### Scenario A: Single Node / Application Crash
* **Automated Recovery:** PM2 / Docker health-checks detect process termination and restart the container/process within **10 seconds**.
* **Database Reconnection:** ORM automatically reconnects with exponential backoff.

### Scenario B: Database Corruption or Data Loss
* **Recovery Procedure:**
  1. Freeze incoming probe writes to prevent cascading corruption.
  2. Pull the most recent validated point-in-time snapshot from S3.
  3. Replay incremental WAL logs up to the exact pre-incident timestamp.
  4. Verify data integrity and resume active monitoring engine.
* *Estimated Recovery Time:* **15–30 minutes**.

### Scenario C: Complete Regional Cloud Provider Outage
* **Recovery Procedure:**
  1. Trigger DNS failover (Route 53 / Cloudflare) to route traffic to the secondary standby region.
  2. Spin up container clusters from pre-built immutable container images.
  3. Attach the geo-replicated backup volume in the secondary region.
  4. Bring up probe runners and WebSocket gateways.
* *Estimated Recovery Time:* **< 45 minutes**.

---

## 🧪 3. BCDR Testing & Verification Cadence

* **Automated Daily Restore Verification:** An automated staging pipeline restores the latest daily backup snapshot into an isolated sandbox environment every night to verify snapshot validity.
* **Bi-Annual Simulated Failover Drills:** Engineering teams perform live table-top and simulated disaster recovery drills twice per calendar year.
* **Audit Documentation:** Detailed test reports, actual RTO/RPO timings, and post-drill remediation items are reviewed by engineering leadership and retained for compliance audits.
