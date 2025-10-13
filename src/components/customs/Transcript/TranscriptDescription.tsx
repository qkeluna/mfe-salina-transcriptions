/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-use-before-define */
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import { markDownElements } from '@/hooks/useMarkDown';
import { EXTENSION_NAME_REGEX } from '@/lib/constants';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { DateTime } from 'luxon';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import LazyLoader from '../LazyLoader/LazyLoader';
import Heading from '../Typography/Heading';
import ProofreadProgress from './ProofreadProgress';
import VideoTagButton from './VideoTagButton';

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
        handleSetRoomId(chatroomIdFromParams!, transcriptTexts);
      }
    }
  }, [transcriptDetails, videoDetails, transcriptByParagraphs]);

  useEffect(() => {
    const observeDivHeight = () => {
      if (parentRef.current && descriptionRef.current) {
        const descriptionContainerScrollHeight =
          descriptionRef.current.scrollHeight;
        const height = parentRef.current.clientHeight;

        setHasOverflow(height - 200 < descriptionContainerScrollHeight);

        const a = parentRef.current;
        if (a) {
          const domHeight = +a.offsetHeight;
          const totalLines = domHeight / 35;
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
      className="relative h-[100%] overflow-hidden rounded-md text-text-paragraph"
    >
      <div className="relative h-full bg-red-500/0">
        <div className="mb-3 flex items-center justify-between bg-red-500/0">
          <Heading
            title={transcriptName}
            level={6}
            className="line-clamp-1 font-bold"
          >
            {transcriptName}
          </Heading>

          {/* hidden for now */}
          <div className="hidden items-center">
            <VideoTagButton />
          </div>
        </div>

        <ProofreadProgress />
        <div className="my-2 flex items-center justify-between bg-red-500/0 font-normal">
          <p className="flex items-center gap-4 text-[12px] leading-[20px]">
            Uploaded {formattedDate}
          </p>
          <p className="flex items-center text-[12px] leading-[20px]">
            Duration {processedContent.duration}
          </p>
        </div>

        {isFetchingSummary.current ? (
          <LazyLoader
            parentClassName="h-min bg-transparent mt-4"
            loaderDivClassName="px-0"
          />
        ) : (
          <div className="mt-4 h-min bg-transparent">
            {!processedContent.briefContent && (
              <LazyLoader
                parentClassName="h-min bg-transparent mt-4 p-0"
                loaderDivClassName="px-0"
              />
            )}
            {processedContent.briefContent && (
              <div className="h-full bg-red-500/0">
                <h3 className="mb-1 text-[14px] font-semibold text-text-paragraph">
                  {processedContent.briefTitle}
                </h3>

                <div
                  className="h-full space-y-1 bg-red-500/0"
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
                    children={processedContent.briefContent}
                    remarkPlugins={[remarkGfm]}
                    components={markDownElements({
                      customA:
                        'mb-6 text-[12px] leading-[20px] underline break-words',
                      customP: '!text-[14px] !leading-[24px]',
                    })}
                  />
                </div>
              </div>
            )}
            {hasOverflow && (
              <div className="relative mt-auto flex justify-start bg-blue-500/0">
                <Button
                  id="see-more-button-transcript"
                  onClick={viewDescription}
                  variant="link"
                  className="p-0 text-xs font-semibold text-text-paragraph underline"
                >
                  See more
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
    <div className="flex max-h-full flex-col gap-4 overflow-hidden bg-red-500/0">
      <div className="w-[95%] break-words">
        <p className="line-clamp-5 text-xl font-semibold">{transcriptName}</p>
      </div>
      <div className="scrollbar max-h-[30rem] bg-blue-100/0">
        <div className="flex items-center gap-6 border-b border-stroke-card pb-4">
          <div className="flex flex-col items-start gap-1">
            <p className="text-[14px] font-medium leading-[22px]">Uploaded</p>
            <p className="text-[14px] leading-[22px]">{formattedDate}</p>
          </div>
          <div className="flex flex-col items-start gap-1">
            <p className="text-[14px] font-medium leading-[22px]">Duration</p>
            <p className="text-[14px] leading-[22px]">
              {processedContent.duration}
            </p>
          </div>
        </div>

        <div className="mt-4 bg-red-500/0">
          <div className="flex flex-col items-start gap-1">
            <p className="text-[14px] font-semibold leading-[22px]">
              {processedContent.briefTitle}
            </p>
            <ReactMarkdown
              children={processedContent.briefContent}
              remarkPlugins={[remarkGfm]}
              components={markDownElements({
                customP:
                  'mb-6 break-words !text-[14px] !leading-[24px] whitespace-wrap',
                customA:
                  'mb-6 !text-[14px] !leading-[24px] underline break-words',
                customH1:
                  'mb-7 mt-10 !leading-[1.5rem] !text-[1.5rem] font-bold',
                customH2:
                  'mb-5 mt-10 !leading-[1.5rem] !text-[1.3rem] font-semibold',
                customH3:
                  'mb-2 mt-10 !leading-[1.5rem] !text-[1.2rem] font-semibold',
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
