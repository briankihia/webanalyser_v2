<template>
    <div class="landing-page">
        <!-- Cinematic preloader -->
        <transition name="pre-fade">
            <div v-if="loading" class="preloader">
                <svg class="pre-ecg" viewBox="0 0 600 120" preserveAspectRatio="xMidYMid meet">
                    <polyline points="0,60 190,60 208,60 222,22 238,98 252,60 270,60 600,60" />
                </svg>
                <div class="pre-word">Watchtower</div>
                <div class="pre-count">{{ String(preCount).padStart(3, "0") }}</div>
            </div>
        </transition>

        <!-- Custom cursor -->
        <div ref="cursorDot" class="cursor-dot"></div>

        <!-- Scroll signal meter -->
        <div class="scroll-meter" aria-hidden="true">
            <span class="meter-label">SIGNAL</span>
            <div class="meter-track"><div class="meter-fill" :style="{ height: scrollPct + '%' }"></div></div>
            <span class="meter-pct">{{ String(scrollPct).padStart(2, "0") }}</span>
        </div>

        <nav>
            <div class="wrap">
                <div class="brand"><span class="dot"></span>Watchtower</div>
                <div class="navlinks">
                    <a href="#engine">Engine</a>
                    <a href="#automation">Browser Automation</a>
                    <a href="#integrations">Integrations</a>
                    <a href="#status">Status Pages</a>
                    <a href="https://easeyard.mintlify.site/onboarding/quick-start-guide" target="_blank" rel="noopener noreferrer">Docs</a>
                </div>
                <div class="navcta">
                    <router-link to="/dashboard" class="btn btn-ghost btn-sm">Dashboard</router-link>
                    <a href="#cta" class="btn btn-primary btn-sm">Deploy free</a>
                </div>
            </div>
        </nav>

        <section class="hero">
            <div class="hero-backdrop" aria-hidden="true">
                <div class="hero-glow"></div>
                <svg class="hero-ecg" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMid slice">
                    <polyline class="ecg-base" points="0,150 300,150 320,150 335,70 350,232 365,150 385,150 680,150 700,150 715,70 730,232 745,150 765,150 1040,150 1060,150 1075,70 1090,232 1105,150 1125,150 1440,150" />
                    <polyline class="ecg-scan" points="0,150 300,150 320,150 335,70 350,232 365,150 385,150 680,150 700,150 715,70 730,232 745,150 765,150 1040,150 1060,150 1075,70 1090,232 1105,150 1125,150 1440,150" />
                </svg>
            </div>
            <div class="ghost-word" aria-hidden="true">UPTIME</div>
            <div class="wrap hero-wrap">
                <div class="eyebrow" v-motion="heroIn(20)">
                    <span class="dot" style="width:6px;height:6px;"></span>
                    EST. 2024 · NAIROBI, KENYA · REAL-USER MONITORING
                </div>
                <h1 class="hero-title" v-motion="heroIn(60)">
                    We watch every<br>system <em>breathe.</em>
                </h1>
                <p class="lead" v-motion="heroIn(180)">
                    A self-hosted monitoring engine — real-browser flows, predictive alerts and Sentinel AI.
                    Not just a ping. The whole heartbeat.
                </p>
                <div class="hero-ctas" v-motion="heroIn(260)">
                    <router-link to="/dashboard" class="btn btn-primary">Enter the console</router-link>
                    <a href="#engine" class="btn btn-ghost">See how it works →</a>
                </div>
            </div>
            <a href="#engine" class="scroll-cue" aria-label="Scroll to explore">
                <span class="cue-text">Scroll to explore</span>
                <span class="cue-line"></span>
            </a>
        </section>

        <div class="trace">
            <svg viewBox="0 0 1200 46" preserveAspectRatio="none">
                <polyline points="0,23 140,23 160,6 180,40 200,23 1000,23 1020,8 1040,38 1060,23 1200,23"
                          fill="none" stroke="#B6FF3A" stroke-width="1.5" opacity="0.55"/>
            </svg>
        </div>

        <section class="manifesto">
            <div class="wrap" v-motion="reveal(0)">
                <div class="sec-tag">CH.01 — THE PROBLEM</div>
                <p class="manifesto-line">
                    Most monitors tell you a URL <em>returned 200</em>. They can't tell you a
                    customer just failed to <em>log in</em>, that checkout <em>silently broke</em>,
                    or that latency is <em>creeping</em> toward an outage you'll hear about on Twitter.
                </p>
                <p class="manifesto-tag">Watchtower watches what your users actually do — not just whether the server answers.</p>
            </div>
        </section>

        <section class="feature-grid" id="engine">
            <div class="wrap">
                <div class="sec-head" v-motion="reveal(0)">
                    <div class="sec-tag">CH.02 — THE ENGINE</div>
                    <h2>One agent. Every protocol you actually run.</h2>
                    <p>From a homepage ping to a gRPC handshake — a single binary speaks your whole stack.</p>
                </div>
                <div class="engine-list">
                    <div class="engine-row" v-motion="reveal(40)">
                        <div class="engine-num">01</div>
                        <div class="engine-main">
                            <h3>Web &amp; APIs</h3>
                            <p>HTTP(S) with keyword matching, JSONPath extraction, and live WebSocket connections.</p>
                        </div>
                        <div class="engine-tags"><span>HTTP/S</span><span>JSON Query</span><span>WebSocket</span></div>
                        <div class="engine-arrow">↗</div>
                    </div>
                    <div class="engine-row" v-motion="reveal(90)">
                        <div class="engine-num">02</div>
                        <div class="engine-main">
                            <h3>Databases &amp; gRPC</h3>
                            <p>Query Postgres, MySQL/MariaDB, MSSQL and MongoDB directly, or call gRPC with TLS and Protobuf.</p>
                        </div>
                        <div class="engine-tags"><span>PostgreSQL</span><span>MySQL</span><span>MSSQL</span><span>MongoDB</span><span>gRPC</span></div>
                        <div class="engine-arrow">↗</div>
                    </div>
                    <div class="engine-row" v-motion="reveal(140)">
                        <div class="engine-num">03</div>
                        <div class="engine-main">
                            <h3>Network &amp; infra</h3>
                            <p>ICMP ping, raw TCP ports, DNS records, MQTT brokers, SNMP OIDs, and RabbitMQ nodes.</p>
                        </div>
                        <div class="engine-tags"><span>ICMP</span><span>TCP</span><span>DNS</span><span>MQTT</span><span>SNMP</span></div>
                        <div class="engine-arrow">↗</div>
                    </div>
                    <div class="engine-row" v-motion="reveal(190)">
                        <div class="engine-num">04</div>
                        <div class="engine-main">
                            <h3>Docker &amp; push</h3>
                            <p>Watch container state over a local or remote socket, or receive push pings from cron jobs and backups.</p>
                        </div>
                        <div class="engine-tags"><span>Docker socket</span><span>Cron push</span><span>Backup ping</span></div>
                        <div class="engine-arrow">↗</div>
                    </div>
                </div>
            </div>
        </section>

        <section class="auto-section" id="automation">
            <div class="wrap">
                <div class="sec-head" style="margin-bottom:48px;" v-motion="reveal(0)">
                    <div class="sec-tag">CH.03 — REAL BROWSER</div>
                    <h2>Anyone can ping a homepage. We log in and prove it works.</h2>
                    <p>A real headless Chromium, driven by Playwright — clicking, typing and waiting on real elements, exactly like a customer would.</p>
                </div>
                <div class="auto-grid">
                    <div class="steps" v-motion="reveal(80)">
                        <div class="step">
                            <div class="step-connector"></div>
                            <div class="num">01</div>
                            <div><h4>Click an element</h4><p>Target any selector — a login button, a nav link, a checkout step.</p></div>
                        </div>
                        <div class="step">
                            <div class="step-connector"></div>
                            <div class="num">02</div>
                            <div><h4>Type a value</h4><p>Fill in usernames, passwords, or form fields exactly like a real visitor.</p></div>
                        </div>
                        <div class="step">
                            <div class="step-connector"></div>
                            <div class="num">03</div>
                            <div><h4>Wait for a selector</h4><p>Pause for an element to appear, or insert a fixed delay between steps.</p></div>
                        </div>
                        <div class="step">
                            <div class="num">04</div>
                            <div><h4>Verify &amp; screenshot</h4><p>Confirm the expected state and capture a full-page snapshot for debugging.</p></div>
                        </div>
                    </div>

                    <div class="browser-mock" v-motion="reveal(180)">
                        <div class="browser-top">
                            <span class="mdot" style="background:#F87171;"></span>
                            <span class="mdot" style="background:#F59E0B;"></span>
                            <span class="mdot" style="background:#B6FF3A;"></span>
                            <div class="browser-url">🔒 app.internal/login — step 2 of 4</div>
                        </div>
                        <div class="browser-body">
                            <div class="login-card">
                                <div class="lbl">USERNAME</div>
                                <div class="login-field">qa-bot@internal.dev</div>
                                <div class="lbl">PASSWORD</div>
                                <div class="login-field active">••••••••<span class="cursor-dot"></span></div>
                                <div class="login-btn">Sign in</div>
                            </div>
                            <div class="verify-tag">✓ Dashboard heading detected — flow passed</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="integrations" id="integrations">
            <div class="wrap">
                <div class="sec-head" style="margin-bottom:36px;" v-motion="reveal(0)">
                    <div class="sec-tag">CH.04 — THE SIGNAL</div>
                    <h2>When something breaks, everyone already knows.</h2>
                    <p>Ninety-plus providers. One alert rule. Routed to the channels your team already lives in.</p>
                </div>
            </div>
            <div class="marquee">
                <div class="marquee-track" id="marqueeTrack">
                    <div class="marquee-item"><span class="pulse-ico"></span>Slack</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Discord</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Telegram</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Microsoft Teams</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Gotify</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Pushover</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Email (SMTP)</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Webhook</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Slack</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Discord</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Telegram</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Microsoft Teams</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Gotify</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Pushover</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Email (SMTP)</div>
                    <div class="marquee-item"><span class="pulse-ico"></span>Webhook</div>
                </div>
            </div>
        </section>

        <section class="status-section" id="status">
            <div class="wrap">
                <div class="status-grid">
                    <div class="status-copy" v-motion="reveal(0)">
                        <div class="sec-tag">CH.05 — IN PUBLIC</div>
                        <h2>A status page your customers actually trust.</h2>
                        <p>Your domain, your CSS, your incident timeline — published without ever leaving the console.</p>
                        <ul class="status-features">
                            <li><span class="check">✓</span> Custom domains &amp; branded footer</li>
                            <li><span class="check">✓</span> Injected custom CSS for full control</li>
                            <li><span class="check">✓</span> Incident timeline &amp; announcements</li>
                            <li><span class="check">✓</span> Responsive on desktop and mobile</li>
                        </ul>
                    </div>
                    <div class="status-mock" v-motion="reveal(140)">
                        <div class="status-head">
                          <div class="name">◎ Acme Platform Status</div>
                          <div class="status-pill">All systems operational</div>
                        </div>
                        <div class="status-body">
                            <div class="uptime-row">
                                <span>API</span>
                                <div class="uptime-bars" id="bars1"></div>
                            </div>
                            <div class="uptime-row">
                                <span>Web App</span>
                                <div class="uptime-bars" id="bars2"></div>
                            </div>
                            <div class="uptime-row">
                                <span>Auth Service</span>
                                <div class="uptime-bars" id="bars3"></div>
                            </div>
                            <div class="uptime-row">
                                <span>Worker Queue</span>
                                <div class="uptime-bars" id="bars4"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="cta" id="cta">
            <div class="wrap">
                <div class="cta-box" v-motion="reveal(0)">
                    <div class="sec-tag cta-tag">CH.06 — DEPLOY</div>
                    <h2>Deploy it <em>tonight.</em></h2>
                    <p>One container. One SQLite file. Zero vendor lock-in.</p>
                    <div class="cta-buttons">
                        <router-link to="/dashboard" class="btn btn-primary">Enter the console</router-link>
                        <a href="#" class="btn btn-ghost">Explore the repo →</a>
                    </div>
                    <div class="cta-code">docker run -d -p 3001:3001 <code>watchtower/watchtower:latest</code></div>
                </div>
            </div>
        </section>

        <footer>
            <div class="wrap">
                <div class="footer-statement">Keep everything <em>breathing.</em></div>
                <div class="footer-grid">
                    <div class="fbrand"><span class="dot"></span> Watchtower</div>
                    <div class="flinks">
                        <a href="https://easeyard.mintlify.site/onboarding/quick-start-guide" target="_blank" rel="noopener noreferrer">Documentation</a>
                        <a href="https://easeyard.mintlify.site/onboarding/changelog-and-release-notes" target="_blank" rel="noopener noreferrer">Changelog</a>
                        <a href="https://easeyard.mintlify.site/legal/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</a>
                        <a href="https://easeyard.mintlify.site/legal/privacy-policy-and-dpa" target="_blank" rel="noopener noreferrer">Privacy & DPA</a>
                    </div>
                </div>
                <div class="fcopy">© 2024 Watchtower · Nairobi, Kenya · Self-hosted &amp; open-source. No telemetry, ever.</div>
            </div>
        </footer>
    </div>
</template>

<script>
export default {
    name: "LandingPage",
    data() {
        return {
            reducedMotion:
                typeof window !== "undefined" &&
                !!window.matchMedia &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            loading: true,
            preCount: 0,
            scrollPct: 0,
            _cursorRAF: null,
            _preRAF: null,
            _target: { x: 0, y: 0 },
            _pos: { x: 0, y: 0 },
        };
    },
    mounted() {
        // Status-page mock bars
        this.buildBars('bars1', Array.from({ length: 36 }, () => (Math.random() < 0.06 ? 1 : 0)));
        this.buildBars('bars2', Array.from({ length: 36 }, () => (Math.random() < 0.03 ? 1 : 0)));
        this.buildBars('bars3', Array.from({ length: 36 }, (v, i) => i === 30 ? 2 : (Math.random() < 0.04 ? 1 : 0)));
        this.buildBars('bars4', Array.from({ length: 36 }, () => (Math.random() < 0.02 ? 1 : 0)));

        this.runPreloader();
        this.initCursor();
        window.addEventListener("scroll", this.onScroll, { passive: true });
        this.onScroll();
    },
    beforeUnmount() {
        window.removeEventListener("scroll", this.onScroll);
        window.removeEventListener("mousemove", this.onMouseMove);
        if (this._cursorRAF) {
            cancelAnimationFrame(this._cursorRAF);
        }
        if (this._preRAF) {
            cancelAnimationFrame(this._preRAF);
        }
    },
    methods: {
        // Cinematic preloader counter (0 → 100) then reveal.
        runPreloader() {
            if (this.reducedMotion) {
                this.preCount = 100;
                this.loading = false;
                return;
            }
            // Guaranteed reveal even if rAF is throttled in a background tab.
            setTimeout(() => { this.loading = false; }, 2600);
            const start = performance.now();
            const dur = 1900;
            const tick = () => {
                const t = Math.min(1, (performance.now() - start) / dur);
                this.preCount = Math.round(t * 100);
                if (t < 1) {
                    this._preRAF = requestAnimationFrame(tick);
                } else {
                    setTimeout(() => { this.loading = false; }, 380);
                }
            };
            tick();
        },
        // Smooth-follow custom cursor (disabled on touch / reduced-motion).
        initCursor() {
            if (typeof window === "undefined" || this.reducedMotion || window.matchMedia("(pointer: coarse)").matches) {
                return;
            }
            document.body.classList.add("has-custom-cursor");
            window.addEventListener("mousemove", this.onMouseMove, { passive: true });
            const loop = () => {
                this._pos.x += (this._target.x - this._pos.x) * 0.18;
                this._pos.y += (this._target.y - this._pos.y) * 0.18;
                const el = this.$refs.cursorDot;
                if (el) {
                    el.style.transform = `translate(${this._pos.x}px, ${this._pos.y}px)`;
                }
                this._cursorRAF = requestAnimationFrame(loop);
            };
            loop();
        },
        onMouseMove(e) {
            this._target.x = e.clientX;
            this._target.y = e.clientY;
        },
        onScroll() {
            const h = document.documentElement.scrollHeight - window.innerHeight;
            this.scrollPct = h > 0 ? Math.round((window.scrollY / h) * 100) : 0;
        },
        buildBars(id, pattern) {
            const el = document.getElementById(id);
            if (!el) return;
            el.innerHTML = "";
            pattern.forEach(p => {
                const s = document.createElement('span');
                if (p === 1) s.className = 'flat';
                if (p === 2) s.className = 'warn';
                el.appendChild(s);
            });
        },
        // Scroll-reveal variants for @vueuse/motion (v-motion); respects reduced-motion.
        reveal(delay = 0, y = 40) {
            if (this.reducedMotion) {
                return {};
            }
            return {
                initial: { opacity: 0, y },
                visibleOnce: { opacity: 1, y: 0, transition: { duration: 650, delay, ease: [0.25, 0.46, 0.45, 0.94] } },
            };
        },
        heroIn(delay = 0, y = 28) {
            if (this.reducedMotion) {
                return {};
            }
            return {
                initial: { opacity: 0, y },
                enter: { opacity: 1, y: 0, transition: { duration: 700, delay, ease: [0.25, 0.46, 0.45, 0.94] } },
            };
        },
    }
};
</script>

<style scoped>
/* Fonts self-hosted via @fontsource-variable (imported in main.js) — no CDN. */

.landing-page {
    --bg: #0a0908;
    --bg-soft: #141210;
    --panel: rgba(255,255,255,0.035);
    --panel-border: rgba(255,255,255,0.08);
    --emerald: #B6FF3A;
    --emerald-soft: rgba(182,255,58,0.15);
    --cyan: #cbff6b;
    --violet: #8fc22a;
    --red: #F87171;
    --text: #ede7db;
    --text-dim: #9a9284;
    --text-faint: #5c564a;
    --mono: 'JetBrains Mono Variable', ui-monospace, monospace;
    --display: 'Fraunces Variable', Georgia, 'Times New Roman', serif;
    --body: 'Hanken Grotesk Variable', system-ui, -apple-system, sans-serif;

    background: var(--bg);
    color: var(--text);
    font-family: var(--body);
    line-height: 1.6;
    min-height: 100vh;
    width: 100%;
    position: relative;
    overflow-x: hidden;
    text-align: left;
    background-image:
        radial-gradient(ellipse 900px 600px at 15% -5%, rgba(182,255,58,0.10), transparent 60%),
        radial-gradient(ellipse 900px 600px at 90% 10%, rgba(139,124,246,0.08), transparent 60%);
}

.landing-page * {
    box-sizing: border-box;
}

a {
    color: inherit;
    text-decoration: none;
}

.wrap {
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 32px;
}

section {
    position: relative;
}

/* ---------- Nav ---------- */
nav {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(8,9,12,0.72);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--panel-border);
}

nav .wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 68px;
}

.brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--display);
    font-weight: 700;
    font-size: 18px;
    letter-spacing: -0.02em;
    color: var(--text);
}

.brand .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--emerald);
    box-shadow: 0 0 0 4px var(--emerald-soft);
    animation: pulseDot 2.2s infinite;
}

@keyframes pulseDot {
    0%, 100% {
        box-shadow: 0 0 0 4px var(--emerald-soft);
    }
    50% {
        box-shadow: 0 0 0 8px rgba(182,255,58,0.05);
    }
}

.navlinks {
    display: flex;
    gap: 32px;
    font-size: 14.5px;
    color: var(--text-dim);
}

.navlinks a:hover {
    color: var(--text);
}

.navcta {
    display: flex;
    gap: 12px;
    align-items: center;
}

@media(max-width:760px) {
    .navlinks {
        display: none;
    }
}

.btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 20px;
    border-radius: 8px;
    font-size: 14.5px;
    font-weight: 600;
    font-family: var(--body);
    transition: transform .15s ease, box-shadow .15s ease, background .15s ease, border-color .15s ease;
    cursor: pointer;
    border: 1px solid transparent;
    white-space: nowrap;
}

.btn-primary {
    background: var(--emerald);
    color: #10160a;
    font-weight: 700;
}

.btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(182,255,58,0.35);
}

.btn-ghost {
    border-color: var(--panel-border);
    color: var(--text);
    background: rgba(255,255,255,0.02);
}

.btn-ghost:hover {
    border-color: rgba(255,255,255,0.22);
    background: rgba(255,255,255,0.05);
}

.btn-sm {
    padding: 8px 14px;
    font-size: 13.5px;
}

/* ---------- Preloader ---------- */
.preloader {
    position: fixed;
    inset: 0;
    z-index: 100;
    background: var(--bg);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 26px;
}
.pre-ecg {
    width: min(62vw, 440px);
    height: auto;
}
.pre-ecg polyline {
    fill: none;
    stroke: var(--emerald);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 900;
    filter: drop-shadow(0 0 8px rgba(182, 255, 58, 0.55));
    animation: preDraw 1.6s ease-in-out infinite;
}
@keyframes preDraw {
    0% { stroke-dashoffset: 900; }
    55% { stroke-dashoffset: 0; }
    100% { stroke-dashoffset: -900; }
}
.pre-word {
    font-family: var(--display);
    font-style: italic;
    font-size: 30px;
    color: var(--text);
}
.pre-count {
    font-family: var(--mono);
    font-size: 12px;
    letter-spacing: 0.32em;
    color: var(--emerald);
}
.pre-fade-leave-active { transition: opacity 0.55s ease, transform 0.55s ease; }
.pre-fade-leave-to { opacity: 0; transform: scale(1.04); }

/* ---------- Custom cursor ---------- */
.cursor-dot {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 90;
    width: 10px;
    height: 10px;
    margin: -5px 0 0 -5px;
    border-radius: 50%;
    background: var(--emerald);
    box-shadow: 0 0 14px rgba(182, 255, 58, 0.7);
    pointer-events: none;
    mix-blend-mode: screen;
}
@media (pointer: coarse) { .cursor-dot { display: none; } }

/* ---------- Scroll signal meter ---------- */
.scroll-meter {
    position: fixed;
    right: 26px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 40;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.2em;
    color: var(--text-faint);
}
.scroll-meter .meter-label { writing-mode: vertical-rl; }
.scroll-meter .meter-track {
    width: 1px;
    height: 150px;
    background: rgba(255, 255, 255, 0.12);
    position: relative;
}
.scroll-meter .meter-fill {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    background: var(--emerald);
    box-shadow: 0 0 8px rgba(182, 255, 58, 0.7);
}
.scroll-meter .meter-pct { color: var(--emerald); }
@media (max-width: 920px) { .scroll-meter { display: none; } }

/* ---------- Ghost wordmark ---------- */
.ghost-word {
    position: absolute;
    right: -1.5%;
    top: 12%;
    font-family: var(--display);
    font-weight: 600;
    font-style: italic;
    font-size: clamp(150px, 27vw, 480px);
    line-height: 1;
    color: rgba(255, 255, 255, 0.03);
    letter-spacing: -0.04em;
    pointer-events: none;
    z-index: 0;
    user-select: none;
    white-space: nowrap;
}

/* ---------- Hero ---------- */
.hero {
    position: relative;
    padding: 120px 0 96px;
    min-height: 96vh;
    display: flex;
    align-items: center;
    overflow: hidden;
}

.hero-wrap {
    display: block !important;
    position: relative;
    z-index: 2;
    max-width: 1180px;
}

.hero-title {
    font-family: var(--body);
    font-weight: 300;
    font-size: clamp(46px, 8vw, 116px);
    line-height: 0.98;
    letter-spacing: -0.035em;
    margin: 6px 0 26px;
    color: var(--text);
}

.hero-title em {
    font-family: var(--display);
    font-style: italic;
    font-weight: 500;
    color: var(--emerald);
}

.hero .lead {
    max-width: 540px;
}

.hero .wrap {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: 56px;
    align-items: center;
    width: 100%;
}

@media(max-width:920px) {
    .hero {
        min-height: auto;
        padding: 90px 0 72px;
    }
    .hero .wrap {
        grid-template-columns: 1fr;
    }
}

/* Animated heartbeat backdrop */
.hero-backdrop {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;
}

.hero-glow {
    position: absolute;
    top: -10%;
    left: 50%;
    transform: translateX(-50%);
    width: 1100px;
    height: 620px;
    background: radial-gradient(ellipse at center, rgba(182,255,58,0.16), transparent 62%);
    filter: blur(10px);
}

.hero-ecg {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 8%;
    width: 100%;
    height: 46%;
    opacity: 0.9;
}

.ecg-base {
    fill: none;
    stroke: rgba(182,255,58,0.12);
    stroke-width: 1.5;
}

.ecg-scan {
    fill: none;
    stroke: var(--emerald);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 70 2200;
    filter: drop-shadow(0 0 7px rgba(182,255,58,0.8));
    animation: ecgScan 5.5s linear infinite;
}

@keyframes ecgScan {
    from { stroke-dashoffset: 1560; }
    to { stroke-dashoffset: -140; }
}

/* Scroll cue */
.scroll-cue {
    position: absolute;
    left: 50%;
    bottom: 30px;
    transform: translateX(-50%);
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    font-family: var(--mono);
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--text-faint);
}

.scroll-cue .cue-line {
    width: 1px;
    height: 40px;
    background: linear-gradient(var(--emerald), transparent);
    animation: cueDrop 1.8s ease-in-out infinite;
    transform-origin: top;
}

@keyframes cueDrop {
    0% { transform: scaleY(0); opacity: 0; }
    40% { transform: scaleY(1); opacity: 1; }
    100% { transform: scaleY(1) translateY(14px); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
    .ecg-scan { animation: none; stroke-dasharray: none; opacity: 0.5; }
    .scroll-cue .cue-line { animation: none; }
}

@media (max-width: 920px) {
    .scroll-cue { display: none; }
    .hero-ecg { height: 30%; opacity: 0.6; }
}

.eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--mono);
    font-size: 12.5px;
    color: var(--emerald);
    border: 1px solid rgba(182,255,58,0.3);
    background: rgba(182,255,58,0.06);
    padding: 6px 12px;
    border-radius: 100px;
    margin-bottom: 22px;
    letter-spacing: 0.02em;
}

h1 {
    font-family: var(--display);
    font-weight: 700;
    font-size: clamp(40px, 6vw, 76px);
    line-height: 1.02;
    letter-spacing: -0.03em;
    margin-bottom: 24px;
    color: var(--text);
}

h1 .accent {
    color: var(--emerald);
}

.hero p.lead {
    font-size: 17px;
    color: var(--text-dim);
    max-width: 480px;
    margin-bottom: 32px;
}

.hero-ctas {
    display: flex;
    gap: 14px;
    margin-bottom: 36px;
    flex-wrap: wrap;
}

.hero-meta {
    display: flex;
    gap: 26px;
    font-size: 13px;
    color: var(--text-faint);
    font-family: var(--mono);
    flex-wrap: wrap;
}

.hero-meta span {
    display: flex;
    align-items: center;
    gap: 6px;
}

.check {
    color: var(--emerald);
}

/* ---------- Dashboard mock ---------- */
.mock {
    background: linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015));
    border: 1px solid var(--panel-border);
    border-radius: 16px;
    padding: 0;
    overflow: hidden;
    box-shadow: 0 30px 80px -20px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.02) inset;
}

.mock-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--panel-border);
    background: rgba(255,255,255,0.02);
}

.mock-bar .mdot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
}

.mock-body {
    padding: 18px;
}

.mrow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 12px;
    border-radius: 9px;
    margin-bottom: 8px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.04);
    font-size: 13px;
}

.mrow-left {
    display: flex;
    align-items: center;
    gap: 10px;
}

.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
}

.status-up {
    background: var(--emerald);
    box-shadow: 0 0 8px rgba(182,255,58,0.7);
}

.status-down {
    background: var(--red);
    box-shadow: 0 0 8px rgba(248,113,113,0.7);
}

.mrow-name {
    color: var(--text);
    font-weight: 500;
}

.mrow-sub {
    color: var(--text-faint);
    font-family: var(--mono);
    font-size: 11.5px;
}

.heartline {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 22px;
}

.heartline:deep(span) {
    width: 3px;
    background: var(--emerald);
    border-radius: 1px;
    opacity: 0.85;
}

.heartline.down:deep(span) {
    background: var(--red);
}

.ms {
    font-family: var(--mono);
    color: var(--text-faint);
    font-size: 11.5px;
    min-width: 48px;
    text-align: right;
}

/* ---------- Section heading ---------- */
.sec-head {
    max-width: 620px;
    margin: 0 auto 56px;
    text-align: center;
}

.sec-tag {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--emerald);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    margin-bottom: 18px;
}

.sec-head h2 {
    font-family: var(--display);
    font-weight: 700;
    font-size: clamp(30px, 4.2vw, 54px);
    line-height: 1.05;
    letter-spacing: -0.025em;
    margin-bottom: 16px;
    color: var(--text);
    max-width: 900px;
}

.sec-head p {
    color: var(--text-dim);
    font-size: 16px;
    max-width: 560px;
}

/* ── Manifesto / problem statement ── */
section.manifesto {
    padding: 130px 0 120px;
}

.manifesto-line {
    font-family: var(--display);
    font-weight: 400;
    font-size: clamp(28px, 3.8vw, 52px);
    line-height: 1.18;
    letter-spacing: -0.02em;
    color: var(--text-faint);
    max-width: 1040px;
    margin: 0;
}

.manifesto-line em {
    font-style: normal;
    color: var(--text);
}

.manifesto-tag {
    margin-top: 34px;
    font-family: var(--mono);
    font-size: 13px;
    letter-spacing: 0.02em;
    color: var(--emerald);
    max-width: 560px;
}

/* ── Numbered engine list ── */
.engine-list {
    margin-top: 26px;
}

.engine-row {
    display: grid;
    grid-template-columns: 58px 1fr auto 34px;
    gap: 30px;
    align-items: center;
    padding: 30px 14px;
    border-top: 1px solid var(--panel-border);
    transition: background 0.3s ease, padding 0.3s ease;
}

.engine-row:last-child {
    border-bottom: 1px solid var(--panel-border);
}

.engine-num {
    font-family: var(--mono);
    font-size: 13px;
    color: var(--text-faint);
}

.engine-main h3 {
    font-family: var(--display);
    font-weight: 600;
    font-size: clamp(22px, 2.4vw, 34px);
    letter-spacing: -0.02em;
    margin: 0 0 6px;
    color: var(--text);
    transition: color 0.25s ease;
}

.engine-main p {
    color: var(--text-dim);
    font-size: 15px;
    margin: 0;
    max-width: 520px;
}

.engine-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: flex-end;
    max-width: 320px;
}

.engine-tags span {
    font-family: var(--mono);
    font-size: 11px;
    letter-spacing: 0.02em;
    color: var(--text-dim);
    border: 1px solid var(--panel-border);
    border-radius: 6px;
    padding: 4px 9px;
}

.engine-arrow {
    font-size: 20px;
    color: var(--text-faint);
    text-align: right;
    transition: color 0.3s ease, transform 0.3s ease;
}

.engine-row:hover {
    background: rgba(182, 255, 58, 0.03);
}

.engine-row:hover .engine-main h3 {
    color: var(--emerald);
}

.engine-row:hover .engine-arrow {
    color: var(--emerald);
    transform: translate(4px, -4px);
}

@media (max-width: 780px) {
    .engine-row {
        grid-template-columns: 40px 1fr;
        gap: 18px;
    }
    .engine-tags,
    .engine-arrow {
        display: none;
    }
}

section.feature-grid {
    padding: 90px 0 100px;
}

/* trace divider — signature element */
.trace {
    padding: 8px 0 0;
    opacity: 0.9;
}

.trace svg {
    display: block;
    width: 100%;
    height: 46px;
}

.grid4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
}

@media(max-width:980px) {
    .grid4 {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media(max-width:560px) {
    .grid4 {
        grid-template-columns: 1fr;
    }
}

.card {
    background: var(--panel);
    border: 1px solid var(--panel-border);
    border-radius: 14px;
    padding: 24px;
    transition: border-color .2s ease, transform .2s ease, background .2s ease;
}

.card:hover {
    border-color: rgba(182,255,58,0.35);
    transform: translateY(-3px);
    background: rgba(255,255,255,0.05);
}

.card .icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(182,255,58,0.1);
    margin-bottom: 16px;
    color: var(--emerald);
}

.card h3 {
    font-family: var(--display);
    font-size: 16.5px;
    font-weight: 600;
    margin-bottom: 8px;
    letter-spacing: -0.01em;
    color: var(--text);
}

.card p {
    color: var(--text-dim);
    font-size: 13.8px;
}

.card .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 14px;
}

.card .tags span {
    font-family: var(--mono);
    font-size: 10.8px;
    color: var(--text-faint);
    background: rgba(255,255,255,0.04);
    padding: 3px 8px;
    border-radius: 5px;
    border: 1px solid rgba(255,255,255,0.05);
}

/* ---------- Browser automation ---------- */
.auto-section {
    padding: 90px 0;
    background: linear-gradient(180deg, transparent, rgba(139,124,246,0.04), transparent);
}

.auto-grid {
    display: grid;
    grid-template-columns: 0.85fr 1.15fr;
    gap: 60px;
    align-items: center;
}

@media(max-width:920px) {
    .auto-grid {
        grid-template-columns: 1fr;
    }
}

.steps {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.step {
    display: flex;
    gap: 16px;
    padding: 16px;
    border-radius: 12px;
    border: 1px solid var(--panel-border);
    background: var(--panel);
    position: relative;
}

.step .num {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--violet);
    background: rgba(139,124,246,0.12);
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.step h4 {
    font-size: 14.5px;
    font-weight: 600;
    margin-bottom: 4px;
    font-family: var(--display);
    color: var(--text);
}

.step p {
    font-size: 13px;
    color: var(--text-dim);
}

.step-connector {
    position: absolute;
    left: 30px;
    top: 46px;
    width: 1px;
    height: 14px;
    background: linear-gradient(180deg, rgba(139,124,246,0.4), transparent);
}

.browser-mock {
    border: 1px solid var(--panel-border);
    border-radius: 14px;
    overflow: hidden;
    background: #0B0D12;
    box-shadow: 0 30px 70px -20px rgba(0,0,0,0.55);
}

.browser-top {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    background: rgba(255,255,255,0.03);
    border-bottom: 1px solid var(--panel-border);
}

.browser-top .mdot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
}

.browser-url {
    flex: 1;
    background: rgba(255,255,255,0.04);
    border-radius: 6px;
    padding: 5px 12px;
    font-family: var(--mono);
    font-size: 11.5px;
    color: var(--text-faint);
    margin-left: 6px;
}

.browser-body {
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
}

.login-card {
    width: 100%;
    max-width: 280px;
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--panel-border);
    border-radius: 10px;
    padding: 22px;
}

.login-card .lbl {
    font-size: 11px;
    color: var(--text-faint);
    margin-bottom: 6px;
    font-family: var(--mono);
}

.login-field {
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--panel-border);
    border-radius: 6px;
    padding: 9px 10px;
    font-size: 12.5px;
    color: var(--text-dim);
    margin-bottom: 12px;
    position: relative;
}

.login-field.active {
    border-color: var(--violet);
    box-shadow: 0 0 0 3px rgba(139,124,246,0.15);
}

.cursor-dot {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    width: 14px;
    height: 14px;
    border: 2px solid var(--violet);
    border-radius: 50%;
    animation: cursorPulse 1.4s infinite;
}

@keyframes cursorPulse {
    0%, 100% {
        transform: translateY(-50%) scale(1);
        opacity: 1;
    }
    50% {
        transform: translateY(-50%) scale(1.3);
        opacity: 0.5;
    }
}

.login-btn {
    background: var(--violet);
    color: #0B0D12;
    text-align: center;
    padding: 9px;
    border-radius: 6px;
    font-size: 12.5px;
    font-weight: 600;
}

.verify-tag {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--mono);
    font-size: 11.5px;
    color: var(--emerald);
}

/* ---------- Integrations ---------- */
.integrations {
    padding: 80px 0;
}

.marquee {
    overflow: hidden;
    border-top: 1px solid var(--panel-border);
    border-bottom: 1px solid var(--panel-border);
    padding: 28px 0;
    mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent);
}

.marquee-track {
    display: flex;
    gap: 64px;
    width: max-content;
    animation: scrollLeft 28s linear infinite;
}

@keyframes scrollLeft {
    from {
        transform: translateX(0);
    }
    to {
        transform: translateX(-50%);
    }
}

.marquee-item {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--display);
    font-weight: 600;
    font-size: 16px;
    color: var(--text-faint);
    transition: color .25s;
    white-space: nowrap;
}

.marquee-item:hover {
    color: var(--text);
}

.marquee-item .pulse-ico {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--text-faint);
    transition: background .25s, box-shadow .25s;
}

.marquee-item:hover .pulse-ico {
    background: var(--emerald);
    box-shadow: 0 0 10px rgba(182,255,58,0.8);
}

/* ---------- Status page showcase ---------- */
.status-section {
    padding: 90px 0;
}

.status-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 36px;
    align-items: start;
}

@media(max-width:880px) {
    .status-grid {
        grid-template-columns: 1fr;
    }
}

.status-mock {
    border: 1px solid var(--panel-border);
    border-radius: 14px;
    background: linear-gradient(160deg, rgba(182,255,58,0.05), rgba(255,255,255,0.02));
    padding: 0;
    overflow: hidden;
    box-shadow: 0 30px 70px -25px rgba(0,0,0,0.55);
}

.status-head {
    padding: 22px 24px;
    border-bottom: 1px solid var(--panel-border);
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.status-head .name {
    font-family: var(--display);
    font-weight: 600;
    font-size: 15px;
    color: var(--text);
}

.status-pill {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--emerald);
    background: rgba(182,255,58,0.12);
    padding: 4px 10px;
    border-radius: 100px;
}

.status-body {
    padding: 22px 24px;
}

.uptime-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    font-size: 13px;
}

.uptime-row:last-child {
    border-bottom: none;
}

.uptime-bars {
    display: flex;
    gap: 2px;
}

.uptime-bars :deep(span) {
    width: 4px;
    height: 16px;
    border-radius: 1px;
    background: var(--emerald);
}

.uptime-bars :deep(span.flat) {
    background: rgba(255,255,255,0.08);
}

.uptime-bars :deep(span.warn) {
    background: #F59E0B;
}

.status-copy h2 {
    font-family: var(--display);
    font-size: clamp(24px, 3vw, 32px);
    font-weight: 700;
    letter-spacing: -0.02em;
    margin-bottom: 16px;
    color: var(--text);
}

.status-copy p {
    color: var(--text-dim);
    font-size: 15px;
    margin-bottom: 18px;
}

.status-features {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-left: 0;
}

.status-features li {
    list-style: none;
    display: flex;
    gap: 10px;
    font-size: 14px;
    color: var(--text);
    align-items: flex-start;
}

.status-features li .check {
    margin-top: 2px;
}

/* ---------- CTA ---------- */
.cta {
    padding: 100px 0 110px;
    text-align: center;
}

.cta-box {
    max-width: 760px;
    margin: 0 auto;
    padding: 64px 40px;
    border-radius: 20px;
    background: radial-gradient(ellipse 600px 300px at 50% 0%, rgba(182,255,58,0.14), transparent 70%), var(--panel);
    border: 1px solid var(--panel-border);
    position: relative;
    overflow: hidden;
}

.cta-tag {
    display: inline-block;
    margin-bottom: 18px;
}

.cta-box h2 {
    font-family: var(--display);
    font-size: clamp(36px, 6vw, 74px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1;
    margin-bottom: 16px;
    color: var(--text);
}

.cta-box h2 em {
    font-style: italic;
    color: var(--emerald);
}

.cta-box p {
    color: var(--text-dim);
    font-size: 15.5px;
    margin-bottom: 30px;
}

.cta-buttons {
    display: flex;
    gap: 14px;
    justify-content: center;
    flex-wrap: wrap;
}

.cta-code {
    font-family: var(--mono);
    font-size: 12.5px;
    color: var(--text-faint);
    margin-top: 24px;
}

.cta-code code {
    background: rgba(255,255,255,0.05);
    padding: 3px 9px;
    border-radius: 5px;
    color: var(--cyan);
}

/* ---------- Footer ---------- */
footer {
    padding: 100px 0 50px;
    border-top: 1px solid var(--panel-border);
}

footer .wrap {
    display: block;
}

.footer-statement {
    font-family: var(--display);
    font-weight: 700;
    font-size: clamp(44px, 9vw, 120px);
    line-height: 0.96;
    letter-spacing: -0.035em;
    color: var(--text);
    margin-bottom: 56px;
}

.footer-statement em {
    font-style: italic;
    color: var(--emerald);
}

.footer-grid {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    padding-bottom: 26px;
    border-bottom: 1px solid var(--panel-border);
    margin-bottom: 20px;
}

footer .fbrand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--display);
    font-weight: 700;
    font-size: 16px;
    color: var(--text);
}

footer .fbrand .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--emerald);
}

footer .flinks {
    display: flex;
    gap: 24px;
    font-size: 13.5px;
    color: var(--text-faint);
}

footer .flinks a:hover {
    color: var(--text);
}

footer .fcopy {
    font-size: 12.5px;
    color: var(--text-faint);
}
</style>
