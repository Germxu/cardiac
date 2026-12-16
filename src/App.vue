<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePulse } from './composables/usePulse'
import type { Language } from './locales/messages'
const pulse = usePulse()
const menuOpen = ref(false)
const languageOptions: { value: Language; label: string }[] = [ { value: 'zh-CN', label: '中文' }, { value: 'en', label: 'English' }, { value: 'ja', label: '日本語' } ]
const liveLabel = computed(() => pulse.connected.value ? pulse.t('connected') : pulse.device.value ? pulse.t('disconnected') : pulse.t('waiting'))
function chooseLanguage(value: Language) { pulse.setLanguage(value); menuOpen.value = false }
</script>

<template>
  <main class="shell" @click.self="menuOpen = false">
    <header class="top">
      <div class="brand"><span class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2.4">
            <path d="M3 12h4l3-7 4 14 3-7h4" />
          </svg></span>pulse<span class="brand-sub">/ monitor</span></div>
      <div class="top-right">
        <div>{{ pulse.now.value.toLocaleTimeString(pulse.lang.value, { hour12: false }) }}</div>
        <div class="language-wrap"><button class="language-trigger" :aria-label="pulse.t('language')"
            aria-haspopup="true" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"><svg viewBox="0 0 24 24"
              fill="none" stroke="currentColor" stroke-width="1.7">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg></button>
          <div v-if="menuOpen" class="language-menu" role="radiogroup" :aria-label="pulse.t('chooseLanguage')"><button
              v-for="option in languageOptions" :key="option.value" class="language-option" role="radio"
              :aria-checked="pulse.lang.value === option.value" @click="chooseLanguage(option.value)">{{ option.label
              }}</button></div>
        </div>
      </div>
    </header>
    <section class="intro">
      <div>
        <div class="eyebrow">{{ pulse.t('eyebrow') }}</div>
        <h1>{{ pulse.t('headline') }}</h1>
      </div>
      <p>{{ pulse.dateText.value }}</p>
    </section>
    <div class="grid">
      <section class="card hero" :aria-label="pulse.t('heart')">
        <div class="card-head"><span class="label">{{ pulse.t('heart') }}</span><span class="live"><i class="dot"
              :class="{ on: pulse.connected.value }" /><span>{{ liveLabel }}</span></span></div>
        <div class="reading"><span class="number">{{ pulse.bpm.value ?? '--' }}</span><span class="unit">BPM</span>
        </div>
        <div class="status">{{ pulse.bpm.value ? pulse.t('deviceUpdate') : pulse.t('status') }}</div>
        <div class="chart"><svg viewBox="0 0 700 120" preserveAspectRatio="none" role="img"
            :aria-label="pulse.t('heart')">
            <defs>
              <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#b9f36b" stop-opacity=".28" />
                <stop offset="1" stop-color="#b9f36b" stop-opacity="0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="25" x2="700" y2="25" />
            <line x1="0" y1="60" x2="700" y2="60" />
            <line x1="0" y1="95" x2="700" y2="95" />
            <path class="area" :d="pulse.areaPath.value" />
            <path :d="pulse.linePath.value" />
          </svg>
          <div class="axis"><span>{{ pulse.t('axis60') }}</span><span>{{ pulse.t('axis40') }}</span><span>{{
            pulse.t('axis20') }}</span><span>{{ pulse.t('axisNow') }}</span></div>
        </div>
      </section>
      <aside class="side">
        <section class="card connect">
          <div class="label">{{ pulse.t('deviceConnection') }}</div>
          <h2>{{ pulse.connected.value ? pulse.t('connectedTitle') : pulse.device.value ? pulse.t('disconnected') :
            pulse.t('connectTitle') }}</h2>
          <p>{{ pulse.connected.value ? pulse.t('connectedDesc') : pulse.device.value ? pulse.t('retryDesc') :
            pulse.t('connectDesc') }}</p><button class="btn" @click="pulse.connect()"><span>{{ pulse.connecting.value ?
              pulse.t('searching') : pulse.connected.value ? pulse.t('disconnect') : pulse.device.value ?
                pulse.t('reconnect') : pulse.t('connectBtn') }}</span></button>
        </section>
        <div class="metrics">
          <section class="card metric">
            <div class="label">{{ pulse.t('average') }}</div>
            <div class="value">{{ pulse.average.value ?? '--' }} <small>BPM</small></div><small>{{
              pulse.t('thisSession') }}</small>
          </section>
          <section class="card metric">
            <div class="label">{{ pulse.t('maximum') }}</div>
            <div class="value">{{ pulse.maximum.value ?? '--' }} <small>BPM</small></div><small>{{
              pulse.t('thisSession') }}</small>
          </section>
        </div>
      </aside>
    </div>
    <div class="below">
      <section class="card">
        <div class="session"><strong>{{ pulse.t('zone') }}</strong><span>{{ pulse.bpm.value ?
          pulse.t(pulse.zoneKey.value) : pulse.t('waitingData') }}</span></div>
        <div class="zone">
          <div class="zonebar"><i
              :style="{ width: pulse.bpm.value ? `${Math.max(0, Math.min(100, (pulse.bpm.value - 60) / 130 * 100))}%` : '0%' }" />
          </div><span class="zone-name">{{ pulse.bpm.value ? pulse.t(pulse.zoneName.value) : pulse.t('notStarted')
            }}</span>
        </div>
      </section>
      <section class="card device">
        <div class="device-icon">♥</div>
        <div class="device-details"><b>{{ pulse.device.value?.name || pulse.t('deviceNone') }}</b><span v-if="pulse.batteryLevel.value !== null" class="battery-level" :aria-label="`${pulse.t('battery')}: ${pulse.batteryLevel.value}%`">{{ pulse.batteryLevel.value }}% {{ pulse.t('battery') }}</span>
          <p>{{ pulse.t('service') }}</p>
        </div>
      </section>
    </div>
    <footer class="foot">{{ pulse.t('footer') }}</footer>
  </main>
  <div class="toast" :class="{ show: pulse.toast.value }" role="status" aria-live="polite">{{ pulse.toast.value }}</div>
</template>
