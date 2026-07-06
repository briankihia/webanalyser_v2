<template>
    <div>
        <StatusPage v-if="statusPageSlug" :override-slug="statusPageSlug" />
        <LandingPage v-else-if="showLanding" />
    </div>
</template>

<script>
import axios from "axios";
import StatusPage from "./StatusPage.vue";
import LandingPage from "./Landing.vue";

export default {
    components: {
        StatusPage,
        LandingPage,
    },
    data() {
        return {
            statusPageSlug: null,
            showLanding: false,
        };
    },

    watch: {
        // Fires when socket auth completes (page refresh scenario)
        "$root.loggedIn"(loggedIn) {
            if (loggedIn) {
                this.redirectByRole();
            }
        },
    },

    async mounted() {
        // Already logged in (fast path — rare on refresh but handles navigate-back)
        if (this.$root.loggedIn) {
            this.redirectByRole();
            return;
        }

        let res;
        try {
            res = (await axios.get("/api/entry-page")).data;

            if (res.type === "statusPageMatchedDomain") {
                this.statusPageSlug = res.statusPageSlug;
                this.$root.forceStatusPageTheme = true;
            } else if (res.type === "entryPage") {
                // Dev only. For production, the logic is in the server side
                const entryPage = res.entryPage;
                if (entryPage?.startsWith("statusPage-")) {
                    this.$router.push("/status/" + entryPage.replace("statusPage-", ""));
                } else {
                    this.showLanding = true;
                }
            } else if (res.type === "setup-database") {
                this.$router.push("/setup-database");
            } else {
                this.showLanding = true;
            }
        } catch (e) {
            alert("Cannot connect to the backend server. Did you start the backend server? (npm run start-server-dev)");
        }
    },

    methods: {
        redirectByRole() {
            if (this.$root.userRole === "system_admin") {
                this.$router.push("/saas-portal");
            } else {
                this.$router.push("/dashboard");
            }
        },
    },
};
</script>

