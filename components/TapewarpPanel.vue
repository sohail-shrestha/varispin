<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import SpeedControl from './SpeedControl.vue';
import ABLoop from './ABLoop.vue';
import SavedLoops from './SavedLoops.vue';
import { useVideoController } from '../composables/useVideoController';
import { useProgressBarOverlay } from '../composables/useProgressBarOverlay';

const ctrl = useVideoController();
useProgressBarOverlay(ctrl.pointA, ctrl.pointB, ctrl.video);

function findVideo(): HTMLVideoElement | null {
  return document.querySelector<HTMLVideoElement>('video.html5-main-video') ??
         document.querySelector<HTMLVideoElement>('video');
}

function getCurrentVideoId(): string | null {
  const url = new URL(window.location.href);
  return url.searchParams.get('v');
}

function tryAttachVideo(): void {
  const v = findVideo();
  if (v) ctrl.attachVideo(v);
}

async function handleNavigation(): Promise<void> {
  const id = getCurrentVideoId();
  if (!id) return;
  if (id !== ctrl.videoId.value) {
    await ctrl.loadVideoId(id);
    // Give YouTube time to swap the video element
    setTimeout(() => tryAttachVideo(), 500);
  }
}

onMounted(async () => {
  window.addEventListener('yt-navigate-finish', handleNavigation as EventListener);

  // Initial attach
  await handleNavigation();
  tryAttachVideo();
  // Retry in case video loads slowly
  setTimeout(() => tryAttachVideo(), 1500);
});

onUnmounted(() => {
  window.removeEventListener('yt-navigate-finish', handleNavigation as EventListener);
  ctrl.detach();
});

// Auto re-attach if video changes (YouTube SPA navigation)
watch(ctrl.videoId, () => {
  setTimeout(() => tryAttachVideo(), 300);
});
</script>

<template>
  <div class="tapewarp-root">
    <div class="tw-panel">
      <div class="tw-header">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="#93B4FF" stroke-width="1.5"/>
          <circle cx="12" cy="12" r="3" fill="#93B4FF"/>
          <circle cx="7" cy="10" r="2" fill="#93B4FF"/>
          <circle cx="17" cy="10" r="2" fill="#93B4FF"/>
          <path d="M9 10 Q12 7 15 10" stroke="#93B4FF" stroke-width="1" fill="none"/>
        </svg>
        <span class="tw-header-title">Tapewarp</span>
      </div>

      <SpeedControl
        :rate="ctrl.rate.value"
        :varispeed="ctrl.varispeed.value"
        :semitones="ctrl.semitones.value"
        @update:rate="ctrl.setRate"
        @update:varispeed="ctrl.setVarispeed"
      />

      <ABLoop
        :formatted-a="ctrl.formattedA.value"
        :formatted-b="ctrl.formattedB.value"
        :looping="ctrl.looping.value"
        :preroll="ctrl.preroll.value"
        :can-loop="ctrl.canLoop.value"
        @set-a="ctrl.setA"
        @set-b="ctrl.setB"
        @nudge-a="ctrl.nudgeA"
        @nudge-b="ctrl.nudgeB"
        @toggle-loop="ctrl.toggleLoop"
        @toggle-preroll="ctrl.togglePreroll"
      />

      <SavedLoops
        :loops="ctrl.savedLoops.value"
        :can-save="ctrl.canLoop.value"
        @save="ctrl.saveCurrentLoop"
        @load="ctrl.loadLoop"
        @delete="ctrl.deleteLoop"
      />
    </div>
  </div>
</template>

<style>
/* Reset for shadow root — prevents YouTube rem inheritance */
:host {
  font-size: 14px;
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Button/input baseline reset within shadow root */
button, input {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  box-sizing: border-box;
}

/* ─── Root ─────────────────────────────────────────── */
.tapewarp-root {
  font-size: 14px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #E0DEEA;
  line-height: 1.4;
}

/* ─── Panel ────────────────────────────────────────── */
.tw-panel {
  background: #1A1A26;
  border: 1px solid #2A2A3A;
  border-radius: 12px;
  margin: 8px 0;
  min-width: 320px;
  max-width: 540px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.5);
  overflow: hidden;
}

/* ─── Header ───────────────────────────────────────── */
.tw-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid #2A2A3A;
  background: #111118;
}

.tw-header-title {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7A7A96;
}

/* ─── Sections ─────────────────────────────────────── */
.tw-section {
  padding: 12px 14px;
  border-bottom: 1px solid #2A2A3A;
}

.tw-section:last-child {
  border-bottom: none;
}

.tw-section-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

.tw-section-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7A7A96;
  flex: 1;
}

/* ─── Step buttons ─────────────────────────────────── */
.tw-step-btn {
  font-size: 11px;
  padding: 2px 8px;
  border: 1px solid #2A2A3A;
  border-radius: 999px;
  background: transparent;
  color: #7A7A96;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.1s, border-color 0.1s, color 0.1s;
}

.tw-step-btn:hover {
  background: rgba(147,180,255,0.1);
  border-color: #93B4FF;
  color: #93B4FF;
}

/* ─── Speed value ──────────────────────────────────── */
.tw-speed-val {
  font-size: 15px;
  font-weight: 700;
  color: #93B4FF;
  font-variant-numeric: tabular-nums;
  min-width: 48px;
  text-align: center;
}

/* ─── Semitone chip ────────────────────────────────── */
.tw-st-chip {
  font-size: 11px;
  color: #93B4FF;
  font-variant-numeric: tabular-nums;
  background: rgba(147,180,255,0.12);
  padding: 2px 7px;
  border-radius: 999px;
  flex-shrink: 0;
}

/* ─── Slider row ───────────────────────────────────── */
.tw-slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.tw-tick {
  font-size: 10px;
  color: #3A3A5A;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.tw-slider {
  flex: 1;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  border-radius: 2px;
  outline: none;
  cursor: pointer;
  background: #2A2A3A; /* fallback; overridden by :style binding */
}

.tw-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #93B4FF;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0,0,0,0.4);
}

.tw-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #93B4FF;
  cursor: pointer;
  border: none;
  box-shadow: 0 1px 4px rgba(0,0,0,0.4);
}

/* ─── Preset chips ─────────────────────────────────── */
.tw-chips-row {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}

.tw-chip {
  flex: 1;
  font-size: 11px;
  padding: 4px 0;
  border: 1px solid #2A2A3A;
  border-radius: 999px;
  background: transparent;
  color: #7A7A96;
  cursor: pointer;
  text-align: center;
  transition: background 0.12s, border-color 0.12s, color 0.12s;
}

.tw-chip:hover {
  background: rgba(147,180,255,0.08);
  border-color: #3A3A5A;
  color: #E0DEEA;
}

.tw-chip-active {
  border-color: #93B4FF;
  background: rgba(147,180,255,0.15);
  color: #93B4FF;
  font-weight: 600;
}

/* ─── Material switch ──────────────────────────────── */
.tw-switch-row {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.tw-switch {
  display: inline-flex;
  align-items: center;
  width: 36px;
  height: 20px;
  border-radius: 10px;
  border: 1.5px solid #3A3A5A;
  background: #2A2A3A;
  position: relative;
  flex-shrink: 0;
  transition: background 0.15s, border-color 0.15s;
}

.tw-switch-on {
  background: #93B4FF;
  border-color: #93B4FF;
}

.tw-switch-knob {
  position: absolute;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #7A7A96;
  transition: transform 0.15s, background 0.15s;
}

.tw-switch-on .tw-switch-knob {
  transform: translateX(16px);
  background: #111118;
}

.tw-switch-label {
  font-size: 12px;
  color: #7A7A96;
}

/* ─── A/B grid ─────────────────────────────────────── */
.tw-ab-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}

.tw-point-row {
  display: grid;
  grid-template-columns: 32px 40px 1fr 40px;
  gap: 6px;
  align-items: center;
}

/* A/B set-point chips */
.tw-ab-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.1s;
}

.tw-ab-btn:hover { opacity: 0.8; }

.tw-ab-btn-a {
  background: rgba(74,222,128,0.18);
  color: #4ADE80;
  border: 1px solid rgba(74,222,128,0.35);
}

.tw-ab-btn-b {
  background: rgba(248,113,113,0.18);
  color: #F87171;
  border: 1px solid rgba(248,113,113,0.35);
}

/* Nudge buttons */
.tw-nudge {
  width: 40px;
  font-size: 11px;
  padding: 4px 0;
  border: 1px solid #2A2A3A;
  border-radius: 6px;
  background: transparent;
  color: #7A7A96;
  cursor: pointer;
  text-align: center;
  transition: background 0.1s, border-color 0.1s, color 0.1s;
}

.tw-nudge:hover {
  background: rgba(147,180,255,0.1);
  border-color: #93B4FF;
  color: #93B4FF;
}

/* Time display */
.tw-time {
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, 'Cascadia Code', 'Source Code Pro', monospace;
  color: #E0DEEA;
  text-align: center;
}

/* Loop toggle chip */
.tw-loop-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 3px 10px;
  border: 1px solid #2A2A3A;
  border-radius: 999px;
  background: transparent;
  color: #7A7A96;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.12s, border-color 0.12s, color 0.12s;
}

.tw-loop-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tw-loop-btn-on {
  background: rgba(74,222,128,0.15);
  border-color: #4ADE80;
  color: #4ADE80;
}

/* ─── Saved loops ──────────────────────────────────── */
.tw-empty-state {
  font-size: 12px;
  color: #7A7A96;
  font-style: italic;
  padding: 4px 0;
  margin-bottom: 10px;
}

.tw-loop-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 120px;
  overflow-y: auto;
  margin-bottom: 10px;
}

.tw-loop-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #111118;
  border: 1px solid #2A2A3A;
  border-radius: 8px;
  padding: 6px 8px;
  transition: background 0.1s;
}

.tw-loop-item:hover {
  background: #242432;
}

.tw-loop-load {
  flex: 1;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tw-loop-name-txt {
  font-size: 12px;
  color: #E0DEEA;
}

.tw-loop-meta {
  font-size: 10px;
  color: #7A7A96;
  font-variant-numeric: tabular-nums;
}

.tw-loop-del {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: none;
  border: none;
  cursor: pointer;
  color: #7A7A96;
  flex-shrink: 0;
  transition: background 0.1s, color 0.1s;
}

.tw-loop-del:hover {
  background: rgba(248,113,113,0.15);
  color: #F87171;
}

/* Save row */
.tw-save-row {
  display: flex;
  gap: 6px;
}

.tw-input {
  flex: 1;
  font-size: 12px;
  padding: 5px 10px;
  background: #111118;
  border: 1px solid #2A2A3A;
  border-radius: 8px;
  color: #E0DEEA;
  outline: none;
  transition: border-color 0.15s;
}

.tw-input:focus { border-color: #93B4FF; }

.tw-input::placeholder { color: #7A7A96; }

.tw-save-btn {
  font-size: 12px;
  font-weight: 600;
  padding: 5px 14px;
  border: none;
  border-radius: 8px;
  background: #93B4FF;
  color: #111118;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.1s;
}

.tw-save-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.tw-save-btn:not(:disabled):hover { opacity: 0.85; }

/* Scrollbar */
.tw-loop-list::-webkit-scrollbar { width: 4px; }
.tw-loop-list::-webkit-scrollbar-track { background: #1A1A26; }
.tw-loop-list::-webkit-scrollbar-thumb { background: #2A2A3A; border-radius: 2px; }

/* Screen reader utility */
.tw-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  border: 0;
}
</style>
