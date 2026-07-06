<template>
    <div class="saas-shell">
        <!-- Mobile Header Bar -->
        <header class="saas-mobile-header">
            <button class="menu-toggle-btn" @click="mobileMenuOpen = !mobileMenuOpen">
                <font-awesome-icon icon="bars" />
            </button>
            <div class="mobile-brand">
                <svg width="22" height="12" viewBox="0 0 40 20" aria-hidden="true">
                    <path d="M2 10 H12 L15 4 L19 17 L22 7 L24 10 H31" fill="none" stroke="#b6ff3a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                    <circle cx="33.5" cy="10" r="2" fill="#b6ff3a" />
                </svg>
                <span>SaaS Admin</span>
            </div>
            <div class="mobile-spacer"></div>
        </header>

        <!-- Sidebar Backdrop Overlay on Mobile -->
        <div v-if="mobileMenuOpen" class="sidebar-backdrop" @click="mobileMenuOpen = false"></div>

        <!-- Sidebar -->
        <aside class="saas-sidebar" :class="{ 'menu-open': mobileMenuOpen }">
            <div class="sidebar-brand">
                <svg width="28" height="15" viewBox="0 0 40 20" aria-hidden="true">
                    <path d="M2 10 H12 L15 4 L19 17 L22 7 L24 10 H31" fill="none" stroke="#b6ff3a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                    <circle cx="33.5" cy="10" r="2" fill="#b6ff3a" />
                </svg>
                <span>SaaS Admin</span>
            </div>

            <nav class="sidebar-nav">
                <button class="sidebar-link" :class="{ active: currentTab === 'overview' }" @click="selectTab('overview')">
                    <font-awesome-icon icon="tachometer-alt" />
                    <span>Overview</span>
                    <span v-if="stats.monitorsDown > 0" class="badge-red">{{ stats.monitorsDown }}</span>
                </button>
                <button class="sidebar-link" :class="{ active: currentTab === 'incidents' }" @click="selectTab('incidents')">
                    <font-awesome-icon icon="exclamation-triangle" />
                    <span>Incidents</span>
                    <span v-if="currentlyDown.length > 0" class="badge-red">{{ currentlyDown.length }}</span>
                </button>
                <button class="sidebar-link" :class="{ active: currentTab === 'tenants' }" @click="selectTab('tenants')">
                    <font-awesome-icon icon="list" />
                    <span>Organizations</span>
                </button>
                <button class="sidebar-link" :class="{ active: currentTab === 'onboard' }" @click="selectTab('onboard')">
                    <font-awesome-icon icon="plus-circle" />
                    <span>Onboard Tenant</span>
                </button>
            </nav>

            <div class="sidebar-footer">
                <div class="sidebar-user">
                    <div class="avatar">S</div>
                    <div>
                        <div class="user-name">superadmin</div>
                        <div class="user-role">System Admin</div>
                    </div>
                </div>
                <button class="sidebar-link text-danger" @click="logout">
                    <font-awesome-icon icon="sign-out-alt" />
                    <span>Logout</span>
                </button>
            </div>
        </aside>

        <!-- Main Content -->
        <main class="saas-main">
            <!-- Error state -->
            <div v-if="errorMsg" class="saas-loading">
                <div class="text-danger text-center">
                    <font-awesome-icon icon="exclamation-circle" style="font-size:2rem;" />
                    <p class="mt-3">{{ errorMsg }}</p>
                    <button class="btn-refresh mt-2" @click="loadOverview">
                        <font-awesome-icon icon="undo" class="me-2" />Retry
                    </button>
                </div>
            </div>

            <!-- Loading spinner -->
            <div v-else-if="loading" class="saas-loading">
                <div class="spinner-border text-primary" role="status" />
                <p class="mt-3 text-muted">Loading platform data…</p>
            </div>

            <template v-else>

                <!-- ===== OVERVIEW ===== -->
                <section v-if="currentTab === 'overview'">
                    <div class="section-header">
                        <div>
                            <h1>Platform Overview</h1>
                            <p class="text-muted">Live health across all organizations</p>
                        </div>
                        <button class="btn-refresh" @click="loadOverview">
                            <font-awesome-icon icon="undo" />
                            Refresh
                        </button>
                    </div>

                    <!-- Stat cards -->
                    <div class="stat-grid">
                        <div class="stat-card">
                            <div class="stat-icon icon-blue"><font-awesome-icon icon="clipboard-list" /></div>
                            <div>
                                <div class="stat-num">{{ stats.totalTenants }}</div>
                                <div class="stat-lbl">Organizations</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon icon-green"><font-awesome-icon icon="user" /></div>
                            <div>
                                <div class="stat-num">{{ stats.totalUsers }}</div>
                                <div class="stat-lbl">Total Users</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon icon-purple"><font-awesome-icon icon="heartbeat" /></div>
                            <div>
                                <div class="stat-num">{{ stats.totalMonitors }}</div>
                                <div class="stat-lbl">Total Monitors</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon icon-green"><font-awesome-icon icon="check-circle" /></div>
                            <div>
                                <div class="stat-num">{{ stats.monitorsUp }}</div>
                                <div class="stat-lbl">Monitors Active</div>
                            </div>
                        </div>
                        <div class="stat-card" :class="{ 'stat-card-danger': stats.monitorsDown > 0 }">
                            <div class="stat-icon icon-red"><font-awesome-icon icon="times-circle" /></div>
                            <div>
                                <div class="stat-num">{{ stats.monitorsDown }}</div>
                                <div class="stat-lbl">Monitors Down</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon icon-yellow"><font-awesome-icon icon="question-circle" /></div>
                            <div>
                                <div class="stat-num">{{ stats.monitorsPending }}</div>
                                <div class="stat-lbl">Pending</div>
                            </div>
                        </div>
                    </div>

                    <!-- Currently DOWN alert banner -->
                    <div v-if="currentlyDown.length > 0" class="alert-banner">
                        <font-awesome-icon icon="exclamation-triangle" class="me-2" />
                        <strong>{{ currentlyDown.length }} monitor{{ currentlyDown.length !== 1 ? 's are' : ' is' }} currently DOWN</strong>
                        <button class="alert-link ms-3" @click="selectTab('incidents')">View Incidents →</button>
                    </div>

                    <!-- Two columns: recent incidents + recoveries -->
                    <div class="two-col">
                        <!-- Recent Incidents (last 48h) -->
                        <div class="saas-card">
                            <div class="card-head">
                                <h2><font-awesome-icon icon="times-circle" class="text-danger me-2" />Recent Incidents <span class="text-muted small">(48h)</span></h2>
                            </div>
                            <div v-if="recentIncidents.length === 0" class="empty-state">No incidents in the last 48 hours 🎉</div>
                            <ul v-else class="event-list">
                                <li v-for="(inc, i) in recentIncidents" :key="i" class="event-item event-down">
                                    <div class="event-dot dot-red" />
                                    <div class="event-body">
                                        <div class="event-title">{{ inc.monitor_name }}</div>
                                        <div class="event-meta">{{ inc.org_name }} · {{ formatTime(inc.time) }}</div>
                                        <div v-if="inc.msg" class="event-msg">{{ truncate(inc.msg, 80) }}</div>
                                    </div>
                                </li>
                            </ul>
                        </div>

                        <!-- Recent Recoveries -->
                        <div class="saas-card">
                            <div class="card-head">
                                <h2><font-awesome-icon icon="check-circle" class="text-success me-2" />Recent Recoveries <span class="text-muted small">(48h)</span></h2>
                            </div>
                            <div v-if="recentRecoveries.length === 0" class="empty-state">No recoveries logged yet.</div>
                            <ul v-else class="event-list">
                                <li v-for="(rec, i) in recentRecoveries" :key="i" class="event-item event-up">
                                    <div class="event-dot dot-green" />
                                    <div class="event-body">
                                        <div class="event-title">{{ rec.monitor_name }}</div>
                                        <div class="event-meta">{{ rec.org_name }} · {{ formatTime(rec.time) }}</div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <!-- Orgs quick health -->
                    <div class="saas-card mt-4">
                        <div class="card-head">
                            <h2>Organization Health</h2>
                        </div>
                        <div v-if="tenants.length === 0" class="empty-state">No organizations yet.</div>
                        <div v-else class="table-responsive">
                            <table class="saas-table">
                                <thead>
                                    <tr>
                                        <th>Organization</th>
                                        <th>Users</th>
                                        <th>Monitor Usage</th>
                                        <th>Down</th>
                                        <th>Last Activity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="t in tenants" :key="t.id">
                                        <td>
                                            <span class="org-badge">{{ t.name.charAt(0).toUpperCase() }}</span>
                                            <strong>{{ t.name }}</strong>
                                        </td>
                                        <td>{{ t.userCount }}</td>
                                        <td>
                                            <div class="mini-progress-wrap">
                                                <div class="mini-bar-bg">
                                                    <div class="mini-bar-fill" :class="progressClass(t.monitorCount, t.max_monitors)" :style="{ width: Math.min(100, (t.monitorCount / t.max_monitors) * 100) + '%' }" />
                                                </div>
                                                <span>{{ t.monitorCount }}/{{ t.max_monitors }}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span v-if="t.downCount > 0" class="pill pill-red">{{ t.downCount }} DOWN</span>
                                            <span v-else class="pill pill-green">All OK</span>
                                        </td>
                                        <td class="text-muted small">{{ t.lastActivity ? formatTime(t.lastActivity) : 'No activity' }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <!-- ===== INCIDENTS ===== -->
                <section v-if="currentTab === 'incidents'">
                    <div class="section-header">
                        <div>
                            <h1>Incidents & Downtime</h1>
                            <p class="text-muted">Current failures and recent events across all organizations</p>
                        </div>
                    </div>

                    <!-- Currently DOWN -->
                    <div class="saas-card mb-4">
                        <div class="card-head">
                            <h2>
                                <span v-if="currentlyDown.length > 0" class="pulse-dot me-2" />
                                Currently Down ({{ currentlyDown.length }})
                            </h2>
                        </div>
                        <div v-if="currentlyDown.length === 0" class="empty-state">
                            ✅ All monitors are currently UP or pending.
                        </div>
                        <div v-else class="table-responsive">
                            <table class="saas-table">
                                <thead>
                                    <tr>
                                        <th>Monitor</th>
                                        <th>Organization</th>
                                        <th>Down Since</th>
                                        <th>Error</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(d, i) in currentlyDown" :key="i" class="row-danger">
                                        <td><strong>{{ d.monitor_name }}</strong><br/><span class="text-muted small">{{ d.url }}</span></td>
                                        <td>{{ d.org_name || '—' }}</td>
                                        <td class="text-danger">{{ formatTime(d.down_since) }}</td>
                                        <td class="text-muted small">{{ truncate(d.msg, 60) }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Incident history -->
                    <div class="saas-card">
                        <div class="card-head">
                            <h2>Incident History (Last 48h)</h2>
                        </div>
                        <div v-if="recentIncidents.length === 0" class="empty-state">No incidents in the last 48 hours. 🎉</div>
                        <div v-else class="table-responsive">
                            <table class="saas-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Monitor</th>
                                        <th>Organization</th>
                                        <th>Error</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(inc, i) in recentIncidents" :key="i">
                                        <td class="text-danger small">{{ formatTime(inc.time) }}</td>
                                        <td>{{ inc.monitor_name }}</td>
                                        <td>{{ inc.org_name || '—' }}</td>
                                        <td class="text-muted small">{{ truncate(inc.msg, 80) }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <!-- ===== ORGANIZATIONS ===== -->
                <section v-if="currentTab === 'tenants'">
                    <div class="section-header">
                        <div>
                            <h1>Organizations</h1>
                            <p class="text-muted">Manage all registered organizations on the platform</p>
                        </div>
                        <input v-model="searchQuery" class="saas-search" placeholder="Search by name or slug…" />
                    </div>

                    <div class="saas-card">
                        <div v-if="filteredTenants.length === 0" class="empty-state">No organizations match your search.</div>
                        <div v-else class="table-responsive">
                            <table class="saas-table">
                                <thead>
                                    <tr>
                                        <th>Organization</th>
                                        <th>Slug</th>
                                        <th>Users</th>
                                        <th>Monitor Usage</th>
                                        <th>Status</th>
                                        <th>Last Activity</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="t in filteredTenants" :key="t.id">
                                        <td>
                                            <span class="org-badge">{{ t.name.charAt(0).toUpperCase() }}</span>
                                            <strong>{{ t.name }}</strong>
                                        </td>
                                        <td><code>{{ t.slug }}</code></td>
                                        <td>{{ t.userCount }}</td>
                                        <td>
                                            <div class="mini-progress-wrap">
                                                <div class="mini-bar-bg">
                                                    <div class="mini-bar-fill" :class="progressClass(t.monitorCount, t.max_monitors)" :style="{ width: Math.min(100, (t.monitorCount / t.max_monitors) * 100) + '%' }" />
                                                </div>
                                                <span>{{ t.monitorCount }}/{{ t.max_monitors }}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span v-if="t.downCount > 0" class="pill pill-red">{{ t.downCount }} DOWN</span>
                                            <span v-else class="pill pill-green">Healthy</span>
                                        </td>
                                        <td class="text-muted small">{{ t.lastActivity ? formatTime(t.lastActivity) : 'Never' }}</td>
                                        <td>
                                            <button class="btn-sm-action" @click="openEditLimit(t)">
                                                <font-awesome-icon icon="edit" /> Edit Limit
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <!-- ===== ONBOARD ===== -->
                <section v-if="currentTab === 'onboard'">
                    <div class="section-header">
                        <div>
                            <h1>Onboard New Organization</h1>
                            <p class="text-muted">Create a new tenant with an admin account</p>
                        </div>
                    </div>

                    <div class="saas-card" style="max-width: 640px;">
                        <form autocomplete="off" @submit.prevent="onboardTenant">
                            <div class="form-group">
                                <label>Organization Name</label>
                                <input v-model="onboardName" type="text" class="saas-input" placeholder="e.g. Acme Corp" required />
                            </div>
                            <div class="form-group">
                                <label>URL Slug</label>
                                <input v-model="onboardSlug" type="text" class="saas-input" placeholder="e.g. acme" required pattern="[a-z0-9\-]+" title="Lowercase letters, numbers, hyphens only" />
                                <small class="text-muted">Used in URLs. Lowercase, no spaces.</small>
                            </div>
                            <div class="form-group">
                                <label>Admin Username</label>
                                <input v-model="onboardUser" type="text" class="saas-input" placeholder="admin username" required autocomplete="new-username" />
                            </div>
                            <div class="form-group">
                                <label>Admin Password</label>
                                <input v-model="onboardPass" type="password" class="saas-input" placeholder="••••••••" required autocomplete="new-password" />
                            </div>
                            <div class="form-group">
                                <label>Max Monitors</label>
                                <input v-model.number="onboardMaxMonitors" type="number" class="saas-input" min="1" max="1000" required />
                            </div>
                            <button type="submit" class="btn-primary-saas" :disabled="onboarding">
                                <font-awesome-icon v-if="onboarding" icon="spinner" spin class="me-2" />
                                {{ onboarding ? 'Onboarding…' : 'Onboard Organization' }}
                            </button>
                        </form>
                    </div>
                </section>

            </template>
        </main>

        <!-- Edit Limit Modal -->
        <div v-if="editingTenant" class="modal-overlay" @click.self="editingTenant = null">
            <div class="modal-box">
                <h3>Edit Monitor Limit</h3>
                <p class="text-muted mb-3">Editing limits for <strong>{{ editingTenant.name }}</strong></p>
                <div class="form-group">
                    <label>Max Monitors</label>
                    <input v-model.number="editMaxMonitors" type="number" class="saas-input" min="1" max="1000" />
                </div>
                <div class="d-flex gap-2 mt-3">
                    <button class="btn-primary-saas" :disabled="savingLimits" @click="saveLimits">
                        <font-awesome-icon v-if="savingLimits" icon="spinner" spin class="me-2" />
                        {{ savingLimits ? 'Saving…' : 'Save Changes' }}
                    </button>
                    <button class="btn-secondary-saas" @click="editingTenant = null">Cancel</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: "SaasPortal",

    data() {
        return {
            currentTab: "overview",
            loading: true,
            errorMsg: null,
            stats: { totalTenants: 0, totalUsers: 0, totalMonitors: 0, monitorsUp: 0, monitorsDown: 0, monitorsPending: 0 },
            tenants: [],
            recentIncidents: [],
            recentRecoveries: [],
            currentlyDown: [],
            searchQuery: "",
            mobileMenuOpen: false,

            // Edit limits
            editingTenant: null,
            editMaxMonitors: 5,
            savingLimits: false,

            // Onboard
            onboardName: "",
            onboardSlug: "",
            onboardUser: "",
            onboardPass: "",
            onboardMaxMonitors: 10,
            onboarding: false,
        };
    },

    computed: {
        filteredTenants() {
            const q = this.searchQuery.toLowerCase().trim();
            if (!q) return this.tenants;
            return this.tenants.filter(
                (t) => t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
            );
        },
    },

    watch: {
        "$root.loggedIn": {
            immediate: true,
            handler(loggedIn) {
                if (loggedIn) {
                    this.loadOverview();
                } else {
                    this.$router.push("/");
                }
            },
        },
    },

    methods: {
        selectTab(tab) {
            this.currentTab = tab;
            this.mobileMenuOpen = false;
        },

        loadOverview() {
            this.loading = true;
            this.errorMsg = null;

            console.log("[SaasPortal] loadOverview called");
            console.log("[SaasPortal] $root.loggedIn =", this.$root.loggedIn);
            console.log("[SaasPortal] $root.userRole =", this.$root.userRole);

            const doLoad = () => {
                console.log("[SaasPortal] Emitting getSystemAdminOverview...");
                this.$root.getSocket().emit("getSystemAdminOverview", (res) => {
                    console.log("[SaasPortal] getSystemAdminOverview response:", res);
                    this.loading = false;
                    if (res && res.ok) {
                        this.stats = res.stats;
                        this.tenants = res.tenants;
                        this.recentIncidents = res.recentIncidents || [];
                        this.recentRecoveries = res.recentRecoveries || [];
                        this.currentlyDown = res.currentlyDown || [];
                    } else {
                        this.errorMsg = res?.msg || "Failed to load platform data.";
                    }
                });
            };

            if (this.$root.loggedIn) {
                doLoad();
            } else {
                console.log("[SaasPortal] Not logged in yet, waiting...");
                const unwatch = this.$watch("$root.loggedIn", (val) => {
                    if (val) {
                        unwatch();
                        doLoad();
                    }
                });
            }
        },

        openEditLimit(tenant) {
            this.editingTenant = { ...tenant };
            this.editMaxMonitors = tenant.max_monitors;
        },

        saveLimits() {
            this.savingLimits = true;
            this.$root.getSocket().emit(
                "updateTenantMaxMonitors",
                this.editingTenant.id,
                this.editMaxMonitors,
                (res) => {
                    this.savingLimits = false;
                    if (res.ok) {
                        this.$root.toastSuccess("Monitor limit updated.");
                        this.editingTenant = null;
                        this.loadOverview();
                    } else {
                        this.$root.toastError(res.msg);
                    }
                }
            );
        },

        onboardTenant() {
            this.onboarding = true;
            this.$root.getSocket().emit(
                "onboardTenant",
                this.onboardName,
                this.onboardSlug,
                this.onboardUser,
                this.onboardPass,
                (res) => {
                    this.onboarding = false;
                    if (res.ok) {
                        this.$root.toastSuccess("Organization onboarded successfully!");
                        this.onboardName = "";
                        this.onboardSlug = "";
                        this.onboardUser = "";
                        this.onboardPass = "";
                        this.currentTab = "tenants";
                        this.loadOverview();
                    } else {
                        this.$root.toastError(res.msg);
                    }
                }
            );
        },

        progressClass(current, max) {
            const pct = current / max;
            if (pct >= 0.9) return "bar-danger";
            if (pct >= 0.7) return "bar-warning";
            return "bar-success";
        },

        formatTime(timeStr) {
            if (!timeStr) return "—";
            const d = new Date(timeStr);
            const now = new Date();
            const diff = now - d;
            const mins = Math.floor(diff / 60000);
            if (mins < 1) return "just now";
            if (mins < 60) return `${mins}m ago`;
            const hrs = Math.floor(mins / 60);
            if (hrs < 24) return `${hrs}h ago`;
            return d.toLocaleDateString();
        },

        truncate(str, len) {
            if (!str) return "—";
            return str.length > len ? str.slice(0, len) + "…" : str;
        },

        logout() {
            this.$root.logout();
        },
    },
};
</script>

<style scoped>
/* ---------- Shell ---------- */
.saas-shell {
    display: flex;
    min-height: 100vh;
    background: #0f1117;
    color: #e8e8f0;
    font-family: 'Inter', system-ui, sans-serif;
}

/* ---------- Mobile Header ---------- */
.saas-mobile-header {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 56px;
    background: #16171f;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    z-index: 100;
    align-items: center;
    padding: 0 16px;
}
.menu-toggle-btn {
    background: transparent;
    border: none;
    color: rgba(255,255,255,0.75);
    font-size: 1.2rem;
    cursor: pointer;
    padding: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.mobile-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: 8px;
    font-weight: 700;
    color: #fff;
}
.mobile-spacer {
    width: 32px;
}

/* ---------- Sidebar Backdrop ---------- */
.sidebar-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.5);
    backdrop-filter: blur(2px);
    z-index: 199;
}

/* ---------- Sidebar ---------- */
.saas-sidebar {
    width: 240px;
    flex-shrink: 0;
    background: #16171f;
    border-right: 1px solid rgba(255,255,255,0.06);
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 200;
}

.sidebar-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 22px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    font-size: 1rem;
    font-weight: 700;
    color: #fff;
}

.sidebar-nav {
    flex: 1;
    padding: 14px 12px;
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.sidebar-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 10px;
    border: none;
    background: transparent;
    color: rgba(255,255,255,0.5);
    font-size: 0.88rem;
    font-weight: 500;
    cursor: pointer;
    width: 100%;
    text-align: left;
    transition: background 0.15s, color 0.15s;
}
.sidebar-link:hover { background: rgba(255,255,255,0.06); color: #fff; }
.sidebar-link.active { background: rgba(182,255,58,0.12); color: #b6ff3a; font-weight: 600; }
.sidebar-footer .sidebar-link { color: #ff6b6b; }
.sidebar-footer .sidebar-link:hover { background: rgba(255,80,80,0.1); }

.badge-red {
    margin-left: auto;
    background: #e53e3e;
    color: #fff;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 1px 7px;
    border-radius: 999px;
}

.sidebar-footer {
    padding: 12px;
    border-top: 1px solid rgba(255,255,255,0.05);
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.sidebar-user {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
}
.avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, #b6ff3a, #6cffb8);
    color: #0f1117;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.85rem;
}
.user-name { font-size: 0.85rem; font-weight: 600; color: #fff; }
.user-role { font-size: 0.72rem; color: rgba(255,255,255,0.35); }

/* ---------- Main ---------- */
.saas-main {
    flex: 1;
    padding: 36px 40px;
    min-height: 100vh;
    overflow-y: auto;
    background: #0f1117;
}

.saas-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    color: rgba(255,255,255,0.4);
}

/* ---------- Section header ---------- */
.section-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
    flex-wrap: wrap;
}
.section-header h1 { font-size: 1.55rem; font-weight: 700; margin: 0 0 4px; color: #fff; }
.section-header p { font-size: 0.88rem; margin: 0; color: rgba(255,255,255,0.4); }

.btn-refresh {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: rgba(255,255,255,0.7);
    font-size: 0.85rem;
    cursor: pointer;
    transition: background 0.15s;
}
.btn-refresh:hover { background: rgba(255,255,255,0.12); }

/* ---------- Alert banner ---------- */
.alert-banner {
    background: rgba(229,62,62,0.12);
    border: 1px solid rgba(229,62,62,0.3);
    border-radius: 12px;
    padding: 14px 20px;
    color: #fc8181;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    font-size: 0.9rem;
}
.alert-link {
    background: none;
    border: none;
    color: #fca5a5;
    cursor: pointer;
    text-decoration: underline;
    font-size: 0.88rem;
}

/* ---------- Stat cards ---------- */
.stat-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 14px;
    margin-bottom: 20px;
}
.stat-card {
    background: #1a1b26;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    transition: transform 0.18s;
}
.stat-card:hover { transform: translateY(-2px); }
.stat-card-danger { border-color: rgba(229,62,62,0.4); background: rgba(229,62,62,0.08); }

.stat-icon {
    width: 46px;
    height: 46px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    flex-shrink: 0;
}
.icon-blue   { background: rgba(99,179,237,0.15); color: #63b3ed; }
.icon-green  { background: rgba(104,211,145,0.15); color: #68d391; }
.icon-purple { background: rgba(183,148,246,0.15); color: #b794f4; }
.icon-red    { background: rgba(229,62,62,0.15); color: #fc8181; }
.icon-yellow { background: rgba(246,173,85,0.15); color: #f6ad55; }

.stat-num { font-size: 1.8rem; font-weight: 800; line-height: 1; color: #fff; }
.stat-lbl { font-size: 0.78rem; color: rgba(255,255,255,0.4); margin-top: 4px; }

/* ---------- Two-column layout ---------- */
.two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 16px;
}

/* ---------- Card ---------- */
.saas-card {
    background: #1a1b26;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 22px;
}
.card-head { margin-bottom: 14px; }
.card-head h2 { font-size: 1rem; font-weight: 600; margin: 0; color: #fff; }

/* ---------- Event list ---------- */
.event-list { list-style: none; padding: 0; margin: 0; }
.event-item {
    display: flex;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
}
.event-item:last-child { border-bottom: none; }
.event-dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }
.dot-red { background: #fc8181; box-shadow: 0 0 8px rgba(229,62,62,0.6); }
.dot-green { background: #68d391; box-shadow: 0 0 8px rgba(72,187,120,0.5); }
.event-title { font-size: 0.88rem; font-weight: 600; color: #fff; }
.event-meta { font-size: 0.75rem; color: rgba(255,255,255,0.35); margin-top: 2px; }
.event-msg { font-size: 0.75rem; color: rgba(255,255,255,0.4); margin-top: 3px; font-style: italic; }

/* ---------- Pulse indicator ---------- */
.pulse-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #fc8181;
    animation: pulse 1.5s infinite;
}
@keyframes pulse {
    0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(229,62,62,0.4); }
    50% { opacity: 0.7; box-shadow: 0 0 0 6px rgba(229,62,62,0); }
}

/* ---------- Table ---------- */
.saas-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
.saas-table th {
    text-align: left;
    padding: 9px 12px;
    color: rgba(255,255,255,0.3);
    font-weight: 600;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid rgba(255,255,255,0.06);
}
.saas-table td {
    padding: 11px 12px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    color: rgba(255,255,255,0.8);
    vertical-align: middle;
}
.saas-table tr:last-child td { border-bottom: none; }
.saas-table tr:hover td { background: rgba(255,255,255,0.02); }
.row-danger td { background: rgba(229,62,62,0.05); }

.org-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 7px;
    background: linear-gradient(135deg, #b6ff3a22, #6cffb822);
    color: #b6ff3a;
    font-size: 0.75rem;
    font-weight: 700;
    margin-right: 8px;
}

code {
    background: rgba(255,255,255,0.07);
    padding: 2px 7px;
    border-radius: 5px;
    font-size: 0.78rem;
    color: #b6ff3a;
}

/* ---------- Pills ---------- */
.pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
}
.pill-green { background: rgba(72,187,120,0.15); color: #68d391; }
.pill-red   { background: rgba(229,62,62,0.15); color: #fc8181; }

/* ---------- Progress bar ---------- */
.mini-progress-wrap { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: rgba(255,255,255,0.45); }
.mini-bar-bg { width: 70px; height: 5px; background: rgba(255,255,255,0.1); border-radius: 999px; overflow: hidden; }
.mini-bar-fill { height: 100%; border-radius: 999px; transition: width 0.4s; }
.bar-success { background: #68d391; }
.bar-warning { background: #f6ad55; }
.bar-danger  { background: #fc8181; }

/* ---------- Action button ---------- */
.btn-sm-action {
    padding: 4px 11px;
    background: rgba(99,179,237,0.1);
    border: 1px solid rgba(99,179,237,0.2);
    border-radius: 7px;
    color: #63b3ed;
    font-size: 0.78rem;
    cursor: pointer;
    transition: background 0.15s;
}
.btn-sm-action:hover { background: rgba(99,179,237,0.2); }

/* ---------- Search ---------- */
.saas-search {
    padding: 9px 16px;
    background: #1a1b26;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: #e8e8f0;
    font-size: 0.875rem;
    outline: none;
    width: 240px;
    transition: border-color 0.2s;
}
.saas-search:focus { border-color: #b6ff3a; }

/* ---------- Form ---------- */
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 0.82rem; font-weight: 600; color: rgba(255,255,255,0.55); margin-bottom: 5px; }
.saas-input {
    width: 100%;
    padding: 10px 14px;
    background: #0f1117;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: #e8e8f0;
    font-size: 0.9rem;
    outline: none;
    transition: border-color 0.2s;
    box-sizing: border-box;
}
.saas-input:focus { border-color: #b6ff3a; }

.btn-primary-saas {
    padding: 10px 22px;
    background: linear-gradient(135deg, #b6ff3a, #6cffb8);
    border: none;
    border-radius: 10px;
    color: #0f1117;
    font-weight: 700;
    font-size: 0.9rem;
    cursor: pointer;
    transition: opacity 0.15s;
}
.btn-primary-saas:disabled { opacity: 0.55; cursor: not-allowed; }
.btn-primary-saas:hover:not(:disabled) { opacity: 0.88; }

.btn-secondary-saas {
    padding: 10px 22px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: rgba(255,255,255,0.65);
    font-size: 0.9rem;
    cursor: pointer;
    transition: background 0.15s;
}
.btn-secondary-saas:hover { background: rgba(255,255,255,0.12); }

/* ---------- Modal ---------- */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
}
.modal-box {
    background: #1a1b26;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 18px;
    padding: 30px;
    width: 90%;
    max-width: 440px;
}
.modal-box h3 { font-size: 1.15rem; font-weight: 700; color: #fff; margin: 0 0 6px; }

/* ---------- Empty state ---------- */
.empty-state { text-align: center; padding: 40px 24px; color: rgba(255,255,255,0.3); font-size: 0.88rem; }

/* ---------- Utility ---------- */
.d-flex { display: flex; }
.gap-2 { gap: 8px; }
.mt-2 { margin-top: 8px; }
.mt-3 { margin-top: 12px; }
.mt-4 { margin-top: 20px; }
.mb-4 { margin-bottom: 20px; }
.me-2 { margin-right: 8px; }
.me-3 { margin-right: 12px; }
.ms-3 { margin-left: 12px; }
.mb-3 { margin-bottom: 12px; }
.text-muted { color: rgba(255,255,255,0.35); }
.text-danger { color: #fc8181; }
.text-success { color: #68d391; }
.small { font-size: 0.78rem; }

/* ---------- Responsiveness ---------- */
.table-responsive {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
}

@media (max-width: 768px) {
    .saas-shell {
        flex-direction: column;
    }
    
    .saas-mobile-header {
        display: flex;
    }
    
    .saas-sidebar {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        transform: translateX(-100%);
        box-shadow: 10px 0 30px rgba(0,0,0,0.5);
    }
    
    .saas-sidebar.menu-open {
        transform: translateX(0);
    }
    
    .saas-main {
        padding: 80px 20px 30px; /* offset top height of mobile navbar */
    }
    
    .section-header {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
    }
    
    .btn-refresh, .saas-search {
        width: 100%;
        justify-content: center;
        box-sizing: border-box;
    }
    
    .stat-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
    }
    
    .stat-card {
        padding: 14px;
        gap: 10px;
    }
    
    .stat-num {
        font-size: 1.4rem;
    }
    
    .two-col {
        grid-template-columns: 1fr;
    }
    
    .alert-banner {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
    }
    .alert-link {
        margin-left: 0 !important;
    }
}

@media (max-width: 480px) {
    .stat-grid {
        grid-template-columns: 1fr;
    }
}
</style>
