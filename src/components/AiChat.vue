<template>
    <div class="ai-chat shadow-box big-padding">
        <div class="ai-eyebrow">◇ Sentinel · AI diagnosis</div>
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
                <font-awesome-icon :icon="q.icon" class="me-2" />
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
                { icon: "search", label: "Explain cause & suggested resolution", question: "What specifically caused this failure and how do I fix it?" },
                { icon: "clock", label: "Analyze recurring patterns & past fixes", question: "Has this happened before? What fixed it last time?" },
                { icon: "sitemap", label: "Calculate blast radius & dependencies", question: "What is the blast radius and downstream dependencies of this service?" },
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

.ai-eyebrow {
    font-family: "JetBrains Mono Variable", ui-monospace, monospace;
    font-size: 0.66rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--se-muted);
    margin-bottom: 12px;
}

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
            background-color: var(--se-brand);
            color: #10160a;
            font-weight: 500;
            border-bottom-right-radius: 2px;
        }
    }

    &.msg-assistant {
        justify-content: flex-start;

        .bubble {
            background-color: var(--se-surface-2);
            color: var(--se-ink);
            border: 1px solid var(--se-border);
            border-bottom-left-radius: 2px;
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
        color: #10160a;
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
