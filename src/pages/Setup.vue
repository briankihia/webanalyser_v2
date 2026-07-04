<template>
    <div class="setup-shell" data-cy="setup-form">
        <div class="setup-card">
            <div class="setup-brand">
                <svg class="brand-mark" width="30" height="16" viewBox="0 0 40 20" aria-hidden="true">
                    <path d="M2 10 H12 L15 4 L19 17 L22 7 L24 10 H31" fill="none" stroke="#b6ff3a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="33.5" cy="10" r="1.9" fill="#b6ff3a"/>
                </svg>
                Watchtower
            </div>

            <div class="setup-eyebrow">◇ Setup · step 2 of 2</div>
            <h1 class="setup-title">{{ $t("Create your admin account") }}</h1>
            <p class="setup-sub">One admin, full control of your console.</p>

            <form @submit.prevent="submit">
                <div class="setup-field">
                    <label for="language">{{ $t("Language") }}</label>
                    <select id="language" v-model="$root.language" class="form-select">
                        <option v-for="(lang, i) in $i18n.availableLocales" :key="`Lang${i}`" :value="lang">
                            {{ $i18n.messages[lang].languageName }}
                        </option>
                    </select>
                </div>

                <div class="setup-field">
                    <label for="floatingInput">{{ $t("Username") }}</label>
                    <input
                        id="floatingInput"
                        v-model="username"
                        type="text"
                        class="form-control"
                        autocomplete="username"
                        required
                        data-cy="username-input"
                    />
                </div>

                <div class="setup-field">
                    <label for="floatingPassword">{{ $t("Password") }}</label>
                    <input
                        id="floatingPassword"
                        v-model="password"
                        type="password"
                        class="form-control"
                        autocomplete="new-password"
                        required
                        data-cy="password-input"
                    />
                </div>

                <div class="setup-field">
                    <label for="repeat">{{ $t("Repeat Password") }}</label>
                    <input
                        id="repeat"
                        v-model="repeatPassword"
                        type="password"
                        class="form-control"
                        autocomplete="new-password"
                        required
                        data-cy="password-repeat-input"
                    />
                </div>

                <button
                    class="btn btn-primary w-100 setup-submit"
                    type="submit"
                    :disabled="processing"
                    data-cy="submit-setup-form"
                >
                    {{ processing ? "…" : $t("Create") }} →
                </button>
            </form>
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
        };
    },
    watch: {},
    mounted() {
        // TODO: Check if it is a database setup

        this.$root.getSocket().emit("needSetup", (needSetup) => {
            if (!needSetup) {
                this.$router.push("/");
            }
        });
    },
    methods: {
        /**
         * Submit form data for processing
         * @returns {void}
         */
        submit() {
            this.processing = true;

            if (this.password !== this.repeatPassword) {
                this.$root.toastError("PasswordsDoNotMatch");
                this.processing = false;
                return;
            }

            this.$root.getSocket().emit("setup", this.username, this.password, (res) => {
                this.processing = false;
                this.$root.toastRes(res);

                if (res.ok) {
                    this.processing = true;

                    this.$root.login(this.username, this.password, "", () => {
                        this.processing = false;
                        this.$router.push("/");
                    });
                }
            });
        },
    },
};
</script>

<style lang="scss" scoped>
@import "../assets/vars.scss";

.setup-shell {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 16px;
    background: var(--se-bg);
}

.setup-card {
    width: 100%;
    max-width: 440px;
    background: var(--se-surface);
    border: 1px solid var(--se-border);
    border-radius: var(--se-radius);
    padding: 40px 38px;
    box-shadow: var(--se-shadow-lg);
    text-align: left;
}

.setup-brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-family: "Fraunces Variable", georgia, serif;
    font-weight: 600;
    font-size: 20px;
    color: var(--se-ink);
    margin-bottom: 24px;

    .brand-mark {
        filter: drop-shadow(0 0 5px rgba($primary, 0.35));
    }
}

.setup-eyebrow {
    font-family: "JetBrains Mono Variable", ui-monospace, monospace;
    font-size: 0.66rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--se-muted);
    margin-bottom: 12px;
}

.setup-title {
    font-size: clamp(1.9rem, 1.4rem + 1.4vw, 2.4rem);
    margin: 0 0 6px;
}

.setup-sub {
    color: var(--se-muted);
    font-size: 0.92rem;
    margin: 0 0 26px;
}

.setup-field {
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

    .form-control,
    .form-select {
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

.setup-submit {
    padding: 13px;
    border-radius: 12px;
    font-size: 0.95rem;
    margin-top: 10px;
}
</style>
