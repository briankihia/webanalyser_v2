<template>
    <div>
        <div v-if="!isAdmin" class="alert alert-warning my-4">
            {{ $t("Only organization administrators can manage the team.") }}
        </div>

        <div v-else>
            <!-- Invite Member Form -->
            <form class="my-4" autocomplete="off" @submit.prevent="inviteMember">
                <h5 class="mb-3">{{ $t("Add Team Member") }}</h5>
                <p class="text-muted small">Create an account for a colleague in your organization.</p>

                <div class="row">
                    <div class="col-md-5 mb-3">
                        <label for="memberName" class="form-label">{{ $t("Username") }}</label>
                        <input
                            id="memberName"
                            v-model="username"
                            type="text"
                            class="form-control"
                            required
                        />
                    </div>
                    <div class="col-md-5 mb-3">
                        <label for="memberPassword" class="form-label">{{ $t("Password") }}</label>
                        <input
                            id="memberPassword"
                            v-model="password"
                            type="password"
                            class="form-control"
                            required
                        />
                    </div>
                    <div class="col-md-2 mb-3 d-flex align-items-end">
                        <button class="btn btn-primary w-100" type="submit" :disabled="processing">
                            {{ processing ? $t("Adding...") : $t("Add") }}
                        </button>
                    </div>
                </div>
            </form>

            <hr />

            <!-- Team Members List -->
            <div class="my-4">
                <h5 class="mb-3">{{ $t("Current Team Members") }}</h5>
                <div v-if="loading" class="text-muted py-2">
                    {{ $t("Loading team members...") }}
                </div>
                <div v-else-if="members.length === 0" class="text-muted py-2">
                    {{ $t("No team members found.") }}
                </div>
                <div v-else class="table-responsive">
                    <table class="table table-striped table-hover align-middle">
                        <thead>
                            <tr>
                                <th>{{ $t("Username") }}</th>
                                <th>{{ $t("Role") }}</th>
                                <th>{{ $t("Status") }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="member in members" :key="member.id">
                                <td>
                                    <strong>{{ member.username }}</strong>
                                </td>
                                <td>
                                    <span :class="roleBadgeClass(member.role)">
                                        {{ member.role }}
                                    </span>
                                </td>
                                <td>
                                    <span class="badge bg-success" v-if="member.active">Active</span>
                                    <span class="badge bg-secondary" v-else>Inactive</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            username: "",
            password: "",
            processing: false,
            loading: true,
            members: [],
        };
    },
    computed: {
        isAdmin() {
            const role = this.$root.userRole;
            return role === "admin" || role === "system_admin";
        },
    },
    watch: {
        "$root.userRole": {
            immediate: true,
            handler(newRole) {
                if (newRole === "admin" || newRole === "system_admin") {
                    this.loadMembers();
                }
            }
        }
    },
    mounted() {
        if (this.isAdmin) {
            this.loadMembers();
        }
    },
    methods: {
        async loadMembers() {
            this.loading = true;
            this.$root.getSocket().emit("getTeamMembers", (res) => {
                this.loading = false;
                if (res.ok) {
                    this.members = res.data;
                } else {
                    this.$root.toastError(res.msg);
                }
            });
        },
        inviteMember() {
            this.processing = true;
            this.$root.getSocket().emit("inviteTeamMember", this.username, this.password, (res) => {
                this.processing = false;
                if (res.ok) {
                    this.$root.toastSuccess("Team member added successfully.");
                    this.username = "";
                    this.password = "";
                    this.loadMembers();
                } else {
                    this.$root.toastError(res.msg);
                }
            });
        },
        roleBadgeClass(role) {
            if (role === "system_admin") {
                return "badge bg-danger";
            } else if (role === "admin") {
                return "badge bg-primary";
            }
            return "badge bg-info text-dark";
        },
    },
};
</script>

<style scoped>
.table th {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--se-muted);
}
</style>
