import { create } from "zustand";

export interface IWaveform {
  bits: number;
  channels: number;
  data: (Float32Array | number[])[];
  length: number;
  sample_rate: number;
  samples_per_pixel: number;
  version: number;
}

export interface IWordSegments {
  timestamp_end: string;
  timestamp_start: string;
  confidence: number;
  timestamp_text: string;
  word_segment_idx: number;
}

export interface ISegments {
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  words: IWordSegments[];
  segment_idx: number;
  _id: string;
  proofread?: boolean;
}

export interface IProgressiveTranscription {
  language_code: string;
  text: string;
  segments: ISegments[];
}

export interface IVideoDataDB {
  id: string;
  file_name: string;
  source_file_type: string;
  created_at: string;
  thumbnail?: string;
  status?: string;
  bebot_file_id?: string;
  bebot_room_id?: string;
  video_url: string | ArrayBuffer | Blob;
  audio_url: string;
  video_source?: File;
}

export interface IVideoTranscriptionDB {
  isComplete: boolean;
  numberpagescached: number;
  data: IProgressiveTranscription[];
}

export interface IVideo {
  id: string;
  video_url: string | ArrayBuffer | Blob;
  audio_url: string;
  file_name: string;
  source_file_type: string;
  created_at: string;
  video_base64?: string | ArrayBuffer | Blob | null;
  audio_base64?: string | ArrayBuffer | Blob | null;
  thumbnail?: string;
  video_source?: File;
  waveform?: IWaveform;
  translations?: any[];
  transcript?: IProgressiveTranscription[] | [];
  status?: string;
  bebot_file_id?: string;
}

export interface StoreState {
  uploadedVideos: IVideo[];
  setUploadedVideos: (value: IVideo[]) => void;
  removeVideos: () => void;
  transcodedData: IVideo;
  setTranscodedData: (value: IVideo) => void;
  clearTranscodedData: () => void;
  loaded: boolean;
  setLoaded: (value: boolean) => void;
  isWsConnected: boolean;
  setIsWsConnected: (value: boolean) => void;
  transcription?: IProgressiveTranscription[];
  setTranscription: (value: IProgressiveTranscription[]) => void;
  status: string;
  setStatus: (value: string) => void;
}

const transcodedDataInitialValue: IVideo = {
  id: "",
  video_url: "",
  audio_url: "",
  file_name: "input.mp3",
  source_file_type: "video/mp4",
  created_at: "",
  video_base64: "",
  audio_base64: "",
  thumbnail: "",
  video_source: new File([], ""),
  waveform: undefined,
};

export const useVideoStore = create<StoreState>()((set) => ({
  uploadedVideos: [],
  setUploadedVideos: (value: IVideo[]) => set({ uploadedVideos: value }),
  removeVideos: () => set({ uploadedVideos: [] }),
  transcodedData: transcodedDataInitialValue,
  clearTranscodedData: () =>
    set({ transcodedData: transcodedDataInitialValue }),
  setTranscodedData: (value: IVideo) => set({ transcodedData: value }),
  loaded: false,
  setLoaded: (value: boolean) => set({ loaded: value }),
  isWsConnected: false,
  setIsWsConnected: (value: boolean) => set({ isWsConnected: value }),
  transcription: undefined,
  setTranscription: (value: IProgressiveTranscription[]) =>
    set({ transcription: value }),
  status: "",
  setStatus: (value: string) => set({ status: value }),
}));
