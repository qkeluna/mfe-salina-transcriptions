/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable import/no-cycle */
import {
  useLinkProcessService,
  useLinkUploadService,
} from '@/dataServices/salina';
import useWebSocketHook from '@/hooks/useWebsocket';
import { REDIRECT_TIMEOUT } from '@/lib/constants';
import { getHostname, getVideoId } from '@/lib/helpers/stringHelpers';
import { videoType } from '@/lib/static/videoType';
import { cn } from '@/lib/utils';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useEffect } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar } from '..';
import { AnimatedLoader } from '../../AnimatedLoader/AnimatedLoader';
import UploadedFiles from '../../MyFiles/UploadedFiles';
import BodyText from '../../Typography/BodyText';
import { Flex } from '../../Wrappers';

type Props = {
  className?: string;
};

const Link = ({ className }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { vidToProcess, addVid } = useChatWithVideo();
  const { useLinkProcess } = useLinkProcessService();
  const { useLinkUpload } = useLinkUploadService();
  const { state, pathname } = location;
  const isInMyFiles = pathname.includes('/files');
  const isInVideoChat = pathname.includes('/video/chat');

  const link = state?.link || '';
  const uploadedFileType = state?.type;
  const hostname: string = getHostname(vidToProcess?.link) || '';
  const { setSocketUrl, dlpMessage } = useWebSocketHook();
  const { mutateAsync } = useMutation(useLinkUpload);
  const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  const uploadLink = async () => {
    const vidId = getVideoId(link);
    const payload = {
      transcription_name: vidId,
      video_source: link,
      app_from: 'unified_app',
    };
    try {
      const response = await mutateAsync(payload);
      addVid({
        link,
        model: state.selectedModel,
        _id: response.process_id,
        name: getVideoId(link),
      });

      setSocketUrl({
        dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${response.process_id}`,
      });

      // setTimeout(() => {
      //   state.link = '';
      // }, 1500);
    } catch (error) {
      console.error(error);
      setTimeout(() => {
        navigate('/');
      }, REDIRECT_TIMEOUT);
    }
  };

  const processLink = async () => {
    try {
      const response = await mutateAsyncProcessVid({
        process_id: vidToProcess._id,
      });

      if (isInMyFiles) {
        navigate(`${pathname}`, {
          state: { processId: response.process_id, type: uploadedFileType },
          replace: true,
        });

        return;
      }

      // * go to uploadedfiles tsx
      navigate(`${pathname}?processId=${vidToProcess._id}&type=${hostname}`, {
        state: { processId: response.process_id, type: 'video' },
        replace: true,
      });
    } catch (error) {
      console.error(error);
      setTimeout(() => {
        navigate('/');
      }, REDIRECT_TIMEOUT);
    }
  };

  useEffect(() => {
    if (!dlpMessage) return;
    const jsonMessage: any = dlpMessage;

    if (
      jsonMessage.stage === 'download_finished' ||
      jsonMessage.stage === 'done'
    ) {
      processLink();
    }
  }, [dlpMessage]);

  useEffect(() => {
    if (!link) return;
    uploadLink();
  }, []);

  if (isInMyFiles || isInVideoChat) {
    return <UploadedFiles />;
  }

  return (
    <Flex variant="centeredEnd" className={cn('w-full flex-col', className)}>
      <Avatar isFor="user" />
      <Flex
        variant="startCentered"
        className="px-2 py-2 gap-2 w-full max-w-[340px] rounded-lg bg-[#F2F6FC]"
      >
        <div className="3/12">{videoType[hostname]}</div>
        <div className="w-9/12">
          <a href={vidToProcess.link} target="_blank" rel="noreferrer">
            <BodyText
              className="font-semibold hover:underline truncate w-full"
              level={4}
            >
              {vidToProcess.link || ''}
            </BodyText>
          </a>
          <Flex variant="start" className="gap-2 mt-1">
            <AnimatedLoader className="!me-0 text-text-paragraph" />
            <BodyText level={5} className="font-semibold text-[#32D291]">
              Uploading
            </BodyText>
          </Flex>
        </div>
      </Flex>
    </Flex>
  );
};

export default Link;
