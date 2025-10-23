import { CONFIG } from '@/config/config';

export const AUTH = {
  CAPTCHA: `${CONFIG.API_URL}/auth/captcha`,
  LOGIN: `${CONFIG.API_URL}/auth/v1/auth/login`,
  REGISTER: `${CONFIG.API_URL}/auth/v1/user/register`,
  VERIFY: `${CONFIG.API_URL}/auth/verify`,
  FORGOT_PASSWORD: `${CONFIG.API_URL}/auth/forgot_password`,
  CHANGE_PASSWORD: `${CONFIG.API_URL}/auth/change_password`,
  LOGOUT: `${CONFIG.API_URL}/auth/logout`,
  UPDATE: `${CONFIG.API_URL}/auth/v1/user/update-profile`,
  RESEND: `${CONFIG.API_URL}/auth/resend_verification`,
  NEW_TOKEN: `${CONFIG.API_URL}/auth/v1/auth/new_tokens`,
};

export const GOOGLE = {
  USER_INFO: import.meta.env.VITE_APP_GOOGLE_USERINFO_API,
};

export const BUBOY = {
  ONBOARDING: {
    STORE_AGENT: `${CONFIG.BUBOY_API_URL}/agents/share/list`,
  },

  AGENTS: {
    HOMEPAGE: `${CONFIG.BUBOY_API_URL}/agents/homepage`,
    LEARN: `${CONFIG.BUBOY_API_URL}/agents/unified_agents`,
    TAGS: `${CONFIG.BUBOY_API_URL}/agents/tags`,
    TAG: `${CONFIG.BUBOY_API_URL}/agents/agent-tags`,
    ALL: `${CONFIG.BUBOY_API_URL}/agents`,
    CREATE: `${CONFIG.BUBOY_API_URL}/agents/create`,
    UPDATE: `${CONFIG.BUBOY_API_URL}/agents/update`,
    DELETE: `${CONFIG.BUBOY_API_URL}/agents/delete`,
    SHARE: `${CONFIG.BUBOY_API_URL}/agents/share`,
    LIST: `${CONFIG.BUBOY_API_URL}/agents/check_agent`,
    PERSONA: {
      GET_ALL_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona`,
      CREATE_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona/create`,
      UPDATE_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona/update`,
      DELETE_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona/delete`,
    },
    CATEGORY: {
      GET_ALL_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category`,
      CREATE_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category/create`,
      UPDATE_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category/update`,
      DELETE_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category/delete`,
    },
    STATS: {
      VIEW: `${CONFIG.BUBOY_API_URL}/agents/stats/view`,
      SHARE: `${CONFIG.BUBOY_API_URL}/agents/stats/share`,
      PROMPT: `${CONFIG.BUBOY_API_URL}/agents/stats/prompt`,
    },
    LIKES: `${CONFIG.BUBOY_API_URL}/agents/likes/action`,
    FEEDBACK: `${CONFIG.BUBOY_API_URL}/agents/likes`,
    ALL_FOLDERS: `${CONFIG.BUBOY_API_URL}/agents/folder`,
    CREATE_FOLDER: `${CONFIG.BUBOY_API_URL}/agents/folder/create`,
    UPDATE_FOLDER: `${CONFIG.BUBOY_API_URL}/agents/folder/update`,
    DELETE_FOLDER: `${CONFIG.BUBOY_API_URL}/agents/folder/delete`,
    REMOVE_AGENT: `${CONFIG.BUBOY_API_URL}/agents/folder/remove_agent`,
    CHAT_THREADS: {
      ALL: `${CONFIG.BUBOY_API_URL}/chat_threads`,
      CREATE: `${CONFIG.BUBOY_API_URL}/chat_threads/create`,
      FILES: `${CONFIG.BUBOY_API_URL}/chat_threads/chat_thread`,
      UPDATE: `${CONFIG.BUBOY_API_URL}/chat_threads/update`,
    },
    ALL_ICONS: `${CONFIG.BUBOY_API_URL}/agents/icons`,
    MESSAGE: {
      ALL: `${CONFIG.BUBOY_API_URL}/messages`,
      ALL_LOGOUT: `${CONFIG.BUBOY_API_URL}/agents/guest/messages`,
      SHARE_CREATE_CHAT: `${CONFIG.BUBOY_API_URL}/agents/guest/chat_thread/create`,
      SHARE_CREATE: `${CONFIG.BUBOY_API_URL}/messages/share/create`,
      DECRYPT_MESSAGE: `${CONFIG.BUBOY_API_URL}/messages/share/decrypt_url`,
      SHARED_MESSAGE: `${CONFIG.BUBOY_API_URL}/messages/share`,
      DELETE: `${CONFIG.BUBOY_API_URL}/messages/delete`,
      UPDATE: `${CONFIG.BUBOY_API_URL}/messages/update`,
      CONTINUE_CHAT: `${CONFIG.BUBOY_API_URL}/messages/share/chat`,
    },
    LLM: {
      CHAT: `${CONFIG.BUBOY_LLM_API_URL}/agents/variable-chat-completion`,
      SUGGESTED_REPLIES: `${CONFIG.BUBOY_LLM_API_URL}/message/suggest-reply`,
      TEST_PROMPT: `${CONFIG.BUBOY_LLM_API_URL}/agents/testing/variable-chat-completion`,
    },
    AGENTFILES: `${CONFIG.BUBOY_API_URL}/agents/agent_file`,
    FILES: `${CONFIG.BUBOY_API_URL}/agents/files`,
    UPLOAD: `${CONFIG.BUBOY_API_URL}/agents/files/upload`,
    FILE_DELETE: `${CONFIG.BUBOY_API_URL}/agents/files/delete`,
  },

  FILES: {
    UPLOAD_URL: `${CONFIG.BUBOY_API_URL_V2}/files/upload_url`,
    COMPLETE_UPLOAD: `${CONFIG.BUBOY_API_URL_V2}/files/complete-upload`,
    PRESIGNED_URL: `${CONFIG.BUBOY_API_URL_V2}/files/presigned-url`,
    ABORT_UPLOAD: `${CONFIG.BUBOY_API_URL_V2}/files/abort-upload`,
  },

  MAKEWITHAI: {
    AGENTS: `${CONFIG.BUBOY_API_URL_V2}/buboy/make-with-ai`,
  },
};

export const BEBOT = {
  UPLOAD: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/upload/create`,
    DELETE: `${CONFIG.BEBOT_API_URL_V2}/upload/delete`,
    FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/files`,
    PROGRESS: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/upload/progress_bar/${fileId}`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/upload/update`,
    GET_URL: `${CONFIG.BEBOT_API_URL_V2}/upload/url`,
    PROCESS_REFERENCE: `${CONFIG.BEBOT_API_URL}/queue/process_reference`,
    UPDATE_REFERENCE: `${CONFIG.BEBOT_API_URL}/queue/update_reference`,
    PROGRESS_REFERENCE: `${CONFIG.BEBOT_API_URL}/queue/progress`,
    VIDEO_FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/transcription/create`,
  },
  GET: {
    FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/files`,
  },
  CHATROOM: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/update`,
    DELETE: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chatroom/delete/${fileId}`,
    ROOMS: `${CONFIG.BEBOT_API_URL_V2}/chatroom/rooms`,
    AUTO_GENERATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/auto-generate-title`,
    ADD_REFERENCE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/add_reference`,
  },
  CHAT: {
    HISTORY: `${CONFIG.BEBOT_API_URL_V2}/chat/history`,
    DELETE: (chatId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chat/delete/${chatId}`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/chat/update`,
    SHARE: {
      CREATE: `${CONFIG.BEBOT_API_URL_V2}/share/create`,
      HISTORY: (shareId: string) =>
        `${CONFIG.BEBOT_API_URL_V2}/share/history/${shareId}`,
      CONTINUE: `${CONFIG.BEBOT_API_URL_V2}/share/continue`,
    },
    FEEDBACK: `${CONFIG.BEBOT_API_URL_V2}/chat/feedback`,
    SELECT_AGENT: `${CONFIG.BEBOT_API_URL_V2}/chat/select_agent`,
  },
  LLM: {
    QUERY: `${CONFIG.BEBOT_LLM_API_URL}/input/query`,
    UNIFIED_QUERY: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/query`,
    AI_SEARCH: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/search-query`,
    ON_DEMAND: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/on-demand-search-query`,
    MAKE_WITH_AI: `${CONFIG.BEBOT_LLM_API_URL_V1}/agents/make-with-ai/`,
    CHAT_BOT: `${CONFIG.BEBOT_LLM_API_URL}/agents/chatbot`,
    CHAT_BOT_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/agents/chatbot/summary`,

    // New Endpoints
    NORMAL_CHAT: `${CONFIG.BEBOT_LLM_API_URL_V1}/chat/`,
    WEB_SEARCH: `${CONFIG.BEBOT_LLM_API_URL_V1}/searches/chat`,
    GENERATE_IMAGE: `${CONFIG.BEBOT_LLM_API_URL_V1}/images/generate`,
    CHAT_WITH_FILE: `${CONFIG.BEBOT_LLM_API_URL_V1}/files/chat`,
    CHAT_WITH_FILE_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL_V1}/files/summarize`,
    CHAT_WITH_FILE_MICROSUMMARIZE: `${CONFIG.BEBOT_LLM_API_URL_V1}/files/microsummarize`,
    CHAT_WITH_AGENT: `${CONFIG.BEBOT_LLM_API_URL_V1}/agents/chat`,
    CHAT_BOT_CHAT: `${CONFIG.BEBOT_LLM_API_URL_V1}/agents/chatbot/chat`,
    CHAT_MODELS: `${CONFIG.BEBOT_API_URL_V2}/llm/models`,
  },
  SUMMARIZER: {
    CREATE: '/summarizer/create',
    SEARCH: '/summarizer',
  },
  UTILS: {
    SUGGESTED_REPLIES: `${CONFIG.BEBOT_LLM_API_URL}/utils/suggest-reply`,
    CONTEXT_CLEARED: `${CONFIG.BEBOT_LLM_API_URL_V1}/helpers/clear-context`,
    MODEL: '/model',
    CHAPTERS: `${CONFIG.BEBOT_LLM_API_URL_V1}/transcripts/chapters/generate`,
  },
  FOLDER: {
    FOLDER: `${CONFIG.BEBOT_API_URL_V2}/folder/`,
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/folder/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/folder/update`,
    DELETE: (folderId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/folder/delete/${folderId}`,
  },
  GOOGLE: {
    CALENDAR_OAUTH_SCREEN: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/url`,
    CALENDAR_LINK_ACCOUNT: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/link_account`,
    EMAIL: `${CONFIG.BEBOT_API_URL}/email/url`,
    EMAIL_LINK_ACCOUNT: `${CONFIG.BEBOT_API_URL}/email/link_account`,
    UNLINK_CALENDAR: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/unlink_account`,
    UNLINK_EMAIL: `${CONFIG.BEBOT_API_URL}/email/unlink_account`,
  },
  DOCUMENT: {
    CREATE_TRANSLATION: `${CONFIG.BEBOT_API_URL}/document/translate/create`,
    EDIT_TRANSLATION: `${CONFIG.BEBOT_API_URL}/document/translate/edit`,
    PAGINATED_TRANSLATED: `${CONFIG.BEBOT_API_URL}/document/paginated-translated`,
    ORIGINAL_MARKDOWN: {
      ORIGINAL_DOCUMENT: `${CONFIG.BEBOT_API_URL}/document/original_md`,
      ORIGINAL_DOCUMENT_PAGINATED: `${CONFIG.BEBOT_API_URL}/document/paginated-original`,
      UPDATE_DOCUMENT: `${CONFIG.BEBOT_API_URL}/document/update`,
    },
    DOWNLOAD_AS_PDF: `${CONFIG.BEBOT_API_URL}/document/download_as_pdf`,
    DOWNLOAD_AS_DOC: `${CONFIG.BEBOT_API_URL}/document/download_as_doc`,
    DOWNLOAD_AS_TEXT: `${CONFIG.BEBOT_API_URL}/document/download_as_text`,
  },

  PROJECTS: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/project/create`,
    GET: `${CONFIG.BEBOT_API_URL_V2}/project/`,
    GET_SINGLE_PROJECT: (projectId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/project/${projectId}`,
    DELETE: `${CONFIG.BEBOT_API_URL_V2}/project/delete`,
    PUT: `${CONFIG.BEBOT_API_URL_V2}/project/update`,
    UPDATE_FILES: `${CONFIG.BEBOT_API_URL_V2}/project/update/files`,
    UPDATE_ROOMS: `${CONFIG.BEBOT_API_URL_V2}/project/update/chat-rooms`,
  },
};

export const SALINA = {
  GET_USER_DETAILS: `${CONFIG.API_URL}/user/me`,

  GET_LINK_METADATA: `${CONFIG.API_URL}/api-services/youtube/extract_info`,
  ON_DEMAND_TRANSLATE: `${CONFIG.API_URL}/api-services/translate`,

  GET: {
    UPLOAD_THUMBNAIL: `${CONFIG.SALINA_API_URL_V1}/transcribe/upload_file`,
  },

  ONBOARDING: {
    POST_DETAILES: `${CONFIG.API_URL}/user/onboarding`,
  },
  NOTES: {
    GET_NOTES: `${CONFIG.BEBOT_API_URL_V2}/note/notes`,
    CREATE_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/create`,
    UPDATE_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/update`,
    DELETE_NOTE: (noteId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/note/delete/${noteId}`,
    UPDATE_FILES_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/update/files`,
  },

  TRANSLATED_TRANSCRIPT: {
    GET: {
      MERGE_TRANSLATED_IDS: `${CONFIG.SALINA_API_URL_V1}/version/translate/paragraphs/excluded`,
    },
    POST: {
      ADD_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/add_segment`,
      UPDATE_SEGMENT: `${CONFIG.API_URL}/transcript/translation/update_segment`,
      UPDATE_SENTENCE: `${CONFIG.API_URL}/transcript/translation/sentence/update`,
      APPLY_FOS_SUGGESTION: `${CONFIG.SALINA_API_URL_V1}/transcript/translation/v2/apply_idiom`,
      APPLY_ALL_SUGGESTED_CHANGE: `${CONFIG.SALINA_API_URL_V1}/transcript/translation/v2/apply_all_idioms`,
      MERGE_PARAGRAPHS: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/merge-paragraphs`,
    },

    DELETE: {
      DELETE_SEGMENT: `${CONFIG.API_URL}/transcript/translation/delete_segment`,
      SEGMENT_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/delete_segment`,
    },
  },

  TRANSCRIPT: {
    POST: {
      TRANSCRIPT_ANALYZER: `${CONFIG.API_URL}/transcript/transcript_analyzer`,
      UPDATE_SEGMENT: `${CONFIG.API_URL}/transcript/update_segment`,
      ADD_SEGMENT: `${CONFIG.API_URL}/transcript/add_segment`,
      REPROCESS_SUGGETED_CORRECTION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/sentence/reprocess`,
      UPDATE_SENTENCE: `${CONFIG.API_URL}/transcript/sentence/update`,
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

  TRANSCRIBE: {
    UPLOAD_LINK: `${CONFIG.API_URL}/transcribed/upload_video_url`,
    PROCESS_LINK: `${CONFIG.API_URL}/transcribed/process_video_url`,
    REPROCESS_LINK: `${CONFIG.API_URL}/transcribed/reprocess_yt`,
    SYNCH_TRANSCRIPT: `${CONFIG.API_URL}/salina_v1/transcribe/sync/transcript`,
    GET_INFO: `${CONFIG.API_URL}/transcribed`,
    FILE_UPLOAD: `${CONFIG.API_URL}/transcribed/create`,
    GET_FILE_URL: `${CONFIG.API_URL}/transcribed/video_stream`,
    UPDATE_PROOFREAD: `${CONFIG.API_URL}/transcribed/update/proofread_timestamps`,
    UPDATE_TIMESTAMPS: `${CONFIG.API_URL}/transcribed/update/update_timestamp`,
    ADD_TIMESTAMPS: `${CONFIG.API_URL}/transcribed/update/add_timestamp`,
    DELETE_TIMESTAMP: `${CONFIG.API_URL}/transcribed/update/delete_timestamp`,
    TAGS: {
      ADD: '/transcribed/tags/add',
      REMOVE: '/transcribed/tags/remove',
    },

    TRANSLATE: {
      CREATE: `${CONFIG.API_URL}/transcribed/translation/create`,
      GET: `${CONFIG.API_URL}/transcribe/translation/show`,
      TEXT: `${CONFIG.API_URL}/text_translate`,
      UPDATE_TIMESTAMP: `${CONFIG.API_URL}/transcribed/translation/update/update_timestamp`,
      ADD_TIMESTAMP: `${CONFIG.API_URL}/transcribed/translation/update/update_timestamp`,

      // new enpoint for translation
      GET_TRANSLATED_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/timestamps/`,
      GET_TRANSLATED_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/transcript/hierarchical`,
      GET_TRANSLATED_SENTENCE: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/sentence`,
      GET_TRANSLATED_SEGMENT_TIMESTAMPS: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/timestamps/`,

      // fetch by ID
      GET_SINGLE_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/paragraph_by_id`,
      GET_SINGLE_SENTENCE: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/sentence_by_id`,
      GET_SINGLE_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/segment_by_id`,

      CREATE_WORD_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/words/create`,
      BATCH_UPDATE_PARAGRAPH_TRANSLATED: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/batch-update-translated`,
      BATCH_UPDATE_SEGMENT_TRANSLATED: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/timestamps/segments/batch_update`,
      BATCH_UPDATE_SENTENCE_TRANSLATED: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/sentence/batch_update`,
    },

    AUDIO_STREAM: `${CONFIG.API_URL}/transcribed/audio_stream`,
    EXPORT: `${CONFIG.API_URL}/transcribed/download_`,
    EXPORT_TRANSLATION: `${CONFIG.API_URL}/transcribed/translation/download_`,
    GENERATE_SHARE_LINK: `${CONFIG.API_URL}/transcribed/share/create`,
    GET_SHARE_DETAILS: `${CONFIG.API_URL}/transcribed/share/details`,
    GET_TRANSCRIBE_SHARE: `${CONFIG.API_URL}/transcribed/share`,
    GET_SHARE_FILE_LINK: `${CONFIG.API_URL}/transcribed/share/video_stream`,
    SHARE_AUDIO_STREAM: `${CONFIG.API_URL}/transcribed/share/audio_stream`,

    SYNC: {
      UPDATE: `${CONFIG.API_URL}/sync/transcript`,
      TRANSLATION: {
        // UPDATE: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/sync`,
        UPDATE: `${CONFIG.API_URL}/sync/translation`,
      },

      // New Workflow for Batch Update Segment
      UPDATE_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/update_segment_text`,
      BATCH_UPDATE_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/batch_update_segment`,
      BATCH_UPDATE_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/batch_update_paragraph`,
      BATCH_UPDATE_SENTENCE: `${CONFIG.SALINA_API_URL_V1}/transcript/v2/sentences/batch_update`,

      PROOFREAD_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/proofread`,
      DELETE_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/segment`,
    },

    GET: {
      VIDEO_DETAILS: `${CONFIG.SALINA_API_URL_V1}/transcribe/`,
      DOWNLOAD_FILE: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/download_file`,
      DOWNLOAD_TRANSLATED_FILE: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/download_file`,
      VIDEO_SUBTITLE: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/subtitle`,
      VIDEO_CHAPTERS: `${CONFIG.SALINA_API_URL_V1}/transcribe/chapter`,
      VIDEO_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/show`,
      GET_SENTENCES: `${CONFIG.SALINA_API_URL_V1}/transcript/get_sentence`,
      TRANSLATED_SENTENCE: `${CONFIG.SALINA_API_URL_V1}/transcript/translation/sentence_translation`,
      SYNC_TRANSCRIPTION: `${CONFIG.SALINA_API_URL_V1}/transcribe/sync/transcript`,
      FILE_URL: `${CONFIG.SALINA_API_URL_V1}/transcribe/get_file_url`,
      VIDEO_TRANSLATION_SEGMENTS: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/reprocessed_chunks`,
      TRANSLATION_PROGRESS: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/get_translation_progress`,
      TRANSRIPT_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/transcript/paragraphs`,
      // TRANSRIPT_TRANSLATION_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/transcript/translation/paragraphs`,
      TRANSRIPT_TRANSLATION_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/paragraphs`,

      // Missing Transcript
      MISSING_TRANSCRIPT: `${CONFIG.API_URL}/salina_v2/transcript-gap/`,

      // New Endpoints for Salina Transcribe V2
      TRANSRIPT_BY_PARAGRAPHS: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/by_paragraphs`,
      TRANSCRIPT_BY_SEGMENTS: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/by_segments`,
      TRANSCRIPT_BY_SENTENCES: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/by_sentences`,

      // fetch by ID
      PARAGRAPH_BY_ID: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/paragraph_by_id`,
      SENTENCE_BY_ID: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/sentence_by_id`,
      SEGMENT_BY_ID: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/segment_by_id`,

      // TRANSCRIPT_BY_SENTENCES: `${CONFIG.SALINA_API_URL_V1}/version/sentence_version`,
      VERSION_HISTORY: `${CONFIG.SALINA_API_URL_V1}/version/history`,
      VERSION_HISTORY_TRANSLATED: `${CONFIG.SALINA_API_URL_V1}/version/translate/version/history`,
      VERSION_HISTORY_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/version/view_paragraph`,
      VERSION_HISTORY_TRANSLATED_PARAGRAPH: `${CONFIG.SALINA_API_URL_V1}/version/translate/version/view_paragraph`,
      VERSION_HISTORY_SENTENCE: `${CONFIG.SALINA_API_URL_V1}/version/sentence_version`,
      VIEW_VERSION: `${CONFIG.SALINA_API_URL_V1}/version/view`,
    },

    DELETE: {
      SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/delete_segment`, // close caption
    },

    POST: {
      // ADD_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/add_segment`,
      ADD_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/add_segment`,
      UPDATE_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/update_segment`,
      SYNC_TRANSCRIPTION: `${CONFIG.SALINA_API_URL_V1}/transcribe/sync/transcript`,
      ADD_TAGS: `${CONFIG.SALINA_API_URL_V1}/transcribe/tags/add`,
      REMOVE_TAGS: `${CONFIG.SALINA_API_URL_V1}/transcribe/tags/remove`,
      CREATE_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/create`,
      // CREATE_TRANSLATION_WORD_MATCH_COUNT: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/match_word_count`,
      CREATE_TRANSLATION_WORD_MATCH_COUNT: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/match-word-count`,

      TRANSCRIPT_ANALYZER: `${CONFIG.SALINA_API_URL_V1}/transcript/transcript_analyzer`,
      UPDATE_SENTENCE: `${CONFIG.SALINA_API_URL_V1}/transcript/sentence/update`,
      UPDATE_SENTENCE_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcript/translation/sentence/update`,

      // New Endpoints for Missing Transcript
      EDIT_MISSING_TRANSCRIPT: `${CONFIG.API_URL}/salina_v2/transcript-gap/paragraph/edit`,

      // APPLY_ALL_SUGGESTED_CHANGE: `${CONFIG.SALINA_API_URL_V1}/transcript/translation/apply_all`,
      ADD_SEGMENT_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/add_segment`,
      ADD_SEGMENT_TRANSLATION_V2: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/timestamps/`,

      // New Endpoints for Salina Transcribe V2 for new schema
      CREATE_VIDEO_TRANSLATION: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/translate`,
      SAVE_VERSION: `${CONFIG.SALINA_API_URL_V1}/version/save`,
      SAVE_TRANSLATED_VERSION: `${CONFIG.SALINA_API_URL_V1}/version/translate/version/save`,
      UPDATE_SEGMENT_TIMESTAMP: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/update_segment_timestamp`,
    },

    PUT: {
      UPDATE_TRANSLATION_SEGMENT: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/update_segment`,
      FIND_AND_REPLACE_ALL_ORIGINAL: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/find_and_replace`,
      FIND_AND_REPLACE_ORIGINAL: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/find_and_replace_single`,
      FIND_AND_REPLACE_ALL_TRANSLATED: `${CONFIG.SALINA_API_URL_V1}/transcribe/translation/v2/find_and_replace`,
      UPDATE_SPEAKER: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/update_speaker_labels`,
    },
  },

  SUMMARY: {
    PROCESS_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/utils/summarization`,
  },

  CHAPTER: {
    PROCESS_CHAPTER: `${CONFIG.BEBOT_LLM_API_URL}/utils/chapterization`,
  },

  WEBSOCKET: {
    DL_PROGRESS: `${CONFIG.WS_URL}/socket/download_progress/`,
    DL_STATUS: `${CONFIG.WS_URL}/socket/download_status/`,
    DL_ACTION: `${CONFIG.WS_URL}/socket/download_action/`,
    LLM_UNIFIED: `${CONFIG.API_URL}/test/unified/query`,
  },
  CHAT: {
    CREATE_VIDEO_CHAT: `${CONFIG.BEBOT_API_URL_V2}/upload/transcription/create`,
    CREATE_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/transcription/chatroom`,
    LLM_CHAT: `${CONFIG.BEBOT_LLM_API_URL}/input/salina/query`,
    LLM_SUGGESTED: `${CONFIG.BEBOT_LLM_API_URL}/utils/suggest-reply`,
    CHAT_HISTORY: `${CONFIG.BEBOT_API_URL}/transcription/chat_history`,
    TRANSCRIPTION_CHAT: `${CONFIG.BEBOT_API_URL}/transcription`,
    GET_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/chatroom/rooms`,
    CHAT_FEEDBACK: `${CONFIG.BEBOT_API_URL}/chat/feedback`,
    CHAT_SHARE: '/share/create',
    CHAT_DELETE: `${CONFIG.BEBOT_API_URL}/chat/delete`,
  },

  NEW_WORKFLOW: {
    CREATE_PROCESS_ID: `${CONFIG.SALINA_API_URL_V1}/transcribe/process_id`,
    UPLOAD_VIDEO: `${CONFIG.SALINA_API_URL_V1}/transcribe/upload_file`,
    COMPLETE_UPLOAD: `${CONFIG.SALINA_API_URL_V1}/transcribe/complete_upload`,
    PROCESS_VIDEO: `${CONFIG.API_URL}/transcribed/process_video`,
    GET_FILE_URL: `${CONFIG.SALINA_API_URL_V1}/transcribe/get_file_url`,
    ABORT_UPLOAD: `${CONFIG.API_URL}/transcribed/abort_upload`,
    GET_JSON_WAVEFORM: `${CONFIG.API_URL}/api-services/waveform/json`,
    WS_PROGRESSIVE_RESPONSE: `${CONFIG.API_URL}/ws`,
    SIEVE: `${CONFIG.SALINA_API_URL_V1}/transcribe/sieve/job/push`,
    PUSH: `${CONFIG.SALINA_API_URL_V1}/transcribe/sieve/job/push`,
    GENERATE_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL_V1}/transcripts/summary/generate`,
    SYNC_TRANSCRIPTION: `${CONFIG.API_URL}/sync/transcript`,
    VIDEO_SUBTITLE: `${CONFIG.SALINA_API_URL_V1}/transcribe/subtitle`,
  },

  VAD: {
    ANALYSIS: `${CONFIG.API_URL}/salina_v2/transcriptions/vad-analysis`,
    REPROCESS_TRANSCRIPT: `${CONFIG.API_URL}/salina_v2/transcriptions/reprocess-transcript`,
    CHANGE_LANGUAGE: `${CONFIG.API_URL}/salina_v2/transcriptions/re-transcribe`,
    LANGUAGE_STATS: `${CONFIG.API_URL}/salina_v2/vad/language-stats`,
  },
};

export const NEW_WORKFLOW = {
  push: `${CONFIG.API_URL}/sieve/job/push`,
  ABORT_UPLOAD: `${CONFIG.API_URL}/sieve/job/abort`,
};
