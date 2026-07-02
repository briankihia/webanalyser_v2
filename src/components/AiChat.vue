<template>
    <div class="ai-chat shadow-box big-padding">
        <h4 class="mb-3">
            <font-awesome-icon icon="robot" class="me-2" />
            {{ $t("Ask Sentinel AI") }}
        </h4>

        <div ref="transcript" class="transcript mb-3">
            <p v-if="messages.length === 0" class="text-muted hint">
                Ask about this monitor's history — e.g. "Why did it fail?" or "Has this happened before?"
            </p>

            <div
                v-for="(m, index) in messages"
                :key="index"
                class="msg-row"
                :class="m.role === 'user' ? 'msg-user' : 'msg-assistant'"
            >
                <!-- eslint-disable-next-line vue/no-v-html -->
                <div v-if="m.markdown" class="bubble markdown" v-html="renderMarkdown(m.content)"></div>
                <div v-else class="bubble">{{ m.content }}</div>
            </div>

            <div v-if="loading" class="msg-row msg-assistant">
                <div class="bubble text-muted">Sentinel is thinking…</div>
            </div>
        </div>

        <div v-if="messages.length === 0" class="suggestions mb-3">
            <button
                v-for="(q, i) in suggestions"
                :key="i"
                type="button"
                class="suggestion-chip"
                :disabled="loading"
                @click="ask(q.question)"
            >
                {{ q.label }}
            </button>
        </div>

        <form class="input-row" @submit.prevent="send">
            <input
                v-model="input"
                type="text"
                class="form-control"
                :placeholder="'Ask about ' + (monitor ? monitor.name : 'this monitor') + '…'"
                :disabled="loading"
            />
            <button type="submit" class="btn btn-primary" :disabled="loading || !input.trim()">
                <font-awesome-icon icon="paper-plane" />
            </button>
        </form>

        <button
            type="button"
            class="btn btn-outline-primary btn-sm mt-2"
            :disabled="loading"
            @click="generateRunbook"
        >
            <font-awesome-icon icon="clipboard-list" class="me-1" />
            {{ $t("Generate Runbook") }}
        </button>
    </div>
</template>

<script>
import { marked } from "marked";
import DOMPurify from "dompurify";

export default {
    props: {
        monitor: {
            type: Object,
            required: true,
        },
    },
    data() {
        return {
            messages: [],
            input: "",
            loading: false,
            suggestions: [
                { label: "🔍 Explain cause & suggested resolution", question: "What specifically caused this failure and how do I fix it?" },
                { label: "📅 Analyze recurring patterns & past fixes", question: "Has this happened before? What fixed it last time?" },
                { label: "🌐 Calculate blast radius & dependencies", question: "What is the blast radius and downstream dependencies of this service?" },
            ],
        };
    },
    methods: {
        ask(question) {
            if (this.loading) {
                return;
            }
            this.input = question;
            this.send();
        },
        send() {
            const question = this.input.trim();
            if (!question || this.loading) {
                return;
            }

            this.messages.push({ role: "user", content: question });
            this.input = "";
            this.loading = true;
            this.scrollToBottom();

            // Send the full transcript so the model has conversation memory.
            const payload = this.messages.map((m) => ({ role: m.role, content: m.content }));

            this.$root.getSocket().emit("askAiChat", this.monitor.id, payload, (res) => {
                this.loading = false;
                if (res.ok) {
                    this.messages.push({ role: "assistant", content: res.reply });
                } else {
                    this.messages.push({
                        role: "assistant",
                        content: `⚠️ ${res.msg || "Something went wrong."}`,
                    });
                }
                this.scrollToBottom();
            });
        },
        generateRunbook() {
            if (this.loading) {
                return;
            }

            this.messages.push({ role: "user", content: "Generate a resolution runbook." });
            this.loading = true;
            this.scrollToBottom();

            this.$root.getSocket().emit("generateRunbook", this.monitor.id, (res) => {
                this.loading = false;
                if (res.ok) {
                    this.messages.push({ role: "assistant", content: res.runbook, markdown: true });
                } else {
                    this.messages.push({
                        role: "assistant",
                        content: `⚠️ ${res.msg || "Something went wrong."}`,
                    });
                }
                this.scrollToBottom();
            });
        },
        renderMarkdown(text) {
            return DOMPurify.sanitize(marked.parse(text ?? ""));
        },
        scrollToBottom() {
            this.$nextTick(() => {
                const el = this.$refs.transcript;
                if (el) {
                    el.scrollTop = el.scrollHeight;
                }
            });
        },
    },
};
</script>

<style lang="scss" scoped>
@import "../assets/vars.scss";

.transcript {
    max-height: 360px;
    overflow-y: auto;
    padding: 5px;

    .hint {
        font-size: 0.9em;
    }
}

.msg-row {
    display: flex;
    margin-bottom: 8px;

    &.msg-user {
        justify-content: flex-end;

        .bubble {
            background-color: $primary;
            color: white;
            border-bottom-right-radius: 2px;
        }
    }

    &.msg-assistant {
        justify-content: flex-start;

        .bubble {
            background-color: $highlight-white;
            border-bottom-left-radius: 2px;

            .dark & {
                background-color: $dark-bg2;
            }
        }
    }
}

.bubble {
    max-width: 80%;
    padding: 8px 12px;
    border-radius: 12px;
    white-space: pre-wrap;
    word-break: break-word;
    line-height: 1.4;

    // Rendered runbook markdown should not use the pre-wrap whitespace rule.
    &.markdown {
        white-space: normal;
        max-width: 95%;

        :deep(p) {
            margin-bottom: 0.5rem;
        }

        :deep(ol),
        :deep(ul) {
            margin-bottom: 0.5rem;
            padding-left: 1.25rem;
        }

        :deep(:last-child) {
            margin-bottom: 0;
        }
    }
}

.input-row {
    display: flex;
    gap: 8px;
}

.suggestions {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.suggestion-chip {
    background-color: rgba($primary, 0.08);
    border: 1px solid rgba($primary, 0.3);
    color: darken($primary, 25%);
    border-radius: 8px;
    padding: 8px 12px;
    font-size: 0.85rem;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease-in-out;

    &:hover:not(:disabled) {
        background-color: $primary;
        color: white;
        transform: translateY(-1px);
    }

    &:disabled {
        opacity: 0.5;
        cursor: default;
    }

    .dark & {
        color: $primary;
        background-color: rgba($primary, 0.1);

        &:hover:not(:disabled) {
            color: $dark-font-color2;
        }
    }
}
</style>
