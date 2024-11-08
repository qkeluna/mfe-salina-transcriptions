/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
import { useToast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useState } from 'react';

interface Props {
  xhr: XMLHttpRequest;
  //   setIsBotTyping: (value: React.SetStateAction<boolean>) => void;
  //   setBotResponse: (value: React.SetStateAction<string>) => void;
  //   setMessages: React.Dispatch<React.SetStateAction<MessageType[]>>;
  query: string | null;
  aiSearch: string | null;
  fileID: string | null;
  //   messages: MessageType[];
  chatHistoryRefresh: () => void;
  handleUpdateChatroom: (
    chat_room_id: string,
    isSummarized?: boolean,
    model?: string,
  ) => void;
}

export const useHandleQuery = ({
  xhr,
  //   setIsBotTyping,
  //   setBotResponse,
  //   setMessages,
  query,
  aiSearch,
  fileID,
  //   messages,
  chatHistoryRefresh,
  handleUpdateChatroom,
}: Props) => {
  const { toast } = useToast();

  //   const { getURL } = bebotUploadService();

  const { user, salinaToken, setSalinaToken } = useAuthStore();
  const { getNewToken } = newTokenService();
  const { logsParameter } = useLogStore();
  const { fileList, setFileList } = useFileStore();
  const {
    selectedModel,
    selectedSearchSource,
    selectedPlatform,
    // setActivePdfID,
    setShowPdfViewer,
    // setShowAgentSidebar,
  } = useMainStore([
    'selectedModel',
    'selectedSearchSource',
    'selectedPlatform',
    'setShowPdfViewer',
  ]);
  // const { setShowPip } = videoPlayerStore();
  const { currentRoomId } = useChatroomStore();

  //   const { mutateAsync: getUrlMutation } = useMutation(getURL);

  //   const navigate = useNavigate();

  //   const [, setSearchParams] = useSearchParams();

  const [isBotTyping, setIsBotTyping] = useState(false);
  const [botResponse, setBotResponse] = useState('');
  const [messages, setMessages] = useState<MessageType[]>([
    {
      type: 'user',
      id: '0',
      message: '',
      file: undefined,
      feedback: null,
    },
  ]);

  //   const getPDFUrl = async (file_id: string[]) => {
  //     await getUrlMutation(
  //       { file_id },
  //       {
  //         onSuccess: (res: any) => {
  //           setActivePdfID({ file: res.data[0], page: 1 });
  //           setShowPdfViewer(true);
  //           // setTimeout(() => {

  //           // }, 500);

  //           setShowAgentSidebar(false);
  //         },
  //         onError: () => {
  //           // console.log(
  //           //   'Users need to be logged in to view PDF Reference',
  //           // );
  //           toast({
  //             variant: 'destructive',
  //             title: toastLang.error,
  //             description: 'Users need to be logged in to view PDF Reference',
  //           });
  //         },
  //       },
  //     );

  //     // await ;
  //     setShowPip(false);
  //   };

  const handleQuery = ({
    platform = 'bebot',
    chat_room_id,
    file_id,
    isGenerateImage,
    agent_name,
    file_type,
    message,
    mode,
    transcribed_id,
    video_source,
    is_suggest_reply = false,
  }: HandleQueryType) => {
    setIsBotTyping(true);
    setBotResponse('');
    // handleWebsocketRequest({
    //   file_id,
    //   chat_room_id,
    //   isGenerateImage,
    //   mode,
    //   message,
    //   agent_name,
    // });

    const formData = new FormData();

    // if (
    //   (messages.length > 1 && !aiSearch) ||
    //   mode === 'short_summarize' ||
    //   (messages.length > 2 && isGenerateImage)
    // ) {
    setMessages((prev) => [
      ...prev,
      {
        type: 'assistant',
        id: '1',
        message: '',
        feedback: null,
      },
    ]);
    //

    if (fileList.length > 0 && !mode) {
      formData.append('files', fileList[0]);
    }

    if (transcribed_id) {
      formData.append('transcribed_id', transcribed_id!);
    }

    if (file_type !== 'video' && file_type !== 'audio' && file_type !== 'pdf') {
      formData.append('youtube_link', video_source!);
    }

    if (file_id) {
      formData.append('file_id', file_id);
    }
    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', chat_room_id);
    formData.append('message', message || query || '');
    if (mode) {
      formData.append('mode', mode);
    }
    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('access_token', user.token);
    if (logsParameter) {
      formData.append('timezone', logsParameter.timezone);
    }
    if (isGenerateImage) {
      formData.append('use_image_generator', 'true');
      formData.append('is_ai_search', 'false');
      formData.append('selected_focus', 'any');
    } else if (agent_name && agent_name !== '' && !isGenerateImage) {
      formData.append('agent_name', agent_name);
    } else if (
      !selectedSearchSource ||
      selectedSearchSource.key === 'salina' ||
      (file_id !== '' && mode === 'short_summarize')
    ) {
      formData.append('is_ai_search', 'false');
    } else if (
      (aiSearch || selectedSearchSource) &&
      !isGenerateImage &&
      fileList.length === 0
    ) {
      formData.append('is_ai_search', 'true');
      if (selectedSearchSource) {
        formData.append('selected_focus', selectedSearchSource.key);
      }
    } else if (aiSearch && file_id === '' && fileList.length > 0) {
      formData.append('is_ai_search', 'false');
    } else {
      formData.append('use_image_generator', 'false');
      formData.append('selected_focus', 'any');
    }
    if (fileID) {
      formData.append('platform', 'kurii');
      // setSelectedPlatform('kurii');
      // } else if (uploadedVideoState || uploadedLinkState) {
      //   formData.append('platform', 'salina');
      //   setSelectedPlatform('salina');
    }

    if (platform || selectedPlatform) {
      formData.append('platform', platform || selectedPlatform);
    }
    formData.append('is_suggest_reply', `${is_suggest_reply}`);
    // formData.append('is_on_demand', 'false');
    xhr.open('POST', BEBOT.LLM.UNIFIED_QUERY);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;
    xhr.onerror = () => {
      setIsBotTyping(false);
      if (fileList.length > 0) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: 'The file you uploaded is too large.',
          duration: 2500,
        });
        setFileList([]);
      } else {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 2500,
        });
      }
      const removeFile = messages.splice(-2);
      setMessages(removeFile);
    };
    xhr.ontimeout = () => {
      setIsBotTyping(false);
    };
    xhr.onprogress = async () => {
      if (xhr.status === 401) {
        const token = await getNewToken();

        setSalinaToken({
          access_token: token.access_token,
          refresh_token: token.refresh_token,
        });

        xhr.setRequestHeader('Authorization', `Bearer ${token.access_token}`);

        handleQuery({
          platform,
          chat_room_id,
          file_id,
          isGenerateImage,
          agent_name,
          file_type,
          message,
          mode,
          transcribed_id,
          video_source,
          is_suggest_reply,
        });

        return;
      }
      if (xhr.status >= 400 && xhr.status !== 401) {
        const parse: { message: string; data: []; success: boolean } =
          JSON.parse(xhr.responseText);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || parse.message || errorLang.tryAgain,
          duration: 2500,
        });
        // navigate(`${MAIN_ROUTES.CHAT}?rid=${chat_room_id}`);
        // setTimeout(() => {
        //   window.location.reload();
        // }, 500);
        setIsBotTyping(false);
        setFileList([]);
        (document.getElementById('fileupload') as HTMLInputElement).value = '';
        (document.getElementById('videoupload') as HTMLInputElement).value = '';
        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        // setSelectedSearchSource(undefined);
        return;
      }
      if (xhr.status >= 500) {
        // const parse: { message: string; data: []; success: boolean } =
        //   JSON.parse(xhr.responseText);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 2500,
        });
        setIsBotTyping(false);
        setFileList([]);

        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        // setSelectedSearchSource(undefined);
        return;
      }
      if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('image_url')
      ) {
        // if (!currentRoomId) {
        //   setCurrentRoomId(chat_room_id);
        //   setSearchParams((prev) => [...prev.entries(), ['rid', chat_room_id]]);
        // } else {
        // queryClient.invalidateQueries(['chat_history']);
        chatHistoryRefresh();

        // }

        // setSelectedSearchSource(undefined);
        if (mode === 'short_summarize') {
          handleUpdateChatroom(currentRoomId as string, true);
          window.history.replaceState({}, '');
          setBotResponse('');
          if (platform === 'bebot') {
            // getPDFUrl(Array.isArray(file_id) ? file_id : [file_id]);
          } else if (platform === 'salina') {
            setShowPdfViewer(false);
          }
        }

        if (fileList.length > 0) {
          setFileList([]);
        }

        // if (query) {
        //   setSearchParams(
        //     (prev) => {
        //       prev.delete('query');
        //       return prev;
        //     },
        //     { replace: true },
        //   );
        // }

        if (xhr.responseText.includes('image_url')) {
          setIsBotTyping(false);
        }
        // queryClient.invalidateQueries(['user_subscription']);
      } else {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n')
            .replace('\\u', ''),
        );
        const joinText = cleanText.join('').replace(/"$/, '');
        setBotResponse(joinText);
      }
    };
    xhr.send(formData);
  };

  return {
    handleQuery,
    // getPDFUrl,
    isBotTyping,
    botResponse,
    messages,
  };
};
