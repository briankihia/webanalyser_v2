# Vendor Security Questionnaire (VSQ) Cheat Sheet

This document contains pre-populated responses for standard enterprise vendor security assessments, including **CAIQ (Consensus Assessments Initiative Questionnaire)**, **VSA (Vendor Security Assessment)**, and **SIG (Standardized Information Gathering)**.

---

## 🏢 1. Company & Product Overview

| Question | Response |
| :--- | :--- |
| **Product Name** | **syncEngines (WebAnalyser)** |
| **Product Description** | Multi-tenant SaaS uptime monitoring, observability, and AI root-cause diagnostics platform. |
| **Hosting Model** | Multi-tenant Cloud SaaS (AWS / GCP) and Self-Hosted Enterprise on-premise options. |
| **Corporate Headquarters** | Registered Delaware C-Corp / Legal entity. |
| **Security Contact** | `security@syncengines.com` |

---

## 🔒 2. Data Protection & Cryptography

| Assessment Question | Response Details |
| :--- | :--- |
| **Is customer data encrypted in transit?** | **Yes.** All external and internal communications require **TLS 1.3** (or TLS 1.2 minimum) using strong cipher suites and HSTS. |
| **Is customer data encrypted at rest?** | **Yes.** Sensitive secrets (API tokens, database connection strings, webhook secrets) are encrypted at the application layer with **AES-256-GCM**. Underlying database storage volumes use AES-256 block encryption. |
| **How are encryption keys managed?** | Encryption keys are managed via AWS KMS / Google Cloud KMS with automated annual rotation and strict IAM separation of duties. |
| **How is multi-tenant data segregated?** | Tenant data is logically isolated at the database level with scoped queries enforcing tenant IDs on every ORM request, preventing cross-tenant data leakage. |

---

## 👥 3. Identity, Authentication & Access Governance

| Assessment Question | Response Details |
| :--- | :--- |
| **Does the platform support Multi-Factor Authentication (MFA)?** | **Yes.** TOTP-based Two-Factor Authentication (MFA/2FA) is supported and can be enforced tenant-wide by administrators. |
| **Does the platform support Role-Based Access Control (RBAC)?** | **Yes.** Supported roles include Super Admin, Workspace Admin, Operator/Editor, and Read-Only Viewer. |
| **What password complexity rules are enforced?** | Passwords require minimum 10 characters, hashed using `bcrypt` (work factor 10+). |
| **How is employee access to customer data restricted?** | Principle of least privilege is strictly enforced. Production database access requires JIT (Just-In-Time) approval, hardware MFA, and is logged in immutable audit trails. |

---

## 🤖 4. AI & Machine Learning Governance (Gemini Integration)

| Assessment Question | Response Details |
| :--- | :--- |
| **What third-party AI models are utilized?** | **Google Gemini** via Google GenAI SDK for incident diagnostics and runbook synthesis. |
| **Is customer data used to train AI models?** | **No.** syncEngines utilizes enterprise API agreements where prompt data, error logs, and telemetry are strictly processed and never retained to train foundation models. |
| **Is sensitive data stripped prior to AI ingestion?** | **Yes.** syncEngines features an automated sanitization layer that strips `Authorization` headers, cookies, API tokens, and secret strings before prompt transmission. |

---

## 🚨 5. Vulnerability Management & Incident Response

| Assessment Question | Response Details |
| :--- | :--- |
| **Are regular penetration tests conducted?** | **Yes.** Independent third-party penetration tests are conducted annually. Executive summaries are available to enterprise customers under NDA. |
| **How often are dependencies scanned for vulnerabilities?** | Daily automated dependency scanning (`npm audit`, Snyk) integrated into GitHub Actions CI/CD pipelines. |
| **What is the SLA for critical security patch deployment?** | Critical vulnerabilities (CVSS >= 9.0) are remediated and deployed within **24–48 hours**. High severity (CVSS 7.0–8.9) within **7 business days**. |
| **Does the company have a documented Incident Response Plan?** | **Yes.** A formal 4-phase incident response plan (Detection, Containment, Eradication, Post-Mortem) with customer notification within **24 hours** of a confirmed data breach. |

---

## 💾 6. Business Continuity & Disaster Recovery

| Assessment Question | Response Details |
| :--- | :--- |
| **What is your Recovery Point Objective (RPO)?** | **RPO < 15 minutes** via continuous WAL archiving and hourly snapshots. |
| **What is your Recovery Time Objective (RTO)?** | **RTO < 1 hour** for complete multi-region failover and service restoration. |
| **Are backup restoration tests performed?** | **Yes.** Daily automated sandbox restore verification and bi-annual failover drills. |
