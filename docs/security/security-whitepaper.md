# Security Whitepaper & Architecture Overview

This whitepaper outlines the security architecture, encryption standards, authentication protocols, and data governance practices implemented within **syncEngines (WebAnalyser)**.

---

## 🔒 1. Data Encryption Standards

```
                     ┌──────────────────────────────────────────────┐
                     │          Customer Browser / Client           │
                     └──────────────────────┬───────────────────────┘
                                            │ TLS 1.3 / HTTPS / WSS
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │          syncEngines Application Core        │
                     └──────────────────────┬───────────────────────┘
                                            │ AES-256 Field Encryption
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │      Database (SQLite / Postgres / MySQL)    │
                     │  • Encrypted Tokens • Encrypted DB Passwords │
                     └──────────────────────────────────────────────┘
```

### Encryption in Transit
* **Transport Layer Security:** All web application traffic, REST API calls, and WebSocket connections enforce **TLS 1.3** (with TLS 1.2 fallback).
* **Cipher Suites:** Strict modern cipher suites with Perfect Forward Secrecy (PFS) (e.g., `ECDHE-ECDSA-AES128-GCM-SHA256`, `ECDHE-RSA-AES256-GCM-SHA384`).
* **HSTS (HTTP Strict Transport Security):** Enforced with `max-age=31536000; includeSubDomains; preload` to prevent downgrade attacks.

### Encryption at Rest
* **Secrets & Credentials:** Monitor authentication headers, database connection passwords, proxy credentials, and webhook secrets are encrypted at the application layer using **AES-256-GCM** before being written to the database.
* **Storage-Level Encryption:** Production databases and disk volumes are encrypted with AES-256 via host volume encryption (e.g., AWS EBS encryption with KMS customer-managed keys).

---

## 🛡️ 2. Authentication & Access Governance

### User Authentication & MFA
* **Password Hashing:** User passwords are encrypted using **bcrypt** with a minimum work factor of 10.
* **Multi-Factor Authentication (MFA):** Supports Time-based One-Time Password (TOTP) standards (compatible with Google Authenticator, Authy, 1Password, etc.).
* **Session Management:** WebSockets and REST sessions use secure, HttpOnly, SameSite cookies with automated idle timeout and revocation capabilities upon password changes.

### Role-Based Access Control (RBAC)
* Access permissions are enforced at the API and WebSocket handler layers, preventing privilege escalation.
* Roles include: `Super Admin`, `Workspace Admin`, `Operator/Editor`, and `Read-Only Viewer`.

---

## 🤖 3. AI Diagnostics & Data Privacy (Google Gemini)

syncEngines integrates **Google Gemini** for root-cause analysis and automated runbook generation.

### AI Data Governance Controls:
1. **Redaction & Sanitization:** Before sending incident logs to the Gemini API, syncEngines strips all sensitive data, including:
   * `Authorization` headers, `Bearer` tokens, and Basic Auth credentials.
   * Cookie values and query string API keys.
   * Internal IP addresses and private subnets (if configured).
2. **Zero Model Training:** syncEngines utilizes enterprise Google GenAI APIs under terms where customer telemetry data is **never** retained or used to train public or foundation models.
3. **Optional Opt-Out:** Workspace Admins can disable AI features globally under **Settings > AI Diagnostics**.

---

## 🌐 4. Network Probe Architecture & Egress Allowlisting

syncEngines probe runners dispatch lightweight network requests to target hosts.

### Egress IP Allowlisting:
For customers monitoring internal services behind firewalls, syncEngines publishes a static list of outbound egress IP addresses. Customers should add these IP addresses to their perimeter firewall or Cloud Security Group allowlists:

```
Primary Region (US-East):
  • 198.51.100.10
  • 198.51.100.11

Secondary Region (EU-Central):
  • 203.0.113.20
  • 203.0.113.21
```

*Probe requests always include a configurable custom `User-Agent` string (e.g., `syncEngines-Uptime-Monitor/2.2 (+https://syncengines.com)`).*

---

## 🏢 5. Infrastructure & Physical Data Center Standards

* **Cloud Providers:** Hosted in ISO 27001, SOC 1, SOC 2, and SOC 3 compliant Tier IV data centers (e.g., AWS / Google Cloud Platform).
* **Network Segmentation:** Application servers, probe runners, and database nodes reside in private Virtual Private Clouds (VPCs) with zero direct public ingress to databases.
* **DDoS Mitigation:** Edge protection via Cloudflare / AWS Shield against Layer 3/4 and Layer 7 volumetric attacks.

---

## 🔍 6. Vulnerability Management & Secure SDLC

* **Static Analysis (SAST):** Automated GitHub Actions workflows scan code on every commit using ESLint security rules and dependency vulnerability scanners (`npm audit`, Snyk).
* **Third-Party Penetration Testing:** Annual gray-box penetration tests conducted by independent certified cybersecurity firms.
* **Vulnerability Disclosure Program:** Responsible disclosure policy with reports directed to `security@syncengines.com`.
