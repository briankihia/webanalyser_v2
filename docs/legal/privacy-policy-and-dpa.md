# Privacy Policy & Data Processing Addendum (DPA)

**Last Updated:** September 12, 2026  
**Effective Date:** September 12, 2026

This document contains syncEngines' **Privacy Policy** and **Data Processing Addendum (DPA)**, establishing our commitment to data privacy, transparency, and compliance with global regulations, including the **General Data Protection Regulation (GDPR)** and the **California Consumer Privacy Act (CCPA)**.

---

# PART A: Privacy Policy

## 1. Information We Collect

### 1.1 Account & Administrative Data
* **User Identity:** Email addresses, usernames, encrypted password hashes, and 2FA secrets.
* **Billing Information:** Processed securely via PCI-DSS compliant third-party payment processors (e.g., Stripe). syncEngines never stores full credit card numbers.

### 1.2 Telemetry & Monitoring Configurations
* **Target Metadata:** Target hostnames, URLs, IP addresses, port numbers, custom HTTP headers, and probe intervals.
* **Operational Telemetry:** Heartbeat timestamps, response latency percentiles, HTTP status codes, certificate expiration dates, and incident summaries.

---

## 2. How We Use Information

* To operate, maintain, and deliver the real-time monitoring and alerting service.
* To generate uptime status pages, analytics graphs, and downtime pattern heatmaps.
* To perform AI root-cause diagnostics upon customer request via Google Gemini.
* To dispatch critical incident notifications via customer-configured notification channels.

---

## 3. Data Sub-Processors

syncEngines engages the following trusted third-party sub-processors to deliver the Service:

| Sub-Processor | Purpose | Location | Data Handled |
| :--- | :--- | :--- | :--- |
| **Amazon Web Services (AWS)** | Cloud Infrastructure & Database Hosting | USA / EU | Encrypted Application Data & Telemetry |
| **Google Cloud (GenAI)** | Gemini AI Incident Diagnostics | USA | Sanitized Incident Logs (No PII) |
| **Stripe, Inc.** | Payment Processing & Subscription Billing | USA | Billing Details & Transaction Records |
| **Twilio / SendGrid** | SMS & Outbound Email Alerts | USA | Recipient Phone/Email for Alerts |

---

## 4. Data Retention & Deletion ("Right to Be Forgotten")

* **Heartbeat Data:** Stored in accordance with the tenant's retention tier (default: 30 days to 365 days), after which records are automatically pruned.
* **Account Deletion:** Workspace Admins may request complete workspace deletion via `Settings > General > Delete Workspace` or by contacting `privacy@syncengines.com`. All monitor configurations, credentials, and telemetry are permanently expunged within **30 days**.

---

# PART B: Data Processing Addendum (DPA)

This Data Processing Addendum ("DPA") supplements the syncEngines Terms of Service between Customer ("Data Controller") and syncEngines ("Data Processor").

## 1. Roles & Scope of Processing
* **Customer as Controller:** Customer determines the categories of data entered into monitor configurations and targets probed.
* **syncEngines as Processor:** syncEngines processes telemetry and configuration data strictly in accordance with Customer instructions and the Terms of Service.

## 2. Security Measures (GDPR Article 32)
syncEngines implements appropriate technical and organizational measures:
* TLS 1.3 encryption in transit and AES-256 encryption at rest for sensitive secrets.
* Principle of least privilege for employee database access.
* Daily automated vulnerability scanning and continuous backup routines.

## 3. Data Subject Rights & Breach Notification
* **Assistance:** syncEngines shall reasonably assist Customer in responding to data subject requests (access, correction, erasure).
* **Breach Notification:** In the event of a confirmed Personal Data Breach, syncEngines shall notify Customer without undue delay and no later than **48 hours** after becoming aware of the incident.

## 4. International Data Transfers
Where personal data is transferred outside the European Economic Area (EEA), the parties agree to abide by the **Standard Contractual Clauses (SCCs)** approved by the European Commission.

---

## Contact & Data Protection Officer (DPO)

For privacy inquiries, DPA execution, or data requests:  
**Data Protection Office:** `privacy@syncengines.com`
