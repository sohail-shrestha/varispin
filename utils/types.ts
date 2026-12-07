export interface SavedLoop {
  id: string;
  name: string;
  videoId: string;
  pointA: number;
  pointB: number;
  rate: number;
  varispeed: boolean;
  createdAt: number;
}

export interface VideoState {
  rate: number;
  varispeed: boolean;
  pointA: number | null;
  pointB: number | null;
  looping: boolean;
  preroll: boolean;
}

export const DEFAULT_VIDEO_STATE: VideoState = {
  rate: 1.0,
  varispeed: false,
  pointA: null,
  pointB: null,
  looping: false,
  preroll: false,
};
