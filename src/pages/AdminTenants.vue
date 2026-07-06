<template>
    <div class="container my-4">
        <div v-if="!isSystemAdmin" class="alert alert-danger">
            {{ $t("Access denied. Only system administrators can access this panel.") }}
        </div>

        <div v-else>
            <div class="row">
                <div class="col-md-8 mx-auto">
                    <!-- Heading -->
                    <div class="mb-4">
                        <h1 class="mb-1">{{ $t("Onboard New Tenant") }}</h1>
                        <p class="text-muted">Create a new organization workspace and configure its primary administrator account.</p>
                    </div>

                    <!-- Onboarding Form -->
                    <div class="shadow-box p-4 mb-4">
                        <form autocomplete="off" @submit.prevent="onboard">
                            <h4 class="mb-3">Organization Details</h4>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label for="tenantName" class="form-label">Organization Name</label>
                                    <input
                                        id="tenantName"
                                        v-model="tenantName"
                                        type="text"
                                        class="form-control"
                                        placeholder="e.g. Acme Corporation"
                                        required
                                    />
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label for="tenantSlug" class="form-label">Organization URL Slug</label>
                                    <input
                                        id="tenantSlug"
                                        v-model="tenantSlug"
                                        type="text"
                                        class="form-control"
                                        placeholder="e.g. acme"
                                        required
                                    />
                                    <div class="form-text small">Used for routing: /status/:slug/:statusPage</div>
                                </div>
                            </div>

                            <hr class="my-4" />

                            <h4 class="mb-3">Primary Admin Account</h4>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label for="adminUsername" class="form-label">Admin Username</label>
                                    <input
                                        id="adminUsername"
                                        v-model="adminUsername"
                                        type="text"
                                        class="form-control"
                                        placeholder="e.g. admin"
                                        required
                                    />
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label for="adminPassword" class="form-label">Admin Password</label>
                                    <input
                                        id="adminPassword"
                                        v-model="adminPassword"
                                        type="password"
                                        class="form-control"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>

                            <div class="mt-4 text-end">
                                <button class="btn btn-primary px-4 py-2" type="submit" :disabled="processing">
                                    {{ processing ? "Onboarding..." : "Onboard Organization" }} →
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            tenantName: "",
            tenantSlug: "",
            adminUsername: "",
            adminPassword: "",
            processing: false,
        };
    },
    computed: {
        isSystemAdmin() {
            return this.$root.userRole === "system_admin";
        },
    },
    methods: {
        onboard() {
            this.processing = true;
            this.$root.getSocket().emit(
                "onboardTenant",
                this.tenantName,
                this.tenantSlug,
                this.adminUsername,
                this.adminPassword,
                (res) => {
                    this.processing = false;
                    if (res.ok) {
                        this.$root.toastSuccess("Organization onboarded successfully!");
                        this.tenantName = "";
                        this.tenantSlug = "";
                        this.adminUsername = "";
                        this.adminPassword = "";
                    } else {
                        this.$root.toastError(res.msg);
                    }
                }
            );
        },
    },
};
</script>

<style scoped>
.shadow-box {
    background: var(--se-surface);
    border: 1px solid var(--se-border);
    border-radius: 16px;
}
</style>
