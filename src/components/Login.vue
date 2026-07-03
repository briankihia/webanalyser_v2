<template>
    <div class="auth-shell">
        <div class="auth-card">
            <div class="auth-brand"><span class="auth-dot"></span> syncEngines</div>
            <svg class="auth-ecg" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
                <polyline points="0,20 96,20 106,20 114,5 124,35 132,20 176,20 184,10 192,30 200,20 300,20" />
            </svg>

            <h1 class="auth-title">Welcome back</h1>
            <p class="auth-sub">Sign in to your console.</p>

            <form @submit.prevent="submit">
                <div v-if="!tokenRequired" class="auth-field">
                    <label for="floatingInput">{{ $t("Username") }}</label>
                    <input
                        id="floatingInput"
                        v-model="username"
                        type="text"
                        class="form-control"
                        autocomplete="username"
                        required
                    />
                </div>

                <div v-if="!tokenRequired" class="auth-field">
                    <label for="floatingPassword">{{ $t("Password") }}</label>
                    <input
                        id="floatingPassword"
                        v-model="password"
                        type="password"
                        class="form-control"
                        autocomplete="current-password"
                        required
                    />
                </div>

                <div v-if="tokenRequired" class="auth-field">
                    <label for="otp">{{ $t("Token") }}</label>
                    <input
                        id="otp"
                        ref="otpInput"
                        v-model="token"
                        type="text"
                        maxlength="6"
                        class="form-control"
                        autocomplete="one-time-code"
                        required
                    />
                </div>

                <div class="auth-row">
                    <label class="auth-remember">
                        <input id="remember" v-model="$root.remember" type="checkbox" class="form-check-input" />
                        {{ $t("Remember me") }}
                    </label>
                </div>

                <button class="btn btn-primary w-100 auth-submit" type="submit" :disabled="processing">
                    {{ processing ? "…" : $t("Login") }}
                </button>

                <div v-if="res && !res.ok" class="alert alert-danger mt-3" role="alert">
                    {{ $t(res.msg) }}
                </div>
            </form>

            <div class="auth-alt">
                {{ $t("New to syncEngines?") }}
                <router-link to="/signup">{{ $t("Create an account") }} →</router-link>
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
            token: "",
            res: null,
            tokenRequired: false,
        };
    },

    watch: {
        tokenRequired(newVal) {
            if (newVal) {
                this.$nextTick(() => {
                    this.$refs.otpInput?.focus();
                });
            }
        },
    },

    mounted() {
        document.title += " - Login";
    },

    unmounted() {
        document.title = document.title.replace(" - Login", "");
    },

    methods: {
        /**
         * Submit the user details and attempt to log in
         * @returns {void}
         */
        submit() {
            this.processing = true;

            this.$root.login(this.username, this.password, this.token, (res) => {
                this.processing = false;

                if (res.tokenRequired) {
                    this.tokenRequired = true;
                } else {
                    this.res = res;
                }
            });
        },
    },
};
</script>

<style lang="scss" scoped>
@import "../assets/vars.scss";

.auth-shell {
    min-height: 72vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 16px;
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

.auth-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 6px 0 22px;
}

.auth-remember {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    color: var(--se-muted);
    margin: 0;
    cursor: pointer;
}

.auth-submit {
    padding: 12px;
    border-radius: 12px;
    font-size: 0.95rem;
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
