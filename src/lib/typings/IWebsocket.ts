// * TRANSLATED TRANSCRIPT DATA FROM SOCKET
export interface TranslatedTranscriptWebsocketData {
  data: Data;
  progress_info: ProgressInfo;
  process_type: string;
  status?: string;
}

export interface Data {
  process_id: string;
  timestamp_start: string;
  timestamp_end: string;
  transcript_total_lines: number;
  origin_translation_iso_code: string;
  target_translation_iso_code: string;
  translated_by: string;
  model: string;
  is_reprocess: boolean;
  is_match_word_count: boolean;
  to_reprocess: ToReprocess;
}

export interface ToReprocess {
  original_paragraph_id: string;
  paragraph_id: string;
  paragraph_idx: number;
  paragraph_text: string;
  sentences: Sentences[];
}

export interface Sentences {
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  sentence_id: string;
  sentence_idx: number;
  words: Word[];
}

export interface Segment {
  segment_id: string;
  segment_idx: number;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  words: Word[];
}

export interface Word {
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  _id: string;
}

export interface ProgressInfo {
  percentDone: string;
  percentDoneAsNumber: number;
}

// * TRANSLATED TRANSCRIPT DATA FROM SOCKET
