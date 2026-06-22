<div align="center" width="100%">
    <img src="./public/icon.svg" width="128" alt="syncEngines Logo" />
</div>

# syncEngines

syncEngines is an easy-to-use self-hosted monitoring tool.

<a target="_blank" href="https://github.com/louislam/syncengines"><img src="https://img.shields.io/github/stars/louislam/syncengines?style=flat" /></a> <a target="_blank" href="https://hub.docker.com/r/louislam/syncengines"><img src="https://img.shields.io/docker/pulls/louislam/syncengines" /></a> <a target="_blank" href="https://hub.docker.com/r/louislam/syncengines"><img src="https://img.shields.io/docker/v/louislam/syncengines/2?label=docker%20image%20ver." /></a> <a target="_blank" href="https://github.com/louislam/syncengines"><img src="https://img.shields.io/github/last-commit/louislam/syncengines" /></a>

<img src="https://user-images.githubusercontent.com/1336778/212262296-e6205815-ad62-488c-83ec-a5b0d0689f7c.jpg" width="700" alt="syncEngines Dashboard Screenshot" />

## ⭐ Features

- Monitoring syncEngines status for HTTP(s) / TCP / HTTP(s) Keyword / HTTP(s) Json Query / Websocket / Ping / DNS Record / Push / Steam Game Server / Docker Containers
- Fancy, Reactive, Fast UI/UX
- Notifications via Telegram, Discord, Gotify, Slack, Pushover, Email (SMTP), and [90+ notification services, click here for the full list](https://github.com/louislam/syncengines/tree/master/src/components/notifications)
- 20-second intervals
- [Multi Languages](https://github.com/louislam/syncengines/tree/master/src/lang)
- Multiple status pages
- Map status pages to specific domains
- Ping chart
- Certificate info
- Proxy support
- 2FA support

## 🔧 How to Install

### 🐳 Docker Compose

```bash
mkdir syncengines
cd syncengines
curl -o compose.yaml https://raw.githubusercontent.com/louislam/syncengines/master/compose.yaml
docker compose up -d
```

syncEngines is now running on all network interfaces (e.g. http://localhost:3001 or http://your-ip:3001).

> [!WARNING]
> File Systems like **NFS** (Network File System) are **NOT** supported. Please map to a local directory or volume.

### 🐳 Docker Command

```bash
docker run -d --restart=always -p 3001:3001 -v syncengines:/app/data --name syncengines louislam/syncengines:2
```

syncEngines is now running on all network interfaces (e.g. http://localhost:3001 or http://your-ip:3001).

If you want to limit exposure to localhost only:

```bash
docker run ... -p 127.0.0.1:3001:3001 ...
```

### 💪 Non-Docker

Requirements:

- Platform
  - ✅ Major Linux distros such as Debian, Ubuntu, Fedora and ArchLinux etc.
  - ✅ Windows 10 (x64), Windows Server 2012 R2 (x64) or higher
  - ❌ FreeBSD / OpenBSD / NetBSD
  - ❌ Replit / Heroku
- [Node.js](https://nodejs.org/en/download/) >= 20.4
- [Git](https://git-scm.com/downloads)
- [pm2](https://pm2.keymetrics.io/) - For running syncEngines in the background

```bash
git clone https://github.com/louislam/syncengines.git
cd syncengines
npm run setup

# Option 1. Try it
node server/server.js

# (Recommended) Option 2. Run in the background using PM2
# Install PM2 if you don't have it:
npm install pm2 -g && pm2 install pm2-logrotate

# Start Server
pm2 start server/server.js --name syncengines
```

syncEngines is now running on all network interfaces (e.g. http://localhost:3001 or http://your-ip:3001).

More useful PM2 Commands

```bash
# If you want to see the current console output
pm2 monit

# If you want to add it to startup
pm2 startup && pm2 save
```

## 🆙 How to Update

Please read:

<https://github.com/louislam/syncengines/wiki/%F0%9F%86%99-How-to-Update>

## 🖼 More Screenshots

Light Mode:

<img src="https://uptime.kuma.pet/img/light.jpg" width="512" alt="syncEngines Light Mode Screenshot of how the Dashboard looks" />

Status Page:

<img src="https://user-images.githubusercontent.com/1336778/134628766-a3fe0981-0926-4285-ab46-891a21c3e4cb.png" width="512" alt="syncEngines Status Page Screenshot" />

Settings Page:

<img src="https://louislam.net/uptimekuma/2.jpg" width="400" alt="syncEngines Settings Page Screenshot" />

Telegram Notification Sample:

<img src="https://louislam.net/uptimekuma/3.jpg" width="400" alt="syncEngines Telegram Notification Sample Screenshot" />

## Motivation

- I was looking for a self-hosted monitoring tool like "syncEngines", but it is hard to find a suitable one.
- Wanted to build a fancy UI.
- Learn Vue 3 and vite.js.
- Show the power of Bootstrap 5.
- Try to use WebSocket with SPA instead of a REST API.
- Deploy my first Docker image to Docker Hub.

If you love this project, please consider giving it a ⭐.

