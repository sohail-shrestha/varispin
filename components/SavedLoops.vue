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
    <div class="tw-section-head">
      <span class="tw-section-label">Saved Loops</span>
    </div>

    <div v-if="loops.length === 0" class="tw-empty-state">No saved loops for this video.</div>

    <div v-else class="tw-loop-list">
      <div
        v-for="loop in loops"
        :key="loop.id"
        class="tw-loop-item"
      >
        <button class="tw-loop-load" @click="emit('load', loop)">
          <span class="tw-loop-name-txt">{{ loop.name }}</span>
          <span class="tw-loop-meta">
            {{ formatTime(loop.pointA) }} – {{ formatTime(loop.pointB) }}
            · {{ loop.rate.toFixed(2) }}×
          </span>
        </button>
        <button class="tw-loop-del" @click="emit('delete', loop.id)" title="Delete loop">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </div>

    <div class="tw-save-row">
      <input
        v-model="newName"
        class="tw-input"
        placeholder="Name this loop…"
        maxlength="40"
        @keydown.enter="onSave"
      />
      <button
        class="tw-save-btn"
        :disabled="!canSave"
        @click="onSave"
      >
        Save
      </button>
    </div>
  </div>
</template>
