/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-return-assign */
/* eslint-disable no-useless-escape */
/* eslint-disable jsx-a11y/anchor-is-valid */
import CircledClose from '@/assets/icons/CircledClose';
import SelectedVideo from '@/components/customs/SelectedVideo/SelectedVideo';
import { Button, Input } from '@/components/ui';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
// import { useLinkProcess } from '@/dataServices/salina';
// import useUploadFile from '@/hooks/useUploadFile';
import useWebSocketHook from '@/hooks/useWebsocket';
import { MAXIMUM_UPLOADS, URL_REGEX } from '@/lib/constants';
// import { toTitleCase } from '@/lib/helpers/toTitleCase';
// import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { useUrlValidator } from '@/hooks/useUrlValidator';
import { modalLang } from '@/lib/lang/modalLang';
import { ILinkUpload, IVid } from '@/lib/typings/ILinkUpload';
import { cn } from '@/lib/utils';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import _ from 'lodash';
import { Link } from 'lucide-react';
import { FormEvent, useEffect, useReducer, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import BodyText from '../Typography/BodyText';

interface Props {
  setActiveMode: (mode: 'none' | 'upload' | 'link') => void;
  isInHomeCard?: boolean;
  multipleFiles?: boolean;
}

const defaultValue: ILinkUpload = {
  url: '',
  error: '',
  isOnLimit: '',
  validLinks: [],
  exist: false,
};

const FromLink = ({ setActiveMode, isInHomeCard, multipleFiles }: Props) => {
  const location = useLocation();
  const { pathname } = location;

  const [searchParams] = useSearchParams();
  const chatRoomIdFromParams = searchParams.get('rid');

  const isInMyFiles = pathname === '/files';
  const isInMakeWithAi = pathname.includes('makewithai');
  const isInHome = pathname.includes('/home');

  const {
    closeModal,
    setSelectedPlatform,
    setOpenUploadVideoModal,
    setSelectedSearchSource,
  } = useMainStore([
    'closeModal',
    'setSelectedPlatform',
    'setOpenUploadVideoModal',
    'setSelectedSearchSource',
  ]);
  const { getVideoMetadata, isLoadingLinkMetaData } = useUrlValidator();
  const { resetChatWithVideo } = useChatWithVideo();
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { reset: resetZustandBotResponseValue, setBotResponse } =
    useChatBotResponseStore();
  const { setResetPlayerState, setShowPip, setIsVideoPlaying } =
    videoPlayerStore([
      'setResetPlayerState',
      'setShowPip',
      'setIsVideoPlaying',
    ]);
  // const { setCurrentRoomId } = useChatroomStore();
  const {
    uploadVideoModalOpen,
    setUploadVideoModalOpen,
    setIsVideoAttaching,
    setIsUploadingFile,
  } = useChatStore([
    'setIsVideoAttaching',
    'setIsUploadingFile',
    'uploadVideoModalOpen',
    'setUploadVideoModalOpen',
  ]);
  const { createChatRoom } = bebotChatroomService();
  // const { mutateAsync, isLoading: isUploadingLink } =
  //   useMutation(useLinkUpload);
  // const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);
  const { resetState, setUploadToApp } = useUploadStore();
  // const { setUploadToApp } = useFilesCollectionStore();
  const { dlpMessage } = useWebSocketHook();
  // const { videoInfo } = useUploadFile();

  const [isLoading, setIsLoading] = useState(false);

  // const [downloadMessage, setDownloadMessage] = useState({
  //   status: 'Downloading',
  //   download_percent: 0,
  // });

  const navigate = useNavigate();
  const formRef = useRef<any>(null);
  const reducer = (current: any, update: any) => ({
    ...current,
    ...update,
  });
  const [video, setVideo] = useReducer(reducer, defaultValue);

  // const getVideoMetaData = async ({ link }: { link: string }) => {
  //   setIsVerifyingLink(true);
  //   try {
  //     const linkMedaDataResult = await getLinkMetaDataMutation({ link });
  //     setIsVerifyingLink(false);
  //     return linkMedaDataResult.data;
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);
  //     toast({
  //       variant: 'destructive',
  //       title: chatWithVideo.uploading.error.title,
  //       description: message || 'Unable to get link metadata',
  //     });
  //   }
  // };

  const resetHandler = () => {
    formRef.current.reset();
    setActiveMode(video.validLinks.length ? 'link' : 'none');
    setVideo({ validLinks: video.validLinks, error: '', exist: false });
  };

  const validateVideo = async () => {
    const uploadLink = formRef.current.uploadLink.value.split('&')[0];
    const isInvalidLink = !URL_REGEX.test(uploadLink);

    if (!uploadLink) {
      resetHandler();
    }

    // * change the max upload size to your desire
    const isOnMaxCount = video.validLinks.length + 1 === MAXIMUM_UPLOADS;

    const isExist = video.validLinks.some(
      (vid: any) => vid.link === uploadLink,
    );

    if (!uploadLink.length) {
      return;
    }

    if (isInvalidLink && !!uploadLink.length) {
      setVideo({ error: modalLang.uploadVideo.err.link.url });
      return;
    }

    if (isExist) {
      setVideo({ exist: true });
      return;
    }

    const result = await getVideoMetadata(uploadLink);

    if (result?.data?.is_live || !result?.success) {
      return setVideo({ error: modalLang.uploadVideo.err.link.url });
    }

    // * uncomment for multiple upload for the user information
    if (isOnMaxCount && multipleFiles)
      setVideo({ isOnLimit: modalLang.uploadVideo.err.link.limit });

    const urlMatch = uploadLink.match(URL_REGEX);

    const vidInfo: IVid = {
      type: 'link',
      title: urlMatch[0],
      duration: '',
      id: Math.random() * 9999,
      link: urlMatch[0],
    };

    if (isInMyFiles || isInHomeCard) {
      vidInfo.to_be_summarized = true;
    }

    if (chatRoomIdFromParams) {
      vidInfo.currentChatRoomId = chatRoomIdFromParams;
    }

    setVideo({
      exist: false,
      validLinks: [...video.validLinks, vidInfo],
      error: '',
    });

    formRef.current.reset();
  };

  const removeLink = (id: number) => {
    const filtered = video.validLinks.filter((vid: IVid) => vid.id !== id);

    setActiveMode(video.validLinks.length ? 'link' : 'none');
    setVideo({ validLinks: filtered, url: '', isOnLimit: '' });
  };

  const debounceHandler = _.debounce(validateVideo, 250);

  useEffect(() => {
    const { url, validLinks } = video;

    const mode = !!url.length || !!validLinks.length ? 'link' : 'none';
    setActiveMode(mode);
  }, [video.url, video.validLinks.length]);

  // const processLink = async () => {
  //   try {
  //     const response = await mutateAsyncProcessVid({
  //       process_id: vidToProcess._id,
  //     });
  //     videoInfo({ processId: response.process_id });
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);

  //     toast({
  //       variant: 'destructive',
  //       title: chatWithVideo.uploading.error.title,
  //       description: message || chatWithVideo.uploading.error.description,
  //     });
  //   }
  // };

  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({ is_ai_search: true });
      setSelectedPlatform('salina');
      navigate(`/chat?rid=${response.chat_room_id}`, {
        state: { link: video.validLinks[0].link, type: 'link' },
        replace: true,
      });
      closeModal();
      setUploadToApp({
        UploadedFiles: video.validLinks,
        currentChatRoomId: response.chat_room_id,
      });
      setResetPlayerState();
    } catch (error) {
      console.error(error);
    }
  };

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!video.validLinks.length) return;
    setIsUploadingFile(true);
    setIsLoading(true);
    resetChatWithVideo();
    resetState();
    resetZustandBotResponseValue();
    setSelectedSearchSource(undefined);
    // setDownloadInProgress(true);

    // setBotResponse({ isDone: false });

    // * go to fileUpload tsx

    if (isInHome && !isInHomeCard) {
      setBotResponse({ isDone: false });
      setIsVideoAttaching(true);
      handleCreateChatroom();

      setVideoLink('');
      setShowPip(false);
    }

    if (isInMyFiles) {
      closeModal();
      setUploadToApp({ UploadedFiles: video.validLinks });
    }

    if (isInHomeCard) {
      closeModal();
      setUploadToApp({ UploadedFiles: video.validLinks });
      setOpenUploadVideoModal(true);
    }

    if (
      (uploadVideoModalOpen && video.validLinks.length > 0) ||
      isInMakeWithAi
    ) {
      setSelectedPlatform('salina');
      setIsVideoPlaying(false);
      // setVideoPlayer({
      //   ...videoPlayer,
      //   videoIsPlaying: false,
      // });

      setUploadVideoModalOpen(false);
      setIsVideoAttaching(true);

      // setVideoLink('');
      setShowPip(false);

      setUploadToApp({ UploadedFiles: video.validLinks });

      // uploadVideoLink({
      //   link: video.validLinks[0].link,
      //   selectedModel,
      //   proceedDlp: false,
      // });

      // mutateAsync(
      //   {
      //     transcription_name: getVideoId(video.validLinks[0].link),
      //     video_source: video.validLinks[0].link,
      //     app_from: 'unified_app',
      //   },
      //   {
      //     onSuccess: async (response: any) => {
      //       setVideoLink('');
      //       setShowPip(false);

      //       addVid({
      //         link: video.validLinks[0].link,
      //         model: selectedModel,
      //         _id: response.process_id,
      //         name: getVideoId(video.validLinks[0].link),
      //       });
      //       setUploadVideoModalOpen(false);
      //       setIsVideoAttaching(true);
      //     },
      //     onError: (error: any) => {
      //       const { message } = extractServerErrorMessage(error);

      //       toast({
      //         variant: 'destructive',
      //         title: chatWithVideo.uploading.error.title,
      //         description: message || chatWithVideo.uploading.error.description,
      //       });
      //     },
      //   },
      // );
    }

    // closeModal();
  };

  // useEffect(() => {
  //   if (!dlpMessage) return;
  //   const jsonMessage: any = dlpMessage;
  //   setDownloadMessage({
  //     status: toTitleCase(jsonMessage.status) || 'Downloading',
  //     download_percent: jsonMessage.download_percent || 0,
  //   });
  //   if (
  //     jsonMessage.stage === 'download_finished' ||
  //     jsonMessage.stage === 'done'
  //   ) {
  //     setUploadVideoModalOpen(false);
  //     setIsVideoAttaching(true);
  //     if (isInHomeCard) {
  //       closeModal();
  //       setOpenUploadVideoModal(true);
  //     }
  //     processLink();
  //   }
  // }, [dlpMessage]);

  return (
    <form ref={formRef} onSubmit={submitHandler} onInput={debounceHandler}>
      <div className="w-full">
        {video.validLinks?.map((vid: IVid, ind: number) => (
          <SelectedVideo
            // isLoading={isUploadingLink}
            key={`item-${ind}`}
            vidInfo={vid}
            remove={removeLink}
          />
        ))}

        {/* INSERT YT LINK */}
        {/* CHANGE 1 INTO MAXIMUM_UPLOADS VARTABLE FROM CONSTANT FILE IF YOU WANT TO CHANGE TO MULTIPLE UPLOADS */}
        {video.validLinks.length !== (multipleFiles ? MAXIMUM_UPLOADS : 1) && (
          <div className="w-full relative mb-2">
            <Link
              width={14}
              height={14}
              className="absolute stroke-[#697586] top-1/2 left-3 -translate-y-1/2"
            />
            <Input
              disabled={isLoadingLinkMetaData}
              id="input-text-for-link"
              name="uploadLink"
              type="text"
              className={cn(
                'w-full pl-10 pr-6 py-5',
                isLoadingLinkMetaData && 'pointer-events-none',
              )}
              placeholder={modalLang.uploadVideo.placeholder}
            />
            {isLoadingLinkMetaData && (
              <AnimatedLoader className="!me-0 absolute top-1/2 right-2 -translate-y-1/2 text-text-paragraph" />
            )}

            {!isLoadingLinkMetaData && (
              <CircledClose
                onClick={resetHandler}
                className={`w-4 fill-[#697586] absolute top-1/2 right-2 -translate-y-1/2 ${
                  !formRef.current?.uploadLink?.value?.length && 'invisible'
                }`}
              />
            )}
          </div>
        )}

        {!!video.error.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {video.error}
          </BodyText>
        )}

        {!!video.isOnLimit.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {video.isOnLimit}
          </BodyText>
        )}

        {video.exist && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {modalLang.uploadVideo.err.link.exist}
          </BodyText>
        )}

        {isLoadingLinkMetaData && (
          <BodyText level={5} className="text-slate-400 my-2 font-bold">
            Verifying Link
          </BodyText>
        )}

        {(!!video.validLinks.length || !!video.url.length) && (
          <Button
            autoFocus
            id="video-upload-btn-link"
            className="w-full"
            type="submit"
            loading={
              isLoading ||
              ((dlpMessage as any) &&
                (dlpMessage as any).stage &&
                (dlpMessage as any).stage !== 'done')
            }
            disabled={
              isLoading ||
              ((dlpMessage as any) &&
                (dlpMessage as any).stage &&
                (dlpMessage as any).stage !== 'done') ||
              !!video.error.length
            }
          >
            {/* {isLoading
              ? `${downloadMessage.status} ${downloadMessage.download_percent}%`
              : modalLang.uploadVideo.btn} */}
            {modalLang.uploadVideo.btn}
          </Button>
        )}
      </div>
    </form>
  );
};

export default FromLink;
