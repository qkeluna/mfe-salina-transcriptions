/* eslint-disable no-underscore-dangle */
// import TranscriptionHeader from '@/components/customs/Transcription/TranscriptionHeader';
import TranscriptionOutlet from '@/components/customs/Transcription/TranscriptionOutlet';
// import TranslatedTo from '@/components/customs/Transcription/TranslatedTo';
// import { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { userVideoInfo } from '@/dataServices/salina';
// import { useMutation } from 'react-query';
// import { toast } from '@/components/ui/use-toast';
// import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
// import { REDIRECT_TIMEOUT } from '@/lib/constants';
// import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { useReprocessLink } from '@/dataServices/salina/reprocessLink';
// import { useVideo } from '@/hooks/useVideo';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';

const TranscriptionContainer = () => {
  // const navigate = useNavigate();
  // const {
  //   setVideoDetails,
  //   setWordTranscriptDetails,
  //   setProcessStatus,
  //   setCloseCaptionDetails,
  // } = transcribeStore();
  // const { getTranscript } = useVideo();
  // const location = useLocation();
  // const { state, pathname, search } = location;
  // const processIdFromLinkState = state?.processId || '';

  // const { reprocessLink } = useReprocessLink();
  // const { mutateAsync: mutateReprocessLink } = useMutation(reprocessLink);

  // const { mutateAsync: mutateUserVideoInfo } = useMutation(userVideoInfo);

  // const getVideoInfo = async () => {
  //   const payload = {
  //     _id: processIdFromLinkState,
  //     video_source: '',
  //     created_by: '',
  //     updated_by: '',
  //     process_status: '',
  //   };

  //   try {
  //     const response = await mutateUserVideoInfo(payload);
  //     const { data } = response;
  //     const progressCount = data[0].progress_bar.percentDone;
  //     const processStatus = data[0].process_status;
  //     const is100Percent = progressCount === '100%';
  //     const isDone = processStatus === 'done';

  //     setProcessStatus({
  //       statusInPercentage: progressCount,
  //       statusInWords: processStatus,
  //     });

  //     if (!is100Percent || !isDone) {
  //       setTimeout(() => {
  //         getVideoInfo();
  //       }, 1000);
  //       return;
  //     }

  //     await getTranscript(30);

  //     setVideoDetails(data[0]);
  //     setWordTranscriptDetails(data[0]?.transcribe_word_timestamps);
  //     setCloseCaptionDetails(data[0]?.transcribe_timestamps);

  //     const newState = { ...state }; // Create a shallow copy of the state object
  //     delete newState.processId;

  //     navigate(`${pathname}${search}`, {
  //       state: { ...newState },
  //       replace: true,
  //     });
  //     setProcessStatus({ statusInPercentage: '', statusInWords: '' });
  //   } catch (err) {
  //     const { message } = extractServerErrorMessage(err);
  //     toast({
  //       variant: 'destructive',
  //       title: chatWithVideo.uploaded.error.title,
  //       description: message || chatWithVideo.uploaded.error.description,
  //     });
  //     setTimeout(() => {
  //       navigate('/');
  //     }, REDIRECT_TIMEOUT);
  //   }
  // };

  // const reProcessLink = async () => {
  //   try {
  //     await mutateReprocessLink({
  //       process_id: processIdFromLinkState,
  //     });

  //     getVideoInfo();
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);
  //     toast({
  //       variant: 'destructive',
  //       title: chatWithVideo.uploaded.error.title,
  //       description: message || chatWithVideo.uploaded.error.description,
  //     });
  //   }
  // };

  // useEffect(() => {
  //   if (!processIdFromLinkState) return;
  //   reProcessLink();
  // }, [processIdFromLinkState]);

  return (
    <div>
      {/* <TranslatedTo /> */}

      <TranscriptionOutlet />
    </div>
  );
};

export default TranscriptionContainer;
