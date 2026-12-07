declare module 'soundtouchjs' {
  interface FifoSampleBuffer {
    readonly frameCount: number;
    putSamples(samples: Float32Array, position: number, numFrames: number): void;
    receiveSamples(output: Float32Array, numFrames: number): void;
    clear(): void;
  }
  export class SoundTouch {
    pitch: number;
    tempo: number;
    rate: number;
    readonly inputBuffer: FifoSampleBuffer;
    readonly outputBuffer: FifoSampleBuffer;
    process(): void;
    clear(): void;
  }
}
