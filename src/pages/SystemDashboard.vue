<template>
    <div class="container-fluid my-4 px-lg-5">
        <!-- Perm check -->
        <div v-if="!isSystemAdmin" class="alert alert-danger my-4">
            {{ $t("Access denied. Only system administrators can access this portal.") }}
        </div>

        <div v-else>
            <!-- Header -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1 class="h2 mb-1">SaaS Management Portal</h1>
                    <p class="text-muted small mb-0">System administrator dashboard for platform analytics and organization scoping.</p>
                </div>
                <button class="btn btn-primary" @click="showOnboardModal = true">
                    <font-awesome-icon icon="plus" class="me-2" />Onboard New Tenant
                </button>
            </div>

            <!-- Stats Overview Cards -->
            <div class="row mb-4">
                <div class="col-md-4 mb-3">
                    <div class="shadow-box p-4 d-flex align-items-center">
                        <div class="stat-icon bg-soft-primary me-3 text-primary">
                            <font-awesome-icon icon="building" size="lg" />
                        </div>
                        <div>
                            <div class="stat-value">{{ stats.totalTenants }}</div>
                            <div class="stat-label">Total Organizations</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-4 mb-3">
                    <div class="shadow-box p-4 d-flex align-items-center">
                        <div class="stat-icon bg-soft-success me-3 text-success">
                            <font-awesome-icon icon="users" size="lg" />
                        </div>
                        <div>
                            <div class="stat-value">{{ stats.totalUsers }}</div>
                            <div class="stat-label">Active Users</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-4 mb-3">
                    <div class="shadow-box p-4 d-flex align-items-center">
                        <div class="stat-icon bg-soft-info me-3 text-info">
                            <font-awesome-icon icon="heartbeat" size="lg" />
                        </div>
                        <div>
                            <div class="stat-value">{{ stats.totalMonitors }}</div>
                            <div class="stat-label">Monitored Endpoints</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tenants Directory -->
            <div class="shadow-box p-4 mb-4">
                <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <h4 class="mb-0">Organizations Directory</h4>
                    <div class="search-box">
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="form-control form-control-sm search-input"
                            placeholder="Search by name or slug..."
                        />
                    </div>
                </div>

                <div v-if="loading" class="text-center py-5">
                    <div class="spinner-border text-primary" role="status"></div>
                    <div class="text-muted mt-2">Loading platform directory...</div>
                </div>

                <div v-else-if="filteredTenants.length === 0" class="text-center py-5 text-muted">
                    No organizations found matching your search.
                </div>

                <div v-else class="table-responsive">
                    <table class="table table-striped table-hover align-middle">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Slug</th>
                                <th>Users</th>
                                <th>Monitors Usage</th>
                                <th class="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="tenant in filteredTenants" :key="tenant.id">
                                <td>
                                    <strong>{{ tenant.name }}</strong>
                                </td>
                                <td>
                                    <code class="text-info">{{ tenant.slug }}</code>
                                </td>
                                <td>
                                    <span class="badge bg-light text-dark">{{ tenant.userCount }} users</span>
                                </td>
                                <td style="min-width: 200px;">
                                    <div class="d-flex justify-content-between mb-1 small">
                                        <span>{{ tenant.monitorCount }} of {{ tenant.max_monitors }} active</span>
                                        <span>{{ Math.round((tenant.monitorCount / tenant.max_monitors) * 100) }}%</span>
                                    </div>
                                    <div class="progress" style="height: 6px;">
                                        <div
                                            class="progress-bar"
                                            role="progressbar"
                                            :class="progressClass(tenant.monitorCount, tenant.max_monitors)"
                                            :style="{ width: Math.min((tenant.monitorCount / tenant.max_monitors) * 100, 100) + '%' }"
                                        ></div>
                                    </div>
                                </td>
                                <td class="text-end">
                                    <button class="btn btn-sm btn-outline-primary" @click="editLimits(tenant)">
                                        <font-awesome-icon icon="edit" class="me-1" />Adjust Limits
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Edit Limits Modal -->
            <div v-if="editingTenant" class="modal-backdrop-custom d-flex align-items-center justify-content-center">
                <div class="modal-box shadow-box p-4">
                    <h4 class="mb-3">Adjust Tenant Limits</h4>
                    <p class="text-muted small">Update resource quotas for <strong>{{ editingTenant.name }}</strong>.</p>
                    
                    <div class="mb-4">
                        <label for="maxMonitors" class="form-label">Max Monitors Limit</label>
                        <input
                            id="maxMonitors"
                            v-model="editMaxMonitors"
                            type="number"
                            class="form-control"
                            min="1"
                            required
                        />
                    </div>

                    <div class="d-flex justify-content-end gap-2">
                        <button class="btn btn-light" @click="editingTenant = null" :disabled="savingLimits">Cancel</button>
                        <button class="btn btn-primary" @click="saveLimits" :disabled="savingLimits">
                            {{ savingLimits ? "Saving..." : "Save Changes" }}
                        </button>
                    </div>
                </div>
            </div>

            <!-- Onboard Tenant Modal -->
            <div v-if="showOnboardModal" class="modal-backdrop-custom d-flex align-items-center justify-content-center">
                <div class="modal-box shadow-box p-4" style="max-width: 600px;">
                    <h4 class="mb-3">Onboard New Organization</h4>
                    <form autocomplete="off" @submit.prevent="onboardTenant">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="onboardName" class="form-label">Organization Name</label>
                                <input
                                    id="onboardName"
                                    v-model="onboardName"
                                    type="text"
                                    class="form-control form-control-sm"
                                    placeholder="Acme Inc"
                                    required
                                />
                            </div>
                            <div class="col-md-6 mb-3">
                                <label for="onboardSlug" class="form-label">URL Slug</label>
                                <input
                                    id="onboardSlug"
                                    v-model="onboardSlug"
                                    type="text"
                                    class="form-control form-control-sm"
                                    placeholder="acme"
                                    required
                                />
                            </div>
                        </div>

                        <hr class="my-3" />

                        <h5 class="mb-3">Primary Admin Credentials</h5>
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="onboardUser" class="form-label">Admin Username</label>
                                <input
                                    id="onboardUser"
                                    v-model="onboardUser"
                                    type="text"
                                    class="form-control form-control-sm"
                                    placeholder="admin"
                                    required
                                />
                            </div>
                            <div class="col-md-6 mb-3">
                                <label for="onboardPass" class="form-label">Password</label>
                                <input
                                    id="onboardPass"
                                    v-model="onboardPass"
                                    type="password"
                                    class="form-control form-control-sm"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div class="d-flex justify-content-end gap-2 mt-4">
                            <button class="btn btn-light" type="button" @click="showOnboardModal = false" :disabled="onboarding">Cancel</button>
                            <button class="btn btn-primary" type="submit" :disabled="onboarding">
                                {{ onboarding ? "Onboarding..." : "Onboard Organization" }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            loading: true,
            stats: {
                totalTenants: 0,
                totalUsers: 0,
                totalMonitors: 0,
            },
            tenants: [],
            searchQuery: "",
            
            // Limit editing state
            editingTenant: null,
            editMaxMonitors: 5,
            savingLimits: false,

            // Tenant onboarding state
            showOnboardModal: false,
            onboardName: "",
            onboardSlug: "",
            onboardUser: "",
            onboardPass: "",
            onboarding: false,
        };
    },
    computed: {
        isSystemAdmin() {
            return this.$root.userRole === "system_admin";
        },
        filteredTenants() {
            const query = this.searchQuery.toLowerCase().trim();
            if (!query) {
                return this.tenants;
            }
            return this.tenants.filter(
                (t) =>
                    t.name.toLowerCase().includes(query) ||
                    t.slug.toLowerCase().includes(query)
            );
        },
    },
    watch: {
        "$root.userRole": {
            immediate: true,
            handler(newRole) {
                if (newRole === "system_admin") {
                    this.loadOverview();
                }
            }
        }
    },
    mounted() {
        if (this.isSystemAdmin) {
            this.loadOverview();
        }
    },
    methods: {
        loadOverview() {
            this.loading = true;
            this.$root.getSocket().emit("getSystemAdminOverview", (res) => {
                this.loading = false;
                if (res.ok) {
                    this.stats = res.stats;
                    this.tenants = res.tenants;
                } else {
                    this.$root.toastError(res.msg);
                }
            });
        },
        editLimits(tenant) {
            this.editingTenant = tenant;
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
                        this.$root.toastSuccess("Limits updated successfully.");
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
                        this.showOnboardModal = false;
                        this.onboardName = "";
                        this.onboardSlug = "";
                        this.onboardUser = "";
                        this.onboardPass = "";
                        this.loadOverview();
                    } else {
                        this.$root.toastError(res.msg);
                    }
                }
            );
        },
        progressClass(current, max) {
            const pct = current / max;
            if (pct >= 0.9) return "bg-danger";
            if (pct >= 0.75) return "bg-warning";
            return "bg-success";
        },
    },
};
</script>

<style scoped>
.shadow-box {
    background: var(--se-surface);
    border: 1px solid var(--se-border);
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.bg-soft-primary {
    background-color: rgba(13, 110, 253, 0.1);
}

.bg-soft-success {
    background-color: rgba(25, 135, 84, 0.1);
}

.bg-soft-info {
    background-color: rgba(13, 202, 240, 0.1);
}

.stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.2;
}

.stat-label {
    font-size: 0.85rem;
    color: var(--se-muted);
}

.search-input {
    width: 250px;
    background-color: var(--se-surface);
    border-color: var(--se-border);
    color: var(--se-text);
}

.modal-backdrop-custom {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(4px);
    z-index: 1050;
}

.modal-box {
    width: 90%;
    max-width: 450px;
    background: var(--se-bg);
}

.progress {
    background-color: var(--se-border);
}
</style>
