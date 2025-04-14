export interface TranslatedParagraphApiResponse {
  success: boolean;
  server_response: string;
  message: string;
  data: TranslatedParagraps;
  metadata: Metadata;
}

interface Metadata {
  has_more: boolean;
  next_cursor?: any;
  limit: number;
}

export interface TranslatedParagraps {
  _id: string;
  language: string;
  model?: any;
  transcribe_timestamps: TranslatedTimestampData[];
}

export interface TranslatedTimestampData {
  _id: string;
  paragraph_idx: number;
  process_id: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  sentences: Sentence[];
  words?: TranslatedWords[];
  is_reprocess?: boolean;
}

interface Sentence {
  _id: string;
  process_id: string;
  sentence_idx: number;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  words: TranslatedWords[];
}

export interface TranslatedWords {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;

  process_id?: string;
  confidence?: number;
  speaker?: string;
  word_segment_idx?: number;
  is_deleted?: boolean;
  created_by?: string;
  updated_by?: string;
  date_created?: string;
  date_updated?: string;
}

export interface TranslatedCloseCaption {
  id?: string;
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text?: string;
  words: TranslatedWords[];
  process_id?: string;
}

// TRANSLATED SEGMENTS

export interface TranslatedSegmentsResponse {
  data: TranslatedCloseCaption[];
  metadata: {
    total: number;
    skip: number;
    limit: number;
    page: number;
    total_pages: number;
  };
}

// TRANSLATED SEGMENTS
