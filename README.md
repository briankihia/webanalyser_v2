<div align="center" width="100%">
    <img src="./public/icon.svg" width="128" alt="syncEngines Logo" />
    <h1>syncEngines (WebAnalyser)</h1>
    <p><strong>Next-Generation Multi-Tenant SaaS Monitoring, Uptime Analytics & AI Root-Cause Diagnostics</strong></p>
</div>

---

## 🚀 Overview

**syncEngines** is a modern, reactive, real-time monitoring and observability platform. Built on top of high-performance Node.js WebSockets and Vue 3, syncEngines delivers sub-second metric updates, multi-tenant SaaS capabilities, customizable public status pages, and AI-driven incident diagnosis powered by Google Gemini.

---

## ⭐ Key Features

### 📡 Comprehensive Protocol & Service Monitoring
- **Web & API:** HTTP(s), HTTP(s) Keyword, HTTP(s) JSON Query, WebSocket Upgrade.
- **Network & Infrastructure:** Ping (ICMP), TCP Port, DNS Records, SNMP, SIP Options.
- **Databases & Caches:** PostgreSQL, MySQL, MariaDB, Microsoft SQL Server, Oracle DB, Redis, MongoDB.
- **Message Queues & Streaming:** RabbitMQ, Kafka Producer, MQTT.
- **Containers & Compute:** Docker Containers, System Services, Tailscale Ping.
- **Passive & Custom:** Push / Heartbeat Monitors, Steam Game Server.

### 🤖 AI-Powered Root-Cause Diagnostics
- **Gemini-Powered Incident Analysis:** Ask AI directly from monitor detail pages to diagnose outages.
- **Historical Downtime Pattern Recognition:** Aggregates downtime frequency across weekdays and UTC hours to identify recurring degradation cycles.
- **Topology & Blast-Radius Awareness:** AI factors in parent-child monitor dependencies to identify upstream root causes vs downstream symptoms.
- **Automated AI Runbooks:** Generates actionable remediation runbooks tailored to incident logs and status codes.

### 🏢 Multi-Tenant SaaS Platform
- **Tenant Isolation:** Independent monitoring spaces, credentials, and configurations per tenant.
- **Admin Management Portal:** Manage tenants, view system metrics, and inspect tenant usage at `/admin/tenants`.
- **Self-Service Onboarding:** User signup and tenant workspace provisioning.

### 📊 Public & Private Status Pages
- **Custom Domain Mapping:** Map status pages to custom domains (e.g. `status.yourdomain.com`).
- **Real-Time Uptime Graphs & Latency Charts:** 24h, 30-day, and 1-year uptime percentages and latency percentiles.
- **Certificate Expiration Tracking:** Proactive alerts before SSL/TLS certificates expire.
- **Incident Management:** Post announcements, scheduled maintenance windows, and live updates.

### 🔔 90+ Notification Channels
- Telegram, Discord, Slack, Microsoft Teams, Pushover, Gotify, Web Push, Webhooks, Email (SMTP), SMS gateways (Twilio, ClickSend, SMS Eagle), and more.

---

## 🛠 Tech Stack

- **Frontend:** Vue 3, Vite, Bootstrap 5, Socket.IO Client, Chart.js.
- **Backend:** Node.js (>= 20.4), Express, Socket.IO (WebSockets), RedBean Node ORM.
- **AI Engine:** Google GenAI SDK (`@google/genai` with Gemini models).
- **Database Support:** SQLite (embedded default), PostgreSQL, MySQL, MariaDB.

---

## 🐳 Quick Start (Docker)

### Docker Compose (Recommended)

Create or use the included `compose.yaml`:

```yaml
services:
  syncengines:
    build: .
    image: webanalyser:custom
    restart: unless-stopped
    volumes:
      - ./data:/app/data
    ports:
      - "3001:3001"
```

Start the container:
```bash
docker compose up -d
```
Access the application at `http://localhost:3001`.

---

## 💻 Native Installation (Non-Docker / Production / PM2)

### Requirements
- **OS:** Linux (Ubuntu 20.04+, Debian, Fedora), Windows 10/11 or Windows Server.
- **Node.js:** `>= 20.4.0` (Node 20 or Node 22 LTS recommended).
- **Git**

### Installation Steps

```bash
# 1. Clone the repository
git clone https://github.com/briankihia/webanalyser_v2.git syncengines
cd syncengines

# 2. Install dependencies
npm install

# 3. Build the frontend assets
npm run build

# 4. Start the server
# Option A: Directly with Node
node server/server.js

# Option B: In the background using PM2 (Recommended for Production)
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

---

## ☁️ Cloud Deployment Guide (AWS / VPS)

### Deploying on AWS (EC2 / Lightsail)

1. **Launch an Instance:**
   - Launch an **Ubuntu 24.04 LTS** instance (`t2.micro` / `t3.micro` on EC2 or \$3.50/mo plan on Lightsail).
2. **Configure Security Groups / Firewall:**
   - Allow **Port 22** (SSH), **Port 80** (HTTP), **Port 443** (HTTPS), and **Port 3001** (custom TCP).
3. **Deploy with PM2:**
   ```bash
   sudo apt update && sudo apt install -y nodejs npm git build-essential
   git clone <YOUR_REPO_URL> webanalyser && cd webanalyser
   npm install && npm run build
   sudo npm install -g pm2
   pm2 start ecosystem.config.js && pm2 startup && pm2 save
   ```
4. **(Optional) Nginx Reverse Proxy with Free SSL (Let's Encrypt):**
   ```nginx
   server {
       listen 80;
       server_name status.yourdomain.com;

       location / {
           proxy_pass http://127.0.0.1:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```
   Secure with Certbot:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d status.yourdomain.com
   ```

---

## ⚙️ Environment Variables

Configure these in a `.env` file or within your hosting provider's environment settings:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Environment mode (`production` or `development`) |
| `PORT` / `UPTIME_KUMA_PORT` | `3001` | Port the HTTP and WebSocket server listens on |
| `UPTIME_KUMA_HOST` | `::` / `0.0.0.0` | Host interface to bind to |
| `DATA_DIR` | `./data` | Directory where SQLite database and uploads are stored |
| `GEMINI_API_KEY` | — | Google Gemini API key for AI root-cause diagnostics |
| `UPTIME_KUMA_DB_TYPE` | `sqlite` | Database engine (`sqlite`, `postgres`, `mariadb`, `mysql`) |
| `UPTIME_KUMA_DB_HOSTNAME` | — | Database hostname (when using external DB) |
| `UPTIME_KUMA_DB_PORT` | — | Database port |
| `UPTIME_KUMA_DB_NAME` | — | Database name |
| `UPTIME_KUMA_DB_USERNAME` | — | Database user |
| `UPTIME_KUMA_DB_PASSWORD` | — | Database password |
| `UPTIME_KUMA_WS_ORIGIN_CHECK` | `cors-like` | Set to `bypass` if hosting frontend and backend under different domains |

---

## 🛠 Local Development

```bash
# 1. Install all dependencies
npm install

# 2. Run both frontend (Vite) and backend concurrently
npm run dev
```

- **Frontend Dev Server (Vite with HMR):** `http://localhost:3000`
- **Backend API & WebSocket Server:** `http://localhost:3001`

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).
