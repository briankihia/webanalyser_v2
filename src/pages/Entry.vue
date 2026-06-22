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
    async mounted() {
        if (this.$root.loggedIn) {
            this.$router.push("/dashboard");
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
};
</script>
