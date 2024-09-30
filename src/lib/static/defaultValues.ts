import { Chat } from '../typings/IAgentChatThread';
import { ILayout } from '../typings/ILearnLayout';

export const processed = {
  _id: '',
  transcription_name: '',
  video_source: '',
  upload_file_type: null,
  transcribe_content: null,
  transcribe_language: null,
  time_processed: null,
  progress_bar: {
    percentDone: '0%',
    speed: '00.00',
    percentDoneAsNumber: 0,
  },
  file_type: '',
  process_status: '',
  is_youtube_cc: false,
  created_by: '',
  updated_by: null,
  date_created: '',
  date_updated: '',
  manual_transcribe_timestamps: [],
  manual_transcribe_content: '',
  is_manual: false,
  length_duration: 0,
  download_speed_in_bytes: 0,
  estimated_time_processed: null,
  file_size_in_bytes: 0,
  upload_speed_in_bytes: 0,
  translations_count: 0,
  timestamps_length: null,
  proofread_timestamps_count: 0,
  file_id: '',
  chatroomId: '',
};

export const toProcess = {
  _id: '',
  name: '',
  link: '',
  fileType: '',
  model: 'gpt-4',
};

export const videoStatus = {
  isDone: false,
  progress: '0%',
};

export const user = {
  _id: '',
  email: '',
  first_name: '',
  last_name: '',
  address: '',
  token: '',
  access_token: '',
  refresh_token: '',
  google_access_token: '',
  id_token: '',
  is_user_verified: false,
  account_type: '',
  user_status: '',
  date_created: '',
  date_update: '',
  username: '',
  salina_walkthrough: false,
  profile_image: '',
  is_gmail_account_linked: false,
  is_google_calendar_account_linked: false,
};

export const defaultLayout: ILayout = {
  mainContainer: 'grid-cols-[1fr_1fr_1fr]',
  chat: {
    open: true,
    allowedToOpen: true,
  },
  transcriptSummary: {
    open: true,
    allowedToOpen: true,
  },
  learn: {
    open: true,
    allowedToOpen: true,
  },
  activeLayout: 'oneThird',
};
// chatpayloads for buboy agent chat
export const initialChatPayloads = {
  message: '',
  chatThreadId: '',
  agentId: '',
  model: 'gpt-4',
  platform: 'bebot',
  mode: 'search',
  is_ai_search: false,
  remaining_tokens: 100000,
  user_id: '',
  selected_focus: undefined,
};

export const markDownElementsValue = {
  customP: 'line whitespace-wrap mb-6 break-words text-[1rem] leading-[1.5rem]',
  customA: 'mb-6 text-[1rem] leading-[1.5rem] underline',
  customH1: 'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
  customH2: 'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
  customH3: 'mb-2 mt-10 leading-[1.5rem] text-[1.2rem] font-semibold',
};

export const chatInitialValues: Chat = {
  chatScrapedLinks: [],
  conversation: undefined,

  latestChat: undefined,
  activeBot: undefined,

  fileStatus: undefined,
  chatJoinedTextResponse: '',
  chatMessage: '',

  replyCount: 0,
  fileProgress: undefined,

  progressLoading: false,
  botIsTyping: false,
  doneTyping: true,
  requestIsFeedback: false,
  isShare: false,
  isScrollRefetch: false,

  refetch: () => {},

  chatWithAgentsNavActive: '',
  buboyChatJoinedTextResponse: '',
  buboyBotIsTyping: false,
  instructChatActive: false,
  instruchPanelActive: 'history',

  refetchBuboy: () => {},
};

export const shareInitialValues = {
  shareModalOpen: false,
  isShareMode: false,
  shareLink: '',
};

export const learnAgentsInitialValues = {
  _id: '',
  agent_applied_to: [],
  agent_description: '',
  agent_name: '',
  agent_share_count: 0,
  agent_tags: [],
  agent_type: '',
  avatar: '',
  chat_thread_id: '',
  commercial_url: '',
  created_by: '',
  date_created: '',
  date_updated: '',
  default_agent: false,
  folder_id: '',
  img_link: '',
  is_auto_generated: false,
  is_clonable: false,
  is_public: false,
  is_suggest_replies: false,
  is_used_in: [],
  last_agent_activity: '',
  model: '',
  output: '',
  persona: [],
  prompt: '',
  prompt_variables: [],
  reference_files: [],
  role: '',
  share_id: '',
  status: '',
  user_id: '',
  welcome_message: '',
  usage: {
    prompt_tokens: 0,
    total_tokens: 0,
    completion_tokens: 0,
    model: '',
  },
};

export const category = {
  _id: '',
  category_name: '',
  created_by: '',
  updated_by: '',
  date_created: '',
  date_updated: '',
};
