<template>
    <transition ref="tableContainer" name="slide-fade" appear>
        <div v-if="$route.name === 'DashboardHome'" class="dash-home">
            <!-- ── System health hero ── -->
            <section
                class="health-hero shadow-box big-padding mb-4"
                :class="healthState"
                v-motion="reveal(0)"
            >
                <div class="hero-main">
                    <div class="hero-eyebrow">
                        <span class="live-dot"></span> System status · live
                    </div>
                    <h1 class="hero-title">{{ healthHeadline }}</h1>
                    <p class="hero-sub">
                        {{ totalMonitors }} {{ totalMonitors === 1 ? "monitor" : "monitors" }} watched
                        <span v-if="$root.stats.up"> · <strong>{{ $root.stats.up }}</strong> operational</span>
                    </p>
                </div>

                <div class="hero-figure">
                    <div class="ring" :style="ringStyle">
                        <div class="ring-inner">
                            <span class="ring-num num">{{ healthPct }}<small>%</small></span>
                            <span class="ring-label">uptime</span>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ── Signal cards ── -->
            <section class="signals-section mb-4" v-motion="reveal(90)">
                <div class="section-eyebrow">◇ Signals · right now</div>
                <div class="signals">
                    <div
                        v-for="(s, i) in signals"
                        :key="s.key"
                        class="signal-card"
                        :class="[s.tone, { muted: s.value === 0 && s.tone !== 'up' }]"
                    >
                        <span class="signal-index">{{ String(i + 1).padStart(2, "0") }}</span>
                        <div class="signal-top">
                            <span class="signal-dot"></span>
                            <span class="signal-label">{{ s.label }}</span>
                        </div>
                        <span class="signal-value num">{{ s.value }}</span>
                    </div>
                </div>
            </section>

            <!-- ── Recent activity feed ── -->
            <section class="activity shadow-box big-padding" v-motion="reveal(170)">
                <div class="activity-head">
                    <div>
                        <div class="section-eyebrow">§ Events · live feed</div>
                        <h2 class="activity-title">Recent activity</h2>
                    </div>
                    <button
                        class="btn btn-sm btn-outline-normal"
                        :disabled="clearingAllEvents"
                        @click="clearAllEventsDialog"
                    >
                        {{ $t("Clear All Events") }}
                    </button>
                </div>

                <div class="feed">
                    <router-link
                        v-for="(beat, index) in displayedRecords"
                        :key="index"
                        :to="`/dashboard/${beat.monitorID}`"
                        class="feed-row"
                    >
                        <div class="feed-status"><Status :status="beat.status" /></div>
                        <div class="feed-body">
                            <div class="feed-name">
                                {{ $root.monitorList[beat.monitorID]?.name }}
                                <span v-if="getGroupName(beat.monitorID)" class="feed-group">
                                    {{ getGroupName(beat.monitorID) }}
                                </span>
                            </div>
                            <div v-if="beat.msg" class="feed-msg">{{ beat.msg }}</div>
                        </div>
                        <div class="feed-time"><Datetime :value="beat.time" /></div>
                        <span class="feed-arrow">↗</span>
                    </router-link>

                    <div v-if="importantHeartBeatListLength === 0" class="feed-empty">
                        {{ $t("No important events") }}
                    </div>
                </div>

                <div class="d-flex justify-content-center kuma_pagination mt-3">
                    <pagination
                        v-model="page"
                        :records="importantHeartBeatListLength"
                        :per-page="perPage"
                        :options="paginationConfig"
                    />
                </div>
            </section>
        </div>
    </transition>
    <Confirm
        ref="confirmClearEvents"
        btn-style="btn-danger"
        :yes-text="$t('Yes')"
        :no-text="$t('No')"
        @yes="clearAllEvents"
    >
        {{ $t("clearAllEventsMsg") }}
    </Confirm>
    <router-view ref="child" />
</template>

<script>
import Status from "../components/Status.vue";
import Datetime from "../components/Datetime.vue";
import Pagination from "v-pagination-3";
import Confirm from "../components/Confirm.vue";

export default {
    components: {
        Datetime,
        Status,
        Pagination,
        Confirm,
    },
    props: {
        calculatedHeight: {
            type: Number,
            default: 0,
        },
    },
    data() {
        return {
            page: 1,
            perPage: 25,
            initialPerPage: 25,
            paginationConfig: {
                hideCount: true,
                chunksNavigation: "scroll",
            },
            importantHeartBeatListLength: 0,
            displayedRecords: [],
            clearingAllEvents: false,
            reducedMotion:
                typeof window !== "undefined" &&
                !!window.matchMedia &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        };
    },
    computed: {
        showGroupColumn() {
            return Object.values(this.$root.monitorList).some((m) => m.parent != null);
        },
        tableColumnCount() {
            return this.showGroupColumn ? 5 : 4;
        },
        totalMonitors() {
            const s = this.$root.stats;
            return (s.up || 0) + (s.down || 0) + (s.maintenance || 0) + (s.unknown || 0) + (s.pause || 0);
        },
        /** Overall uptime health as a percentage of definitively up vs down monitors. */
        healthPct() {
            const s = this.$root.stats;
            const denom = (s.up || 0) + (s.down || 0);
            if (denom === 0) {
                return this.totalMonitors > 0 ? 100 : 0;
            }
            return Math.round(((s.up || 0) / denom) * 100);
        },
        healthState() {
            const s = this.$root.stats;
            if ((s.down || 0) > 0) {
                return "crit";
            }
            if ((s.maintenance || 0) > 0) {
                return "warn";
            }
            return "ok";
        },
        healthHeadline() {
            const s = this.$root.stats;
            if (this.totalMonitors === 0) {
                return "No monitors yet";
            }
            if ((s.down || 0) > 0) {
                return `${s.down} ${s.down === 1 ? "service" : "services"} down`;
            }
            if ((s.maintenance || 0) > 0) {
                return "Under maintenance";
            }
            return "All systems operational";
        },
        ringStyle() {
            const color =
                this.healthState === "crit"
                    ? "var(--se-down)"
                    : this.healthState === "warn"
                        ? "var(--se-maintenance)"
                        : "var(--se-brand)";
            return {
                background: `conic-gradient(${color} ${this.healthPct * 3.6}deg, var(--se-hairline) 0deg)`,
            };
        },
        signals() {
            const s = this.$root.stats;
            return [
                { key: "up", label: this.$t("Up"), value: s.up || 0, tone: "up" },
                { key: "down", label: this.$t("Down"), value: s.down || 0, tone: "down" },
                { key: "maintenance", label: this.$t("Maintenance"), value: s.maintenance || 0, tone: "maintenance" },
                { key: "unknown", label: this.$t("Unknown"), value: s.unknown || 0, tone: "unknown" },
                { key: "pause", label: this.$t("pauseDashboardHome"), value: s.pause || 0, tone: "pause" },
            ];
        },
    },
    watch: {
        perPage() {
            this.$nextTick(() => {
                this.getImportantHeartbeatListPaged();
            });
        },

        page() {
            this.getImportantHeartbeatListPaged();
        },
    },

    mounted() {
        this.getImportantHeartbeatListLength();

        this.$root.emitter.on("newImportantHeartbeat", this.onNewImportantHeartbeat);

        this.initialPerPage = this.perPage;

        window.addEventListener("resize", this.updatePerPage);
        this.updatePerPage();
    },

    beforeUnmount() {
        this.$root.emitter.off("newImportantHeartbeat", this.onNewImportantHeartbeat);

        window.removeEventListener("resize", this.updatePerPage);
    },

    methods: {
        /** Scroll/enter reveal variants for @vueuse/motion; respects reduced-motion. */
        reveal(delay = 0) {
            if (this.reducedMotion) {
                return {};
            }
            return {
                initial: { opacity: 0, y: 26 },
                enter: { opacity: 1, y: 0, transition: { duration: 600, delay, ease: [0.25, 0.46, 0.45, 0.94] } },
            };
        },

        /**
         * Returns the group (parent) name for a monitor, or empty string if none.
         * @param {number} monitorID - The monitor ID.
         * @returns {string} The group name or empty string.
         */
        getGroupName(monitorID) {
            const monitor = this.$root.monitorList[monitorID];
            if (!monitor || monitor.parent == null) {
                return "";
            }
            const parent = this.$root.monitorList[monitor.parent];
            return parent ? parent.name : "";
        },

        /**
         * Returns the group (parent) ID for a monitor, or null if none.
         * @param {number} monitorID - The monitor ID.
         * @returns {number|null} The group monitor ID or null.
         */
        getGroupId(monitorID) {
            const monitor = this.$root.monitorList[monitorID];
            return monitor && monitor.parent != null ? monitor.parent : null;
        },

        /**
         * Updates the displayed records when a new important heartbeat arrives.
         * @param {object} heartbeat - The heartbeat object received.
         * @returns {void}
         */
        onNewImportantHeartbeat(heartbeat) {
            if (this.page === 1) {
                this.displayedRecords.unshift(heartbeat);
                if (this.displayedRecords.length > this.perPage) {
                    this.displayedRecords.pop();
                }
                this.importantHeartBeatListLength += 1;
            }
        },

        /**
         * Retrieves the length of the important heartbeat list for all monitors.
         * @returns {void}
         */
        getImportantHeartbeatListLength() {
            this.$root.getSocket().emit("monitorImportantHeartbeatListCount", null, (res) => {
                if (res.ok) {
                    this.importantHeartBeatListLength = res.count;
                    this.getImportantHeartbeatListPaged();
                }
            });
        },

        /**
         * Retrieves the important heartbeat list for the current page.
         * @returns {void}
         */
        getImportantHeartbeatListPaged() {
            const offset = (this.page - 1) * this.perPage;
            this.$root.getSocket().emit("monitorImportantHeartbeatListPaged", null, offset, this.perPage, (res) => {
                if (res.ok) {
                    this.displayedRecords = res.data;
                }
            });
        },

        /**
         * Updates the number of items shown per page based on the available height.
         * @returns {void}
         */
        updatePerPage() {
            const tableContainer = this.$refs.tableContainer;
            const tableContainerHeight = tableContainer ? tableContainer.offsetHeight : 0;
            const availableHeight = window.innerHeight - tableContainerHeight;
            const additionalPerPage = Math.floor(availableHeight / 58);

            if (additionalPerPage > 0) {
                this.perPage = Math.max(this.initialPerPage, this.perPage + additionalPerPage);
            } else {
                this.perPage = this.initialPerPage;
            }
        },

        clearAllEventsDialog() {
            this.$refs.confirmClearEvents.show();
        },
        clearAllEvents() {
            this.clearingAllEvents = true;
            const monitorIDs = Object.keys(this.$root.monitorList);
            let failed = 0;
            const total = monitorIDs.length;

            if (total === 0) {
                this.clearingAllEvents = false;
                this.$root.toastError(this.$t("No monitors found"));
                return;
            }

            monitorIDs.forEach((monitorID) => {
                this.$root.getSocket().emit("clearEvents", monitorID, (res) => {
                    if (!res || !res.ok) {
                        failed++;
                    }
                });
            });
            this.clearingAllEvents = false;
            this.page = 1;
            this.getImportantHeartbeatListLength();
            if (failed === 0) {
                this.$root.toastSuccess(this.$t("Events cleared successfully"));
            } else {
                this.$root.toastError(
                    this.$t("Could not clear events", {
                        failed,
                        total,
                    })
                );
            }
        },
    },
};
</script>

<style lang="scss" scoped>
@import "../assets/vars";

.dash-home {
    max-width: 1100px;
}

/* ── System health hero ── */
.health-hero {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32px;
    overflow: hidden;

    &::before {
        // subtle brand wash keyed to state
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(120% 140% at 100% 0%, rgba($primary, 0.1), transparent 55%);
        pointer-events: none;
    }
    &.crit::before {
        background: radial-gradient(120% 140% at 100% 0%, rgba($danger, 0.12), transparent 55%);
    }
    &.warn::before {
        background: radial-gradient(120% 140% at 100% 0%, rgba($maintenance, 0.12), transparent 55%);
    }

    .hero-main {
        position: relative;
        z-index: 1;
    }

    .hero-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: "JetBrains Mono Variable", ui-monospace, monospace;
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--se-muted);
        margin-bottom: 14px;
    }

    .live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--se-brand);
        box-shadow: 0 0 0 0 rgba($primary, 0.5);
        animation: livePulse 2s infinite;
    }
    &.crit .live-dot {
        background: var(--se-down);
        animation-name: livePulseCrit;
    }

    .hero-title {
        font-size: clamp(2rem, 1.3rem + 2.6vw, 3.1rem);
        line-height: 1.05;
        margin: 0 0 10px;
    }

    .hero-sub {
        color: var(--se-muted);
        font-size: 0.95rem;
        margin: 0;

        strong {
            color: var(--se-ink);
            font-weight: 600;
        }
    }

    .hero-figure {
        position: relative;
        z-index: 1;
        flex-shrink: 0;
    }

    .ring {
        width: 132px;
        height: 132px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        transition: background 0.6s $easing-out;
    }

    .ring-inner {
        width: 106px;
        height: 106px;
        border-radius: 50%;
        background: var(--se-surface);
        display: grid;
        place-items: center;
        text-align: center;
        box-shadow: inset 0 0 0 1px var(--se-hairline);
    }

    .ring-num {
        font-size: 1.9rem;
        font-weight: 700;
        color: var(--se-ink);
        line-height: 1;
        display: block;

        small {
            font-size: 0.9rem;
            color: var(--se-muted);
        }
    }

    .ring-label {
        display: block;
        font-family: "JetBrains Mono Variable", ui-monospace, monospace;
        font-size: 0.62rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--se-muted);
        margin-top: 4px;
    }

    @media (max-width: 640px) {
        flex-direction: column-reverse;
        align-items: flex-start;
        gap: 20px;
    }
}

/* ── Signal cards ── */
.signals {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 14px;

    @media (max-width: 900px) {
        grid-template-columns: repeat(2, 1fr);
    }
    @media (max-width: 420px) {
        grid-template-columns: 1fr;
    }
}

.section-eyebrow {
    font-family: "JetBrains Mono Variable", ui-monospace, monospace;
    font-size: 0.68rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--se-muted);
    margin-bottom: 12px;
}

.signal-card {
    position: relative;
    background: var(--se-surface);
    border: 1px solid var(--se-hairline);
    border-radius: var(--se-radius);
    padding: 16px 18px;
    box-shadow: var(--se-shadow-sm);
    overflow: hidden;
    transition: transform 0.2s $easing-out, box-shadow 0.2s $easing-out, border-color 0.2s $easing-out;

    .signal-index {
        position: absolute;
        top: 12px;
        right: 14px;
        font-family: "JetBrains Mono Variable", ui-monospace, monospace;
        font-size: 0.62rem;
        letter-spacing: 0.08em;
        color: var(--se-muted);
        opacity: 0.45;
    }

    &:hover {
        transform: translateY(-3px);
        box-shadow: var(--se-shadow);
    }

    .signal-top {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
    }

    .signal-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .signal-label {
        font-size: 0.82rem;
        color: var(--se-muted);
        font-weight: 500;
    }

    .signal-value {
        font-size: 2.1rem;
        font-weight: 700;
        line-height: 1;
        color: var(--se-ink);
    }

    // tones
    &.up {
        border-color: rgba($primary, 0.35);
        .signal-dot { background: var(--se-brand); }
        .signal-value { color: var(--se-brand); }
    }
    &.down .signal-dot { background: var(--se-down); }
    &.down .signal-value { color: var(--se-down); }
    &.maintenance .signal-dot { background: var(--se-maintenance); }
    &.unknown .signal-dot { background: var(--se-muted); }
    &.pause .signal-dot { background: var(--se-muted); }

    &.muted {
        .signal-value { color: var(--se-muted); }
        opacity: 0.92;
    }
}

/* ── Activity feed ── */
.activity-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}

.activity-title {
    font-size: 1.35rem;
    margin: 0;
}

.feed {
    display: flex;
    flex-direction: column;
}

.feed-row {
    display: grid;
    grid-template-columns: 92px 1fr auto 22px;
    align-items: center;
    gap: 16px;
    padding: 16px 10px;
    border-radius: 12px;
    border-bottom: 1px solid var(--se-hairline);
    text-decoration: none;
    color: inherit;
    transition: background-color 0.15s $easing-out, padding 0.2s $easing-out;

    &:last-child {
        border-bottom: none;
    }

    &:hover {
        background: var(--se-hairline);
    }

    &:hover .feed-name {
        color: var(--se-brand);
    }

    &:hover .feed-arrow {
        color: var(--se-brand);
        opacity: 1;
        transform: translate(3px, -3px);
    }

    .feed-name {
        font-family: "Fraunces Variable", georgia, serif;
        font-size: 1.05rem;
        font-weight: 600;
        color: var(--se-ink);
        display: flex;
        align-items: center;
        gap: 8px;
        transition: color 0.2s $easing-out;
    }

    .feed-arrow {
        font-size: 15px;
        color: var(--se-muted);
        opacity: 0.5;
        text-align: right;
        transition: color 0.25s $easing-out, transform 0.25s $easing-out, opacity 0.25s $easing-out;
    }

    .feed-group {
        font-size: 0.7rem;
        font-weight: 500;
        color: var(--se-muted);
        border: 1px solid var(--se-hairline);
        border-radius: 6px;
        padding: 1px 6px;
    }

    .feed-msg {
        font-size: 0.85rem;
        color: var(--se-muted);
        margin-top: 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 60ch;
    }

    .feed-time {
        font-family: "JetBrains Mono Variable", ui-monospace, monospace;
        font-size: 0.78rem;
        color: var(--se-muted);
        white-space: nowrap;
    }

    @media (max-width: 640px) {
        grid-template-columns: 72px 1fr;
        .feed-time,
        .feed-arrow { display: none; }
        .feed-msg { white-space: normal; }
    }
}

.feed-empty {
    text-align: center;
    color: var(--se-muted);
    padding: 32px 0;
}

@keyframes livePulse {
    0% { box-shadow: 0 0 0 0 rgba($primary, 0.5); }
    70% { box-shadow: 0 0 0 7px rgba($primary, 0); }
    100% { box-shadow: 0 0 0 0 rgba($primary, 0); }
}
@keyframes livePulseCrit {
    0% { box-shadow: 0 0 0 0 rgba($danger, 0.5); }
    70% { box-shadow: 0 0 0 7px rgba($danger, 0); }
    100% { box-shadow: 0 0 0 0 rgba($danger, 0); }
}
</style>
