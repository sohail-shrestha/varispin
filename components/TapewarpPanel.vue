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
          <circle cx="12" cy="12" r="10" stroke="#aaa" stroke-width="1.5"/>
          <circle cx="12" cy="12" r="3" fill="#aaa"/>
          <circle cx="7" cy="10" r="2" fill="#aaa"/>
          <circle cx="17" cy="10" r="2" fill="#aaa"/>
          <path d="M9 10 Q12 7 15 10" stroke="#aaa" stroke-width="1" fill="none"/>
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
/* Reset font-size for shadow root so rem doesn't inherit YouTube's root font size */
:host {
  font-size: 14px;
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.tapewarp-root {
  font-size: 14px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #e8e8e8;
  line-height: 1.4;
}

.tw-panel {
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 12px;
  margin: 8px 0;
  min-width: 320px;
  max-width: 540px;
}

.tw-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #2d2d2d;
}

.tw-header-title {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.tw-section {
  padding: 8px 0;
  border-bottom: 1px solid #2a2a2a;
}

.tw-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.tw-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tw-mb-2 { margin-bottom: 8px; }
.tw-mt-2 { margin-top: 8px; }
.tw-gap-1 { gap: 4px; }

.tw-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: #888;
  letter-spacing: 0.08em;
}

.tw-value {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.tw-badge {
  font-size: 11px;
  color: #60a5fa;
  font-variant-numeric: tabular-nums;
  background: rgba(96, 165, 250, 0.1);
  padding: 1px 6px;
  border-radius: 4px;
}

.tw-flex-spacer { flex: 1; }

/* Slider */
.tw-slider {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: #333;
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.tw-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #60a5fa;
  cursor: pointer;
}

.tw-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #60a5fa;
  cursor: pointer;
  border: none;
}

/* Step buttons (−5% / +5%) */
.tw-btn-step {
  font-size: 11px;
  padding: 2px 7px;
  border: 1px solid #3a3a3a;
  border-radius: 4px;
  background: #222;
  color: #aaa;
  cursor: pointer;
  flex-shrink: 0;
}

.tw-btn-step:hover { background: #2e2e2e; color: #ddd; }

.tw-speed-val {
  min-width: 44px;
  text-align: center;
}

/* Slider with end-cap tick labels */
.tw-slider-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tw-slider-tick {
  font-size: 10px;
  color: #555;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

/* Preset buttons */
.tw-btn-preset {
  font-size: 11px;
  padding: 3px 8px;
  border: 1px solid #444;
  border-radius: 4px;
  background: #2a2a2a;
  color: #ccc;
  cursor: pointer;
  transition: background 0.1s, border-color 0.1s;
}

.tw-btn-preset:hover {
  background: #3a3a3a;
  border-color: #555;
}

.tw-btn-preset.tw-btn-active {
  background: rgba(96, 165, 250, 0.2);
  border-color: #60a5fa;
  color: #60a5fa;
}

/* Toggle */
.tw-toggle-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}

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

.tw-toggle-track {
  display: inline-flex;
  align-items: center;
  width: 28px;
  height: 16px;
  border-radius: 8px;
  background: #3a3a3a;
  transition: background 0.15s;
  position: relative;
}

.tw-toggle-track.tw-toggle-on {
  background: #2563eb;
}

.tw-toggle-thumb {
  position: absolute;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ccc;
  transition: transform 0.15s;
}

.tw-toggle-on .tw-toggle-thumb {
  transform: translateX(12px);
  background: #fff;
}

.tw-toggle-text {
  font-size: 12px;
  color: #bbb;
}

/* AB Grid */
.tw-ab-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tw-point-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tw-btn-set {
  font-size: 11px;
  padding: 3px 8px;
  border: 1px solid #444;
  border-radius: 4px;
  background: #2a2a2a;
  color: #ccc;
  cursor: pointer;
  min-width: 44px;
}

.tw-btn-set:hover { background: #3a3a3a; }

.tw-btn-nudge {
  font-size: 11px;
  padding: 3px 6px;
  border: 1px solid #3a3a3a;
  border-radius: 4px;
  background: #222;
  color: #999;
  cursor: pointer;
}

.tw-btn-nudge:hover { background: #2e2e2e; }

.tw-time {
  flex: 1;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: #ddd;
  text-align: center;
  letter-spacing: 0.03em;
}

/* Loop button */
.tw-btn-loop {
  font-size: 11px;
  padding: 3px 10px;
  border: 1px solid #444;
  border-radius: 4px;
  background: #2a2a2a;
  color: #999;
  cursor: pointer;
  margin-left: auto;
}

.tw-btn-loop:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tw-btn-loop.tw-btn-loop-on {
  background: rgba(74, 222, 128, 0.15);
  border-color: #4ade80;
  color: #4ade80;
}

/* Saved loops */
.tw-empty {
  font-size: 12px;
  color: #555;
  font-style: italic;
  padding: 4px 0;
}

.tw-loop-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 120px;
  overflow-y: auto;
}

.tw-loop-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #222;
  border: 1px solid #333;
  border-radius: 4px;
  padding: 4px 8px;
}

.tw-loop-name {
  flex: 1;
  text-align: left;
  font-size: 12px;
  color: #ddd;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tw-loop-name:hover { color: #fff; }

.tw-loop-meta {
  font-size: 10px;
  color: #666;
  font-variant-numeric: tabular-nums;
}

.tw-btn-delete {
  font-size: 14px;
  color: #666;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
}

.tw-btn-delete:hover { color: #f87171; }

.tw-save-row {
  display: flex;
  gap: 6px;
}

.tw-input {
  flex: 1;
  font-size: 12px;
  padding: 4px 8px;
  background: #222;
  border: 1px solid #3a3a3a;
  border-radius: 4px;
  color: #ddd;
  outline: none;
}

.tw-input:focus { border-color: #60a5fa; }

.tw-btn-save {
  font-size: 12px;
  padding: 4px 10px;
  border: 1px solid #444;
  border-radius: 4px;
  background: #2a2a2a;
  color: #ccc;
  cursor: pointer;
}

.tw-btn-save:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tw-btn-save:not(:disabled):hover { background: #3a3a3a; }

/* scrollbar */
.tw-loop-list::-webkit-scrollbar { width: 4px; }
.tw-loop-list::-webkit-scrollbar-track { background: #1a1a1a; }
.tw-loop-list::-webkit-scrollbar-thumb { background: #3a3a3a; border-radius: 2px; }
</style>
