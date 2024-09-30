export type UsageAgentProps = {
  prompt_tokens: number;
  total_tokens: number;
  completion_tokens: number;
  model: string;
};

export type AgentsProps = {
  _id: string;
  agent_applied_to: string[];
  agent_description: string;
  agent_name: string;
  agent_share_count: number;
  agent_tags: string[];
  agent_type: string;
  avatar: string;
  chat_thread_id?: any;
  commercial_url?: any;
  created_by: string;
  date_created: string;
  date_updated: string;
  default_agent: boolean;
  folder_id?: any;
  img_link: string;
  is_auto_generated: boolean;
  is_clonable: boolean;
  is_public: boolean;
  is_suggest_replies: boolean;
  is_used_in: string[];
  last_agent_activity: string;
  model: string;
  output?: any;
  persona: any[];
  prompt: string;
  prompt_variables: any[];
  reference_files: any[];
  role?: any;
  share_id: string;
  status: string;
  user_id: string;
  welcome_message: string;
  usage: UsageAgentProps;
};

export type OnBoardingAgents = {
  agent_id: string[];
  method: string;
};

export type LearnGetAgentsPayloadProps = {
  platform: string;
  is_used_in: string;
};

export type AgentResponseType = {
  chatJoinedTextResponse: string;
  isTyping: boolean;
  isDone: boolean;
};
