/* eslint-disable no-restricted-syntax */
// import { socket } from '@/socket';
// import { create } from 'zustand';

// import { SetState, create } from 'zustand';
// import { createStoreWithSelectors } from './createStoreWithSelectors';
import { StoreApi, UseBoundStore, SetState, create } from 'zustand';
import { shallow } from 'zustand/shallow';

type GenericState = Record<string, any>;
const createStoreWithSelectors = <T extends GenericState>(
  store: UseBoundStore<StoreApi<T>>,
): (<K extends keyof T>(keys: K[]) => Pick<T, K>) => {
  const useStore: <K extends keyof T>(keys: K[]) => Pick<T, K> = <
    K extends keyof T,
  >(
    keys: K[],
  ) => {
    return store((state) => {
      const x: any = {};
      if (Array.isArray(keys)) {
        for (const key of keys) {
          x[key] = state[key];
        }
      }

      return x as Pick<T, K>;
    }, shallow);
  };

  return useStore;
};

export type ContextType = {
  setTranscription: React.Dispatch<
    React.SetStateAction<ISegments[] | undefined>
  >;
  transcription?: ISegments[];
  parsedCloseCaption?: ISegments[];
  setParsedCloseCaption: React.Dispatch<React.SetStateAction<ISegments[]>>;
};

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
  confidence?: number | null;
  timestamp_text: string;
  word_segment_idx?: number;
  _id?: string;
  speaker?: string;
  version?: number;
  word?: string;
}

export interface ISegments {
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  speaker?: string;
  words?: IWordSegments[];
  segment_idx: number;
  _id?: string | undefined;
  proofread?: boolean;
  language?: string;
  language_code?: string;
  transcription_segment?: number;
}

// export interface IProgressiveTranscription {
//   language_code: string;
//   language?: string;
//   text: string;
//   segments: ISegments[];
//   transcription_segment?: number | undefined;
// }

// type WebsocketWordType = {
//   confidence: 0.99707;
//   segment_id: '67e20f8686e5a5a16e666c4b';
//   speaker: 'A';
//   timestamp_end: '00:00:12.079';
//   timestamp_start: '00:00:11.791';
//   word: 'Police';
//   _id: '67e20f8686e5a5a16e666c89';
// };

// type WebsocketSegmentType = {
//   segment_idx: number | undefined;
//   timestamp_end: string;
//   timestamp_start: string;
//   timestamp_text: string;
// };

export type TranscriptionType = {
  language_code: string;
  timestamp_text: string;
  segments: ISegments[];
  timestamp_start: string;
  timestamp_end: string;
  transcription_segment?: number | undefined;
  _id?: string | undefined;
};

export interface IProgressiveTranslation {
  is_reprocess?: boolean;
  language_code: string;
  text: string;
  segments: Omit<ISegments, 'words'>[];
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
  video_source: File;
  waveform?: IWaveform;
  translations?: any[];
  transcript?: TranscriptionType[] | [];
  status?: string;
  bebot_file_id?: string;
  bebot_room_id?: string;
  video_summary?: string;
  default_title?: string;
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
  language?: string;
  language_code?: string;
  missing_transcript_check?: {
    hasChecked: boolean;
    lastCheckedAt: string;
    hasMissingTranscripts: boolean;
  };
}

export interface IVideoTranscriptionDB {
  isComplete: boolean;
  isMissingTranscriptFetched: boolean;
  numberpagescached: number;
  data: TranscriptionType[];
}

export interface ICachedTranscriptions {
  [key: string]: Object[];
}
export interface StoreState {
  uploadedVideos: IVideo[];
  setUploadedVideos: (value: IVideo[]) => void;
  removeVideos: () => void;
  transcodedData: IVideo;
  setTranscodedData: (value: IVideo | any, toAppend?: boolean) => void;
  clearTranscodedData: () => void;
  loaded: boolean;
  setLoaded: (value: boolean) => void;
  transcription?: TranscriptionType[];
  setTranscription: (value: TranscriptionType[], toAppend?: boolean) => void;
  status: string;
  setStatus: (value: string) => void;
  refetch: boolean;
  setRefetch: (value: boolean) => void;
  thumbnail: string;
  setThumbnail: (value: string) => void;
  numberpagescached: number;
  setnumberpagescached: (value: number) => void;
  isTranscriptionComplete: boolean;
  setisTranscriptionComplete: (value: boolean) => void;
  currentTranscriptPage: number;
  setcurrentTranscriptPage: (value: number) => void;
  totalTranscriptPages: number;
  settotalTranscriptPages: (value: number) => void;
  cachedTranscriptions: ICachedTranscriptions;
  setcachedTranscriptions: (value: ICachedTranscriptions) => void;

  initialVideoLanguage: string;
  setInitialVideoLanguage: (value: string) => void;
}

const transcodedDataInitialValue: IVideo = {
  id: '',
  video_url: '',
  audio_url: '',
  file_name: '',
  source_file_type: 'video/mp4',
  created_at: '',
  video_base64: '',
  audio_base64: '',
  thumbnail: '',
  video_source: new File([], ''),
  waveform: undefined,
  default_title: 'input-mp3',
};

const zustandVideoStore = (set: SetState<StoreState>) => ({
  uploadedVideos: [],
  setUploadedVideos: (value: IVideo[]) => set({ uploadedVideos: value }),
  removeVideos: () => set({ uploadedVideos: [] }),
  transcodedData: transcodedDataInitialValue,
  clearTranscodedData: () =>
    set({ transcodedData: transcodedDataInitialValue }),
  // setTranscodedData: (value: IVideo) => set({ transcodedData: value }),
  setTranscodedData: (value: IVideo | any, toAppend?: boolean) => {
    if (toAppend) {
      set((state: any) => {
        if (state.transcodedData) {
          return { transcodedData: { ...state.transcodedData, ...value } };
        }

        return { transcodedData: value };
      });
      return;
    }
    set({ transcodedData: value });
  },
  loaded: false,
  setLoaded: (value: boolean) => set({ loaded: value }),
  transcription: undefined,
  setTranscription: (value: TranscriptionType[], toAppend?: boolean) => {
    if (toAppend) {
      set((state: any) => {
        if (state.transcription) {
          return { transcription: [...state.transcription, ...value] };
        }

        return { transcription: value };
      });
      return;
    }
    set({ transcription: value });
  },
  status: '',
  setStatus: (value: string) => set({ status: value }),
  refetch: false,
  setRefetch: (value: boolean) => set({ refetch: value }),
  thumbnail: '',
  setThumbnail: (value: string) => set({ thumbnail: value }),
  numberpagescached: 1,
  setnumberpagescached: (value: number) => set({ numberpagescached: value }),
  isTranscriptionComplete: false,
  setisTranscriptionComplete: (value: boolean) =>
    set({ isTranscriptionComplete: value }),
  currentTranscriptPage: 1,
  setcurrentTranscriptPage: (value: number) =>
    set({ currentTranscriptPage: value }),
  totalTranscriptPages: 1,
  settotalTranscriptPages: (value: number) =>
    set({ totalTranscriptPages: value }),
  cachedTranscriptions: {},
  setcachedTranscriptions: (value: ICachedTranscriptions) =>
    set({ cachedTranscriptions: value }),

  initialVideoLanguage: '',
  setInitialVideoLanguage: (value: string) =>
    set({ initialVideoLanguage: value }),
});

const useInitVideoStore = create<StoreState>()(zustandVideoStore);

export const useVideoStore = createStoreWithSelectors(useInitVideoStore);
