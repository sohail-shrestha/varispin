<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { storage } from 'wxt/storage';

const enabled = ref(true);

onMounted(async () => {
  const val = await storage.getItem<boolean>('local:tapewarp_enabled');
  enabled.value = val !== false; // default true
});

async function toggleEnabled(): Promise<void> {
  enabled.value = !enabled.value;
  await storage.setItem('local:tapewarp_enabled', enabled.value);
}
</script>

<template>
  <div class="popup-root">
    <header>
      <div class="logo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" stroke="#60a5fa" stroke-width="1.5"/>
          <circle cx="12" cy="12" r="3" fill="#60a5fa"/>
          <circle cx="7" cy="10" r="2" fill="#60a5fa"/>
          <circle cx="17" cy="10" r="2" fill="#60a5fa"/>
          <path d="M9 10 Q12 7 15 10" stroke="#60a5fa" stroke-width="1" fill="none"/>
        </svg>
        <h1>Tapewarp</h1>
      </div>
      <p class="tagline">Varispeed looping for YouTube</p>
    </header>

    <section class="toggle-section">
      <label class="toggle-label">
        <input type="checkbox" :checked="enabled" class="sr-only" @change="toggleEnabled" />
        <span class="toggle-track" :class="{ on: enabled }">
          <span class="toggle-thumb" />
        </span>
        <span class="toggle-text">{{ enabled ? 'Extension Enabled' : 'Extension Disabled' }}</span>
      </label>
      <p class="toggle-hint">Reload the YouTube tab after changing this setting.</p>
    </section>

    <section class="about-section">
      <h2>How it works</h2>
      <ol>
        <li>Open any YouTube video — the Tapewarp panel appears below the player.</li>
        <li>Use the <strong>Speed</strong> slider or preset buttons to adjust speed from −50% to +50%.</li>
        <li>Use <strong>−5%</strong> and <strong>+5%</strong> buttons for fine-grained steps.</li>
        <li>Click <strong>Set A</strong> and <strong>Set B</strong> to mark a loop section. Nudge each point by ±0.1 s.</li>
        <li>Press <strong>Loop ON</strong> to repeat that section endlessly.</li>
        <li>Enable <strong>Varispeed</strong> so pitch follows speed — just like analogue tape.</li>
        <li>Save loops per video to revisit them later.</li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.popup-root {
  width: 300px;
  background: #111;
  color: #e0e0e0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  padding: 16px;
  box-sizing: border-box;
}

header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #2a2a2a;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

h1 {
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  margin: 0;
}

.tagline {
  font-size: 12px;
  color: #666;
  margin: 0;
}

section {
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #1e1e1e;
}

section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

h2 {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #888;
  letter-spacing: 0.08em;
  margin: 0 0 10px 0;
}

/* Toggle */
.toggle-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
  margin-bottom: 6px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  border: 0;
}

.toggle-track {
  display: inline-flex;
  align-items: center;
  width: 36px;
  height: 20px;
  border-radius: 10px;
  background: #333;
  transition: background 0.15s;
  position: relative;
  flex-shrink: 0;
}

.toggle-track.on { background: #2563eb; }

.toggle-thumb {
  position: absolute;
  left: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #aaa;
  transition: transform 0.15s;
}

.on .toggle-thumb {
  transform: translateX(16px);
  background: #fff;
}

.toggle-text {
  font-size: 13px;
  color: #ddd;
  font-weight: 500;
}

.toggle-hint {
  font-size: 11px;
  color: #555;
  margin: 0;
}

/* How it works */
ol {
  margin: 0;
  padding-left: 18px;
  font-size: 12px;
  color: #bbb;
}

ol li {
  margin-bottom: 5px;
}

strong { color: #ddd; }
</style>
