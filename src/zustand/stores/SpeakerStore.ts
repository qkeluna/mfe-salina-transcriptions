/* eslint-disable @typescript-eslint/naming-convention */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SpeakerSegment {
  speaker: string;
  timestamp_start: string;
  timestamp_end: string;
}

interface SpeakerState {
  speakers: Record<string, Record<string, SpeakerSegment>>;
  currentProcessId: string | null;
  updateSpeaker: (processId: string, segment: SpeakerSegment) => void;
  setSpeakers: (processId: string, speakers: SpeakerSegment[]) => void;
  clearSpeakers: (processId: string) => void;
  setCurrentProcessId: (processId: string | null) => void;
}

export const useSpeakerStore = create<SpeakerState>()(
  persist(
    (set, get) => ({
      speakers: {},
      currentProcessId: null,
      updateSpeaker: (processId, segment) => {
        const state = get();
        const processSegments = state.speakers[processId] || {};

        set({
          speakers: {
            ...state.speakers,
            [processId]: {
              ...processSegments,
              [`${segment.timestamp_start}-${segment.timestamp_end}`]: {
                ...segment,
                speaker: segment.speaker,
              },
            },
          },
        });
      },
      setSpeakers: (processId, speakers) => {
        const speakerMap = speakers.reduce<Record<string, SpeakerSegment>>(
          (acc, segment) => ({
            ...acc,
            [`${segment.timestamp_start}-${segment.timestamp_end}`]: segment,
          }),
          {},
        );

        set((state) => ({
          speakers: {
            ...state.speakers,
            [processId]: speakerMap,
          },
        }));
      },
      clearSpeakers: (processId) =>
        set((state) => {
          const { [processId]: removed, ...rest } = state.speakers;
          return { speakers: rest };
        }),
      setCurrentProcessId: (processId) => set({ currentProcessId: processId }),
    }),
    {
      name: 'speakerStorage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        speakers: state.speakers,
        currentProcessId: state.currentProcessId,
      }),
    },
  ),
);
