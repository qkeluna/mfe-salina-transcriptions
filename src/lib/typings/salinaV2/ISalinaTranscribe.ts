export interface TranscribeMetadata {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  from_: number;
  to: number;
}

export interface TranscribeWord {
  _id: string;
  word: string;
  timestamp_start: string;
  timestamp_end: string;
  speaker: string;
  version: number;
}

export interface TranscribeSegment {
  segment_id: string;
  timestamp_start: string;
  timestamp_end: string;
  speaker: string;
  version: number;
  words?: TranscribeWord[];
  segment_text: string;
  timestamp_cpl?: number;
  timestamp_cpm?: number;
  timestamp_wpm?: number;
  timestamp_cps?: number;
  timestamp_wps?: number;
  proofread?: boolean;
  segment_idx?: number;
}

export interface TranscribeSentence {
  sentence_id: string;
  timestamp_start: string;
  timestamp_end: string;
  version: number;
  segments: TranscribeSegment[];
  sentence_text: string;
  words?: TranscribeWord[];
}

export interface TranscriptByParagraphs {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  version: number;
  sentences: TranscribeSentence[];
  words?: TranscribeWord[];
}

export interface TranscriptByParagraphsResponse {
  server_response: string;
  success: boolean;
  data: TranscriptByParagraphs[];
  metadata: TranscribeMetadata;
}

export interface TranscriptBySegmentsResponse {
  data: TranscribeSegment[];
  meta: TranscribeMetadata;
}

export interface TranscriptBySentencesResponse {
  data: TranscribeSentence[];
  metadata: TranscribeMetadata;
}
