/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable prefer-destructuring */
/* eslint-disable import/no-cycle */
import {
  Copy,
  Delete,
  Dislike,
  Disliked,
  DownloadOutlinedThin,
  Like,
  Liked,
} from '@/assets/icons';
// import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { Button, Checkbox } from '@/components/ui';
import useDeleteChatService from '@/dataServices/salina/deleteChat';
import useSetChatFeedbackService from '@/dataServices/salina/setChatFeedback';
import { markDownElements } from '@/hooks/useMarkDown';
import { copyText } from '@/lib/helpers/copyText';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { assistantActions } from '@/lib/static/AssistantActions/assistantActions';
import { IchatHistorySchema } from '@/lib/typings/ISalinaChatHistory';
import { cn } from '@/lib/utils';
import { IChat, useAppEvents } from '@/zustand/stores/AppEvents';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { CSSPlugin } from 'gsap';
import { gsap } from 'gsap/all';
import { EyeIcon } from 'lucide-react';
import { DateTime } from 'luxon';
import { useRef, useState } from 'react';
import { AiOutlineShareAlt } from 'react-icons/ai';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import remarkGfm from 'remark-gfm';
import { Avatar } from '..';
import { RandomLoaderImage } from '../../AnimatedLoader/RandomLoaderImage';
import ExpiringMessage from '../../Chat/ExpiringMessage';
import LazyLoader from '../../LazyLoader/LazyLoader';
import Heading from '../../Typography/Heading';
import { Flex, Grid } from '../../Wrappers';
import Action from './Action';
import Suggested from './Suggested';

interface Props {
  chat?: IChat;
  chatResponse?: IchatHistorySchema;
  isHistory?: boolean;
  response?: string;
  isAssistantTyping?: boolean;
}

interface IChatFeedback {
  feedback?: boolean | null;
  loading: boolean;
}

const Assistant = ({
  chat,
  response,
  isHistory = false,
  chatResponse,
  isAssistantTyping,
}: Props) => {
  const currentRef = useRef<HTMLDivElement>(null);
  const { deleteChat, suggestedReply } = useAppEvents([
    'deleteChat',
    'suggestedReply',
  ]);
  const { botResponse } = useChatBotResponseStore();
  const { share, setShare, setModalConfig, generateImage } = useMainStore([
    'share',
    'setShare',
    'setModalConfig',
    'generateImage',
  ]);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const [chatFeedbackState, setChatFeedbackState] = useState<IChatFeedback>({
    feedback: chat?.feedback,
    loading: false,
  });

  const { videoLink } = transcribeStore(['videoLink']);
  const { useSetChatFeedback } = useSetChatFeedbackService();
  const { useDeleteChat } = useDeleteChatService();

  const [chatDelete, setChatDelete] = useState<boolean>(false);

  const { mutateAsync } = useMutation(useSetChatFeedback);
  const { mutateAsync: mutateDelete } = useMutation(useDeleteChat);
  const { setIsVideoPlaying, playerRef, setShowPip, setVideoCurrentTime } =
    videoPlayerStore([
      'setIsVideoPlaying',
      'playerRef',
      'setShowPip',
      'setVideoCurrentTime',
    ]);

  gsap.registerPlugin(CSSPlugin);
  const styleIfNotChatHistory = !isHistory
    ? 'invisible -translate-x-10 slide'
    : '';
  const styleIfNotChatHistoryIcon = !isHistory ? 'icon' : '';
  const iconStyle =
    'w-5 hover:scale-90 duration-200 transition-all cursor-pointer';

  // const animate = () => {
  //   const timeline = gsap.timeline();

  //   timeline
  //     .to('.span', {
  //       duration: 0.4,
  //       display: 'inline',
  //       ease: 'power3.out',
  //       stagger: 0.1,
  //       visibility: 'visible',
  //     })
  //     .to('.icon', {
  //       duration: 0.05,
  //       stagger: 0.05,
  //       ease: 'power2.out',
  //       scale: 1,
  //       transformOrigin: 'center',
  //     })
  //     .to('.slide', {
  //       duration: 0.3,
  //       ease: 'power2.out',
  //       visibility: 'visible',
  //       x: 0,
  //       stagger: 0.2,
  //     });
  // };

  const setChatFeedback = async (feedback: boolean) => {
    if (chatFeedbackState.loading) return;

    const payload = {
      chat_id: chatResponse?._id || '',
      feedback,
    };

    setChatFeedbackState((prev: IChatFeedback) => ({
      ...prev,
      loading: true,
    }));

    try {
      await mutateAsync(payload);
      setChatFeedbackState((prev: IChatFeedback) => ({ ...prev, feedback }));
    } catch (error) {
      console.error(error);
    } finally {
      setChatFeedbackState((prev: IChatFeedback) => ({
        ...prev,
        loading: false,
      }));
    }
  };

  const setDeleteChat = async () => {
    if (chatDelete) return;

    setChatDelete(true);
    try {
      await mutateDelete({ chat_id: chatResponse?._id || '' });
      deleteChat(chatResponse?._id || '');
    } catch (error) {
      console.error(error);
    } finally {
      setChatDelete(false);
    }
  };

  const handleDownload = async (
    url: string,
    name: string = 'default_filename',
  ) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const relativeDateCreated = DateTime.fromFormat(
    chatResponse?.date_created || '',
    'yyyy-MM-dd HH:mm:ss',
  )
    .plus({ hour: 8 })
    .toRelative();

  const duration = DateTime.now().diff(
    DateTime.fromFormat(
      chatResponse?.date_created || '',
      'yyyy-MM-dd HH:mm:ss',
    ).plus({
      hour: 8,
    }),
    'days',
  ).days;

  // const urls = 'https://app-staging.salina.page?timestamp_start=%220.36%22';

  // Extracting value of timestamp_start parameter
  // const timestampStart = getParamValue('timestamp_start', urls);

  // Displaying the extracted value

  // const a = [
  //   'https://app-staging.salina.page/?timestamp_start=12&transcribed_id=098765',
  //   'https://app-staging.salina.page/?timestamp_start=12&transcribed_id=098765',
  // ];

  function extractTimestampStart(urls: string[] | undefined) {
    // Regular expression to match the timestamp_start parameter and its value

    if (urls === undefined) return [];

    // const regex = /timestamp_start=([^?]+)/;
    const regex = /timestamp_start=(\d+)/;

    // Extracting the timestamp start values using map()
    const timestampStarts = urls.map((url) => {
      const decodedUrl = decodeURIComponent(url);
      const match = decodedUrl.match(regex);
      if (match && match.length > 1) {
        return match[1].replace(/"/g, '');
      }
      return null; // or any other value to indicate no match
    });

    return timestampStarts;
  }

  // extractTimestampStart(a);

  function convertSeconds(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = (seconds % 60).toFixed(2);

    if (hours > 0) {
      return `${hours} h, ${minutes}m, and ${remainingSeconds}s`;
    }
    if (minutes > 0) {
      return `${minutes}m and ${remainingSeconds}s`;
    }

    const secWithTwoDecimals = Number(seconds.toFixed(2));
    return `${
      seconds < 1 ? Math.round(secWithTwoDecimals * 100) : secWithTwoDecimals
    }s`;
  }

  const handleMoveTime = (time: number) => {
    setShowPip(true);
    let newTime = time;
    if (time < 1) {
      newTime = Math.round(time * 100); // Rounds to the nearest integer
    }
    // Output: 36

    playerRef.current?.seekTo(newTime);
    setVideoCurrentTime(newTime);
    setIsVideoPlaying(true);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   // videoCurrentTime: newTime,
    //   videoIsPlaying: true,
    // });
  };

  if (chatResponse?.error_message) {
    return (
      <div className="mb-4">
        <Avatar isFor="Assistant" />
        <p className="text-xs px-4 py-2 rounded-md bg-red-100">
          Your request was rejected as a result of our safety system. Your
          prompt may contain text that is not allowed by our safety system.
        </p>
      </div>
    );
  }

  // console.log(`${chatResponse?.content}`);

  // const jsonString = JSON.stringify(chatResponse?.content, null, 0);

  // console.log(jsonString);

  return (
    <div className="flex items-start justify-center gap-4">
      {share.isShareMode && (
        <Checkbox
          className="mt-6"
          onCheckedChange={(checked) => {
            if (checked) {
              if (selectedChatIds) {
                setSelectedChatIds([
                  ...selectedChatIds,
                  chatResponse?._id as string,
                ]);
              } else {
                setSelectedChatIds([chatResponse?._id as string]);
              }
            } else if (selectedChatIds && !checked) {
              const filteredArray = selectedChatIds.filter(
                (item) => item !== (chatResponse?._id as string),
              );
              setSelectedChatIds(filteredArray);
            } else {
              setSelectedChatIds([]);
            }
          }}
        />
      )}
      <Flex variant="centeredStart" className="w-full flex-col mb-3 text-sm">
        <Avatar isFor="Assistant" />

        {botResponse.isFetching && !isHistory && !generateImage && (
          <LazyLoader />
        )}

        {botResponse.isFetching && !isHistory && generateImage && (
          <div className="flex flex-col items-center justify-start gap-8 my-10 bg-red-500/0 w-full">
            <RandomLoaderImage />
            <span>Generating...</span>
          </div>
        )}

        <div
          className="relative whitespace-pre-line break-words w-full truncate  py-2 bg-[#ffffff]"
          ref={currentRef}
        >
          {!chatResponse?.image_url && (
            // <ReactMarkdown
            //   children={(response ?? '') || (chatResponse?.content ?? '')}
            //   remarkPlugins={[remarkGfm]}
            //   components={markDownElements({})}
            // />
            <ReactMarkdown
              children={(response ?? '') || (chatResponse?.content ?? '')}
              remarkPlugins={[remarkGfm]}
              components={markDownElements({})}
            />
          )}

          {/* <p>{JSON.stringify(chatResponse?.content, null, 2)}</p> */}

          {chatResponse?.image_url && (
            <>
              <div className="w-[20rem] aspect-video relative">
                <img
                  // onError={(e) => console.log(e)}
                  src={chatResponse?.image_url! || response}
                  alt=""
                  className="hover:bg-black"
                />
                <div
                  className="absolute top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2 hover:bg-black/50 h-full w-full flex justify-center items-center group cursor-pointer"
                  onClick={() =>
                    setModalConfig({
                      modalOpen: true,
                      modalButtonClassName: 'text-white',
                      modalChildren: (
                        <div className="w-[35rem] aspect-square">
                          <img
                            src={chatResponse?.image_url! || response}
                            alt=""
                            className="hover:bg-black"
                          />
                        </div>
                      ),
                      modalClass: 'w-fit bg-transparent overflow',
                    })
                  }
                >
                  <div className="items-center gap-2 text-white hidden group-hover:flex">
                    <EyeIcon className="text-white text-xs" />
                    Preview
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-2">
                {/* <ExpiringMessage
                  message="This image will be deleted in"
                  hours={1}
                  createdDate={chatResponse?.date_created!}
                /> */}

                <ExpiringMessage
                  message="This image will be deleted in"
                  duration={3600000} // 1h for milli sec
                  createdDate={chatResponse?.date_created!}
                />
              </div>

              <div className="mt-2">
                <Button
                  id="download-button-assistant"
                  variant="outline"
                  onClick={() => handleDownload(chatResponse?.image_url || '')}
                >
                  <DownloadOutlinedThin className="text-base text-black" />
                </Button>
              </div>
            </>
          )}

          {chatResponse?.sources?.[0]?.links && videoLink && (
            <div className={cn('flex flex-col')}>
              {extractTimestampStart(chatResponse?.sources?.[0]?.links).map(
                (time) => {
                  return (
                    <Button
                      id="convert-button-assistant"
                      className="w-fit p-0 h-[1.4rem]"
                      variant="link"
                      onClick={() => handleMoveTime(Number(time))}
                    >
                      {convertSeconds(Number(time))}
                    </Button>
                  );
                },
              )}
            </div>
          )}
        </div>

        {!botResponse.isTyping && !chatResponse?.image_url && (
          <span className="text-left text-xxs opacity-40">
            {duration > 7
              ? DateTime.fromFormat(
                  chatResponse?.date_created || '',
                  'yyyy-MM-dd HH:mm:ss',
                )
                  .plus({ hour: 8 })
                  .toLocaleString()
              : relativeDateCreated}
          </span>
        )}

        {/* ICONS */}
        {!botResponse.isTyping && (
          <Flex
            variant="startCentered"
            className="gap-3 [&>.icon]:scale-0  w-full my-3 "
          >
            {chatFeedbackState.feedback ? (
              <Liked
                onClick={() => setChatFeedback(true)}
                className={`${iconStyle}`}
              />
            ) : (
              <Like
                // onClick={() => setChatFeedback(true)}
                className={`${iconStyle} ${
                  chatFeedbackState.feedback === null &&
                  styleIfNotChatHistoryIcon
                }`}
              />
            )}

            {chatFeedbackState.feedback !== null &&
            chatFeedbackState.feedback === false ? (
              <Disliked
                onClick={() => setChatFeedback(false)}
                className={`${iconStyle}`}
              />
            ) : (
              <Dislike
                // onClick={() => setChatFeedback(false)}
                className={`${iconStyle} ${
                  chatFeedbackState.feedback === null &&
                  styleIfNotChatHistoryIcon
                }`}
              />
            )}

            <Button
              id="share-button-assistant"
              variant="ghost"
              className="h-5 w-5 p-0 flex items-center justify-center"
              onClick={() =>
                setShare({ ...share, isShareMode: !share.isShareMode })
              }
            >
              <AiOutlineShareAlt className="text-black text-xl" />
            </Button>
            <Button
              id="copy-button-assistant"
              variant="ghost"
              className="h-5 w-5 p-0 flex items-center justify-center"
              onClick={() => {
                if (currentRef && currentRef.current) {
                  copyText(currentRef.current.innerText);
                }
              }}
            >
              <Copy className={`${iconStyle} ${styleIfNotChatHistoryIcon}`} />
            </Button>

            {!chatResponse?.is_summary && (
              <Delete
                onClick={setDeleteChat}
                className={`${iconStyle} ${
                  chatDelete && 'cursor-wait'
                } ${styleIfNotChatHistoryIcon}`}
              />
            )}
          </Flex>
        )}

        {/* SUGGESTED */}
        {chatResponse?.suggested_replies.length !== 0 &&
          !isAssistantTyping &&
          botResponse.hasSuggestedReply &&
          !generateImage &&
          suggestedReply && (
            <>
              <div className="w-full py-2 bg-[#ffffff]">
                <Heading
                  level={6}
                  className={`font-bold  mb-4 text-[#000]  ${styleIfNotChatHistory}`}
                >
                  {chatWithVideo.assistant.related}
                </Heading>
                {chatResponse?.suggested_replies?.map(
                  (suggested: any, index: number) => (
                    <Suggested
                      disabled={share.isShareMode}
                      styleIfNotChatHistory={styleIfNotChatHistory}
                      // index={index}
                      key={index}
                      suggested={suggested}
                    />
                  ),
                )}
              </div>

              <hr className={`w-full my-4 ${styleIfNotChatHistory} mr-2`} />

              <div className="w-full py-2">
                <Heading
                  level={6}
                  className={`font-bold ${styleIfNotChatHistory} mb-4 text-[#000]`}
                >
                  {chatWithVideo.assistant.actions}
                </Heading>
                <Grid colsStart={2} className="gap-3 w-full slide">
                  {assistantActions?.map((action: any, index) => (
                    <Action
                      disabled={share.isShareMode}
                      styleIfNotChatHistory={styleIfNotChatHistory}
                      index={index}
                      key={index}
                      action={action}
                      processId=""
                      type=""
                    />
                  ))}
                </Grid>
              </div>
            </>
          )}
      </Flex>
    </div>
  );
};

export default Assistant;
