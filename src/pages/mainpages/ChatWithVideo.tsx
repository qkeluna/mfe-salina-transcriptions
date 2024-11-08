/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-underscore-dangle */
import ChatHeader from '@/components/customs/ChatNav/ChatHeader';
import { ChatBar, FileUpload, Link } from '@/components/customs/ChatWithVideo';
import AgentSidebar from '@/components/customs/Sidebar/AgentSidebar';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
// import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import ShareButton from '@/components/customs/Chat/ShareButton';
import ChatHistory from '@/components/customs/ChatWithVideo/Chat/ChatHistory';
import ChatIconSection from '@/components/customs/Learn/ChatIconSection';
import UploadedFiles from '@/components/customs/MyFiles/UploadedFiles';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { userVideoInfoService } from '@/dataServices/salina';
import { TRANSCRIPT_YT } from '@/lib/constants';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMutation } from 'react-query';
// import { useVideo } from '@/hooks/useVideo';
import useUploadFile from '@/hooks/useUploadFile';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';

// import { useWebsocketStream } from '@/hooks/useWebsocketStream';

const ChatWithVideo = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = useScrollToBottom();

  const { share, showAgentSidebar } = useMainStore([
    'share',
    'showAgentSidebar',
  ]);
  const { botResponse } = useChatBotResponseStore();
  const { userVideoInfo } = userVideoInfoService();
  // const { setVideoPlayer, videoPlayer, playerRef } = videoPlayerStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId') || '';
  const roomIdFromParams = searchParams.get('roomId') || '';
  const fileIdFromParams = searchParams.get('fileId') || '';
  // const roomIdFromParams = searchParams.get('roomId') || '';
  const location = useLocation();
  // const navigate = useNavigate();

  const { mutateAsync } = useMutation(userVideoInfo);
  // const { getVideoDetails } = useVideo();
  const { getVideoLink } = useUploadFile();

  const { setShowPip } = videoPlayerStore(['setShowPip']);

  const { processed, chatWithVideoHistory } = useChatWithVideo();

  const { state } = location;

  const { setCurrentRoomId } = useChatroomStore();
  const { videoLink, setVideoLink } = transcribeStore([
    'videoLink',
    'setVideoLink',
  ]);

  const { createChatRoom } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);

  const renderContent = () => {
    if (!state?.processId) {
      return (
        <>
          {state?.link && <Link />}
          {state?.file && <FileUpload />}
        </>
      );
    }
    return <UploadedFiles />;
  };

  const getVideoInfo = async () => {
    const getVideoInfoPayload = {
      _id: processIdFromParams,
      video_source: '',
      created_by: '',
      updated_by: '',
      process_status: '',
    };

    try {
      const response = await mutateAsync(getVideoInfoPayload);
      const { data } = response;
      // addProcess(data[0]);

      const transcription: ITranscribeSchema = data[0];

      if (roomIdFromParams && fileIdFromParams && videoLink === '') {
        if (transcription.file_type === TRANSCRIPT_YT) {
          setShowPip(true);
          setVideoLink(transcription.video_source);
        } else {
          getVideoLink({ processId: transcription._id });
        }
      }

      return data;
    } catch (error) {
      console.error(error);
      // setTimeout(() => {
      //   navigate('/');
      // }, 6000);
    }
  };

  const createChatRoomFn = async ({
    process_id,
    file_id,
  }: {
    process_id?: string;
    file_id?: string;
  }) => {
    let payload: any;

    if (process_id) {
      payload = {
        transcription_id: process_id,
      };
    } else {
      payload = {
        file_id,
      };
    }
    // console.log({ payload });
    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.chat_room_id;

      setSearchParams(
        (prev) => {
          prev.set('roomId', roomId);
          return prev;
        },
        { replace: true },
      );
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (processIdFromParams) {
      getVideoInfo();
    }

    // if (roomIdFromParams && fileIdFromParams && videoLink === '') {
    //   getVideoInfo();
    // }

    if (roomIdFromParams) {
      setCurrentRoomId(roomIdFromParams);
    }

    if (
      (!roomIdFromParams || roomIdFromParams === 'null') &&
      fileIdFromParams
    ) {
      // console.log('creale');
      createChatRoomFn({
        process_id: processIdFromParams,
      });
    }
  }, [processIdFromParams, roomIdFromParams]);

  useEffect(() => {
    if (
      botResponse.isTyping ||
      (processed.progress_bar.percentDone === '100%' &&
        processed.process_status === 'done')
    ) {
      setTimeout(() => {
        scrollToBottom(containerRef);
      }, 100);
    }
  }, [botResponse.chatJoinedTextResponse, botResponse.isTyping]);

  return (
    <div className="bg-red-500/0 overflow-hidden relative h-[calc(100vh-133px)] flex items-start gap-4 rounded-md mt-3">
      <div className="w-full bg-white h-full relative ">
        <ChatHeader />
        {/* <button type="button" onClick={handleMoveTime}>
          moveTime
        </button> */}
        <div
          ref={containerRef}
          className="bg-red-500/0 h-[calc(100%-55px)] flex flex-col-reverse scrollbar relative "
        >
          <div className="bg-blue-500/0 w-[616px] flex-1 mx-auto pb-[9rem] ">
            {renderContent()}
            {/* <Link />
              <UploadedFiles /> */}

            <ChatHistory parentRef={containerRef} />

            {botResponse.isTyping && (
              <div
                className="absolute z-50 bottom-[140px] left-0 w-full h-20"
                style={{
                  background:
                    'linear-gradient(to left, rgb(255,255,255,0.8), transparent)',
                  backgroundSize: 'cover',
                }}
              />
            )}

            {share.isShareMode ? (
              <ShareButton />
            ) : (
              <div
                className={`fixed left-1/2 transform  mx-auto rounded-lg p-4 pt-1 bottom-10 bg-background-500 w-[706px] max-w-[706px] min-w-[396px] ${
                  showAgentSidebar ? '-translate-x-[67%]' : '-translate-x-[49%]'
                }`}
              >
                <ChatBar
                  ref={containerRef}
                  id={
                    chatWithVideoHistory && chatWithVideoHistory.length > 0
                      ? chatWithVideoHistory[0]._id
                      : ''
                  }
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <AgentSidebar width="300px" />
      <ChatIconSection />
    </div>
  );
};

export default ChatWithVideo;
