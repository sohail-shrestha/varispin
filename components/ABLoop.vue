<script setup lang="ts">
defineProps<{
  formattedA: string;
  formattedB: string;
  looping: boolean;
  preroll: boolean;
  canLoop: boolean;
}>();

const emit = defineEmits<{
  setA: [];
  setB: [];
  nudgeA: [delta: number];
  nudgeB: [delta: number];
  toggleLoop: [];
  togglePreroll: [];
}>();
</script>

<template>
  <div class="tw-section">
    <!-- Section header: label + loop toggle chip -->
    <div class="tw-section-head">
      <span class="tw-section-label">A/B Loop</span>
      <button
        class="tw-loop-btn"
        :class="{ 'tw-loop-btn-on': looping }"
        :disabled="!canLoop"
        @click="emit('toggleLoop')"
      >
        ↻ {{ looping ? 'ON' : 'OFF' }}
      </button>
    </div>

    <!-- Point rows: grid 32px 40px 1fr 40px -->
    <div class="tw-ab-grid">
      <!-- Point A -->
      <div class="tw-point-row">
        <button class="tw-ab-btn tw-ab-btn-a" @click="emit('setA')" title="Set point A">A</button>
        <button class="tw-nudge" @click="emit('nudgeA', -0.1)">−0.1</button>
        <span class="tw-time">{{ formattedA }}</span>
        <button class="tw-nudge" @click="emit('nudgeA', 0.1)">+0.1</button>
      </div>

      <!-- Point B -->
      <div class="tw-point-row">
        <button class="tw-ab-btn tw-ab-btn-b" @click="emit('setB')" title="Set point B">B</button>
        <button class="tw-nudge" @click="emit('nudgeB', -0.1)">−0.1</button>
        <span class="tw-time">{{ formattedB }}</span>
        <button class="tw-nudge" @click="emit('nudgeB', 0.1)">+0.1</button>
      </div>
    </div>

    <!-- Pre-roll Material switch -->
    <label class="tw-switch-row">
      <input
        type="checkbox"
        :checked="preroll"
        class="tw-sr-only"
        @change="emit('togglePreroll')"
      />
      <span class="tw-switch" :class="{ 'tw-switch-on': preroll }">
        <span class="tw-switch-knob" />
      </span>
      <span class="tw-switch-label">Pre-roll</span>
    </label>
  </div>
</template>
