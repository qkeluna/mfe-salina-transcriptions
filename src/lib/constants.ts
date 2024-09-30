export const URL_REGEX =
  /^(?:(?:(?:https?:)?\/\/)?(?:www|m)\.)?(?:(?:youtube\.com|youtu.be)|)(?:\/(?:[\w\-]+\?v=|embed\/|v\/)?)([\w\-]+)(\S+)?|(?:https?:\/\/)?(?:www\.)?soundcloud\.com\/([a-zA-Z0-9-_]+)\/?(?:\/sets\/([a-zA-Z0-9-_]+))?|(?:https?:\/\/)?(?:www\.)?mixcloud\.com\/((?!live)[a-zA-Z0-9-_]+)\/([a-zA-Z0-9-_]+)\/?|(https?:\/\/)?(www\.)?(music\.)?youtube\.com\/(watch\?v=|playlist\?list=)([a-zA-Z0-9_-]+)(\S+)?$/;

export const MAXIMUM_UPLOADS = 2;
export const REDIRECT_TIMEOUT = 6000;

export const TRANSCRIPT_YT = "youtube_link";

const personaInitialValues = {
  date_created: "",
  date_updated: "",
  is_default: false,
  persona_name: "",
  prompt: "",
  user_id: "",
  _id: "",
};

export const agentInitialValue: any = {
  _id: "",
  agent_name: "",
  agent_description: "",
  prompt: "",
  model: "",
  is_suggest_replies: false,
  date_created: "",
  date_upload: "",
  chat_thread_id: "",
  agent_shared_by: "",
  default_agent: false,
  folder_id: "",
  avatar: "",
  agent_tags: [],
  is_public: false,
  user_id: "",
  agent_share_count: 0,
  agent_likes_count: 0,
  img_link: "",
  created_by: "",
  percentage: 0,
  status: "agent_processing" || "Success",
  agent_type: "chat_bot" || "instruct_bot",
  persona: personaInitialValues,
  welcome_message: "",
  is_clonable: false,
  share_id: "",
  prompt_variables: "",
  reference_files: [],
  role: "",
  shared_with: [],
  agent_total_likes: 0,
  agent_daily_likes: 0,
  agent_total_mission: 0,
  agent_daily_mission: 0,
  agent_total_share: 0,
  agent_total_view: 0,
};

