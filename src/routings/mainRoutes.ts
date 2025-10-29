export const MAIN_ROUTES = {
  DEFAULT: '/',
  HOME: '/home',
  RELEASE_NOTES: '/home/release-notes',
  CREDITS: '/account/credits',

  CHAT_HOMEPAGE: '/chats/home',

  // Projects
  PROJECTS: {
    DASHBOARD: '/chats/projects',
    WORKSPACE: ':id',
  },

  DOCUMENT: {
    VIEW: '/chats/document',
    CHAT: 'chat',
    TRANSLATE: 'translate',
    MAKE_WITH_SALINA: 'makewithsalina',
  },

  // Main Page Routes
  CHAT: '/chats/chat',
  CHAT_COLLECTION: '/chats',
  FILES: '/files',
  // AGENTS: '/my-agents',
  AGENTS: {
    MY_AGENTS: '/my-agents',
    CREATE_CHAT: '/my-agents/agents/create/chat-bot',
    INSTRUCT_CHAT: '/my-agents/agents/create/instruct-bot',
  },
  NOTES: '/notes',

  // Video Transcription Routes
  VIDEO_UPLOAD: '/transcriptions',
  VIDEO_TRANSCRIPTION: 'transcription',
  VIDEO_CLOSEDCAPTION: 'closecaption',

  // Transcription Routes
  TRANSCRIPTION: '/transcription',
  CLOSEDCAPTION: 'closecaption',

  MAKE_WITH_AI: 'makewithsalina',
  SENTENCE: 'sentence',
  CHAPTER: 'chapter',

  CONNECT: '/connect',
  ACCOUNT_SETTINGS: '/home/account/settings',
  PRIVACY_POLICY: '/home/privacy-policy',
  TERMS_OF_SERVICE: '/home/terms-of-service',
};
