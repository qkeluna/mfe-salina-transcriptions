/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import { Button } from '@/components/ui';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import { videoServices } from '@/dataServices/salina/videoServices';
import useUploadFile from '@/hooks/useUploadFile';
import { useVideo } from '@/hooks/useVideo';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import TranscribeSalinaModal from './TranscribeSalinaModal';

const SalinaTranscribeButton = () => {
  const [searchParams] = useSearchParams();

  const processIdFromParams = searchParams.get('processId');

  const location = useLocation();
  const { state } = location;
  const processIdFromLinkState = state?.processId || '';

  const { getVideoDetails } = videoServices();
  const {
    processStatus,
    setVideoDetails,
    // setWordTranscriptDetails,
    setProcessStatus,
    setCloseCaptionDetails,
    videoDetails,
    setSalinaTranscribe,
  } = transcribeStore([
    'processStatus',
    'setVideoDetails',
    // setWordTranscriptDetails,
    'setProcessStatus',
    'setCloseCaptionDetails',
    'videoDetails',
    'setSalinaTranscribe',
  ]);
  const { videoInfo } = useUploadFile();
  const { getTranscript } = useVideo();
  const { transcriptAnalyzer } = useIdiomServices();
  const { setModalConfig } = useMainStore(['setModalConfig']);

  // const abortControllerRef = useRef<AbortController | null>(null);

  const handlePostTranscriptAnalyzer = async () => {
    try {
      await transcriptAnalyzer({
        process_id: processIdFromParams!,
        type: 'sentence',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleGetVideoInfo = async () => {
    // if (stopReprocess) return;
    // if (abortControllerRef.current) {
    //   abortControllerRef.current.abort();
    // }
    // const controller = new AbortController();
    // abortControllerRef.current = controller;
    // console.log(controller);
    // console.log(stopReprocess);

    try {
      const response = await getVideoDetails({
        _id: processIdFromParams!,
        video_source: '',
        created_by: '',
        updated_by: '',
        process_status: '',
      });

      const { data } = response;
      const progressCount = data[0].progress_bar.percentDone;
      const processStatusInWords = data[0].process_status;
      const is100Percent = progressCount === '100%';
      const isDone = processStatusInWords === 'done';

      setProcessStatus({
        statusInPercentage: progressCount,
        statusInWords: processStatusInWords,
      });

      if (!is100Percent || !isDone) {
        setTimeout(() => {
          handleGetVideoInfo();
        }, 1000);
        return;
      }

      await getTranscript(30);
      await handlePostTranscriptAnalyzer();
      setVideoDetails(data[0]);
      // setWordTranscriptDetails(data[0]?.transcribe_word_timestamps);
      // @ts-ignore
      setCloseCaptionDetails(data[0]?.transcribe_timestamps!);

      delete state.processId;

      //   if (pathname.includes('/transcription')) {
      //     navigate(`${pathname}${search}`, {
      //       state: { ...state },
      //       replace: true,
      //     });
      //   }

      setProcessStatus({ statusInPercentage: '', statusInWords: '' });

      videoInfo({
        processId: data[0]._id!,
        stopProcess: true,
        hasPIP: false,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const renderWordings = () => {
    // if (videoDetails?.transcribe_word_timestamps) return 'Salina Transcribe;

    if (processStatus?.statusInPercentage)
      return processStatus?.statusInPercentage;

    return 'Salina Transcribe';
  };

  const handleUseSalinaVideo = () => {
    setSalinaTranscribe(true);
    setModalConfig({
      modalOpen: true,
      modalChildren: <TranscribeSalinaModal />,
      modalClass: 'w-[31rem] pt-4 px-6 pb-8',
    });
  };

  useEffect(() => {
    if (!processIdFromLinkState) return;

    handleGetVideoInfo();

    // return () => {
    //   setStopReprocess(true);
    //   if (abortControllerRef.current) {
    //     console.log('abort');
    //     abortControllerRef.current.abort();
    //   }
    // };
  }, [processIdFromLinkState]);

  return (
    <Button
      id="transcription-salina-transcribed"
      variant="outline"
      loading={processStatus?.statusInPercentage !== ''}
      loaderColor="black"
      disabled={
        !videoDetails?.is_youtube_cc || !!processStatus?.statusInPercentage
      }
      className="!text-[14px] hidden"
      childClass="capitalize font-semibold !text-[14px]"
      onClick={handleUseSalinaVideo}
    >
      {renderWordings()}
    </Button>
  );
};

export default SalinaTranscribeButton;
