<template>
    <div v-if="show" class="setup-shell">
        <div class="setup-card">
            <div class="setup-brand">
                <svg class="brand-mark" width="30" height="16" viewBox="0 0 40 20" aria-hidden="true">
                    <path d="M2 10 H12 L15 4 L19 17 L22 7 L24 10 H31" fill="none" stroke="#b6ff3a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="33.5" cy="10" r="1.9" fill="#b6ff3a"/>
                </svg>
                Watchtower
            </div>

            <!-- Running setup state -->
            <template v-if="info.runningSetup">
                <div class="setup-eyebrow">◇ Setup · working</div>
                <h1 class="setup-title">Setting things up</h1>
                <div class="setup-running">
                    <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    <span>{{ $t("settingUpDatabaseMSG") }}</span>
                </div>
            </template>

            <template v-else>
                <div class="setup-eyebrow">◇ Setup · step 1 of 2</div>
                <h1 class="setup-title">Choose your database</h1>
                <p class="setup-sub">{{ $t("setupDatabaseChooseDatabase") }}</p>

                <form @submit.prevent="submit">
                    <div class="setup-field">
                        <label for="language">{{ $t("Language") }}</label>
                        <select id="language" v-model="$root.language" class="form-select">
                            <option v-for="(lang, i) in $i18n.availableLocales" :key="`Lang${i}`" :value="lang">
                                {{ $i18n.messages[lang].languageName }}
                            </option>
                        </select>
                    </div>

                    <div class="db-options">
                        <input id="btnradio1" v-model="dbConfig.type" type="radio" class="btn-check" autocomplete="off" value="sqlite" />
                        <label class="db-option" for="btnradio1">
                            <span class="db-check"></span>
                            <span class="db-body">
                                <span class="db-name">SQLite <span class="db-tag">recommended</span></span>
                                <span class="db-desc">{{ $t("setupDatabaseSQLite") }}</span>
                            </span>
                        </label>

                        <template v-if="info.isEnabledEmbeddedMariaDB">
                            <input id="btnradio3" v-model="dbConfig.type" type="radio" class="btn-check" autocomplete="off" value="embedded-mariadb" />
                            <label class="db-option" for="btnradio3">
                                <span class="db-check"></span>
                                <span class="db-body">
                                    <span class="db-name">Embedded MariaDB</span>
                                    <span class="db-desc">{{ $t("setupDatabaseEmbeddedMariaDB") }}</span>
                                </span>
                            </label>
                        </template>

                        <input id="btnradio2" v-model="dbConfig.type" type="radio" class="btn-check" autocomplete="off" value="mariadb" />
                        <label class="db-option" for="btnradio2">
                            <span class="db-check"></span>
                            <span class="db-body">
                                <span class="db-name">MariaDB / MySQL</span>
                                <span class="db-desc">{{ $t("setupDatabaseMariaDB") }}</span>
                            </span>
                        </label>
                    </div>

                    <template v-if="dbConfig.type === 'mariadb'">
                        <div class="db-fields">
                            <template v-if="!isProvidedMariaDBSocket">
                                <div class="setup-field">
                                    <label for="mdb-host">{{ $t("Hostname") }}</label>
                                    <input id="mdb-host" v-model="dbConfig.hostname" type="text" class="form-control" required />
                                </div>
                                <div class="setup-field">
                                    <label for="mdb-port">{{ $t("Port") }}</label>
                                    <input id="mdb-port" v-model="dbConfig.port" type="text" class="form-control" required />
                                </div>
                            </template>

                            <div v-if="isProvidedMariaDBSocket" class="setup-help text-start">
                                <i18n-t keypath="mariadbSocketPathDetectedHelptext" tag="div">
                                    <code>UPTIME_KUMA_DB_SOCKET</code>
                                </i18n-t>
                            </div>

                            <div class="setup-field">
                                <label for="mdb-user">{{ $t("Username") }}</label>
                                <input id="mdb-user" v-model="dbConfig.username" type="text" class="form-control" required />
                            </div>
                            <div class="setup-field">
                                <label for="mdb-pass">{{ $t("Password") }}</label>
                                <input id="mdb-pass" v-model="dbConfig.password" type="password" class="form-control" required />
                            </div>
                            <div class="setup-field">
                                <label for="mdb-name">{{ $t("dbName") }}</label>
                                <input id="mdb-name" v-model="dbConfig.dbName" type="text" class="form-control" required />
                            </div>

                            <label class="db-switch">
                                <input id="sslCheck" v-model="dbConfig.ssl" type="checkbox" role="switch" class="form-check-input" />
                                <span>{{ $t("enableSSL") }} <span class="db-optional">({{ $t("Optional") }})</span></span>
                            </label>
                            <div class="setup-help text-start">{{ $t("mariadbUseSSLHelptext") }}</div>

                            <div v-if="dbConfig.ssl" class="setup-field">
                                <label for="caInput">{{ $t("mariadbCaCertificateLabel") }}</label>
                                <textarea id="caInput" v-model="dbConfig.ca" class="form-control" placeholder="-----BEGIN CERTIFICATE-----" style="height: 120px"></textarea>
                                <div class="setup-help text-start">{{ $t("mariadbCaCertificateHelptext") }}</div>
                            </div>
                        </div>
                    </template>

                    <button class="btn btn-primary w-100 setup-submit" type="submit" :disabled="disabledButton">
                        {{ $t("Next") }} →
                    </button>
                </form>
            </template>
        </div>
    </div>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";
import { sleep } from "../util.ts";
const toast = useToast();

export default {
    data() {
        return {
            show: false,
            dbConfig: {
                type: undefined,
                port: 3306,
                hostname: "",
                username: "",
                password: "",
                dbName: "kuma",
                ssl: false,
                ca: "",
            },
            info: {
                needSetup: false,
                runningSetup: false,
                isEnabledEmbeddedMariaDB: false,
            },
        };
    },
    computed: {
        disabledButton() {
            return this.dbConfig.type === undefined || this.info.runningSetup;
        },
        isProvidedMariaDBSocket() {
            return this.info.isEnabledMariaDBSocket;
        },
    },
    async mounted() {
        let res = await axios.get("/setup-database-info");
        this.info = res.data;

        if (this.info && this.info.needSetup === false) {
            location.href = "/setup";
        } else {
            this.show = true;
        }
    },
    methods: {
        async submit() {
            this.info.runningSetup = true;

            try {
                await axios.post("/setup-database", {
                    dbConfig: this.dbConfig,
                });
                await sleep(2000);
                await this.goToMainServerWhenReady();
            } catch (e) {
                toast.error(e.response.data);
            } finally {
                this.info.runningSetup = false;
            }
        },

        async goToMainServerWhenReady() {
            try {
                console.log("Trying...");
                let res = await axios.get("/setup-database-info");
                if (res.data && res.data.needSetup === false) {
                    this.show = false;
                    location.href = "/setup";
                } else {
                    if (res.data) {
                        this.info = res.data;
                    }
                    throw new Error("not ready");
                }
            } catch (e) {
                console.log("Not ready yet");
                await sleep(2000);
                await this.goToMainServerWhenReady();
            }
        },

        test() {
            this.$root.toastError("not implemented");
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
    max-width: 480px;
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
    font-size: clamp(1.9rem, 1.4rem + 1.4vw, 2.5rem);
    margin: 0 0 6px;
}

.setup-sub {
    color: var(--se-muted);
    font-size: 0.92rem;
    line-height: 1.55;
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

/* Database option cards */
.db-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 22px 0 4px;
}

.db-option {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 16px 18px;
    border: 1px solid var(--se-border);
    border-radius: 14px;
    background: var(--se-surface-2);
    cursor: pointer;
    transition: border-color 0.2s ease, background 0.2s ease, transform 0.15s ease;

    &:hover {
        border-color: rgba($primary, 0.5);
        transform: translateY(-1px);
    }

    .db-check {
        margin-top: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid var(--se-muted);
        flex-shrink: 0;
        transition: all 0.2s ease;
        position: relative;
    }

    .db-name {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: "Fraunces Variable", georgia, serif;
        font-size: 1.15rem;
        font-weight: 600;
        color: var(--se-ink);
    }

    .db-tag {
        font-family: "JetBrains Mono Variable", ui-monospace, monospace;
        font-size: 0.58rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--se-brand);
        border: 1px solid rgba($primary, 0.4);
        border-radius: 5px;
        padding: 2px 6px;
    }

    .db-desc {
        display: block;
        margin-top: 4px;
        font-size: 0.82rem;
        line-height: 1.5;
        color: var(--se-muted);
    }
}

// Selected state (the hidden radio is the previous sibling of the label)
.btn-check:checked + .db-option {
    border-color: var(--se-brand);
    background: rgba($primary, 0.06);

    .db-check {
        border-color: var(--se-brand);
        background: var(--se-brand);
        box-shadow: inset 0 0 0 3px var(--se-surface-2);
    }
}

.db-fields {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid var(--se-border);
}

.db-switch {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9rem;
    color: var(--se-ink);
    margin: 6px 0 4px;
    cursor: pointer;

    .db-optional {
        color: var(--se-muted);
        font-size: 0.85em;
    }
}

.setup-help {
    font-size: 0.78rem;
    color: var(--se-muted);
    line-height: 1.5;
    margin-bottom: 8px;

    code {
        color: var(--se-brand);
    }
}

.setup-submit {
    padding: 13px;
    border-radius: 12px;
    font-size: 0.95rem;
    margin-top: 26px;
}

.setup-running {
    display: flex;
    align-items: center;
    gap: 14px;
    color: var(--se-ink);
    font-size: 0.95rem;
    margin-top: 20px;

    .spinner-border {
        color: var(--se-brand);
    }
}
</style>
