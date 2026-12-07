import { watch, onUnmounted, type Ref } from 'vue';

const CONTAINER_SEL = '.ytp-progress-bar-container';
const OVERLAY_ID    = 'tapewarp-ab-overlay';

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const MOD   = isMac ? '⌘' : 'Ctrl';

export function useProgressBarOverlay(
  pointA: Ref<number | null>,
  pointB: Ref<number | null>,
  video:  Ref<HTMLVideoElement | null>,
): void {

  // --- Drag wiring -----------------------------------------------------------

  // Attaches a Cmd/Ctrl+drag handler to a marker element.
  // During drag, writes directly to the ref so Vue reactivity updates the
  // marker position in real time.
  function attachDrag(el: HTMLElement, setter: (t: number) => void): void {
    el.addEventListener('mousedown', (e: MouseEvent) => {
      const hasModifier = isMac ? e.metaKey : e.ctrlKey;
      if (!hasModifier) return;

      e.preventDefault();
      e.stopPropagation();

      const container = document.querySelector<HTMLElement>(CONTAINER_SEL);
      if (!container) return;
      const v = video.value;
      const duration = v?.duration ?? 0;
      if (!isFinite(duration) || duration <= 0) return;

      document.body.style.cursor = 'ew-resize';

      function onMove(me: MouseEvent): void {
        me.preventDefault();
        me.stopPropagation();
        const rect = container!.getBoundingClientRect();
        const fraction = Math.max(0, Math.min(1, (me.clientX - rect.left) / rect.width));
        setter(fraction * duration);
      }

      function onUp(ue: MouseEvent): void {
        ue.preventDefault();
        document.body.style.cursor = '';
        document.removeEventListener('mousemove', onMove, true);
        document.removeEventListener('mouseup',   onUp,   true);
      }

      // Capture phase: our handlers run before YouTube's listeners
      document.addEventListener('mousemove', onMove, true);
      document.addEventListener('mouseup',   onUp,   true);
    });
  }

  // --- DOM helpers -----------------------------------------------------------

  function ensureOverlay(): {
    region:  HTMLElement;
    markerA: HTMLElement;
    markerB: HTMLElement;
  } | null {
    const container = document.querySelector(CONTAINER_SEL);
    if (!container) return null;

    // If our overlay was removed (YouTube navigation rebuilds the player),
    // re-inject it now.
    let overlay = container.querySelector<HTMLElement>(`#${OVERLAY_ID}`);
    if (!overlay) {
      document.getElementById(OVERLAY_ID)?.remove(); // remove any stale orphan

      overlay = document.createElement('div');
      overlay.id = OVERLAY_ID;
      overlay.style.cssText =
        'position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:50;';

      const region = document.createElement('div');
      region.dataset.role = 'region';
      region.style.cssText =
        'position:absolute;top:0;bottom:0;background:rgba(96,165,250,0.30);' +
        'display:none;pointer-events:none;';

      // Each marker is a 10px-wide transparent hit target (pointer-events:auto)
      // with a 2px visual pin centered inside it.  The wider target makes the
      // marker easy to grab despite the bar's compact height.

      const mA = document.createElement('div');
      mA.dataset.role = 'markerA';
      mA.title = `${MOD}+drag to move point A`;
      mA.style.cssText =
        'position:absolute;top:-3px;bottom:-3px;width:10px;' +
        'transform:translateX(-50%);display:none;' +
        'pointer-events:auto;cursor:ew-resize;';
      const mAPin = document.createElement('div');
      mAPin.style.cssText =
        'position:absolute;top:0;bottom:0;left:4px;width:2px;' +
        'background:#4ade80;border-radius:1px;pointer-events:none;';
      mA.appendChild(mAPin);

      const mB = document.createElement('div');
      mB.dataset.role = 'markerB';
      mB.title = `${MOD}+drag to move point B`;
      mB.style.cssText =
        'position:absolute;top:-3px;bottom:-3px;width:10px;' +
        'transform:translateX(-50%);display:none;' +
        'pointer-events:auto;cursor:ew-resize;';
      const mBPin = document.createElement('div');
      mBPin.style.cssText =
        'position:absolute;top:0;bottom:0;left:4px;width:2px;' +
        'background:#f87171;border-radius:1px;pointer-events:none;';
      mB.appendChild(mBPin);

      attachDrag(mA, (t) => { pointA.value = t; });
      attachDrag(mB, (t) => { pointB.value = t; });

      overlay.append(region, mA, mB);
      container.appendChild(overlay);
    }

    return {
      region:  overlay.querySelector<HTMLElement>('[data-role="region"]')!,
      markerA: overlay.querySelector<HTMLElement>('[data-role="markerA"]')!,
      markerB: overlay.querySelector<HTMLElement>('[data-role="markerB"]')!,
    };
  }

  // --- Update logic ----------------------------------------------------------

  function update(): void {
    const v        = video.value;
    const duration = v?.duration ?? 0;

    // If duration isn't ready yet the overlay will stay hidden; it will
    // be called again from the loadedmetadata listener below.
    const els = ensureOverlay();
    if (!els) return;
    const { region, markerA, markerB } = els;

    if (pointA.value !== null && isFinite(duration) && duration > 0) {
      markerA.style.left    = `${(pointA.value / duration) * 100}%`;
      markerA.style.display = 'block';
    } else {
      markerA.style.display = 'none';
    }

    if (pointB.value !== null && isFinite(duration) && duration > 0) {
      markerB.style.left    = `${(pointB.value / duration) * 100}%`;
      markerB.style.display = 'block';
    } else {
      markerB.style.display = 'none';
    }

    if (
      pointA.value !== null && pointB.value !== null &&
      isFinite(duration) && duration > 0
    ) {
      const pA = (pointA.value / duration) * 100;
      const pB = (pointB.value / duration) * 100;
      region.style.left    = `${Math.min(pA, pB)}%`;
      region.style.width   = `${Math.abs(pB - pA)}%`;
      region.style.display = 'block';
    } else {
      region.style.display = 'none';
    }
  }

  // --- Reactive wiring -------------------------------------------------------

  // Reposition whenever A or B changes
  watch([pointA, pointB], update);

  // When the video element is swapped (SPA navigation): rewire duration events
  let metadataCleanup: (() => void) | null = null;

  watch(video, (newV, oldV) => {
    if (oldV && metadataCleanup) { metadataCleanup(); metadataCleanup = null; }
    if (newV) {
      newV.addEventListener('loadedmetadata', update);
      newV.addEventListener('durationchange', update);
      metadataCleanup = () => {
        newV.removeEventListener('loadedmetadata', update);
        newV.removeEventListener('durationchange', update);
      };
    }
    update();
  }, { immediate: true });

  // --- Cleanup ---------------------------------------------------------------

  onUnmounted(() => {
    metadataCleanup?.();
    document.getElementById(OVERLAY_ID)?.remove();
  });
}
