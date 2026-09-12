<template>
    <div class="auth-shell">
        <div class="auth-card">
            <div class="auth-brand"><span class="auth-dot"></span> Watchtower</div>
            <svg class="auth-ecg" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
                <polyline points="0,20 96,20 106,20 114,5 124,35 132,20 176,20 184,10 192,30 200,20 300,20" />
            </svg>

            <h1 class="auth-title">Create your account</h1>
            <p class="auth-sub">Set up your workspace and start monitoring.</p>

            <form @submit.prevent="submit">
                <div class="auth-field">
                    <label for="su-tenant">Organization URL (slug)</label>
                    <input id="su-tenant" v-model="tenantSlug" type="text" class="form-control" placeholder="e.g. my-company" required />
                </div>

                <div class="auth-field">
                    <label for="su-username">{{ $t("Username") }}</label>
                    <input id="su-username" v-model="username" type="text" class="form-control" autocomplete="username" required />
                </div>

                <div class="auth-field">
                    <label for="su-password">{{ $t("Password") }}</label>
                    <input id="su-password" v-model="password" type="password" class="form-control" autocomplete="new-password" required />
                </div>

                <div class="auth-field">
                    <label for="su-repeat">{{ $t("Repeat Password") }}</label>
                    <input id="su-repeat" v-model="repeatPassword" type="password" class="form-control" autocomplete="new-password" required />
                </div>

                <button class="btn btn-primary w-100 auth-submit" type="submit" :disabled="processing">
                    {{ processing ? "…" : $t("Create account") }}
                </button>

                <p class="auth-terms-disclaimer">
                    By signing up, you agree to the
                    <a href="https://easeyard.mintlify.site/legal/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</a>
                    and
                    <a href="https://easeyard.mintlify.site/legal/privacy-policy-and-dpa" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
                </p>
            </form>

            <div class="auth-alt">
                {{ $t("Already have an account?") }}
                <router-link to="/dashboard">{{ $t("Sign in") }} →</router-link>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            processing: false,
            username: "",
            password: "",
            repeatPassword: "",
            tenantSlug: "",
        };
    },

    mounted() {
        document.title += " - Sign up";
    },

    unmounted() {
        document.title = document.title.replace(" - Sign up", "");
    },

    methods: {
        submit() {
            if (this.password !== this.repeatPassword) {
                this.$root.toastError("Passwords do not match.");
                return;
            }
            this.processing = true;
            this.$root.getSocket().emit("signup", this.username, this.password, this.tenantSlug, (res) => {
                if (res && res.ok) {
                    this.$root.toastSuccess(res.msg || "Account created successfully.");
                    // Auto sign-in and enter the console.
                    this.$root.login(this.username, this.password, "", () => {
                        this.processing = false;
                        this.$router.push("/dashboard");
                    });
                } else {
                    this.processing = false;
                    this.$root.toastError((res && res.msg) || "Could not create account.");
                }
            });
        },
    },
};
</script>

<style lang="scss" scoped>
@import "../assets/vars.scss";

.auth-shell {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 16px;
    background: var(--se-bg);
}

.auth-card {
    width: 100%;
    max-width: 400px;
    background: var(--se-surface);
    border: 1px solid var(--se-border);
    border-radius: var(--se-radius);
    padding: 36px 34px;
    box-shadow: var(--se-shadow-lg);
    text-align: left;
}

.auth-brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-family: "Fraunces Variable", georgia, serif;
    font-weight: 600;
    font-size: 20px;
    color: var(--se-ink);
    margin-bottom: 20px;
}

.auth-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--se-brand);
    box-shadow: 0 0 0 4px rgba($primary, 0.16);
}

.auth-ecg {
    width: 100%;
    height: 34px;
    display: block;
    margin-bottom: 24px;

    polyline {
        fill: none;
        stroke: var(--se-brand);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
        opacity: 0.85;
    }
}

.auth-title {
    font-size: clamp(1.8rem, 1.4rem + 1vw, 2.2rem);
    margin: 0 0 4px;
}

.auth-sub {
    color: var(--se-muted);
    font-size: 0.9rem;
    margin: 0 0 26px;
}

.auth-note {
    color: var(--se-muted);
    font-size: 0.92rem;
    line-height: 1.6;

    a {
        color: var(--se-brand);
        font-weight: 600;
        text-decoration: none;
    }
}

.auth-field {
    margin-bottom: 16px;

    label {
        display: block;
        font-family: "JetBrains Mono Variable", ui-monospace, monospace;
        font-size: 0.66rem;
        letter-spacing: 0.13em;
        text-transform: uppercase;
        color: var(--se-muted);
        margin-bottom: 7px;
    }

    .form-control {
        border-radius: 12px;
        padding: 12px 14px;
        background: var(--se-surface-2);
        border: 1px solid var(--se-border);
        color: var(--se-ink);

        &:focus {
            border-color: var(--se-brand);
            box-shadow: var(--se-ring);
        }
    }
}

.auth-submit {
    padding: 12px;
    border-radius: 12px;
    font-size: 0.95rem;
    margin-top: 6px;
}

.auth-terms-disclaimer {
    margin-top: 14px;
    margin-bottom: 0;
    font-size: 0.78rem;
    color: var(--se-muted);
    text-align: center;
    line-height: 1.4;

    a {
        color: var(--se-brand);
        text-decoration: underline;
    }
}

.auth-alt {
    margin-top: 24px;
    font-size: 0.85rem;
    color: var(--se-muted);
    text-align: center;

    a {
        color: var(--se-brand);
        font-weight: 600;
        text-decoration: none;
    }
}
</style>
