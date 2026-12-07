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
</script>

<template>
  <div class="tw-section">
    <!-- Header row: label, step buttons, value, semitone badge -->
    <div class="tw-row tw-mb-2">
      <span class="tw-label">Speed</span>
      <button class="tw-btn-step" @click="step(-5)" title="−5%">−5%</button>
      <span class="tw-value tw-speed-val">{{ displayPct }}</span>
      <button class="tw-btn-step" @click="step(5)" title="+5%">+5%</button>
      <span v-if="varispeed" class="tw-badge">
        {{ semitones > 0 ? '+' : '' }}{{ semitones.toFixed(1) }} st
      </span>
    </div>

    <!-- Slider: -50 to +50 (percentage) -->
    <div class="tw-slider-wrap">
      <span class="tw-slider-tick">−50%</span>
      <input
        type="range"
        min="-50"
        max="50"
        step="1"
        :value="pct"
        class="tw-slider"
        @input="onSlider"
      />
      <span class="tw-slider-tick tw-slider-tick-right">+50%</span>
    </div>

    <!-- Presets + varispeed toggle -->
    <div class="tw-row tw-mt-2 tw-gap-1">
      <button
        v-for="[label, r] in PRESETS"
        :key="label"
        class="tw-btn-preset"
        :class="{ 'tw-btn-active': isActive(r) }"
        @click="emit('update:rate', r)"
      >
        {{ label }}
      </button>

      <div class="tw-flex-spacer" />

      <label class="tw-toggle-label">
        <input
          type="checkbox"
          :checked="varispeed"
          class="tw-sr-only"
          @change="emit('update:varispeed', ($event.target as HTMLInputElement).checked)"
        />
        <span class="tw-toggle-track" :class="{ 'tw-toggle-on': varispeed }">
          <span class="tw-toggle-thumb" />
        </span>
        <span class="tw-toggle-text">Varispeed</span>
      </label>
    </div>
  </div>
</template>
