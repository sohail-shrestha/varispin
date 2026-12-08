<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  rate: number;
  varispeed: boolean;
  semitones: number;
}>();

const emit = defineEmits<{
  'update:rate': [value: number];
  'update:varispeed': [value: boolean];
}>();

// Percentage offset: 0% = 1.0×, +50% = 1.5×, -50% = 0.5×
const pct = computed(() => Math.round((props.rate - 1) * 100));

const displayPct = computed(() => {
  const p = pct.value;
  return p === 0 ? '0%' : p > 0 ? `+${p}%` : `${p}%`;
});

// Presets as [label, rate] pairs
const PRESETS: [string, number][] = [
  ['-50%', 0.5],
  ['-25%', 0.75],
  ['0%', 1.0],
  ['+25%', 1.25],
  ['+50%', 1.5],
];

function onSlider(e: Event): void {
  const pctVal = parseFloat((e.target as HTMLInputElement).value);
  emit('update:rate', 1 + pctVal / 100);
}

function step(delta: number): void {
  const newRate = Math.min(1.5, Math.max(0.5, props.rate + delta / 100));
  emit('update:rate', newRate);
}

function isActive(r: number): boolean {
  return Math.abs(props.rate - r) < 0.005;
}

const sliderBg = computed(() => {
  const f = ((pct.value + 50) / 100) * 100;
  return `linear-gradient(to right,#93B4FF 0%,#93B4FF ${f}%,#2A2A3A ${f}%,#2A2A3A 100%)`;
});
</script>

<template>
  <div class="tw-section">
    <!-- Section header: label (flex:1) + step buttons flanking value + semitone pill -->
    <div class="tw-section-head">
      <span class="tw-section-label">Speed</span>
      <button class="tw-step-btn" @click="step(-5)" title="−5%">−5%</button>
      <span class="tw-speed-val">{{ displayPct }}</span>
      <button class="tw-step-btn" @click="step(5)" title="+5%">+5%</button>
      <span v-if="varispeed" class="tw-st-chip">
        {{ semitones > 0 ? '+' : '' }}{{ semitones.toFixed(1) }} st
      </span>
    </div>

    <!-- Slider with gradient fill and end-cap ticks -->
    <div class="tw-slider-row">
      <span class="tw-tick">−50%</span>
      <input
        type="range"
        min="-50"
        max="50"
        step="1"
        :value="pct"
        class="tw-slider"
        :style="{ background: sliderBg }"
        @input="onSlider"
      />
      <span class="tw-tick">+50%</span>
    </div>

    <!-- Preset pill chips -->
    <div class="tw-chips-row">
      <button
        v-for="[label, r] in PRESETS"
        :key="label"
        class="tw-chip"
        :class="{ 'tw-chip-active': isActive(r) }"
        @click="emit('update:rate', r)"
      >
        {{ label }}
      </button>
    </div>

    <!-- Varispeed Material switch -->
    <label class="tw-switch-row">
      <input
        type="checkbox"
        :checked="varispeed"
        class="tw-sr-only"
        @change="emit('update:varispeed', ($event.target as HTMLInputElement).checked)"
      />
      <span class="tw-switch" :class="{ 'tw-switch-on': varispeed }">
        <span class="tw-switch-knob" />
      </span>
      <span class="tw-switch-label">Varispeed</span>
    </label>
  </div>
</template>
