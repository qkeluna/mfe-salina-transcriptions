/* eslint-disable import/no-cycle */
import {
  initialChatPayloads,
  chatInitialValues,
} from "@/lib/static/defaultValues";
import { ChatPayloads, Chat } from "@/lib/typings/IAgentChatThread";
import { IAgent } from "@/lib/typings/IAgentHomepage";
import { create } from "zustand";

type DefaultQueryProps = {
  query: string;
  chat_room_id: string;
  isGenerateImage: boolean;
  aiSearch: boolean;
};

export interface ChatStore {
  payloads: ChatPayloads;
  setPayloads: (payloads: ChatPayloads) => void;
  agentDetails: IAgent | undefined;
  setAgentDetails: (agentDetails: IAgent | undefined) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  chat: Chat;
  setChat: (chat: Chat) => void;
  isBotTyping: boolean;
  setIsBotTyping: (isLoading: boolean) => void;

  isDoneFetching: boolean;
  setIsDoneFetching: (isLoading: boolean) => void;
  uploadFileModalOpen: boolean;
  setUploadFileModalOpen: (value: boolean) => void;
  uploadVideoModalOpen: boolean;
  setUploadVideoModalOpen: (value: boolean) => void;

  messageId: string;
  setMessageId: (value: string) => void;
  isFileAttaching: boolean;
  setIsFileAttaching: (value: boolean) => void;
  isVideoAttaching: boolean;
  setIsVideoAttaching: (value: boolean) => void;

  buboyResponse: string;
  setBuboyResponse: (value: string) => void;

  defaultQuery: DefaultQueryProps;
  setDefaultQuery: (value: Partial<DefaultQueryProps>) => void;

  isUploadingFile: boolean;
  setIsUploadingFile: (value: boolean) => void;

  isError: boolean;
  setIsError: (value: boolean) => void;
}

export const chatStore = create<ChatStore>()((set) => {
  return {
    payloads: initialChatPayloads,
    setPayloads: (payloads: ChatPayloads) => set({ payloads }),
    agentDetails: undefined,
    setAgentDetails: (agentDetails: IAgent | undefined) =>
      set({ agentDetails }),
    isLoading: false,
    setIsLoading: (isLoading: boolean) => set({ isLoading }),
    chat: chatInitialValues,
    setChat: (chat: Chat) => set({ chat }),
    isBotTyping: false,
    setIsBotTyping: (value: boolean) => set({ isBotTyping: value }),

    isDoneFetching: true,
    setIsDoneFetching: (value: boolean) => set({ isDoneFetching: value }),
    uploadFileModalOpen: false,
    setUploadFileModalOpen: (value: boolean) =>
      set({ uploadFileModalOpen: value }),
    uploadVideoModalOpen: false,
    setUploadVideoModalOpen: (value: boolean) =>
      set({ uploadVideoModalOpen: value }),

    messageId: "",
    setMessageId: (value: string) => set({ messageId: value }),
    isFileAttaching: false,
    setIsFileAttaching: (value: boolean) => set({ isFileAttaching: value }),
    isVideoAttaching: false,
    setIsVideoAttaching: (value: boolean) => set({ isVideoAttaching: value }),

    buboyResponse: "",
    setBuboyResponse: (value: string) => set({ buboyResponse: value }),

    defaultQuery: {
      query: "",
      chat_room_id: "",
      isGenerateImage: false,
      aiSearch: false,
    },

    setDefaultQuery: (response) =>
      set((state) => ({
        defaultQuery: { ...state.defaultQuery, ...response },
      })),

    isUploadingFile: false,
    setIsUploadingFile: (value) => set({ isUploadingFile: value }),

    isError: false,
    setIsError: (value) => set({ isError: value }),
  };
});

