import { ref, computed, onUnmounted } from 'vue';
import { storage } from 'wxt/storage';
import type { SavedLoop } from '../utils/types';
import { DEFAULT_VIDEO_STATE } from '../utils/types';
import { useAudioProcessor } from './useAudioProcessor';

function getVideoIdFromUrl(): string | null {
  const url = new URL(window.location.href);
  return url.searchParams.get('v');
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const sInt = Math.floor(s);
  const ms = Math.round((s - sInt) * 1000);
  return `${m}:${String(sInt).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

export function semitoneShift(rate: number): number {
  return Math.round(12 * Math.log2(rate) * 10) / 10;
}

export function useVideoController() {
  const video = ref<HTMLVideoElement | null>(null);
  const videoId = ref<string | null>(null);

  const rate = ref<number>(DEFAULT_VIDEO_STATE.rate);
  const varispeed = ref<boolean>(DEFAULT_VIDEO_STATE.varispeed);
  const pointA = ref<number | null>(DEFAULT_VIDEO_STATE.pointA);
  const pointB = ref<number | null>(DEFAULT_VIDEO_STATE.pointB);
  const looping = ref<boolean>(DEFAULT_VIDEO_STATE.looping);
  const preroll = ref<boolean>(DEFAULT_VIDEO_STATE.preroll);
  const savedLoops = ref<SavedLoop[]>([]);

  const semitones = computed(() => semitoneShift(rate.value));
  const formattedA = computed(() => (pointA.value !== null ? formatTime(pointA.value) : '--:--.-'));
  const formattedB = computed(() => (pointB.value !== null ? formatTime(pointB.value) : '--:--.-'));
  const canLoop = computed(
    () => pointA.value !== null && pointB.value !== null && pointB.value > pointA.value,
  );

  const audioProc = useAudioProcessor();

  let rafId: number | null = null;
  let suppressRateChange = false;
  let cleanupRateListener: (() => void) | null = null;

  function applyRate(v: HTMLVideoElement): void {
    suppressRateChange = true;
    v.playbackRate = rate.value;
    // When pipeline is active: browser does clean resampling, SoundTouch handles pitch.
    // On fallback (CORS / unsupported): use browser WSOLA as before.
    v.preservesPitch = audioProc.fallbackActive.value ? !varispeed.value : false;
    setTimeout(() => {
      suppressRateChange = false;
    }, 50);
    audioProc.setRateAndVarispeed(rate.value, varispeed.value);
  }

  function onRateChange(): void {
    if (suppressRateChange) return;
    const v = video.value;
    if (!v) return;
    if (Math.abs(v.playbackRate - rate.value) > 0.001) {
      applyRate(v);
    }
  }

  function startLoop(): void {
    if (rafId !== null) cancelAnimationFrame(rafId);
    const tick = () => {
      const v = video.value;
      if (v && looping.value && pointA.value !== null && pointB.value !== null) {
        if (v.currentTime >= pointB.value) {
          const target = preroll.value ? Math.max(0, pointA.value - 1) : pointA.value;
          v.currentTime = target;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function attachVideo(el: HTMLVideoElement): void {
    if (cleanupRateListener) {
      cleanupRateListener();
      cleanupRateListener = null;
    }

    video.value = el;
    applyRate(el);
    audioProc.connect(el, rate.value, varispeed.value);

    el.addEventListener('ratechange', onRateChange);
    cleanupRateListener = () => el.removeEventListener('ratechange', onRateChange);

    if (looping.value) startLoop();
  }

  function detach(): void {
    stopLoop();
    if (cleanupRateListener) {
      cleanupRateListener();
      cleanupRateListener = null;
    }
    audioProc.disconnect();
    video.value = null;
  }

  function resetState(): void {
    stopLoop();
    pointA.value = null;
    pointB.value = null;
    looping.value = false;
  }

  async function loadVideoId(id: string): Promise<void> {
    videoId.value = id;
    resetState();
    await loadSavedLoops(id);
  }

  function setRate(newRate: number): void {
    rate.value = Math.min(1.5, Math.max(0.5, newRate));
    const v = video.value;
    if (v) applyRate(v);
  }

  function setVarispeed(enabled: boolean): void {
    varispeed.value = enabled;
    const v = video.value;
    if (v) applyRate(v);
  }

  function setA(): void {
    const v = video.value;
    if (!v) return;
    const time = v.currentTime;
    if (pointB.value !== null && time >= pointB.value) return;
    pointA.value = time;
    if (looping.value && !canLoop.value) {
      looping.value = false;
      stopLoop();
    }
  }

  function setB(): void {
    const v = video.value;
    if (!v) return;
    const time = v.currentTime;
    if (pointA.value !== null && time <= pointA.value) return;
    pointB.value = time;
    if (looping.value && !canLoop.value) {
      looping.value = false;
      stopLoop();
    }
  }

  function nudgeA(delta: number): void {
    if (pointA.value === null) return;
    const newA = Math.max(0, pointA.value + delta);
    if (pointB.value !== null && newA >= pointB.value) return;
    pointA.value = newA;
  }

  function nudgeB(delta: number): void {
    if (pointB.value === null) return;
    const newB = Math.max(0, pointB.value + delta);
    if (pointA.value !== null && newB <= pointA.value) return;
    pointB.value = newB;
  }

  function toggleLoop(): void {
    if (!canLoop.value) return;
    looping.value = !looping.value;
    if (looping.value) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  function setLooping(on: boolean): void {
    if (on && !canLoop.value) return;
    looping.value = on;
    if (on) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  function togglePreroll(): void {
    preroll.value = !preroll.value;
  }

  function storageKey(id: string): `local:tapewarp_loops_${string}` {
    return `local:tapewarp_loops_${id}`;
  }

  async function loadSavedLoops(id: string): Promise<void> {
    const key = storageKey(id);
    const loops = await storage.getItem<SavedLoop[]>(key);
    savedLoops.value = loops ?? [];
  }

  async function saveCurrentLoop(name: string): Promise<void> {
    if (pointA.value === null || pointB.value === null) return;
    const id = videoId.value;
    if (!id) return;

    const loop: SavedLoop = {
      id: `${Date.now()}`,
      name,
      videoId: id,
      pointA: pointA.value,
      pointB: pointB.value,
      rate: rate.value,
      varispeed: varispeed.value,
      createdAt: Date.now(),
    };

    const key = storageKey(id);
    const existing = await storage.getItem<SavedLoop[]>(key) ?? [];
    const updated = [...existing, loop];
    await storage.setItem(key, updated);
    savedLoops.value = updated;
  }

  async function deleteLoop(loopId: string): Promise<void> {
    const id = videoId.value;
    if (!id) return;
    const key = storageKey(id);
    const existing = await storage.getItem<SavedLoop[]>(key) ?? [];
    const updated = existing.filter(l => l.id !== loopId);
    await storage.setItem(key, updated);
    savedLoops.value = updated;
  }

  function loadLoop(loop: SavedLoop): void {
    pointA.value = loop.pointA;
    pointB.value = loop.pointB;
    setRate(loop.rate);
    setVarispeed(loop.varispeed);
    const v = video.value;
    if (v) v.currentTime = loop.pointA;
  }

  onUnmounted(() => {
    detach();
  });

  // Expose getVideoIdFromUrl for the panel component
  const getCurrentVideoId = getVideoIdFromUrl;

  return {
    video,
    videoId,
    rate,
    varispeed,
    pointA,
    pointB,
    looping,
    preroll,
    savedLoops,
    semitones,
    formattedA,
    formattedB,
    canLoop,
    attachVideo,
    detach,
    resetState,
    loadVideoId,
    setRate,
    setVarispeed,
    setA,
    setB,
    nudgeA,
    nudgeB,
    toggleLoop,
    setLooping,
    togglePreroll,
    saveCurrentLoop,
    deleteLoop,
    loadLoop,
    formatTime,
    getCurrentVideoId,
  };
}
