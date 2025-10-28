/* eslint-disable import/no-cycle */
/* eslint-disable no-restricted-syntax */
import {
  ITranscribeSchema,
  ITranscriptTimestamps,
} from '@/lib/typings/ISalina';
// import { create } from 'zustand';

import { HighlightOptionValue } from '@/components/customs/Transcription/HighlightSelection';
import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import {
  IVADAnalysisData,
  TranscribeSegment,
  TranscribeWord,
  VersionHistory,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SetState, create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';
import { IWordSegments } from './videoStore';

export type TranscriptWordProps = IWordSegments;

export type SegmentWordProps = {
  segment_idx: number;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  words: TranscriptWordProps[];
};

export type TranscriptItem = {
  segment_idx: number;
  // segments: SegmentWordProps[];
  timestamp_cpl: number;
  timestamp_cpm: number;
  timestamp_cps: number;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  timestamp_wpm: number;
  timestamp_wps: number;
  words: TranscriptWordProps[];
};

export type EditInfo = {
  text: string;
  wps: number;
  wpm: number;
  cps: number;
  cpm: number;
  cpl: number;
};

type ProcessStatusProps = {
  statusInPercentage: string;
  statusInWords: string;
};

export type CloseCaptionType = 'off' | 'transcript' | 'translated';
export type TranscriptView = 'transcript' | 'closecaption' | 'sentence';

interface TranscribeState {
  closeCaptionDetails: TranscribeSegment[];
  chunkedCloseCaptionDetails?: TranscribeSegment[];
  transcriptDetails: any[];
  videoDetails: ITranscribeSchema | undefined;
  videoLink: string;
  processId: string | undefined;

  processStatus?: ProcessStatusProps;
  setProcessStatus: (reponse: ProcessStatusProps) => void;

  setCloseCaptionDetails: (closeCaptionDetails: TranscribeSegment[]) => void;
  setChunkedCloseCaptionDetails: (
    chunkedCloseCaptionDetails: TranscribeSegment[],
  ) => void;
  addCloseCaptionDetails: (closeCaptionDetails: TranscribeSegment) => void;

  setTranscriptDetails: (value: any) => void;
  setVideoDetails: (value: ITranscribeSchema) => void;
  setVideoLink: (value: string) => void;
  setProcessId: (processId: string | undefined) => void;

  wordTranscriptDetails: TranscriptWordProps[];
  setWordTranscriptDetails: (response: TranscriptWordProps[]) => void;

  isHighlightedText: boolean;
  setIsHighlightedText: (response: boolean) => void;
  chunkedDuration: any[];
  setChunkedDuration: (value: any[]) => void;
  currentTimestamp: string;
  setCurrentTimestamp: (value: string) => void;
  clickedProgress: boolean;
  setClickedProgress: (value: boolean) => void;
  audioStreamLink: string;
  setAudioStreamLink: (value: string) => void;
  showShareModal: boolean;
  setShowShareModal: (value: boolean) => void;
  generatedShareToken?: string;
  setGeneratedShareToken: (value?: string) => void;
  updatedTranscribeTimestamp: ITranscriptTimestamps[];
  setUpdatedTranscribeTimestamp: (value: ITranscriptTimestamps[]) => void;
  salinaTranscribe: boolean;
  setSalinaTranscribe: (value: boolean) => void;

  currentCloseCaption: string;
  setCurrentCloseCaption: (value: string) => void;

  // cc for close caption
  selectedCCToShow: CloseCaptionType;
  setSelectedCCToShow: (value: CloseCaptionType) => void;

  showChatroom: boolean;
  setShowChatroom: (value: boolean) => void;
  showTranscriptWithCC: boolean;
  setShowTranscriptWithCC: (value: boolean) => void;
  showNotes: boolean;
  setShowNotes: (value: boolean) => void;
  isNotesClicked: boolean;
  setIsNotesClicked: (value: boolean) => void;
  activeNoteId: string;
  setActiveNoteId: (value: string) => void;
  editInfo: EditInfo;
  setEditInfo: (value: EditInfo) => void;

  selectedHighlightOption: HighlightOptionValue;
  setSelectedHighlightOption: (value: HighlightOptionValue) => void;

  selectedTranscriptView: TranscriptView;
  setSelectedTranscriptView: (value: TranscriptView) => void;

  isTranscriptEditing: boolean;
  setIsTranscriptEditing: (value: boolean) => void;

  isTranslationsEditing: boolean;
  setIsTranslationsEditing: (value: boolean) => void;

  pendingEdits: Record<string, any[]>;
  setPendingEdits: (value: Record<string, any[]>) => void;
  addPendingEdit: (paragraphId: string, edit: any) => void;
  isSavingEdits: boolean;
  setIsSavingEdits: (value: boolean) => void;

  versionHistory: VersionHistory[];
  setVersionHistory: (value: VersionHistory[]) => void;

  isRefetchingVersion: boolean;
  setIsRefetchingVersion: (value: boolean) => void;

  translatedVersionHistory: VersionHistory[];
  setTranslatedVersionHistory: (value: VersionHistory[]) => void;

  isWordConfidenceOn: boolean;
  setIsWordConfidenceOn: (value: boolean) => void;

  activeSidePannel: string[];
  setActiveSidePannel: (value: string[]) => void;
  addActiveSidePannel: (value: string) => void;

  // missing transcript state
  reprocessLanguage: LanguageProps;
  setReprocessLanguage: (value: LanguageProps) => void;
  // reprocess modal data from timeline add card
  openReprocessModalData: {
    reprocessData: any;
    missing_transcript_duration: number;
    openReprocessModal: boolean;
  };
  setOpenReprocessModalData: (value: {
    reprocessData: any;
    missing_transcript_duration: number;
    openReprocessModal: boolean;
  }) => void;

  // vad analysis state
  vadAnalysis: IVADAnalysisData;
  setVADAnalysis: (value: IVADAnalysisData) => void;
  isReprocessingEnabled: boolean;
  setIsReprocessingEnabled: (value: boolean) => void;

  currentLanguageValue: string;
  setCurrentLanguageValue: (value: string) => void;
  openChangeLanguageModal: boolean;
  setOpenChangeLanguageModal: (value: boolean) => void;

  // selected text data for manual override
  selectedTextData: {
    words: TranscribeWord[];
    containerId: string;
    containerType: 'paragraph' | 'closecaption' | 'sentence';
    selectedText: string;
  } | null;
  setSelectedTextData: (
    data: {
      words: TranscribeWord[];
      containerId: string;
      containerType: 'paragraph' | 'closecaption' | 'sentence';
      selectedText: string;
    } | null,
  ) => void;

  isChangeLanguageTriggered: boolean;
  setIsChangeLanguageTriggered: (value: boolean) => void;
}

const zustandTranscribeStore = (set: SetState<TranscribeState>) => ({
  closeCaptionDetails: [],
  chunkedCloseCaptionDetails: [],
  transcriptDetails: [],
  videoDetails: undefined as ITranscribeSchema | undefined, // Ensure a proper type here
  videoLink: '',
  processId: undefined,

  processStatus: { statusInPercentage: '', statusInWords: '' },
  setProcessStatus: (response: any) => set({ processStatus: { ...response } }),

  setCloseCaptionDetails: (closeCaptionDetails: TranscribeSegment[]) =>
    set({ closeCaptionDetails }),

  addCloseCaptionDetails: (closeCaptionDetails: TranscribeSegment) =>
    set((state) => ({
      closeCaptionDetails: [
        ...(state.closeCaptionDetails || []),
        closeCaptionDetails,
      ],
    })),

  setChunkedCloseCaptionDetails: (
    chunkedCloseCaptionDetails: TranscribeSegment[],
  ) => set({ chunkedCloseCaptionDetails }),

  setTranscriptDetails: (value: any) => set({ transcriptDetails: value }),
  setVideoDetails: (value?: ITranscribeSchema) => set({ videoDetails: value }),
  setVideoLink: (value: string) => set({ videoLink: value }),
  setProcessId: (processId: string | undefined) => set({ processId }),

  wordTranscriptDetails: [],
  setWordTranscriptDetails: (response: TranscriptWordProps[]) =>
    set({ wordTranscriptDetails: response }),

  isHighlightedText: false,
  setIsHighlightedText: (response: boolean) =>
    set({ isHighlightedText: response }),

  chunkedDuration: [],
  setChunkedDuration: (value: any[]) => set({ chunkedDuration: value }),
  currentTimestamp: '00:00:00.000',
  setCurrentTimestamp: (value: string) => set({ currentTimestamp: value }),
  clickedProgress: false,
  setClickedProgress: (value: boolean) => set({ clickedProgress: value }),
  audioStreamLink: '',
  setAudioStreamLink: (value: string) => set({ audioStreamLink: value }),
  showShareModal: false,
  setShowShareModal: (value: boolean) => set({ showShareModal: value }),
  generatedShareToken: undefined,
  setGeneratedShareToken: (value?: string) =>
    set({ generatedShareToken: value }),
  updatedTranscribeTimestamp: [],
  setUpdatedTranscribeTimestamp: (value: ITranscriptTimestamps[]) =>
    set({ updatedTranscribeTimestamp: value }),
  salinaTranscribe: false,
  setSalinaTranscribe: (value: boolean) => set({ salinaTranscribe: value }),

  currentCloseCaption: '',
  setCurrentCloseCaption: (value: string) =>
    set({ currentCloseCaption: value }),

  selectedCCToShow: 'off' as CloseCaptionType,
  setSelectedCCToShow: (value: CloseCaptionType) =>
    set({ selectedCCToShow: value }),

  showChatroom: false,
  setShowChatroom: (value: boolean) => set({ showChatroom: value }),
  showTranscriptWithCC: false,
  setShowTranscriptWithCC: (value: boolean) =>
    set({ showTranscriptWithCC: value }),
  showNotes: false,
  setShowNotes: (value: boolean) => set({ showNotes: value }),
  isNotesClicked: false,
  setIsNotesClicked: (value: boolean) => set({ isNotesClicked: value }),
  activeNoteId: '',
  setActiveNoteId: (value: string) => set({ activeNoteId: value }),
  editInfo: {
    text: '',
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  },
  setEditInfo: (value: EditInfo) => set({ editInfo: value }),

  selectedHighlightOption: '' as HighlightOptionValue,
  setSelectedHighlightOption: (value: HighlightOptionValue) =>
    set({ selectedHighlightOption: value }),

  selectedTranscriptView: (() => {
    if (typeof window !== 'undefined') {
      const { pathname } = window.location;
      if (pathname.includes('/closecaption')) return 'closecaption';
      if (pathname.includes('/sentence')) return 'sentence';
      return 'transcript';
    }
    return 'transcript';
  })() as TranscriptView,
  setSelectedTranscriptView: (value: TranscriptView) =>
    set({ selectedTranscriptView: value }),

  isTranscriptEditing: false,
  setIsTranscriptEditing: (value: boolean) =>
    set({ isTranscriptEditing: value }),

  isTranslationsEditing: false,
  setIsTranslationsEditing: (value: boolean) =>
    set({ isTranslationsEditing: value }),

  pendingEdits: {} as Record<string, any[]>,
  setPendingEdits: (pendingEdits: Record<string, any[]>) =>
    set({ pendingEdits }),
  addPendingEdit: (paragraphId: string, edit: any) =>
    set((state) => {
      const currentEdits = { ...state.pendingEdits };
      currentEdits[paragraphId] = [...(currentEdits[paragraphId] || []), edit];
      return { pendingEdits: currentEdits };
    }),
  isSavingEdits: false,
  setIsSavingEdits: (value: boolean) => set({ isSavingEdits: value }),

  versionHistory: [],
  setVersionHistory: (value: VersionHistory[]) =>
    set({ versionHistory: value }),

  isRefetchingVersion: false,
  setIsRefetchingVersion: (value: boolean) =>
    set({ isRefetchingVersion: value }),

  translatedVersionHistory: [],
  setTranslatedVersionHistory: (value: VersionHistory[]) =>
    set({ translatedVersionHistory: value }),

  isWordConfidenceOn: false,
  setIsWordConfidenceOn: (value: boolean) => set({ isWordConfidenceOn: value }),

  activeSidePannel: ['video'],

  setActiveSidePannel: (value: string[]) => set({ activeSidePannel: value }),

  addActiveSidePannel: (value: string) =>
    set((state) => ({
      activeSidePannel: [...(state.activeSidePannel || []), value],
    })),

  reprocessLanguage: {} as LanguageProps,
  setReprocessLanguage: (value: LanguageProps) =>
    set({ reprocessLanguage: value }),

  openReprocessModalData: {
    reprocessData: {} as any,
    missing_transcript_duration: 0,
    openReprocessModal: false,
  },
  setOpenReprocessModalData: (value: {
    reprocessData: any;
    missing_transcript_duration: number;
    openReprocessModal: boolean;
  }) => set({ openReprocessModalData: value }),

  vadAnalysis: {} as IVADAnalysisData,
  setVADAnalysis: (value: IVADAnalysisData) => set({ vadAnalysis: value }),

  isReprocessingEnabled: false,
  setIsReprocessingEnabled: (value: boolean) =>
    set({ isReprocessingEnabled: value }),

  currentLanguageValue: '',
  setCurrentLanguageValue: (value: string) =>
    set({ currentLanguageValue: value }),
  openChangeLanguageModal: false,
  setOpenChangeLanguageModal: (value: boolean) =>
    set({ openChangeLanguageModal: value }),

  selectedTextData: null,
  setSelectedTextData: (
    data: {
      words: TranscribeWord[];
      containerId: string;
      containerType: 'paragraph' | 'closecaption' | 'sentence';
      selectedText: string;
    } | null,
  ) => set({ selectedTextData: data }),

  isChangeLanguageTriggered: false,
  setIsChangeLanguageTriggered: (value: boolean) =>
    set({ isChangeLanguageTriggered: value }),
});

export const usetranscribeStore = create<TranscribeState>()(
  zustandTranscribeStore,
);

export const transcribeStore = createStoreWithSelectors(usetranscribeStore);
