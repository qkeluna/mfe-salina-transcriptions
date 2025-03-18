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
  words: TranscribeWord[];
  segment_text: string;
}

export interface TranscribeSentence {
  sentence_id: string;
  timestamp_start: string;
  timestamp_end: string;
  version: number;
  segments: TranscribeSegment[];
  sentence_text: string;
}

export interface TranscriptByParagraphs {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  version: number;
  sentences: TranscribeSentence[];
}

export interface TranscriptByParagraphsResponse {
  data: TranscriptByParagraphs[];
  metadata: TranscribeMetadata;
  success: boolean;
  server_response: string;
}

export interface TranscriptBySegmentsResponse {
  data: TranscribeSegment[];
  metadata: TranscribeMetadata;
}

export interface TranscriptBySentencesResponse {
  data: TranscribeSentence[];
  metadata: TranscribeMetadata;
}
