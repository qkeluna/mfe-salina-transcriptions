/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
// import Heading from '@/components/customs/Typography/Heading';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useSummaryStore } from '@/zustand/stores/summaryStore';
import { useEffect, useRef, useState } from 'react';
// import { IProcessVid } from '@/lib/typings/IProcessedVid';
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
import { userVideoInfoService } from '@/dataServices/salina';
import { markDownElements } from '@/hooks/useMarkDown';
import useStreamMessage from '@/hooks/useStreamMessage';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
// import { useLogStore } from '@/zustand/stores/logStore';

const Summary = () => {
  // const navigate = useNavigate();
  const [videoData, setVideoData] = useState<any>();
  // const { logsParameter } = useLogStore();
  const { setSummary, summary } = useSummaryStore();
  const { userVideoInfo } = userVideoInfoService();

  const { mutateAsync } = useMutation(userVideoInfo);
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const fileId = searchParams.get('fileId');

  const { handleStreamMessage } = useStreamMessage();

  const summaryRef = useRef<HTMLDivElement | null>(null);

  const getVideoInfo = async () => {
    const payload = {
      _id: processId,
      video_source: '',
      created_by: '',
      updated_by: '',
      process_status: '',
    };

    try {
      const response = await mutateAsync(payload);
      const { data } = response;
      setVideoData(data[0]);
      return data;
    } catch (error) {
      console.error(error);
      // setTimeout(() => {
      //   navigate('/');
      // }, 6000);
    }
  };

  const scrollToBottom = () => {
    if (summaryRef.current) {
      const { scrollHeight, clientHeight } = summaryRef.current;
      summaryRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior: 'smooth',
      });
    }
  };

  const handleOnDoneProgress = () => {
    setSummary({ isTyping: false, isDone: true });
    // console.log('done');
  };

  const handleOnProgress = (joinedText: string) => {
    // console.log(joinedText);

    const replaceSuccess = joinedText
      .replace(/\n\n/g, '\n')
      .replace(/\n/g, '\n\n')
      .replace(
        /"content": null"data": \[\], "message": "Streaming has successfully generated", "success": true/,
        '',
      )
      .replace(/"content": null/, '');

    setSummary({
      chatJoinedTextResponse: replaceSuccess,
      isTyping: true,
      isDone: false,
    });

    if (
      joinedText.match(
        /"data": \[\], "message": "Streaming has successfully generated", "success": true/,
      ) !== null
    ) {
      handleOnDoneProgress();
    }
  };

  const handleOnError = (error: any) => {
    if (!error) return;

    throw new Error(error.message);
  };

  const streamCall = (isRegenerate = false) => {
    const summarizePayload = {
      transcribed_id: processId,
      file_id: fileId,
      remaining_tokens: 10000,
      is_regenerate: isRegenerate,
    };

    handleStreamMessage(summarizePayload, {
      onProgress: handleOnProgress,
      onDoneProgress: handleOnDoneProgress,
      onError: handleOnError,
      isFormData: false,
      // streamUrl: `${SALINA.CHAT.LLM_CHAT}`,
      streamUrl: `${SALINA.SUMMARY.PROCESS_SUMMARY}`,
    });
  };

  useEffect(() => {
    if (!videoData) {
      getVideoInfo();
      return;
    }

    if (videoData.summary_transcribe_content || summary.isTyping) {
      setSummary({
        chatJoinedTextResponse: videoData.summary_transcribe_content,
      });
      return;
    }
    streamCall();
  }, [videoData]);

  useEffect(() => {
    if (summary.isTyping) scrollToBottom();
  }, [summary.chatJoinedTextResponse]);

  if (
    !summary.isTyping &&
    !summary.chatJoinedTextResponse &&
    !videoData?.summary_transcribe_content
  ) {
    return (
      <div className="overflow-hidden h-[98%]">
        <LearnComponentSkeleton skeletonNumber={10} />
      </div>
    );
  }

  return (
    <div
      ref={summaryRef}
      className="scrollbar overflow-auto h-[100%] pt-10 pr-10"
    >
      {/* <Heading level={3} className="bg-red-500/0 font-medium">
        {summaryLang.header}
      </Heading> */}

      <div className="mt-8 mb-2 pl-8 w-full">
        <ReactMarkdown
          children={summary.chatJoinedTextResponse}
          remarkPlugins={[remarkGfm]}
          components={markDownElements({
            customP:
              'line whitespace-wrap mb-6 break-words text-[1rem] leading-[1.5rem]',
            customA: 'mb-6 text-[1rem] leading-[1.5rem] underline',
            customH1: 'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
            customH2: 'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
            customH3: 'mb-2 mt-10 leading-[1.5rem] text-[1.2rem] font-semibold',
            // customPre: 'auto w-max-[5rem]',
          })}
        />
      </div>
    </div>
  );
};

export default Summary;
