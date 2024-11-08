/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable consistent-return */
import { useSearchParams } from 'react-router-dom';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';

import { videoType } from '@/lib/static/videoType';
import { formatBytes, getTotalPercentage } from '@/lib/helpers/stringHelpers';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { Unknown } from '@/assets/icons';

import { cn } from '@/lib/utils';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { Avatar } from '.';
import BodyText from '../Typography/BodyText';
import { Flex } from '../Wrappers';
import ProgressBar from '../ProgressBar/ProgressBar';

const Uploaded = () => {
  const { vidToProcess, processed } = useChatWithVideo();
  const {
    uploadedTranscribePercentage,
    uploadedTranscriptPercentage,
    currentStateInWords,
  } = useUploadStore();

  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || '';
  const fileType = searchParams.get('fileType') || '';
  const vidType = fileType || type;

  return (
    <Flex variant="centeredEnd" className={cn('w-full flex-col')}>
      <Avatar isFor="user" />
      <div className="py-3 px-2 w-full max-w-[340px] rounded-lg bg-[#F2F6FC]">
        <Flex variant="start" className="w-full gap-2">
          <div className="3/12">
            {videoType[type || 'video'] || (
              <Unknown className="w-12 -mt-2 fill-slate-900" />
            )}
          </div>
          <div className="w-9/12 mb-1">
            <a href={processed?.video_source} target="_blank" rel="noreferrer">
              <BodyText
                className="font-semibold hover:underline truncate w-full"
                level={4}
              >
                {processed?.transcription_name || vidToProcess.name}
              </BodyText>
            </a>
            <Flex variant="startCentered" className="gap-1">
              <BodyText
                level={5}
                className="font-semibold !text-[10px] uppercase"
              >
                {vidType || chatWithVideo.fileType.unknown}
              </BodyText>
              <div className="w-1 h-1 bg-black rounded-full" />
              <BodyText level={5}>
                {!processed.file_size_in_bytes
                  ? chatWithVideo.uploaded.estimating
                  : formatBytes(processed.file_size_in_bytes)}
              </BodyText>
            </Flex>
          </div>
        </Flex>

        <Flex variant="betweenCentered" className="w-full px-1 gap-2">
          <div>
            <BodyText
              className="font-semibold hover:underline truncate w-full"
              level={5}
            >
              {currentStateInWords}
            </BodyText>
          </div>
          <ProgressBar
            progress={`${getTotalPercentage([
              uploadedTranscribePercentage,
              uploadedTranscriptPercentage,
            ])}%`}
          />
          <div>
            <BodyText
              className="font-semibold hover:underline truncate w-full"
              level={5}
            >
              {getTotalPercentage([
                uploadedTranscribePercentage,
                uploadedTranscriptPercentage,
              ])}
              %
            </BodyText>
          </div>
        </Flex>
      </div>
    </Flex>
  );
};

export default Uploaded;
