import { ref } from 'vue';
import { SoundTouch } from 'soundtouchjs';

// Singleton AudioContext — created once, reused across SPA navigations
let sharedCtx: AudioContext | null = null;
function getCtx(): AudioContext {
  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new AudioContext();
  return sharedCtx;
}

// Prevent double-wrapping the same <video> element
const sourceCache = new WeakMap<HTMLVideoElement, MediaElementAudioSourceNode>();

export function useAudioProcessor() {
  const pipelineActive = ref(false);
  const fallbackActive = ref(false);

  let processorNode: ScriptProcessorNode | null = null;
  let soundtouch: SoundTouch | null = null;
  let connectedEl: HTMLVideoElement | null = null;
  let seekedHandler: (() => void) | null = null;
  let currentRate = 1.0;
  let currentVarispeed = false;

  function updatePitch(): void {
    if (!soundtouch) return;
    soundtouch.pitch = currentVarispeed ? 1.0 : 1.0 / currentRate;
  }

  function teardown(): void {
    processorNode?.disconnect();
    processorNode = null;
    soundtouch = null;
    if (connectedEl && seekedHandler) {
      connectedEl.removeEventListener('seeked', seekedHandler);
    }
    connectedEl = null;
    seekedHandler = null;
    pipelineActive.value = false;
    fallbackActive.value = false;
  }

  function buildGraph(el: HTMLVideoElement): void {
    const ctx = getCtx();
    let sourceNode: MediaElementAudioSourceNode;
    try {
      const cached = sourceCache.get(el);
      sourceNode = cached ?? ctx.createMediaElementSource(el);
      if (!cached) sourceCache.set(el, sourceNode);
    } catch {
      fallbackActive.value = true;
      return;
    }

    soundtouch = new SoundTouch();
    soundtouch.tempo = 1.0;
    updatePitch();

    const BUFFER = 4096;
    processorNode = ctx.createScriptProcessor(BUFFER, 2, 2);

    // Pre-allocate buffers to avoid GC in the audio callback
    const inBuf = new Float32Array(BUFFER * 2);
    const outBuf = new Float32Array(BUFFER * 2);

    processorNode.onaudioprocess = (e: AudioProcessingEvent): void => {
      const st = soundtouch;
      if (!st) return;
      const iL = e.inputBuffer.getChannelData(0);
      const iR = e.inputBuffer.getChannelData(1);
      for (let i = 0; i < BUFFER; i++) {
        inBuf[i * 2]     = iL[i];
        inBuf[i * 2 + 1] = iR[i];
      }
      st.inputBuffer.putSamples(inBuf, 0, BUFFER);
      st.process();
      const available = st.outputBuffer.frameCount;
      const got = Math.min(BUFFER, available);
      const oL = e.outputBuffer.getChannelData(0);
      const oR = e.outputBuffer.getChannelData(1);
      if (got > 0) {
        st.outputBuffer.receiveSamples(outBuf, got);
        for (let i = 0; i < BUFFER; i++) {
          oL[i] = i < got ? outBuf[i * 2]     : 0;
          oR[i] = i < got ? outBuf[i * 2 + 1] : 0;
        }
      } else {
        oL.fill(0);
        oR.fill(0);
      }
    };

    sourceNode.connect(processorNode);
    processorNode.connect(ctx.destination);
    pipelineActive.value = true;

    seekedHandler = () => {
      if (!soundtouch) return;
      soundtouch.inputBuffer.clear();
      soundtouch.outputBuffer.clear();
      soundtouch.clear();
    };
    el.addEventListener('seeked', seekedHandler);
    connectedEl = el;
  }

  function connect(el: HTMLVideoElement, rate: number, varispeed: boolean): void {
    currentRate = rate;
    currentVarispeed = varispeed;
    if (connectedEl === el && pipelineActive.value) { updatePitch(); return; }
    if (connectedEl) teardown();
    buildGraph(el);
  }

  function setRateAndVarispeed(rate: number, varispeed: boolean): void {
    currentRate = rate;
    currentVarispeed = varispeed;
    updatePitch();
  }

  function disconnect(): void { teardown(); }

  return { pipelineActive, fallbackActive, connect, disconnect, setRateAndVarispeed };
}
