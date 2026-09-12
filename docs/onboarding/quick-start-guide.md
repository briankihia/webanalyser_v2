# Quick-Start Guide: Get to First Value in 5 Minutes

Welcome to **syncEngines**! This guide takes you from a brand-new workspace to an active, monitored environment with automated alerts and a public status page in under 5 minutes.

---

## ⚡ 4-Step Setup Checklist

```
  [ Step 1: Account ] ──> [ Step 2: First Monitor ] ──> [ Step 3: Notification ] ──> [ Step 4: Status Page ]
   Create workspace         Add HTTP(s) or Ping           Connect Slack/Email            Launch branded page
```

---

### Step 1: Access Your Workspace & Set Credentials
1. Navigate to your syncEngines URL (e.g., `https://app.syncengines.com` or your internal portal).
2. Log in with your initial administrative credentials.
3. Enable **Two-Factor Authentication (2FA)** under **Settings > Security** (recommended for all accounts).

---

### Step 2: Add Your First Monitor
1. Click **+ Add New Monitor** from the top navigation bar.
2. Select your **Monitor Type**:
   * **HTTP(s):** For standard websites, web applications, and public REST APIs.
   * **Ping (ICMP):** For network hosts, servers, routers, and gateways.
   * **TCP Port:** For services running on custom ports (e.g., SSH `22`, SMTP `587`).
3. Fill in the essential fields:
   * **Friendly Name:** e.g., `Production API Gateway`
   * **URL / Hostname:** e.g., `https://api.yourcompany.com/health`
   * **Heartbeat Interval:** Set the probe frequency (e.g., `60 seconds`).
   * **Retries:** Number of consecutive failures before triggering an incident (default: `2`).
4. Click **Save**. The monitor will immediately perform its first heartbeat check.

---

### Step 3: Configure Your Notification Channel
Don't rely solely on checking the dashboard—connect a notification channel to receive instant alerts when a service goes down or recovers.

1. Navigate to **Settings > Notifications** (or click **Setup Notification** on the monitor page).
2. Click **Add Notification Channel**.
3. Choose your preferred provider (syncEngines supports 90+ channels):
   * **Slack / Discord / Microsoft Teams:** Paste the incoming Webhook URL.
   * **Telegram:** Enter your Bot Token and Chat ID.
   * **Email (SMTP):** Configure your outbound mail server credentials.
   * **PagerDuty / Opsgenie / Generic Webhook:** Provide your integration endpoint.
4. Click **Test Channel** to send a sample alert. Once verified, toggle **Default for new monitors** and click **Save**.

---

### Step 4: Launch a Branded Status Page
Communicate real-time system status to your end-users and customers.

1. Navigate to **Status Pages** in the left sidebar and click **+ New Status Page**.
2. Enter a **Name** (e.g., `Acme Corp Services`) and **Slug** (e.g., `/status/acme`).
3. Select which monitors to display on this page.
4. (Optional) Under **Customization**, upload your company logo and map a custom domain (e.g., `status.yourcompany.com` pointing via CNAME).
5. Click **Save** and view your live status page!

---

## 🔍 Next Steps

Now that your initial monitoring is active, explore advanced capabilities:
* [**Knowledge Base**](./user-manual-and-knowledge-base.md) — Set up Database probes, Docker container monitors, and push heartbeats.
* [**AI Diagnostics**](./user-manual-and-knowledge-base.md#ai-powered-root-cause-diagnostics) — Ask Gemini to analyze outages and generate incident runbooks.
* [**Admin Guide**](./administrator-guide.md) — Invite team members and configure role-based access control.
