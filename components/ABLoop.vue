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
    <div class="tw-row tw-mb-2">
      <span class="tw-label">A/B Loop</span>
      <button
        class="tw-btn-loop"
        :class="{ 'tw-btn-loop-on': looping }"
        :disabled="!canLoop"
        @click="emit('toggleLoop')"
      >
        {{ looping ? 'Loop ON' : 'Loop OFF' }}
      </button>
    </div>

    <div class="tw-ab-grid">
      <!-- Point A -->
      <div class="tw-point-row">
        <button class="tw-btn-set" @click="emit('setA')">Set A</button>
        <button class="tw-btn-nudge" @click="emit('nudgeA', -0.1)">−0.1</button>
        <span class="tw-time">{{ formattedA }}</span>
        <button class="tw-btn-nudge" @click="emit('nudgeA', 0.1)">+0.1</button>
      </div>

      <!-- Point B -->
      <div class="tw-point-row">
        <button class="tw-btn-set" @click="emit('setB')">Set B</button>
        <button class="tw-btn-nudge" @click="emit('nudgeB', -0.1)">−0.1</button>
        <span class="tw-time">{{ formattedB }}</span>
        <button class="tw-btn-nudge" @click="emit('nudgeB', 0.1)">+0.1</button>
      </div>
    </div>

    <label class="tw-toggle-label tw-mt-2">
      <input
        type="checkbox"
        :checked="preroll"
        class="tw-sr-only"
        @change="emit('togglePreroll')"
      />
      <span class="tw-toggle-track" :class="{ 'tw-toggle-on': preroll }">
        <span class="tw-toggle-thumb" />
      </span>
      <span class="tw-toggle-text">1-second pre-roll</span>
    </label>
  </div>
</template>
