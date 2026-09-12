# Administrator Guide

This guide is for platform administrators managing **syncEngines (WebAnalyser)** deployments, multi-tenant organizations, access governance, API integrations, and system-wide configurations.

---

## 🏢 Multi-Tenant Management

syncEngines features enterprise-grade multi-tenancy, isolating workspaces, monitors, credentials, and notification channels per tenant.

### Accessing the Super-Admin Portal
1. Navigate to `/admin/tenants` using an account with Super-Admin privileges.
2. The dashboard displays:
   * Active tenant organizations and workspace IDs.
   * Total provisioned monitors per tenant.
   * Heartbeat throughput and resource usage metrics.

### Provisioning New Tenants
* **Self-Service:** Enabled via the public signup workflow (configurable under `Settings > General > Allow User Registration`).
* **Manual Provisioning:** Super-admins can manually create tenants and assign an initial Workspace Admin.
* **Tenant Deletion / Suspension:** Suspending a tenant pauses all underlying monitor probes and suppresses outbound notifications immediately without deleting historical heartbeat data.

---

## 👥 User Management & Role-Based Access Control (RBAC)

syncEngines supports fine-grained role assignment to ensure principle-of-least-privilege across engineering and operations teams.

| Role | Permissions | Best Suited For |
| :--- | :--- | :--- |
| **Super Admin** | Full platform control, tenant management, global settings, database maintenance. | Platform Engineers, Site Reliability Leads |
| **Workspace Admin** | Full access within their tenant workspace: add/remove users, configure billing, edit all monitors. | Team Leads, Infrastructure Managers |
| **Operator / Editor** | Create and edit monitors, schedule maintenance windows, acknowledge incidents, run AI diagnostics. | DevOps Engineers, Backend Developers |
| **Read-Only Viewer** | View dashboard metrics, monitor uptime graphs, and view private status pages. No edit permissions. | Product Managers, Support Agents, Executives |

### Provisioning Team Members:
1. Go to **Settings > Users**.
2. Click **+ Invite User** and specify email and assigned role.
3. Enforce **Two-Factor Authentication (2FA)** at the tenant level under **Settings > Security**.

---

## 🔑 API Keys & Programmatic Management

Automate monitor provisioning and integrate syncEngines into your CI/CD deployment pipelines using the REST & WebSocket APIs.

### Generating API Keys:
1. Navigate to **Settings > API Keys**.
2. Click **+ Generate Key**, provide a label (e.g., `Terraform-CI-Pipeline`), and select permissions (Read / Read-Write).
3. Securely copy the token. *API keys are only shown once upon creation.*

### Using the API:
Include the API key in the authorization header of HTTP requests:
```bash
curl -X GET "https://app.syncengines.com/api/monitors" \
  -H "Authorization: Bearer <YOUR_API_KEY>" \
  -H "Content-Type: application/json"
```

---

## 🪝 Webhook Event Architecture

Integrate syncEngines alerts into incident management platforms (Opsgenie, PagerDuty, VictorOps) or custom automation webhooks.

### Webhook Event Payload Schema:
When a monitor state transition occurs, syncEngines dispatches a POST request:

```json
{
  "event": "monitor.state_changed",
  "timestamp": "2026-09-12T20:30:00Z",
  "monitor": {
    "id": 42,
    "name": "Production Database",
    "type": "postgres",
    "target": "db.prod.internal:5432",
    "status": "DOWN",
    "previous_status": "UP"
  },
  "incident": {
    "id": "inc_9843",
    "reason": "Connection timeout after 5000ms",
    "duration_seconds": 120
  },
  "tenant": {
    "id": "org_enterprise_01",
    "name": "Acme Corp"
  }
}
```

---

## 📊 Billing, Plans & Quota Management

Administer tenant resource allocations under **Settings > Billing & Limits**:
* **Monitor Limits:** Set max active monitors per tenant (e.g., Starter: 20, Pro: 100, Enterprise: Unlimited).
* **Interval Limits:** Minimum allowed probe frequency (e.g., 60s for Free, 10s for Pro).
* **Data Retention Quotas:** Configure historical heartbeat retention (e.g., 30 days vs. 365 days) to manage database storage overhead.

---

## 📋 Audit Logs & Compliance Tracking

Audit logging provides an immutable trail of administrative actions within the tenant:
* Logs user logins, 2FA status changes, monitor creations/deletions, notification channel modifications, and maintenance window schedules.
* Export audit logs to JSON or CSV via **Settings > Audit Logs > Export**.
