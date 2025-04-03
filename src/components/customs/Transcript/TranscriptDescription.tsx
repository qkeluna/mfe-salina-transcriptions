/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-use-before-define */
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import { markDownElements } from '@/hooks/useMarkDown';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { createXHRError } from '@/lib/lang/xhrErrors';
import { cn } from '@/lib/utils';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import Bugsnag from '@bugsnag/js';
import { DateTime } from 'luxon';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { EXTENSION_NAME_REGEX } from '@/lib/constants';
import LazyLoader from '../LazyLoader/LazyLoader';
import VideoTagButton from './VideoTagButton';
import Heading from '../Typography/Heading';
import ProofreadProgress from './ProofreadProgress';

const TranscriptDescription = ({
  transcriptName,
}: {
  transcriptName: string | undefined;
}) => {
  const queryClient = useQueryClient();

  const { getChatRoomDao } = bebotChatroomService();
  // const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);
  const { setCurrentRoomId } = useChatroomStore();
  const { user } = useAuthStore();
  const { theme } = useTheme();
  const { setCurrentFileId } = useFileStore();

  const { selectedModel } = useMainStore(['selectedModel']);
  const { videoDetails, transcriptDetails } = transcribeStore([
    'videoDetails',
    'transcriptDetails',
  ]);

  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const { setTranscodedData } = useVideoStore(['setTranscodedData']);

  const [searchParams, setSearchParams] = useSearchParams();

  const chatroomIdFromParams = searchParams.get('rid');
  const processIdFromParams = searchParams.get('processId');
  const fileIdFromParams = searchParams.get('fileId');

  const parentRef = useRef<HTMLDivElement | null>(null);
  const descriptionRef = useRef<HTMLDivElement | null>(null);

  const [botResponse, setBotResponse] = useState('');
  const isFetchingSummary = useRef<boolean>(false);

  const now = new Date();
  const year1 = now.getFullYear();
  const month1 = String(now.getMonth() + 1).padStart(2, '0');
  const day1 = String(now.getDate()).padStart(2, '0');

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  const newformattedDate = `${year1}-${month1}-${day1} ${hours}:${minutes}:${seconds}`;

  const { setModalConfig } = useMainStore(['setModalConfig']);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [lines, setLines] = useState(1);

  const dateTimeString =
    (videoDetails?.date_created as string) || newformattedDate;
  const [datePart] = dateTimeString.split(' ');
  const [year, month, day] = datePart.split('-');

  const dateTime = DateTime.fromObject({
    year: Number(year),
    month: Number(month),
    day: Number(day),
  });

  const formattedDate = dateTime.toLocaleString(DateTime.DATE_MED);

  const handleGetChatRoom = async ({
    roomId,
    fileId,
  }: {
    roomId?: string;
    fileId?: string;
  }) => {
    try {
      const response = await getChatRoomDao({
        ...(roomId && { chat_room_id: roomId }),
        ...(fileId && { file_id: fileId }),
      });

      const fileIds = response.data[0].file_id;
      const responseRoomId = response.data[0]._id;

      if (Array.isArray(fileIds)) {
        const latestFileId = fileIds[0].file_id;
        setCurrentFileId(latestFileId);

        setSearchParams((prev) => {
          prev.set('fileId', latestFileId);
          return prev;
        });
      }

      setSearchParams((prev) => {
        prev.set('rid', responseRoomId);
        return prev;
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleQuery = (payload: { message: string }) => {
    const { salinaToken } = useAuthStore.getState();
    const xhr = new XMLHttpRequest();

    isFetchingSummary.current = true;

    // setRefetch(false);

    const endingResponseRegex = /"data": \[.*/g;

    const formData = new FormData();

    formData.append('transcribed_id', processIdFromParams!);
    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', chatroomIdFromParams!);
    formData.append('messages', payload.message);
    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('platform', 'salina');
    xhr.open('POST', SALINA.NEW_WORKFLOW.GENERATE_SUMMARY);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;
    xhr.onerror = () => {
      const error = createXHRError(xhr, SALINA.NEW_WORKFLOW.GENERATE_SUMMARY);
      Bugsnag.notify(error);

      window.location.reload();
    };
    xhr.onprogress = async () => {
      if (xhr.status === 401) {
        const newToken = await newTokenService().getNewToken();
        const { setSalinaToken } = useAuthStore.getState();

        setSalinaToken({
          access_token: newToken.access_token,
          refresh_token: newToken.refresh_token,
        });

        handleQuery({
          message: payload.message,
        });
        return;
      }

      if (xhr.status >= 400) {
        const parse: { message: string; data: []; success: boolean } =
          JSON.parse(xhr.responseText);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || parse.message || errorLang.tryAgain,
          duration: 4000,
        });

        return;
      }
      if (xhr.status >= 500) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 4000,
        });

        return;
      }

      const splitText = xhr.responseText.split('}{');
      const cleanText = splitText.map(
        (item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        // .replace('\\u', ''), commented out because it removes the unicode characters
      );
      const joinText = cleanText.join('').replace(/"$/, '');

      const removeEndingText = joinText.replace(endingResponseRegex, '');

      if (cleanText) {
        // setIsFetchingSummary(false);
        isFetchingSummary.current = false;
        setBotResponse(removeEndingText);
      }

      const found = endingResponseRegex.test(joinText);

      if (found) {
        // setIsFetchingSummary(false);
        queryClient.invalidateQueries({
          queryKey: [`${baseQueryKeyVideoDetails}`],
        });
      }
    };
    xhr.send(formData);
  };

  const handleSetRoomId = (
    roomId: string,
    transcriptText: string | undefined,
  ) => {
    setCurrentRoomId(roomId);

    setSearchParams((prev) => {
      prev.set('rid', roomId);
      return prev;
    });

    if (roomId) {
      handleGetChatRoom({ roomId });
    }

    setTranscodedData(
      {
        bebot_room_id: roomId,
      },
      true,
    );

    handleQuery({
      message: transcriptText ?? '',
    });
  };

  const handleCreateChatroom = async (transcriptText?: string) => {
    // const storedRoomId = chatroomIdFromParams;

    handleSetRoomId(chatroomIdFromParams!, transcriptText);

    // if (!storedRoomId) {
    //   try {
    //     const response = await createChatroomMutation({ is_ai_search: true });
    //     const roomId = response.data;

    //     handleSetRoomId(roomId, transcriptText);
    //   } catch (e) {
    //     // eslint-disable-next-line no-console
    //     console.error(e);
    //   }
    // } else {
    //   handleSetRoomId(storedRoomId!, transcriptText);
    // }
  };

  const videoDescriptionMemo = useMemo(() => {
    return botResponse || videoDetails?.description;
  }, [botResponse, videoDetails?.description]);

  const extractDurationAndBrief = (content: string | undefined) => {
    if (!content) return { duration: '', briefTitle: '', briefContent: '' };

    const durationMatch = content.match(/\*\*Duration\*\*\s*([0-9:]+)/);
    const duration = durationMatch ? durationMatch[1] : '';

    let briefContent = '';
    if (content.includes('**Brief**')) {
      const briefPart = content.split('**Brief**')[1].trim();
      briefContent = briefPart;
    }

    return { duration, briefTitle: 'Brief', briefContent };
  };

  const processedContent = useMemo(() => {
    return extractDurationAndBrief(videoDescriptionMemo);
  }, [videoDescriptionMemo]);

  const viewDescription = () => {
    setModalConfig({
      modalOpen: true,
      modalChildren: (
        <MemoizedDescriptionInModal
          fileName={videoDetails?.transcription_name!}
          formattedDate={formattedDate}
          // videoDescriptionMemo={videoDescriptionMemo!}
          processedContent={processedContent}
        />
      ),
      modalClass: 'w-[min(90%,45rem)] h-fit pt-4 px-6 pb-8 overflow-hidden', // h-[min(70%,45rem)]
    });
  };

  useEffect(() => {
    if (fileIdFromParams) {
      handleGetChatRoom({ fileId: fileIdFromParams });
    }
  }, [fileIdFromParams]);

  useEffect(() => {
    if (transcriptByParagraphs.length > 0 && !isFetchingSummary.current) {
      const initialTranscript = transcriptByParagraphs.slice(0, 2);

      const transcriptTexts = initialTranscript
        .flatMap((item) =>
          item.words.map((word) => word.timestamp_text).join(' '),
        )
        .join(' ');

      if (botResponse === '' && videoDetails && !videoDetails.description) {
        isFetchingSummary.current = true;
        setBotResponse('123');
        handleCreateChatroom(transcriptTexts);
      }
    }
  }, [transcriptDetails, videoDetails, transcriptByParagraphs]);

  useEffect(() => {
    const observeDivHeight = () => {
      if (parentRef.current && descriptionRef.current) {
        const descriptionContainerScrollHeight =
          descriptionRef.current.scrollHeight;
        const height = parentRef.current.clientHeight;

        setHasOverflow(height - 100 < descriptionContainerScrollHeight);

        const a = parentRef.current;
        if (a) {
          const domHeight = +a.offsetHeight;
          const totalLines = domHeight / 32;
          setLines(Math.floor(totalLines) - 3);
        }
      }
    };

    setTimeout(observeDivHeight, 100);

    const observer = new ResizeObserver(observeDivHeight);
    if (parentRef.current) {
      observer.observe(parentRef.current);
    }

    return () => {
      if (parentRef.current) {
        observer.unobserve(parentRef.current);
      }
    };
  }, [videoDetails?.description, botResponse, processedContent.briefContent]);

  return (
    <div
      ref={parentRef}
      className={cn(
        'bg-card-main relative rounded-md h-[100%] pt-2 overflow-hidden mt-1.5 text-text-paragraph',
        theme === 'light' && 'bg-background-500',
      )}
    >
      <div className="h-full bg-red-500/0 p-4 relative ">
        <div className="bg-red-500/0 flex items-center justify-between mb-3">
          <Heading
            title={transcriptName}
            level={6}
            className="font-bold line-clamp-1"
          >
            {transcriptName}
          </Heading>
          <div className="flex items-center">
            <VideoTagButton />
          </div>
        </div>

        <ProofreadProgress />
        <div className="bg-red-500/0 flex items-center justify-between my-2 font-normal">
          <p className="flex items-center gap-4 text-[12px] leading-[20px]">
            Uploaded {formattedDate}
          </p>
          <p className="flex items-center text-[12px] leading-[20px]">
            Duration {processedContent.duration}
          </p>
        </div>

        {isFetchingSummary.current ? (
          <LazyLoader parentClassName="h-min bg-transparent mt-4" />
        ) : (
          <div className="h-min bg-transparent mt-4">
            {!processedContent.briefContent && (
              <p className="text-center">No Description Available</p>
            )}
            {processedContent.briefContent && (
              <div className="bg-red-500/0 h-full">
                <h3 className="font-semibold text-[14px] mb-1 text-text-paragraph">
                  {processedContent.briefTitle}
                </h3>
                <div
                  className="bg-red-500/0 h-full"
                  ref={descriptionRef}
                  id="description"
                  style={{
                    ...(hasOverflow && {
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: lines || 1,
                    }),
                  }}
                >
                  <ReactMarkdown
                    className=""
                    children={processedContent.briefContent}
                    remarkPlugins={[remarkGfm]}
                    components={markDownElements({
                      customA:
                        'mb-6 text-[12px] leading-[20px] underline break-words',
                    })}
                  />
                </div>
              </div>
            )}
            {hasOverflow && (
              <div className="bg-blue-500/0 mt-auto flex justify-start relative">
                <Button
                  id="see-more-button-transcript"
                  onClick={viewDescription}
                  variant="link"
                  className="text-text-paragraph p-0 font-semibold"
                >
                  See More
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(TranscriptDescription);

type DescriptionInModalProps = {
  fileName: string;
  formattedDate: string;
  processedContent: {
    duration: string;
    briefTitle: string;
    briefContent: string;
  };
};

const DescriptionInModal = ({
  fileName,
  formattedDate,
  processedContent,
}: DescriptionInModalProps) => {
  const transcriptName = fileName?.replace(EXTENSION_NAME_REGEX, '');

  return (
    <div className="flex gap-4 flex-col max-h-full bg-red-500/0 overflow-hidden">
      <div className="break-words w-[95%]">
        <p className="line-clamp-5 font-semibold text-xl">{transcriptName}</p>
      </div>
      <div className="bg-blue-100/0 max-h-[30rem] scrollbar">
        <div className="flex items-center gap-6 border-b border-stroke-card pb-4">
          <div className="flex flex-col items-start gap-1">
            <p className="font-medium text-[14px] leading-[22px]">Uploaded</p>
            <p className="text-[14px] leading-[22px]">{formattedDate}</p>
          </div>
          <div className="flex flex-col items-start gap-1">
            <p className="font-medium text-[14px] leading-[22px]">Duration</p>
            <p className="text-[14px] leading-[22px]">
              {processedContent.duration}
            </p>
          </div>
        </div>

        <div className="bg-red-500/0 mt-4">
          <div className="flex flex-col items-start gap-1">
            <p className="font-semibold text-[14px] leading-[22px]">
              {processedContent.briefTitle}
            </p>
            <ReactMarkdown
              className=""
              children={processedContent.briefContent}
              remarkPlugins={[remarkGfm]}
              components={markDownElements({
                customP:
                  'line whitespace-wrap mb-6 break-words text-[14px] leading-[24px]',
                customA:
                  'mb-6 text-[14px] leading-[24px] underline break-words',
                customH1: 'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                customH2:
                  'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                customH3:
                  'mb-2 mt-10 leading-[1.5rem] text-[1.2rem] font-semibold',
                customPre: 'auto w-max-[5rem]',
              })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const MemoizedDescriptionInModal = memo(DescriptionInModal);
