<template>
    <transition name="slide-fade" appear>
        <div v-if="monitor">
            <router-link v-if="group !== ''" :to="monitorURL(monitor.parent)">
                {{ group }}
            </router-link>
            <h1>
                {{ monitor.name }}
                <div class="monitor-id">
                    <div class="hash">#</div>
                    <div>{{ monitor.id }}</div>
                </div>
            </h1>
            <!-- eslint-disable-next-line vue/no-v-html-->
            <p v-if="monitor.description" v-html="descriptionHTML"></p>
            <div class="d-flex">
                <div class="tags">
                    <Tag v-for="tag in monitor.tags" :key="tag.id" :item="tag" :size="'sm'" />
                </div>
            </div>
            <p class="url">
                <a
                    v-if="
                        monitor.type === 'http' ||
                        monitor.type === 'keyword' ||
                        monitor.type === 'json-query' ||
                        monitor.type === 'real-browser' ||
                        monitor.type === 'websocket-upgrade'
                    "
                    :href="monitor.url"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {{ filterPassword(monitor.url) }}
                </a>
                <span v-if="monitor.type === 'port'">TCP Port {{ monitor.hostname }}:{{ monitor.port }}</span>
                <span v-if="monitor.type === 'ping'">Ping: {{ monitor.hostname }}</span>
                <span v-if="monitor.type === 'globalping'">
                    <a v-if="monitor.subtype === 'http'" :href="monitor.url" target="_blank" rel="noopener noreferrer">
                        {{ filterPassword(monitor.url) }}
                    </a>
                    <span v-if="monitor.hostname">{{ monitor.hostname }}</span>
                    <br />
                    <span>{{ $t("Location") }}:</span>
                    <span class="keyword">{{ monitor.location }}</span>
                    <br />
                    <span v-if="monitor.subtype === 'dns'">
                        [{{ monitor.dns_resolve_type }}]
                        <br />
                        <span>{{ $t("Last Result") }}:</span>
                        <span class="keyword">{{ monitor.dns_last_result }}</span>
                    </span>
                </span>
                <span v-if="monitor.type === 'keyword'">
                    <br />
                    <span>{{ $t("Keyword") }}:</span>
                    <span class="keyword">{{ monitor.keyword }}</span>
                    <span v-if="monitor.invertKeyword" alt="Inverted keyword" class="keyword-inverted">↧</span>
                </span>
                <span v-if="monitor.type === 'json-query'">
                    <br />
                    <span>{{ $t("Json Query") }}:</span>
                    <span class="keyword">{{ monitor.jsonPath }}</span>
                    <br />
                    <span>{{ $t("Expected Value") }}:</span>
                    <span class="keyword">{{ monitor.expectedValue }}</span>
                </span>
                <span v-if="monitor.type === 'dns'">
                    [{{ monitor.dns_resolve_type }}] {{ monitor.hostname }}
                    <br />
                    <span>{{ $t("Last Result") }}:</span>
                    <span class="keyword">{{ monitor.dns_last_result }}</span>
                </span>
                <span v-if="monitor.type === 'docker'">Docker container: {{ monitor.docker_container }}</span>
                <span v-if="monitor.type === 'gamedig'">
                    Gamedig - {{ monitor.game }}: {{ monitor.hostname }}:{{ monitor.port }}
                </span>
                <span v-if="monitor.type === 'grpc-keyword'">
                    gRPC - {{ filterPassword(monitor.grpcUrl) }}
                    <br />
                    <span>{{ $t("Keyword") }}:</span>
                    <span class="keyword">{{ monitor.keyword }}</span>
                </span>
                <span v-if="monitor.type === 'mongodb'">{{ filterPassword(monitor.databaseConnectionString) }}</span>
                <span v-if="monitor.type === 'mqtt'">
                    MQTT: {{ monitor.hostname }}:{{ monitor.port }}/{{ monitor.mqttTopic }}
                </span>
                <span v-if="monitor.type === 'mysql'">{{ filterPassword(monitor.databaseConnectionString) }}</span>
                <span v-if="monitor.type === 'oracledb'">
                    {{
                        $t("oracledbConnectionString", {
                            connectionString: filterPassword(monitor.databaseConnectionString),
                        })
                    }}
                </span>
                <span v-if="monitor.type === 'postgres'">{{ filterPassword(monitor.databaseConnectionString) }}</span>
                <span v-if="monitor.type === 'push'">
                    Push:
                    <a :href="pushURL" target="_blank" rel="noopener noreferrer">{{ pushURL }}</a>
                </span>
                <span v-if="monitor.type === 'radius'">Radius: {{ filterPassword(monitor.hostname) }}</span>
                <span v-if="monitor.type === 'redis'">{{ filterPassword(monitor.databaseConnectionString) }}</span>
                <span v-if="monitor.type === 'sqlserver'">
                    SQL Server: {{ filterPassword(monitor.databaseConnectionString) }}
                </span>
                <span v-if="monitor.type === 'steam'">
                    Steam Game Server: {{ monitor.hostname }}:{{ monitor.port }}
                </span>
                
                <span v-if="monitor.type === 'real-browser'">
                    <br />
                    <span>{{ $t("Browser Steps") }}:</span>
                    <ul v-if="monitor.browser_steps && monitor.browser_steps.length > 0" class="list-unstyled ms-3 my-1">
                        <li v-for="(step, index) in monitor.browser_steps" :key="index" class="text-secondary small">
                            {{ index + 1 }}. <strong>{{ step.type }}</strong>
                            <span v-if="step.selector"> (<code>{{ step.selector }}</code>)</span>
                            <span v-if="step.value"> - "{{ step.value }}"</span>
                        </li>
                    </ul>
                    <span v-else class="text-secondary small ms-1">{{ $t("None") }}</span>
                </span>
            </p>

            <div class="functions">
                <div class="btn-group" role="group">
                    <button v-if="monitor.active" class="btn btn-normal" @click="pauseDialog">
                        <font-awesome-icon icon="pause" />
                        {{ $t("Pause") }}
                    </button>
                    <button
                        v-if="!monitor.active"
                        class="btn btn-primary"
                        :disabled="monitor.forceInactive"
                        @click="resumeMonitor"
                    >
                        <font-awesome-icon icon="play" />
                        {{ $t("Resume") }}
                    </button>
                    <router-link :to="'/edit/' + monitor.id" class="btn btn-normal">
                        <font-awesome-icon icon="edit" />
                        {{ $t("Edit") }}
                    </router-link>
                    <router-link :to="'/clone/' + monitor.id" class="btn btn-normal">
                        <font-awesome-icon icon="clone" />
                        {{ $t("Clone") }}
                    </router-link>
                    <button class="btn btn-normal text-danger" @click="deleteDialog">
                        <font-awesome-icon icon="trash" />
                        {{ $t("Delete") }}
                    </button>
                </div>
            </div>

            <div class="shadow-box">
                <div class="row">
                    <div class="col-md-8">
                        <HeartbeatBar :monitor-id="monitor.id" />
                        <span class="word">
                            {{ $t("checkEverySecond", [monitor.interval]) }} ({{
                                secondsToHumanReadableFormat(monitor.interval)
                            }})
                        </span>
                    </div>
                    <div class="col-md-4 text-center">
                        <span
                            class="badge rounded-pill"
                            :class="'bg-' + status.color"
                            style="font-size: 30px"
                            data-testid="monitor-status"
                        >
                            {{ status.text }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- AI Root Cause Chat -->
            <AiChat :monitor="monitor" />

            <!-- Push Examples -->
            <div v-if="monitor.type === 'push'" class="shadow-box big-padding">
                <a href="#" @click="pushMonitor.showPushExamples = !pushMonitor.showPushExamples">
                    {{ $t("pushViewCode") }}
                </a>

                <transition name="slide-fade" appear>
                    <div v-if="pushMonitor.showPushExamples" class="mt-3">
                        <select id="push-current-example" v-model="pushMonitor.currentExample" class="form-select">
                            <optgroup :label="$t('programmingLanguages')">
                                <option value="csharp">C#</option>
                                <option value="go">Go</option>
                                <option value="java">Java</option>
                                <option value="javascript-fetch">JavaScript (fetch)</option>
                                <option value="php">PHP</option>
                                <option value="python">Python</option>
                                <option value="typescript-fetch">TypeScript (fetch)</option>
                            </optgroup>
                            <optgroup :label="$t('pushOthers')">
                                <option value="bash-curl">Bash (curl)</option>
                                <option value="powershell">PowerShell</option>
                                <option value="docker">Docker</option>
                            </optgroup>
                        </select>

                        <prism-editor
                            v-model="pushMonitor.code"
                            class="css-editor mt-3"
                            :highlight="pushExampleHighlighter"
                            line-numbers
                            readonly
                        ></prism-editor>
                    </div>
                </transition>
            </div>

            <!-- Tabs Navigation -->
            <div class="kuma-tabs d-flex gap-3 mb-4 mt-4 border-bottom border-secondary pb-2">
                <button type="button" class="btn-tab" :class="{ 'active': currentTab === 'stats' }" @click="currentTab = 'stats'">
                    <font-awesome-icon icon="tachometer-alt" class="me-2" />
                    <span>Analytics & Stats</span>
                </button>
                <button type="button" class="btn-tab" :class="{ 'active': currentTab === 'incidents' }" @click="currentTab = 'incidents'">
                    <font-awesome-icon icon="exclamation-circle" class="me-2" />
                    <span>Incidents & AI Diagnosis</span>
                    <span v-if="importantHeartBeatListLength > 0" class="badge rounded-pill bg-danger ms-2">{{ importantHeartBeatListLength }}</span>
                </button>
            </div>

            <!-- Tab 1: Stats & Analytics -->
            <div v-show="currentTab === 'stats'">
                <!-- Stats -->
                <div class="shadow-box big-padding text-center stats">
                    <div class="row">
                        <div
                            v-if="monitor.type !== 'group'"
                            class="col-12 col-sm col row d-flex align-items-center d-sm-block"
                        >
                            <h4 class="col-4 col-sm-12">{{ pingTitle() }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">({{ $t("Current") }})</p>
                            <span class="col-4 col-sm-12 num">
                                <a href="#" @click.prevent="showPingChartBox = !showPingChartBox">
                                    <CountUp :value="ping" />
                                </a>
                            </span>
                        </div>
                        <div
                            v-if="monitor.type !== 'group'"
                            class="col-12 col-sm col row d-flex align-items-center d-sm-block"
                        >
                            <h4 class="col-4 col-sm-12">{{ pingTitle(true) }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">({{ $t("hours", 24) }})</p>
                            <span class="col-4 col-sm-12 num">
                                <CountUp :value="avgPing" />
                            </span>
                        </div>

                        <!-- Uptime (24-hour) -->
                        <div class="col-12 col-sm col row d-flex align-items-center d-sm-block">
                            <h4 class="col-4 col-sm-12">{{ $t("Uptime") }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">({{ $t("hours", 24) }})</p>
                            <span class="col-4 col-sm-12 num">
                                <Uptime :monitor="monitor" type="24" />
                            </span>
                        </div>

                        <!-- Uptime (30-day) -->
                        <div class="col-12 col-sm col row d-flex align-items-center d-sm-block">
                            <h4 class="col-4 col-sm-12">{{ $t("Uptime") }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">({{ $t("days", 30) }})</p>
                            <span class="col-4 col-sm-12 num">
                                <Uptime :monitor="monitor" type="720" />
                            </span>
                        </div>

                        <!-- Uptime (1-year) -->
                        <div class="col-12 col-sm col row d-flex align-items-center d-sm-block">
                            <h4 class="col-4 col-sm-12">{{ $t("Uptime") }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">({{ $t("years", 1) }})</p>
                            <span class="col-4 col-sm-12 num">
                                <Uptime :monitor="monitor" type="1y" />
                            </span>
                        </div>

                        <div v-if="tlsInfo" class="col-12 col-sm col row d-flex align-items-center d-sm-block">
                            <h4 class="col-4 col-sm-12">{{ $t("Cert Exp.") }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">
                                (
                                <Datetime :value="tlsInfo.certInfo.validTo" date-only />
                                )
                            </p>
                            <span class="col-4 col-sm-12 num">
                                <a href="#" @click.prevent="toggleCertInfoBox = !toggleCertInfoBox">
                                    {{ $t("days", tlsInfo.certInfo.daysRemaining) }}
                                </a>
                                <font-awesome-icon
                                    v-if="tlsInfo.hostnameMatchMonitorUrl === false"
                                    class="cert-info-warn"
                                    icon="exclamation-triangle"
                                    :title="$t('certHostnameMismatch')"
                                />
                            </span>
                        </div>
                        <div v-if="domainInfo" class="col-12 col-sm col row d-flex align-items-center d-sm-block">
                            <h4 class="col-4 col-sm-12">{{ $t("labelDomainExpiry") }}</h4>
                            <p class="col-4 col-sm-12 mb-0 mb-sm-2">
                                (
                                <Datetime :value="domainInfo.expiresOn" date-only />
                                )
                            </p>
                            <span class="col-4 col-sm-12 num">
                                {{ $t("days", domainInfo.daysRemaining) }}
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Cert Info Box -->
                <transition name="slide-fade" appear>
                    <div v-if="showCertInfoBox" class="shadow-box big-padding text-center">
                        <div class="row">
                            <div class="col">
                                <certificate-info :certInfo="tlsInfo.certInfo" :valid="tlsInfo.valid" />
                            </div>
                        </div>
                    </div>
                </transition>

                <!-- Predictive Telemetry Dashboard -->
                <div v-if="monitor.type === 'predictive-metrics' && parsedPredictiveData" class="shadow-box big-padding predictive-dashboard">
                    <div class="d-flex justify-content-between align-items-center mb-4 dashboard-header">
                        <div class="d-flex align-items-center gap-2">
                            <span class="pulse-dot" :class="parsedPredictiveData.isPredictiveAlert ? 'dot-red' : 'dot-green'"></span>
                            <h3 class="m-0 dashboard-title text-white">Predictive Telemetry Dashboard</h3>
                        </div>
                        <div class="d-flex gap-2">
                            <span class="badge bg-success border border-success text-success-light" style="background: rgba(25,135,84,0.15) !important;">Statistical Engine: ACTIVE</span>
                            <span class="badge bg-primary border border-primary text-primary-light" style="background: rgba(13,110,253,0.15) !important;">Gemini AI: READY</span>
                        </div>
                    </div>

                    <!-- Telemetry Gauges Grid -->
                    <div class="row row-cols-1 row-cols-md-4 g-3 mb-4 text-start">
                        <!-- CPU Gauge -->
                        <div class="col">
                            <div class="metric-card shadow-sm" :class="{ 'metric-anomalous': parsedPredictiveData.isPredictiveAlert && parsedPredictiveData.alertType === 'anomaly' && parsedPredictiveData.alertMessage.includes('CPU') }">
                                <div class="metric-label text-secondary small font-weight-bold mb-2">
                                    <font-awesome-icon icon="cog" class="fa-spin me-1 text-primary-light" /> CPU Utilization
                                </div>
                                <div class="metric-value-container mb-2">
                                    <span class="metric-value font-weight-bold" style="font-size: 1.6rem; color: #fff;">{{ parsedPredictiveData.cpu }}%</span>
                                </div>
                                <div class="progress-bar-container" style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div class="progress-bar-fill" :style="{ width: parsedPredictiveData.cpu + '%', backgroundColor: getMetricColor(parsedPredictiveData.cpu), height: '100%' }"></div>
                                </div>
                                <div class="metric-footer mt-2 text-secondary small">
                                    <span>Z-Score Baseline: Normal</span>
                                </div>
                            </div>
                        </div>

                        <!-- Memory Gauge -->
                        <div class="col">
                            <div class="metric-card shadow-sm" :class="{ 'metric-anomalous': parsedPredictiveData.isPredictiveAlert && parsedPredictiveData.alertMessage.includes('Memory') }">
                                <div class="metric-label text-secondary small font-weight-bold mb-2">
                                    <font-awesome-icon icon="cog" class="me-1 text-warning-light" /> Memory Allocation
                                </div>
                                <div class="metric-value-container mb-2">
                                    <span class="metric-value font-weight-bold" style="font-size: 1.6rem; color: #fff;">{{ parsedPredictiveData.memory }}%</span>
                                </div>
                                <div class="progress-bar-container" style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div class="progress-bar-fill" :style="{ width: parsedPredictiveData.memory + '%', backgroundColor: getMetricColor(parsedPredictiveData.memory), height: '100%' }"></div>
                                </div>
                                <div class="metric-footer mt-2 text-secondary small">
                                    <template v-if="parsedPredictiveData.isPredictiveAlert && parsedPredictiveData.alertMessage.includes('Memory')">
                                        <span class="text-danger font-weight-bold">⚠️ Memory Leak Warning</span>
                                    </template>
                                    <template v-else>
                                        <span>Trend: Stable</span>
                                    </template>
                                </div>
                            </div>
                        </div>

                        <!-- Disk Gauge -->
                        <div class="col">
                            <div class="metric-card shadow-sm" :class="{ 'metric-anomalous': parsedPredictiveData.isPredictiveAlert && parsedPredictiveData.alertMessage.includes('Disk') }">
                                <div class="metric-label text-secondary small font-weight-bold mb-2">
                                    <font-awesome-icon icon="cog" class="me-1 text-info-light" /> Disk Storage
                                </div>
                                <div class="metric-value-container mb-2">
                                    <span class="metric-value font-weight-bold" style="font-size: 1.6rem; color: #fff;">{{ parsedPredictiveData.disk }}%</span>
                                </div>
                                <div class="progress-bar-container" style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div class="progress-bar-fill" :style="{ width: parsedPredictiveData.disk + '%', backgroundColor: getMetricColor(parsedPredictiveData.disk), height: '100%' }"></div>
                                </div>
                                <div class="metric-footer mt-2 text-secondary small">
                                    <template v-if="parsedPredictiveData.isPredictiveAlert && parsedPredictiveData.alertMessage.includes('Disk')">
                                        <span class="text-danger font-weight-bold">⚠️ Disk Exhaustion Warning</span>
                                    </template>
                                    <template v-else>
                                        <span>Growth Rate: Stable</span>
                                    </template>
                                </div>
                            </div>
                        </div>

                        <!-- Network Latency Gauge -->
                        <div class="col">
                            <div class="metric-card shadow-sm" :class="{ 'metric-anomalous': parsedPredictiveData.isPredictiveAlert && parsedPredictiveData.alertType === 'anomaly' && parsedPredictiveData.alertMessage.includes('Latency') }">
                                <div class="metric-label text-secondary small font-weight-bold mb-2">
                                    <font-awesome-icon icon="cog" class="me-1 text-success-light" /> Network Latency
                                </div>
                                <div class="metric-value-container mb-2">
                                    <span class="metric-value font-weight-bold" style="font-size: 1.6rem; color: #fff;">{{ parsedPredictiveData.network_latency }}ms</span>
                                </div>
                                <div class="progress-bar-container" style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div class="progress-bar-fill" :style="{ width: Math.min(100, parsedPredictiveData.network_latency / 2) + '%', backgroundColor: getLatencyColor(parsedPredictiveData.network_latency), height: '100%' }"></div>
                                </div>
                                <div class="metric-footer mt-2 text-secondary small">
                                    <span>loopback ping check</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- AI Mitigation and Diagnosis Block -->
                    <div v-if="parsedPredictiveData.isPredictiveAlert" class="ai-diagnosis-card shadow border-0 mt-4 rounded-3 overflow-hidden text-start">
                        <div class="ai-card-header p-3 d-flex align-items-center justify-content-between" style="background: linear-gradient(135deg, rgba(220, 53, 69, 0.25), rgba(253, 126, 20, 0.15)); border-bottom: 1px solid rgba(220, 53, 69, 0.3);">
                            <div class="d-flex align-items-center gap-2">
                                <font-awesome-icon icon="robot" class="text-warning animate-pulse" />
                                <h4 class="m-0 text-white font-weight-bold" style="font-size: 1.1rem;">⚠️ Predictive System Anomaly Detected</h4>
                            </div>
                            <span class="badge bg-danger border border-danger-light text-white px-3 py-2">DOWNTIME THREAT</span>
                        </div>
                        <div class="ai-card-body p-4" style="background: rgba(0, 0, 0, 0.25);">
                            <!-- Alert Alert Message -->
                            <div class="alert alert-danger border border-danger mb-4 shadow-sm p-3" style="background: rgba(220, 53, 69, 0.08); color: #f8d7da;">
                                <div class="font-weight-bold mb-1">Alert Trigger:</div>
                                <div>{{ parsedPredictiveData.alertMessage }}</div>
                            </div>

                            <!-- Gemini Diagnostics Grid -->
                            <div class="row g-4" v-if="parsedPredictiveData.diagnosis">
                                <div class="col-md-6">
                                    <div class="diagnosis-block shadow-sm h-100 p-3 rounded" style="background: rgba(0, 0, 0, 0.15); border: 1px solid rgba(255,255,255,0.06);">
                                        <h5 style="color: #8ec3eb !important; font-size: 0.95rem; font-weight: bold;" class="mb-2"><font-awesome-icon icon="info-circle" class="me-2" />1. Issue Summary</h5>
                                        <p class="m-0 text-white font-weight-bold" style="font-size: 0.9rem;">{{ parsedPredictiveData.diagnosis.issue }}</p>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="diagnosis-block shadow-sm h-100 p-3 rounded" style="background: rgba(0, 0, 0, 0.15); border: 1px solid rgba(255,255,255,0.06);">
                                        <h5 style="color: #ffe066 !important; font-size: 0.95rem; font-weight: bold;" class="mb-2"><font-awesome-icon icon="cog" class="me-2" />2. Root Cause Analysis</h5>
                                        <p class="m-0" style="color: #c4d1db !important; font-size: 0.9rem;">{{ parsedPredictiveData.diagnosis.root_cause }}</p>
                                    </div>
                                </div>
                                <div class="col-12">
                                    <div class="diagnosis-block shadow-sm p-3 rounded" style="background: rgba(0, 0, 0, 0.15); border: 1px solid rgba(255,255,255,0.06);">
                                        <h5 style="color: #72f2aa !important; font-size: 0.95rem; font-weight: bold;" class="mb-2"><font-awesome-icon icon="wrench" class="me-2" />3. Suggested Mitigation Actions</h5>
                                        <p class="m-0" style="color: #c4d1db !important; font-size: 0.9rem;">{{ parsedPredictiveData.diagnosis.suggested_mitigation }}</p>
                                    </div>
                                </div>
                                
                                <!-- Suggested Git Diff Patch Code Block -->
                                <div v-if="parsedPredictiveData.diagnosis.suggested_patch" class="col-12">
                                    <div class="diagnosis-block shadow-sm p-3 rounded" style="background: rgba(0, 0, 0, 0.15); border: 1px solid rgba(255,255,255,0.06);">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <h5 style="color: #8ef7eb !important; font-size: 0.95rem; font-weight: bold;" class="m-0"><font-awesome-icon icon="file" class="me-2" />4. Suggested Code Fix (Gemini Patch)</h5>
                                            <button type="button" class="btn btn-xs btn-outline-info text-info border-info" style="font-size: 0.75rem;" @click="copyText(parsedPredictiveData.diagnosis.suggested_patch)">
                                                <font-awesome-icon icon="copy" class="me-1" /> Copy Patch
                                            </button>
                                        </div>
                                        <pre class="m-0 p-3 rounded text-light overflow-auto" style="font-family: SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 0.85rem; background: #111417; border: 1px solid #2b3035;"><code>{{ parsedPredictiveData.diagnosis.suggested_patch }}</code></pre>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Ping Chart -->
                <div v-if="showPingChartBox" class="shadow-box big-padding text-center ping-chart-wrapper">
                    <div class="row">
                        <div class="col">
                            <PingChart :monitor-id="monitor.id" />
                        </div>
                    </div>
                </div>

                <!-- Screenshot -->
                <div v-if="monitor.type === 'real-browser'" class="shadow-box">
                    <div class="row">
                        <div class="col-md-6 zoom-cursor">
                            <img
                                :src="screenshotURL"
                                style="width: 100%"
                                alt="screenshot of the website"
                                @click="showScreenshotDialog"
                            />
                        </div>
                        <ScreenshotDialog ref="screenshotDialog" :imageURL="screenshotURL" />
                    </div>
                </div>
            </div>

            <!-- Tab 2: Incidents & AI Diagnosis -->
            <div v-show="currentTab === 'incidents'">
                <div class="row">
                    <div :class="selectedBeat ? 'col-md-7' : 'col-md-12'" class="transition-width">
                        <div class="shadow-box table-shadow-box">
                            <div class="dropdown dropdown-clear-data">
                                <button
                                    class="btn btn-sm btn-outline-danger dropdown-toggle"
                                    type="button"
                                    data-bs-toggle="dropdown"
                                >
                                    <font-awesome-icon icon="trash" />
                                    {{ $t("Clear Data") }}
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end">
                                    <li>
                                        <button type="button" class="dropdown-item" @click="clearEventsDialog">
                                            {{ $t("Events") }}
                                        </button>
                                    </li>
                                    <li>
                                        <button type="button" class="dropdown-item" @click="clearHeartbeatsDialog">
                                            {{ $t("Heartbeats") }}
                                        </button>
                                    </li>
                                </ul>
                            </div>
                            <table class="table table-borderless table-hover">
                                <thead>
                                    <tr>
                                        <th>{{ $t("Status") }}</th>
                                        <th>{{ $t("DateTime") }}</th>
                                        <th>{{ $t("Message") }}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(beat, index) in displayedRecords" :key="index" style="padding: 10px" class="beat-row" :class="{ 'selected-beat-row': selectedBeat === beat }" @click="selectBeat(beat)">
                                        <td><Status :status="beat.status" /></td>
                                        <td :class="{ 'border-0': !beat.msg }">
                                            <Datetime :value="beat.time" />
                                        </td>
                                        <td class="border-0 truncate-line">{{ beat.msg ? beat.msg.split(' | ')[0] : '' }}</td>
                                    </tr>

                                    <tr v-if="importantHeartBeatListLength === 0">
                                        <td colspan="3">
                                            {{ $t("No important events") }}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="d-flex justify-content-center kuma_pagination">
                                <pagination
                                    v-model="page"
                                    :records="importantHeartBeatListLength"
                                    :per-page="perPage"
                                    :options="paginationConfig"
                                />
                            </div>
                        </div>
                    </div>

                    <!-- Mobile Backdrop Overlay -->
                    <div v-if="selectedBeat" class="mobile-sidebar-backdrop d-md-none" @click="selectedBeat = null"></div>

                    <transition name="slide-panel">
                        <div v-if="selectedBeat" class="col-md-5">
                            <div class="shadow-box incident-sidebar">
                                <div class="d-flex justify-content-between align-items-start">
                                    <span v-if="selectedBeat.msg && selectedBeat.msg.includes('PREDICTIVE ALERT')" class="badge rounded-pill bg-danger text-white text-uppercase px-2 py-1 small animate-pulse">PREDICTIVE ALERT</span>
                                    <span v-else-if="selectedBeat.status === 0" class="badge rounded-pill bg-warning text-dark text-uppercase px-2 py-1 small">High</span>
                                    <span v-else class="badge rounded-pill bg-success text-white text-uppercase px-2 py-1 small">Operational</span>
                                    <div class="d-flex align-items-center gap-2">
                                        <button type="button" class="btn btn-icon-only text-secondary p-1 border-0 bg-transparent" :title="$t('testNotification')" @click="testNotification">
                                            <font-awesome-icon icon="bell" />
                                        </button>
                                        <button type="button" class="btn btn-icon-only text-secondary p-1 border-0 bg-transparent" :title="$t('Close')" @click="selectedBeat = null">
                                            <font-awesome-icon icon="times" />
                                        </button>
                                    </div>
                                </div>

                                <h3>{{ selectedBeat.msg && selectedBeat.msg.includes('PREDICTIVE ALERT') ? 'Predictive Outage Warning' : (selectedBeat.status === 0 ? 'Initial Service Degradation' : 'Service Operational') }}</h3>
                                <div class="subtitle">
                                    <Datetime :value="selectedBeat.time" /> • {{ monitor.name }}
                                </div>

                                <div class="sidebar-tabs d-flex border-bottom border-secondary mb-3 mt-3">
                                    <button type="button" class="btn-sidebar-tab flex-grow-1 text-center py-2" :class="{ 'active': activeSidebarTab === 'diagnosis' }" @click="activeSidebarTab = 'diagnosis'">
                                        <font-awesome-icon icon="magic" class="me-1" />
                                        <span>Diagnosis</span>
                                    </button>
                                    <button type="button" class="btn-sidebar-tab flex-grow-1 text-center py-2" :class="{ 'active': activeSidebarTab === 'chat' }" @click="activeSidebarTab = 'chat'">
                                        <font-awesome-icon icon="comment-dots" class="me-1" />
                                        <span>AI Chat</span>
                                    </button>
                                </div>

                                <!-- Tab content 1: Diagnosis & Runbook -->
                                <div v-if="activeSidebarTab === 'diagnosis'">
                                    <!-- AI Insights Section -->
                                    <div class="mt-4">
                                        <div class="section-title text-teal d-flex align-items-center gap-1">
                                            <font-awesome-icon icon="magic" />
                                            <span>AI INSIGHTS</span>
                                            <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill ms-2 px-2 py-1 font-size-10">COMPLETED</span>
                                        </div>
                                        <blockquote class="ai-quote">
                                            <em>"{{ parsedAi.insights || 'Reviewing connection details to provide diagnosis.' }}"</em>
                                        </blockquote>
                                    </div>

                                    <!-- Suggested Action Section -->
                                    <div class="mt-4">
                                        <div class="section-title text-secondary d-flex align-items-center gap-1">
                                            <font-awesome-icon icon="check-circle" class="text-success" />
                                            <span>SUGGESTED ACTION</span>
                                        </div>
                                        <div class="action-text mt-2">
                                            {{ parsedAi.action || 'Verify the service configuration and ensure the network interface is online.' }}
                                        </div>
                                    </div>

                                    <!-- Runbook Resolution Checklist -->
                                    <div v-if="parsedAi.runbook && parsedAi.runbook.length > 0" class="mt-4">
                                        <div class="section-title text-secondary d-flex align-items-center gap-1">
                                            <font-awesome-icon icon="list" class="text-teal" />
                                            <span>RUNBOOK CHECKLIST</span>
                                        </div>
                                        <div class="runbook-list mt-2 bg-dark-subtle border border-secondary rounded p-3">
                                            <div v-for="(step, sIdx) in parsedAi.runbook" :key="sIdx" class="form-check d-flex align-items-start gap-2 py-1 my-0">
                                                <input
                                                    :id="'runbook-step-' + selectedBeat.id + '-' + sIdx"
                                                    v-model="runbookStepStatus[selectedBeat.id + '-' + sIdx]"
                                                    class="form-check-input mt-1 cursor-pointer"
                                                    type="checkbox"
                                                    @change="saveRunbookStep(selectedBeat.id, sIdx)"
                                                />
                                                <label
                                                    :for="'runbook-step-' + selectedBeat.id + '-' + sIdx"
                                                    class="form-check-label text-white small cursor-pointer"
                                                    :class="{ 'text-decoration-line-through text-secondary': runbookStepStatus[selectedBeat.id + '-' + sIdx] }"
                                                >
                                                    {{ step }}
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Root Cause Event Section -->
                                    <div v-if="parsedAi.raw" class="mt-4">
                                        <div class="section-title text-secondary">
                                            <span>ROOT CAUSE EVENT</span>
                                        </div>
                                        <pre class="monospace-event mt-2"><code>{{ parsedAi.raw || 'No raw event data available.' }}</code></pre>
                                    </div>

                                    <!-- Incident Timeline Section -->
                                    <div class="mt-4">
                                        <div class="timeline-header d-flex justify-content-between align-items-center cursor-pointer" @click="timelineCollapsed = !timelineCollapsed">
                                            <div class="d-flex align-items-center gap-2 text-white">
                                                <font-awesome-icon icon="clock" />
                                                <span class="small fw-bold">INCIDENT TIMELINE</span>
                                            </div>
                                            <font-awesome-icon :icon="timelineCollapsed ? 'angle-down' : 'angle-up'" class="text-secondary" />
                                        </div>
                                        <div v-show="!timelineCollapsed" class="timeline-content mt-3 ps-3 border-start border-secondary border-2 ms-2">
                                            <div v-for="(record, idx) in displayedRecords.slice(0, 3)" :key="idx" class="timeline-item">
                                                <div class="d-flex justify-content-between align-items-center">
                                                    <span class="text-white small fw-bold">{{ record.status === 0 ? 'Degradation Alert' : 'Service Up' }}</span>
                                                    <span class="text-secondary small"><Datetime :value="record.time" /></span>
                                                </div>
                                                <p class="text-secondary small mb-0 truncate-line">{{ record.msg ? record.msg.split(' | ')[0] : 'Event captured' }}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Tab content 2: Sentinel AI Chat -->
                                <div v-if="activeSidebarTab === 'chat'" class="chat-console mt-2">
                                    <div class="chat-container">
                                        <div v-if="chatMessages.length === 0" class="text-secondary small text-center my-auto px-3">
                                            <font-awesome-icon icon="robot" class="fs-2 text-teal mb-3 d-block mx-auto" />
                                            <span class="fw-bold text-white d-block mb-1">Sentinel AI Assistant</span>
                                            Ask Sentinel to analyze blast radius, correlation loops, or prior resolution scripts.
                                        </div>
                                        <div v-for="(msg, mIdx) in chatMessages" :key="mIdx" class="chat-bubble-wrapper mb-2" :class="msg.role === 'user' ? 'align-items-end' : 'align-items-start'">
                                            <div class="d-flex align-items-center gap-1 small text-secondary mb-1">
                                                <font-awesome-icon :icon="msg.role === 'user' ? 'user' : 'robot'" />
                                                <span>{{ msg.role === 'user' ? 'You' : 'Sentinel' }}</span>
                                            </div>
                                            <div class="chat-bubble" :class="msg.role" v-html="formatMarkdown(msg.content)"></div>
                                        </div>
                                        <div v-if="chatLoading" class="text-secondary small my-2 d-flex align-items-center gap-1">
                                            <font-awesome-icon icon="spinner" spin />
                                            <span>Sentinel is analyzing...</span>
                                        </div>
                                    </div>

                                    <!-- Quick Action Suggestions -->
                                    <div v-if="chatMessages.length === 0" class="chat-suggestions d-flex flex-column gap-2 mt-3">
                                        <button type="button" class="chat-suggestion-chip" @click="askQuickQuestion('What specifically caused this failure and how do I fix it?')">
                                            🔍 Explain cause & suggested resolution
                                        </button>
                                        <button type="button" class="chat-suggestion-chip" @click="askQuickQuestion('Has this happened before? What fixed it last time?')">
                                            📅 Analyze recurring patterns & past fixes
                                        </button>
                                        <button type="button" class="chat-suggestion-chip" @click="askQuickQuestion('What is the blast radius and downstream dependencies of this service?')">
                                            🌐 Calculate blast radius & dependencies
                                        </button>
                                    </div>

                                    <form class="mt-3" @submit.prevent="sendChatMessage">
                                        <div class="chat-input-wrapper d-flex gap-2">
                                            <input
                                                v-model="chatInput"
                                                type="text"
                                                class="form-control form-control-sm bg-dark text-white"
                                                placeholder="Ask about root cause, history, or blast radius..."
                                                :disabled="chatLoading"
                                            />
                                            <button type="submit" class="btn btn-teal px-4" :disabled="chatLoading || !chatInput.trim()">
                                                Send
                                            </button>
                                        </div>
                                    </form>
                                </div>

                                <!-- Bottom CTA Buttons -->
                                <div class="mt-4 pt-3 border-top border-secondary d-flex gap-2">
                                    <button type="button" class="btn btn-outline-light flex-grow-1 py-2" @click="testNotification">Investigate</button>
                                    <button type="button" class="btn btn-light flex-grow-1 py-2" @click="selectedBeat = null">Resolve</button>
                                </div>
                            </div>
                        </div>
                    </transition>
                </div>
            </div>

            <Confirm ref="confirmPause" :yes-text="$t('Yes')" :no-text="$t('No')" @yes="pauseMonitor">
                {{ $t("pauseMonitorMsg") }}
            </Confirm>

            <Confirm
                ref="confirmDelete"
                btn-style="btn-danger"
                :yes-text="$t('Yes')"
                :no-text="$t('No')"
                @yes="deleteMonitor"
            >
                <div v-if="monitor && monitor.type === 'group'">
                    <div>{{ $t("deleteGroupMsg") }}</div>
                    <div v-if="hasChildren" class="form-check">
                        <input
                            id="delete-children-checkbox"
                            v-model="deleteChildrenMonitors"
                            class="form-check-input"
                            type="checkbox"
                        />
                        <label class="form-check-label" for="delete-children-checkbox">
                            {{ $t("deleteChildrenMonitors", childrenCount) }}
                        </label>
                    </div>
                </div>
                <div v-else>
                    {{ $t("deleteMonitorMsg") }}
                </div>
            </Confirm>

            <Confirm
                ref="confirmClearEvents"
                btn-style="btn-danger"
                :yes-text="$t('Yes')"
                :no-text="$t('No')"
                @yes="clearEvents"
            >
                {{ $t("clearEventsMsg") }}
            </Confirm>

            <Confirm
                ref="confirmClearHeartbeats"
                btn-style="btn-danger"
                :yes-text="$t('Yes')"
                :no-text="$t('No')"
                @yes="clearHeartbeats"
            >
                {{ $t("clearHeartbeatsMsg") }}
            </Confirm>
        </div>
    </transition>
</template>

<script>
import { defineAsyncComponent } from "vue";
import { useToast } from "vue-toastification";
const toast = useToast();
import Confirm from "../components/Confirm.vue";
import HeartbeatBar from "../components/HeartbeatBar.vue";
import Status from "../components/Status.vue";
import Datetime from "../components/Datetime.vue";
import CountUp from "../components/CountUp.vue";
import Uptime from "../components/Uptime.vue";
import Pagination from "v-pagination-3";
const PingChart = defineAsyncComponent(() => import("../components/PingChart.vue"));
import Tag from "../components/Tag.vue";
import CertificateInfo from "../components/CertificateInfo.vue";
import AiChat from "../components/AiChat.vue";
import { getMonitorRelativeURL } from "../util.ts";
import { URL } from "whatwg-url";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { getResBaseURL, timeDurationFormatter } from "../util-frontend";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-css";
import { PrismEditor } from "vue-prism-editor";
import "vue-prism-editor/dist/prismeditor.min.css";
import ScreenshotDialog from "../components/ScreenshotDialog.vue";

export default {
    components: {
        Uptime,
        CountUp,
        Datetime,
        HeartbeatBar,
        Confirm,
        Status,
        Pagination,
        PingChart,
        Tag,
        CertificateInfo,
        PrismEditor,
        ScreenshotDialog,
        AiChat,
    },
    data() {
        return {
            page: 1,
            perPage: 25,
            heartBeatList: [],
            toggleCertInfoBox: false,
            showPingChartBox: true,
            paginationConfig: {
                hideCount: true,
                chunksNavigation: "scroll",
            },
            cacheTime: Date.now(),
            importantHeartBeatListLength: 0,
            displayedRecords: [],
            pushMonitor: {
                showPushExamples: false,
                currentExample: "javascript-fetch",
                code: "",
            },
            deleteChildrenMonitors: false,
            selectedBeat: null,
            timelineCollapsed: false,
            currentTab: "stats",
            chatInput: "",
            chatMessages: [],
            chatLoading: false,
            runbookStepStatus: {},
            activeSidebarTab: "diagnosis",
        };
    },
    computed: {
        monitor() {
            let id = this.$route.params.id;
            return this.$root.monitorList[id];
        },

        latestHeartbeat() {
            if (!this.monitor) return null;
            const list = this.$root.heartbeatList[this.monitor.id] || [];
            if (list.length > 0) {
                return list[list.length - 1];
            }
            return null;
        },

        parsedPredictiveData() {
            const beat = this.latestHeartbeat;
            if (beat && beat.msg) {
                try {
                    const parsed = JSON.parse(beat.msg);
                    if (parsed && (parsed.isPredictiveAlert !== undefined || parsed.cpu !== undefined)) {
                        return parsed;
                    }
                } catch (e) {
                    // Not JSON
                }
            }
            return null;
        },

        /**
         * Get the count of children monitors for this group
         * @returns {number} Number of children monitors
         */
        childrenCount() {
            if (!this.monitor || this.monitor.type !== "group") {
                return 0;
            }
            const children = Object.values(this.$root.monitorList).filter((m) => m.parent === this.monitor.id);
            return children.length;
        },

        /**
         * Check if the monitor is a group and has children
         * @returns {boolean} True if monitor is a group with children
         */
        hasChildren() {
            return this.childrenCount > 0;
        },

        lastHeartBeat() {
            // Also trigger screenshot refresh here
            // eslint-disable-next-line vue/no-side-effects-in-computed-properties
            this.cacheTime = Date.now();

            if (this.monitor.id in this.$root.lastHeartbeatList && this.$root.lastHeartbeatList[this.monitor.id]) {
                return this.$root.lastHeartbeatList[this.monitor.id];
            }

            return {
                status: -1,
            };
        },

        ping() {
            if (this.lastHeartBeat.ping || this.lastHeartBeat.ping === 0) {
                return this.lastHeartBeat.ping;
            }

            return this.$t("notAvailableShort");
        },

        avgPing() {
            if (this.$root.avgPingList[this.monitor.id] || this.$root.avgPingList[this.monitor.id] === 0) {
                return this.$root.avgPingList[this.monitor.id];
            }

            return this.$t("notAvailableShort");
        },

        status() {
            if (this.$root.statusList[this.monitor.id]) {
                return this.$root.statusList[this.monitor.id];
            }

            return {};
        },

        tlsInfo() {
            // Add: this.$root.tlsInfoList[this.monitor.id].certInfo
            // Fix: TypeError: Cannot read properties of undefined (reading 'validTo')
            // Reason: TLS Info object format is changed in 1.8.0, if for some reason, it cannot connect to the site after update to 1.8.0, the object is still in the old format.
            if (this.$root.tlsInfoList[this.monitor.id] && this.$root.tlsInfoList[this.monitor.id].certInfo) {
                return this.$root.tlsInfoList[this.monitor.id];
            }

            return null;
        },

        domainInfo() {
            return this.$root.domainInfoList[this.monitor.id] || null;
        },

        showCertInfoBox() {
            return this.tlsInfo != null && this.toggleCertInfoBox;
        },

        group() {
            return this.monitor.path.slice(0, -1).join(" / ");
        },

        pushURL() {
            return this.$root.baseURL + "/api/push/" + this.monitor.pushToken + "?status=up&msg=OK&ping=";
        },

        screenshotURL() {
            return getResBaseURL() + this.monitor.screenshot + "?time=" + this.cacheTime;
        },

        descriptionHTML() {
            if (this.monitor.description != null) {
                return DOMPurify.sanitize(marked(this.monitor.description));
            } else {
                return "";
            }
        },

        parsedAi() {
            if (!this.selectedBeat || !this.selectedBeat.msg) {
                return { raw: "No event data available.", rootCause: "", insights: "", action: "", runbook: [] };
            }

            const msg = this.selectedBeat.msg;
            const parts = msg.split(" | ");
            const raw = parts[0];
            let rootCause = "";
            let insights = "";
            let action = "";
            let runbook = [];

            for (const part of parts) {
                if (part.startsWith("🔍 Root Cause:")) {
                    rootCause = part.replace("🔍 Root Cause:", "").trim();
                } else if (part.startsWith("💡 AI Insights:")) {
                    insights = part.replace("💡 AI Insights:", "").trim();
                } else if (part.startsWith("🚀 Suggested Action:")) {
                    action = part.replace("🚀 Suggested Action:", "").trim();
                } else if (part.startsWith("📋 Runbook:")) {
                    const runbookStr = part.replace("📋 Runbook:", "").trim();
                    runbook = runbookStr ? runbookStr.split(";;") : [];
                } else if (part.startsWith("AI Diagnosis:")) {
                    insights = part.replace("AI Diagnosis:", "").trim();
                }
            }

            // Fallback if the format is unstructured
            if (!rootCause && !insights && !action && parts.length > 1) {
                insights = parts.slice(1).join(" | ");
            }

            return { raw, rootCause, insights, action, runbook };
        },
    },

    watch: {
        page(to) {
            this.getImportantHeartbeatListPaged();
        },

        monitor(to) {
            this.getImportantHeartbeatListLength();
        },
        "monitor.type"() {
            if (this.monitor && this.monitor.type === "push") {
                this.loadPushExample();
            }
        },
        "pushMonitor.currentExample"() {
            this.loadPushExample();
        },
    },

    mounted() {
        this.getImportantHeartbeatListLength();
        this.loadRunbookStepStatus();

        this.$root.emitter.on("newImportantHeartbeat", this.onNewImportantHeartbeat);

        if (this.monitor && this.monitor.type === "push") {
            if (this.lastHeartBeat.status === -1) {
                this.pushMonitor.showPushExamples = true;
            }
            this.loadPushExample();
        }
    },

    beforeUnmount() {
        this.$root.emitter.off("newImportantHeartbeat", this.onNewImportantHeartbeat);
    },

    methods: {
        getResBaseURL,
        getMetricColor(val) {
            if (val >= 90) return "#dc3545";
            if (val >= 70) return "#fd7e14";
            return "#198754";
        },
        getLatencyColor(val) {
            if (val >= 300) return "#dc3545";
            if (val >= 100) return "#fd7e14";
            return "#198754";
        },
        copyText(text) {
            navigator.clipboard.writeText(text);
            this.$root.toastSuccess("Copied patch to clipboard!");
        },
        /**
         * Request a test notification be sent for this monitor
         * @returns {void}
         */
        testNotification() {
            this.$root.getSocket().emit("testNotification", this.monitor.id);
            this.$root.toastSuccess("Test notification is requested.");
        },

        /**
         * Show dialog to confirm pause
         * @returns {void}
         */
        pauseDialog() {
            this.$refs.confirmPause.show();
        },

        /**
         * Resume this monitor
         * @returns {void}
         */
        resumeMonitor() {
            this.$root.getSocket().emit("resumeMonitor", this.monitor.id, (res) => {
                this.$root.toastRes(res);
            });
        },

        /**
         * Request that this monitor is paused
         * @returns {void}
         */
        pauseMonitor() {
            this.$root.getSocket().emit("pauseMonitor", this.monitor.id, (res) => {
                this.$root.toastRes(res);
            });
        },

        /**
         * Show dialog to confirm deletion
         * @returns {void}
         */
        deleteDialog() {
            this.$refs.confirmDelete.show();
        },

        /**
         * Show Screenshot Dialog
         * @returns {void}
         */
        showScreenshotDialog() {
            this.$refs.screenshotDialog.show();
        },

        /**
         * Show dialog to confirm clearing events
         * @returns {void}
         */
        clearEventsDialog() {
            this.$refs.confirmClearEvents.show();
        },

        /**
         * Show dialog to confirm clearing heartbeats
         * @returns {void}
         */
        clearHeartbeatsDialog() {
            this.$refs.confirmClearHeartbeats.show();
        },

        /**
         * Request that this monitor is deleted
         * @returns {void}
         */
        deleteMonitor() {
            this.$root.deleteMonitor(this.monitor.id, this.deleteChildrenMonitors, (res) => {
                this.$root.toastRes(res);
                if (res.ok) {
                    this.$router.push("/dashboard");
                }
            });
        },

        /**
         * Request that this monitors events are cleared
         * @returns {void}
         */
        clearEvents() {
            this.$root.clearEvents(this.monitor.id, (res) => {
                if (res.ok) {
                    this.getImportantHeartbeatListLength();
                } else {
                    toast.error(res.msg);
                }
            });
        },

        /**
         * Request that this monitors heartbeats are cleared
         * @returns {void}
         */
        clearHeartbeats() {
            this.$root.clearHeartbeats(this.monitor.id, (res) => {
                if (!res.ok) {
                    toast.error(res.msg);
                }
            });
        },

        /**
         * Return the correct title for the ping stat
         * @param {boolean} average Is the statistic an average?
         * @returns {string} Title formatted dependent on monitor type
         */
        pingTitle(average = false) {
            let translationPrefix = "";
            if (average) {
                translationPrefix = "Avg. ";
            }

            if (this.monitor.type === "http" || this.monitor.type === "keyword" || this.monitor.type === "json-query") {
                return this.$t(translationPrefix + "Response");
            }

            return this.$t(translationPrefix + "Ping");
        },

        /**
         * Get URL of monitor
         * @param {number} id ID of monitor
         * @returns {string} Relative URL of monitor
         */
        monitorURL(id) {
            return getMonitorRelativeURL(id);
        },

        /**
         * Filter and hide password in URL for display
         * @param {string} urlString URL to censor
         * @returns {string} Censored URL
         */
        filterPassword(urlString) {
            try {
                let parsedUrl = new URL(urlString);
                if (parsedUrl.password !== "") {
                    parsedUrl.password = "******";
                }
                return parsedUrl.toString();
            } catch (e) {
                // Handle SQL Server
                return urlString.replaceAll(/Password=(.+);/gi, "Password=******;");
            }
        },

        /**
         * Retrieves the length of the important heartbeat list for this monitor.
         * @returns {void}
         */
        getImportantHeartbeatListLength() {
            if (this.monitor) {
                this.$root.getSocket().emit("monitorImportantHeartbeatListCount", this.monitor.id, (res) => {
                    if (res.ok) {
                        this.importantHeartBeatListLength = res.count;
                        this.getImportantHeartbeatListPaged();
                    }
                });
            }
        },

        /**
         * Retrieves the important heartbeat list for the current page.
         * @returns {void}
         */
        getImportantHeartbeatListPaged() {
            if (this.monitor) {
                const offset = (this.page - 1) * this.perPage;
                this.$root
                    .getSocket()
                    .emit("monitorImportantHeartbeatListPaged", this.monitor.id, offset, this.perPage, (res) => {
                        if (res.ok) {
                            this.displayedRecords = res.data;
                        }
                    });
            }
        },

        /**
         * Updates the displayed records when a new important heartbeat arrives.
         * @param {object} heartbeat - The heartbeat object received.
         * @returns {void}
         */
        onNewImportantHeartbeat(heartbeat) {
            if (heartbeat.monitorID === this.monitor?.id) {
                if (this.page === 1) {
                    this.displayedRecords.unshift(heartbeat);
                    if (this.displayedRecords.length > this.perPage) {
                        this.displayedRecords.pop();
                    }
                    this.importantHeartBeatListLength += 1;
                }
            }
        },

        /**
         * Highlight the example code
         * @param {string} code Code
         * @returns {string} Highlighted code
         */
        pushExampleHighlighter(code) {
            return highlight(code, languages.js);
        },

        loadPushExample() {
            this.pushMonitor.code = "";
            this.$root.getSocket().emit("getPushExample", this.pushMonitor.currentExample, (res) => {
                let code = res.code
                    .replace("60", this.monitor.interval)
                    .replace("https://example.com/api/push/key?status=up&msg=OK&ping=", this.pushURL);
                this.pushMonitor.code = code;
            });
        },

        secondsToHumanReadableFormat(seconds) {
            return timeDurationFormatter.secondsToHumanReadableFormat(seconds);
        },

        selectBeat(beat) {
            this.selectedBeat = beat;
            this.chatInput = "";
            this.activeSidebarTab = "diagnosis";
            if (beat) {
                try {
                    const stored = localStorage.getItem(`chat_history_${beat.id}`);
                    this.chatMessages = stored ? JSON.parse(stored) : [];
                } catch (e) {
                    console.error("Failed to load chat history:", e);
                    this.chatMessages = [];
                }
            } else {
                this.chatMessages = [];
            }
        },

        askQuickQuestion(question) {
            this.chatInput = question;
            this.sendChatMessage();
        },

        formatMarkdown(text) {
            if (!text) return "";
            let html = text
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");

            html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
            html = html.replace(/`(.*?)`/g, "<code class='inline-code'>$1</code>");
            html = html.replace(/^\s*[-*]\s+(.*)$/gm, "<li>$1</li>");
            html = html.replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>");
            html = html.replace(/\n/g, "<br>");
            return html;
        },

        loadRunbookStepStatus() {
            try {
                const stored = localStorage.getItem("runbook_step_status");
                if (stored) {
                    this.runbookStepStatus = JSON.parse(stored);
                }
            } catch (e) {
                console.error("Failed to load runbook step status:", e);
            }
        },

        saveRunbookStep(beatId, stepIdx) {
            try {
                localStorage.setItem("runbook_step_status", JSON.stringify(this.runbookStepStatus));
            } catch (e) {
                console.error("Failed to save runbook step status:", e);
            }
        },

        sendChatMessage() {
            if (!this.chatInput.trim() || !this.selectedBeat || this.chatLoading) {
                return;
            }

            const userMessage = this.chatInput.trim();
            this.chatInput = "";
            this.chatMessages.push({ role: "user", content: userMessage });
            this.saveChatHistory(this.selectedBeat.id);

            this.chatLoading = true;

            this.$root.getSocket().emit(
                "aiChatSendMessage",
                this.monitor.id,
                this.chatMessages,
                (res) => {
                    this.chatLoading = false;
                    if (res && res.ok) {
                        this.chatMessages.push({ role: "model", content: res.content });
                        this.saveChatHistory(this.selectedBeat.id);
                    } else {
                        const errMsg = res ? res.msg : "Unknown chat API error";
                        this.chatMessages.push({
                            role: "model",
                            content: `⚠️ Sentinel was unable to respond. Error: ${errMsg}`,
                        });
                        this.saveChatHistory(this.selectedBeat.id);
                    }
                }
            );
        },

        saveChatHistory(beatId) {
            try {
                localStorage.setItem(`chat_history_${beatId}`, JSON.stringify(this.chatMessages));
            } catch (e) {
                console.error("Failed to save chat history:", e);
            }
        },
    },
};
</script>

<style lang="scss" scoped>
@import "../assets/vars.scss";

.predictive-dashboard {
    background: rgba(255, 255, 255, 0.03) !important;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    margin-bottom: 25px;

    .dashboard-header {
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        padding-bottom: 15px;
    }

    .pulse-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        display: inline-block;
        box-shadow: 0 0 8px rgba(0, 0, 0, 0.2);

        &.dot-green {
            background-color: #198754;
            box-shadow: 0 0 10px rgba(25, 135, 84, 0.6);
            animation: pulse-green-anim 2s infinite;
        }

        &.dot-red {
            background-color: #dc3545;
            box-shadow: 0 0 10px rgba(220, 53, 69, 0.6);
            animation: pulse-red-anim 2s infinite;
        }
    }

    @keyframes pulse-green-anim {
        0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(25, 135, 84, 0.7); }
        70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(25, 135, 84, 0); }
        100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(25, 135, 84, 0); }
    }

    @keyframes pulse-red-anim {
        0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7); }
        70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(220, 53, 69, 0); }
        100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(220, 53, 69, 0); }
    }

    .metric-card {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 8px;
        padding: 15px;
        transition: all 0.3s ease;

        &:hover {
            transform: translateY(-2px);
            background: rgba(255, 255, 255, 0.05);
            border-color: rgba(255, 255, 255, 0.1);
        }

        &.metric-anomalous {
            border-color: rgba(220, 53, 69, 0.6) !important;
            background: rgba(220, 53, 69, 0.05) !important;
            box-shadow: 0 0 15px rgba(220, 53, 69, 0.15) !important;
        }

        .metric-label {
            font-size: 0.85rem;
            color: #8c9ba5;
            font-weight: 500;
        }

        .metric-value {
            font-size: 1.8rem;
            font-weight: 700;
            color: #fff;
        }
    }

    .ai-diagnosis-card {
        .text-primary-light { color: #8ec3eb !important; }
        .text-warning-light { color: #ffe066 !important; }
        .text-success-light { color: #72f2aa !important; }
        .text-info-light { color: #8ef7eb !important; }
        .text-danger-light { color: #ff8787 !important; }
    }
}

.form-check {
    margin-top: 16px;
}

@media (max-width: 767px) {
    .badge {
        margin-top: 14px;
    }
}

@media (max-width: 550px) {
    .ping-chart-wrapper {
        padding: 10px !important;
    }

    .dropdown-clear-data {
        margin-bottom: 10px;
    }
}

@media (max-width: 450px) {
    .btn {
        padding-top: 10px;
        font-size: 0.9em;
    }

    .btn-group {
        width: 100%;

        .btn,
        a.btn {
            display: inline-flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            padding-left: 10px;
            padding-right: 10px;
        }
    }
}

@media (max-width: 400px) {
    .dropdown-clear-data {
        button {
            display: block;
            padding-top: 4px;
        }
    }
}

.url {
    color: $primary;
    margin-bottom: 20px;
    font-weight: bold;

    a {
        color: $primary;
    }
}

.shadow-box {
    background: rgba(30, 31, 38, 0.45) !important;
    backdrop-filter: blur(12px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(12px) saturate(140%) !important;
    border: 1px solid rgba(255, 255, 255, 0.06) !important;
    box-shadow: 0 4px 24px 0 rgba(0, 0, 0, 0.25) !important;
    border-radius: 12px !important;
    padding: 20px;
    margin-top: 25px;
}

.word {
    color: $secondary-text;
    font-size: 14px;
}

table {
    font-size: 14px;

    tr {
        transition: all ease-in-out 0.2ms;
    }
}

.stats p {
    font-size: 13px;
    color: $secondary-text;
}

.stats {
    padding: 10px;

    .col {
        margin: 20px 0;
    }
}

@media (max-width: 550px) {
    .stats {
        .col {
            margin: 10px 0 !important;
        }

        h4 {
            font-size: 1.1rem;
        }
    }
}

.keyword {
    color: black;
}

.dropdown-clear-data {
    float: right;

    ul {
        width: 100%;
        min-width: unset;
        padding-left: 0;
    }
}

.dark {
    .keyword {
        color: $dark-font-color;
    }

    .keyword-inverted {
        color: $dark-font-color;
    }

    .dropdown-clear-data {
        ul {
            background-color: $dark-bg;
            border-color: $dark-bg2;
            border-width: 2px;

            li button {
                color: $dark-font-color;
            }

            li button:hover {
                background-color: $dark-bg2;
            }
        }
    }
}

.tags {
    margin-bottom: 0.5rem;
}

.tags > div:first-child {
    margin-left: 0 !important;
}

.monitor-id {
    display: inline-flex;
    font-size: 0.7em;
    margin-left: 0.3em;
    color: $secondary-text;
    flex-direction: row;
    flex-wrap: nowrap;

    .hash {
        user-select: none;
    }

    .dark & {
        opacity: 0.7;
    }
}

.cert-info-warn {
    margin-left: 4px;
    opacity: 0.5;

    .dark & {
        opacity: 0.7;
    }
}

.transition-width {
    transition: all 0.3s ease-in-out;
}

.beat-row {
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: rgba(255, 255, 255, 0.05);
    }
}

.selected-beat-row {
    background-color: rgba(255, 255, 255, 0.1) !important;
}

.incident-sidebar {
    background: rgba(26, 27, 32, 0.8) !important;
    backdrop-filter: blur(16px) saturate(120%) !important;
    -webkit-backdrop-filter: blur(16px) saturate(120%) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    color: #f8f9fa;
    border-radius: 12px;
    padding: 24px;
    margin-top: 25px;
    box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.4) !important;

    @media (max-width: 767px) {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 1050;
        max-height: 85vh;
        overflow-y: auto;
        border-top-left-radius: 20px !important;
        border-top-right-radius: 20px !important;
        border-bottom-left-radius: 0 !important;
        border-bottom-right-radius: 0 !important;
        margin-top: 0 !important;
        box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.7) !important;
        border-bottom: none !important;
    }

    h3 {
        font-size: 1.15rem !important;
        font-weight: 600 !important;
        margin-top: 8px;
        margin-bottom: 4px;
        letter-spacing: -0.01em;
    }

    .subtitle {
        font-size: 0.76rem !important;
        color: #8e90a0;
        margin-bottom: 20px;
    }

    .section-title {
        font-size: 0.72rem !important;
        font-weight: 700;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
    }

    .ai-quote {
        border-left: 3px solid #0dcaf0;
        padding-left: 12px;
        margin: 10px 0;
        font-style: italic;
        color: #c1c3d1;
        font-size: 0.8rem !important;
        line-height: 1.5;
    }

    .action-text {
        font-size: 0.8rem !important;
        color: #dcdbe8 !important;
        line-height: 1.5;
        margin-top: 8px;
    }

    .monospace-event {
        background-color: #0c0d12;
        border: 1px solid #1f2029;
        color: #c1c3d1;
        padding: 10px;
        font-family: monospace;
        font-size: 0.78rem !important;
        border-radius: 6px;
        white-space: pre-wrap;
        word-break: break-all;
        line-height: 1.4;
    }

    .timeline-header {
        border-top: 1px solid #2d2e38;
        padding-top: 16px;
        margin-top: 24px;
        user-select: none;
    }

    .timeline-content {
        margin-left: 8px;
    }

    .timeline-item {
        position: relative;
        padding-bottom: 12px;

        &:last-child {
            padding-bottom: 0;
        }
    }

    .truncate-line {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
    }
}

.text-teal {
    color: #0dcaf0;
}

.cursor-pointer {
    cursor: pointer;
}

.btn-icon-only {
    background: transparent;
    border: none;
    border-radius: 50%;
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: rgba(255, 255, 255, 0.1);
        color: #fff !important;
    }
}

.font-size-10 {
    font-size: 10px;
}

/* Slide animation for side panel */
.slide-panel-enter-active,
.slide-panel-leave-active {
    transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-panel-enter-from,
.slide-panel-leave-to {
    opacity: 0;
    @media (min-width: 768px) {
        transform: translateX(40px);
    }
    @media (max-width: 767px) {
        transform: translateY(100%);
    }
}

.kuma-tabs {
    border-bottom-color: #2d2e38 !important;
    overflow-x: auto;
    white-space: nowrap;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    &::-webkit-scrollbar {
        display: none;
    }

    .btn-tab {
        background: transparent;
        border: none;
        border-bottom: 2px solid transparent;
        color: #8e90a0;
        font-weight: 600;
        font-size: 0.95rem;
        padding: 8px 12px 12px 12px;
        transition: all 0.2s ease-in-out;
        display: inline-flex;
        align-items: center;

        &:hover {
            color: #f8f9fa;
        }

        &.active {
            color: #0dcaf0;
            border-bottom-color: #0dcaf0;
        }
    }
}

.mobile-sidebar-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
    z-index: 1040;
}

.btn-teal {
    background-color: #0dcaf0;
    color: #000;
    font-weight: 600;
    border: none;
    transition: background-color 0.2s ease-in-out;

    &:hover {
        background-color: #0baccc;
        color: #000;
    }
    
    &:disabled {
        background-color: rgba(13, 202, 240, 0.4);
        color: rgba(0, 0, 0, 0.5);
    }
}

.animate-pulse {
    animation: pulse 2s infinite ease-in-out;
}

@keyframes pulse {
    0% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.7; transform: scale(0.98); }
    100% { opacity: 1; transform: scale(1); }
}

.sidebar-tabs {
    border-bottom: 1px solid #2d2e38 !important;
    gap: 8px;

    .btn-sidebar-tab {
        background: transparent;
        border: none;
        border-bottom: 2px solid transparent;
        color: #8e90a0;
        font-weight: 600;
        font-size: 0.9rem;
        transition: all 0.2s ease-in-out;

        &:hover {
            color: #f8f9fa;
        }

        &.active {
            color: #0dcaf0;
            border-bottom-color: #0dcaf0;
        }
    }
}

.chat-console {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 350px);
    min-height: 480px;
}

.chat-container {
    flex-grow: 1;
    background-color: rgba(18, 19, 24, 0.75) !important;
    border: 1px solid #2d2e38 !important;
    border-radius: 8px;
    padding: 16px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.2) transparent;

    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background-color: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
    }
}

.chat-bubble-wrapper {
    display: flex;
    flex-direction: column;
    width: 100%;
}

.chat-bubble {
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 0.85rem;
    line-height: 1.45;
    max-width: 85%;
    position: relative;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

    &.user {
        background: linear-gradient(135deg, #0dcaf0, #0099cc);
        color: #000;
        font-weight: 600;
        align-self: flex-end;
        border-bottom-right-radius: 2px;
    }

    &.model {
        background-color: #21222c;
        border: 1px solid #2d2e38;
        color: #e2e4e9;
        align-self: flex-start;
        border-bottom-left-radius: 2px;
    }

    ul, ol {
        margin-top: 6px;
        margin-bottom: 0;
        padding-left: 20px;
    }

    li {
        margin-bottom: 4px;
        &:last-child {
            margin-bottom: 0;
        }
    }

    strong {
        color: #fff;
    }

    .inline-code {
        background-color: rgba(255, 255, 255, 0.1);
        padding: 2px 4px;
        border-radius: 4px;
        font-family: monospace;
        font-size: 0.8rem;
        color: #ff79c6;
    }
}

.chat-suggestion-chip {
    background-color: rgba(13, 202, 240, 0.08);
    border: 1px solid rgba(13, 202, 240, 0.25);
    color: #0dcaf0;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease-in-out;
    text-align: left;
    display: flex;
    align-items: center;
    width: 100%;

    &:hover {
        background-color: #0dcaf0;
        color: #000;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(13, 202, 240, 0.15);
    }
}

.chat-input-wrapper {
    position: relative;
    width: 100%;
    
    .form-control {
        border-color: #2d2e38;
        background-color: #121318;
        transition: border-color 0.2s ease-in-out;

        &:focus {
            border-color: #0dcaf0;
            box-shadow: 0 0 8px rgba(13, 202, 240, 0.25);
        }
    }
}
</style>
