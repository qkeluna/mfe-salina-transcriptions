import { CONFIG } from "@/config/config";

export const SALINA = {
  // GET_LINK_METADATA: `http://api-staging.salina.app/api-services/youtube/extract_info`,
  GET_LINK_METADATA: `${CONFIG.API_URL}/api-services/youtube/extract_info`,
  TRANSCRIBE: {
    UPLOAD_LINK: `${CONFIG.API_URL}/transcribed/upload_video_url`,
    PROCESS_LINK: `${CONFIG.API_URL}/transcribed/process_video_url`,
    REPROCESS_LINK: `${CONFIG.API_URL}/transcribed/reprocess_yt`,
    GET_INFO: `${CONFIG.API_URL}/transcribed`,
    FILE_UPLOAD: `${CONFIG.API_URL}/transcribed/create`,
    GET_FILE_URL: `${CONFIG.API_URL}/transcribed/video_stream`,
    UPDATE_PROOFREAD: `${CONFIG.API_URL}/transcribed/update/proofread_timestamps`,
    UPDATE_TIMESTAMPS: `${CONFIG.API_URL}/transcribed/update/update_timestamp`,
    ADD_TIMESTAMPS: `${CONFIG.API_URL}/transcribed/update/add_timestamp`,
    DELETE_TIMESTAMP: `${CONFIG.API_URL}/transcribed/update/delete_timestamp`,
    TAGS: {
      ADD: "/transcribed/tags/add",
      REMOVE: "/transcribed/tags/remove",
    },

    TRANSLATE: {
      CREATE: `${CONFIG.API_URL}/transcribed/translation/create`,
      GET: `${CONFIG.API_URL}/transcribed/translation/show`,
      TEXT: `${CONFIG.API_URL}/text_translate`,
      UPDATE_TIMESTAMP: `${CONFIG.API_URL}/transcribed/translation/update/update_timestamp`,
      ADD_TIMESTAMP: `${CONFIG.API_URL}/transcribed/translation/update/update_timestamp`,
    },

    AUDIO_STREAM: `${CONFIG.API_URL}/transcribed/audio_stream`,
    EXPORT: `${CONFIG.API_URL}/transcribed/download_`,
    EXPORT_TRANSLATION: `${CONFIG.API_URL}/transcribed/translation/download_`,
    GENERATE_SHARE_LINK: `${CONFIG.API_URL}/transcribed/share/create`,
    GET_SHARE_DETAILS: `${CONFIG.API_URL}/transcribed/share/details`,
    GET_TRANSCRIBE_SHARE: `${CONFIG.API_URL}/transcribed/share`,
    GET_SHARE_FILE_LINK: `${CONFIG.API_URL}/transcribed/share/video_stream`,
    SHARE_AUDIO_STREAM: `${CONFIG.API_URL}/transcribed/share/audio_stream`,
  },
  CHAT: {
    CREATE_VIDEO_CHAT: `${CONFIG.BEBOT_API_URL}/transcription/create`,
    CREATE_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/transcription/chatroom`,
    CHAT_HISTORY: `${CONFIG.BEBOT_API_URL}/transcription/chat_history`,
    TRANSCRIPTION_CHAT: `${CONFIG.BEBOT_API_URL}/transcription`,
    GET_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/chatroom/rooms`,
    CHAT_FEEDBACK: `${CONFIG.BEBOT_API_URL}/chat/feedback`,
    CHAT_SHARE: "/share/create",
    CHAT_DELETE: `${CONFIG.BEBOT_API_URL}/chat/delete`,
  },

  WEBSOCKET: {
    DL_PROGRESS: `${CONFIG.WS_URL}/socket/download_progress/`,
    DL_STATUS: `${CONFIG.WS_URL}/socket/download_status/`,
    DL_ACTION: `${CONFIG.WS_URL}/socket/download_action/`,
    LLM_UNIFIED: `${CONFIG.API_URL}/test/unified/query`,
  },

  TRANSCRIPT: {
    POST: {
      TRANSCRIPT_ANALYZER: `${CONFIG.API_URL}/transcript/transcript_analyzer`,
      UPDATE_SEGMENT: `${CONFIG.API_URL}/transcript/update_segment`,
      ADD_SEGMENT: `${CONFIG.API_URL}/transcript/add_segment`,
      REPROCESS_SUGGETED_CORRECTION: `${CONFIG.API_URL}/transcript/reprocess`,
    },

    GET: {
      SENTENCES: `${CONFIG.API_URL}/transcript/sentence`,
      TRANSLATED_SENTENCE: `${CONFIG.API_URL}/transcript/sentence_translation`,
      CHAPTERS: `${CONFIG.API_URL}/transcript/chapter`,
    },

    DELETE: {
      SEGMENT: `${CONFIG.API_URL}/transcript/delete_segment`, // close caption
    },
  },
};

export const BEBOT = {
  UPLOAD: {
    CREATE: `${CONFIG.BEBOT_API_URL}/upload/create`,
    DELETE: `${CONFIG.BEBOT_API_URL}/upload/delete`,
    FILES: `${CONFIG.BEBOT_API_URL}/upload/files`,
    PROGRESS: `${CONFIG.BEBOT_API_URL}/upload/progress_bar`,
    UPDATE: `${CONFIG.BEBOT_API_URL}/upload/update`,
    GET_URL: `${CONFIG.BEBOT_API_URL}/upload/url`,
  },
  CHATROOM: {
    CREATE: `${CONFIG.BEBOT_API_URL}/chatroom/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL}/chatroom/update`,
    DELETE: `${CONFIG.BEBOT_API_URL}/chatroom/delete`,
    ROOMS: `${CONFIG.BEBOT_API_URL}/chatroom/rooms`,
    AUTO_GENERATE: `${CONFIG.BEBOT_API_URL}/chatroom/auto_generate`,
  },
  CHAT: {
    HISTORY: `${CONFIG.BEBOT_API_URL}/chat/history`,
    DELETE: `${CONFIG.BEBOT_API_URL}/chat/delete`,
    UPDATE: `${CONFIG.BEBOT_API_URL}/chat/update`,
    SHARE: {
      CREATE: `${CONFIG.BEBOT_API_URL}/share/create`,
      HISTORY: `${CONFIG.BEBOT_API_URL}/share/history`,
      CONTINUE: `${CONFIG.BEBOT_API_URL}/share/continue`,
    },
    FEEDBACK: `${CONFIG.BEBOT_API_URL}/chat/feedback`,
    SELECT_AGENT: `${CONFIG.BEBOT_API_URL}/chat/select_agent`,
  },
};

export const NEW_WORKFLOW = {
  SIEVE: `${CONFIG.API_URL}/sieve/job/push`,
  GET_FILE_URL: `${CONFIG.API_URL}/transcribed/get_file_url`,
  ABORT_UPLOAD: `${CONFIG.API_URL}/transcribed/abort_upload`,
};
