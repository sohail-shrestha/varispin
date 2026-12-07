<script setup lang="ts">
import { ref } from 'vue';
import type { SavedLoop } from '../utils/types';

defineProps<{
  loops: SavedLoop[];
  canSave: boolean;
}>();

const emit = defineEmits<{
  save: [name: string];
  load: [loop: SavedLoop];
  delete: [id: string];
}>();

const newName = ref('');

function onSave(): void {
  const name = newName.value.trim() || 'Loop';
  emit('save', name);
  newName.value = '';
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const sInt = Math.floor(s);
  const ms = Math.round((s - sInt) * 1000);
  return `${m}:${String(sInt).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}
</script>

<template>
  <div class="tw-section">
    <span class="tw-label tw-mb-2 block">Saved Loops</span>

    <div v-if="loops.length === 0" class="tw-empty">No saved loops for this video.</div>

    <div v-else class="tw-loop-list">
      <div
        v-for="loop in loops"
        :key="loop.id"
        class="tw-loop-item"
      >
        <button class="tw-loop-name" @click="emit('load', loop)">
          {{ loop.name }}
          <span class="tw-loop-meta">
            {{ formatTime(loop.pointA) }} – {{ formatTime(loop.pointB) }}
            · {{ loop.rate.toFixed(2) }}×
          </span>
        </button>
        <button class="tw-btn-delete" @click="emit('delete', loop.id)">×</button>
      </div>
    </div>

    <div class="tw-save-row tw-mt-2">
      <input
        v-model="newName"
        class="tw-input"
        placeholder="Loop name…"
        maxlength="40"
        @keydown.enter="onSave"
      />
      <button
        class="tw-btn-save"
        :disabled="!canSave"
        @click="onSave"
      >
        Save
      </button>
    </div>
  </div>
</template>
