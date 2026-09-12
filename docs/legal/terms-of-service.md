# Terms of Service & End User License Agreement (ToS / EULA)

**Last Updated:** September 12, 2026  
**Effective Date:** September 12, 2026

Please read these Terms of Service ("Terms") carefully before using the **syncEngines** software, platform, APIs, or hosted services ("Service") operated by syncEngines ("Company", "we", "us", or "our").

By creating an account, accessing, or using the Service, you ("Customer", "User", "you") agree to be bound by these Terms.

---

## 1. Description of Service

syncEngines provides multi-tenant uptime monitoring, network telemetry, notification delivery, incident management, public/private status pages, and AI-assisted root-cause diagnostics.

---

## 2. Acceptable Use Policy (AUP) & Prohibited Probing

You agree to use the Service in compliance with all applicable local, national, and international laws.

### 2.1 Authorized Probing Only
You strictly represent and warrant that you **own, operate, or have express written authorization** to monitor and probe every target URL, IP address, port, domain, database, or server configured within your syncEngines account.

### 2.2 Prohibited Activities
You shall NOT:
* Configure monitors or heartbeat intervals designed to perform **Denial of Service (DoS/DDoS)** attacks, port flooding, or unauthorized security vulnerability scanning against third-party targets.
* Use the Service to distribute malware, transmit spam, or harass third parties via notification webhooks or SMS channels.
* Reverse engineer, decompile, or extract the source code of non-open-source components of the Service.
* Attempt to bypass multi-tenant isolation, tamper with administrative endpoints (`/admin/tenants`), or compromise other tenants' workspaces.

*Violation of this Section 2 results in immediate workspace termination without notice or refund.*

---

## 3. Account Responsibilities & Security

* **Credentials:** You are responsible for safeguarding your login credentials, API tokens, and 2FA recovery codes. You must immediately notify `security@syncengines.com` of any unauthorized account access.
* **Accuracy:** You must provide accurate, current, and complete organizational information during registration.

---

## 4. Subscription Fees, Billing & Cancellation

* **Billing Cycle:** Paid subscription plans are billed in advance on a recurring monthly or annual basis.
* **Quota Enforcement:** If your monitor count or check frequency exceeds your plan limits, syncEngines reserves the right to pause excess monitors or upgrade you to the appropriate tier.
* **Cancellation:** You may cancel your subscription at any time via **Settings > Billing**. Service will remain active until the end of the current billing cycle. Refunds are governed by our standard refund policy.

---

## 5. DISCLAIMER OF WARRANTIES & LIMITATION OF LIABILITY

### 5.1 "As Is" Warranty Disclaimer
TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE SERVICE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS, WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.

### 5.2 Critical Disclaimer on Monitoring & Alerts
> [!CAUTION]
> **syncEngines is an alert notification and observability platform, NOT an insurance policy or fail-safe guarantee.**  
> Network latency, third-party webhook outages (e.g., Discord/Slack/Telegram downtime), cloud provider blackouts, or misconfigurations may delay or prevent alert delivery. syncEngines does not guarantee that every downtime incident will be detected or notified in real-time.

### 5.3 Limitation of Liability
IN NO EVENT SHALL SYNCENGINES, ITS OFFICERS, DIRECTORS, EMPLOYEES, OR AGENTS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO:
* LOSS OF PROFITS, REVENUE, DATA, OR GOODWILL;
* BUSINESS INTERRUPTION OR SERVICE DOWNTIME EXPERIENCED BY CUSTOMER OR CUSTOMER'S CLIENTS;
* MISSED, DELAYED, OR FALSE-POSITIVE DOWNTIME NOTIFICATIONS.

IN ALL CASES, SYNCENGINES' TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THESE TERMS SHALL NOT EXCEED THE TOTAL AMOUNT PAID BY CUSTOMER TO SYNCENGINES IN THE **TWELVE (12) MONTHS** IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO LIABILITY.

---

## 6. Intellectual Property & Customer Data

* **syncEngines IP:** syncEngines retains all right, title, and interest in and to the platform, documentation, logos, and proprietary software.
* **Customer Data:** Customer retains all ownership rights to telemetry data, monitor configurations, and uploaded branding assets. Customer grants syncEngines a limited license to process telemetry solely to provide the Service.

---

## 7. Governing Law & Dispute Resolution

These Terms shall be governed by and construed in accordance with the laws of the State of Delaware (or applicable jurisdiction), without regard to its conflict of law provisions. Any disputes shall be resolved through binding confidential arbitration.

---

## 8. Contact Information

For questions regarding these Terms, contact:  
**syncEngines Legal Team:** `legal@syncengines.com`
