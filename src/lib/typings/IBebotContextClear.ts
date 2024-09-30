export interface IContextClearRequestPayload {
  file_id?: string;
  chat_room_id: string;
  message: string;
  user_id: string;
}

export interface IContextClearResponsePayload {
  success: boolean;
}
