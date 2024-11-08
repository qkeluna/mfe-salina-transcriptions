/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable import/no-cycle */
import { bebotUploadService } from '@/dataServices/bebot/upload';
import useUploadVideoFileService from '@/dataServices/salina/uploadVideoFileInfo';
import { REDIRECT_TIMEOUT } from '@/lib/constants';
import { chatLang } from '@/lib/lang/chatLang';
import { videoType } from '@/lib/static/videoType';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useLogStore } from '@/zustand/stores/logStore';
import { useEffect } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar } from '..';
import { AnimatedLoader } from '../../AnimatedLoader/AnimatedLoader';
import UploadedFiles from '../../MyFiles/UploadedFiles';
import BodyText from '../../Typography/BodyText';
import { Flex } from '../../Wrappers';

const FileUpload = () => {
  const { useUploadVideoFile } = useUploadVideoFileService();
  const navigate = useNavigate();
  const location = useLocation();
  const { mutateAsync } = useMutation(useUploadVideoFile);
  const { state, pathname } = location;
  const isInMyFiles = pathname.includes('/files');
  const isInVideoChat = pathname.includes('/video/chat');

  const { vidToProcess, addVid } = useChatWithVideo();
  const { file, type } = state?.file[0];

  const { logsParameter: geoInfo } = useLogStore();
  const { upload } = bebotUploadService();
  const { mutateAsync: uploadMutation, error } = useMutation(upload);

  const uploadVideoFile = async () => {
    const splitText = file.name?.split('.');
    const fileType = splitText[splitText.length - 1];
    const payload = {
      data: {
        app_from: 'unified_app',
        transcription_name: file.name,
      },
      file,
    };

    try {
      const response = await mutateAsync(payload);

      if (isInMyFiles) {
        // * goto uploadedFiles tsx
        navigate(`${pathname}`, {
          state: { processId: response.process_id, type },
          replace: true,
        });

        return;
      }

      // * goto uploadedFiles tsx
      navigate(
        `${pathname}?processId=${response.process_id}&type=${
          file.type?.split('/')[0]
        }&fileType=${fileType}`,
        {
          state: { processId: response.process_id, type },
          replace: true,
        },
      );
    } catch {
      console.error(error);
      setTimeout(() => {
        navigate('/');
      }, REDIRECT_TIMEOUT);
    }
  };

  const handleFileUpload = async () => {
    try {
      const response = await uploadMutation({
        file_upload: [file],
        platform: 'unified',
        logs_parameter: geoInfo
          ? {
              ip: geoInfo.ip,
              city: geoInfo.city,
              region: geoInfo.region,
              country: geoInfo.country,
              country_name: geoInfo.country_name,
              country_code: geoInfo.country_code,
              country_code_iso3: geoInfo.country_code_iso3,
              latitude: geoInfo.latitude,
              longitude: geoInfo.longitude,
            }
          : undefined,
      });

      if (isInMyFiles) {
        // * goto uploadedFiles tsx
        navigate(pathname, {
          state: { fileId: response.files[0].file_id, type },
          replace: true,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!state?.file) return;
    const { link, title } = state?.file;

    addVid({
      link,
      name: title,
      model: state?.selectedModel,
    });

    if (type === 'video') {
      uploadVideoFile();
    }

    if (type === 'file') {
      handleFileUpload();
    }
  }, []);

  if (isInMyFiles || isInVideoChat) {
    return <UploadedFiles />;
    // <UploadedFiles className="w-full mb-0" />
  }

  return (
    <Flex variant="centeredEnd" className={`w-full flex-col `}>
      <Avatar isFor="user" />
      <Flex
        variant="startCentered"
        className="px-2 py-2 gap-2 w-full max-w-[340px] rounded-lg bg-[#F2F6FC]"
      >
        <div className="3/12">
          {videoType[file.type.split('/')[0] || 'video']}
        </div>
        <div className="w-9/12">
          <a href={vidToProcess.link} target="_blank" rel="noreferrer">
            <BodyText
              className="font-semibold hover:underline truncate w-full"
              level={4}
            >
              {vidToProcess.name || ''}
            </BodyText>
          </a>
          <Flex variant="start" className="gap-2 mt-1">
            <AnimatedLoader className="!me-0 text-text-paragraph" />
            <BodyText level={5} className="font-semibold text-green-500">
              {chatLang.fileUploading}
            </BodyText>
          </Flex>
        </div>
      </Flex>
    </Flex>
  );
};

export default FileUpload;
