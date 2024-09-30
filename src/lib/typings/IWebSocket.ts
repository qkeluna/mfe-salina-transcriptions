export type WebSockectPayload = {
  isChatWithVideo?: boolean;
  file_id: string;
  chat_room_id: string;
  isGenerateImage: boolean;
  mode?: 'short_summarize' | 'summarize' | 'outline' | 'premise' | 'search';
  message?: string;
  agent_name?: string;
  transcribed_id?: string;
  youtube_link?: string;
};
