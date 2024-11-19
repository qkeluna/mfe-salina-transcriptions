import { cn } from '@/lib/utils';
import { motion, useDragControls } from 'framer-motion';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { Button } from '@/components/ui';
import Icon from '@/assets/icons/Icon';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useTheme } from '@/components/ui/theme-provider';
import { Flex } from '../Wrappers';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';

type Props = {
  parentRef?: any;
};

const PictureInPicture = ({ parentRef }: Props) => {
  const { theme } = useTheme();
  const { transcodedData } = useVideoStore(['transcodedData']);
  const { modalConfig, isInactiveModalOpen, share } = useMainStore([
    'modalConfig',
    'isInactiveModalOpen',
    'share',
  ]);
  const dragControls = useDragControls();
  const { setShowPip, setShowVideo } = videoPlayerStore([
    'setShowPip',
    'setShowVideo',
  ]);
  const { setShowChatroom, setShowNotes, setShowTranscriptWithCC } =
    transcribeStore([
      'setShowChatroom',
      'setShowNotes',
      'setShowTranscriptWithCC',
    ]);

  const { uploadVideoModalOpen, uploadFileModalOpen } = useChatStore([
    'uploadVideoModalOpen',
    'uploadFileModalOpen',
  ]);

  return (
    <motion.div
      style={{
        resize: 'horizontal',
        overflow: 'hidden',
      }}
      dragListener={false}
      dragControls={dragControls}
      drag
      dragConstraints={parentRef}
      dragMomentum={false}
      className={cn(
        'absolute z-[999] bg-black rounded-md min-w-[24rem] aspect-video group bottom-5 right-5 border border-stroke-card',
        uploadFileTypeChecker(transcodedData.file_name) === 'audio' &&
          'bg-white shadow-2xl',
        theme !== 'light' && 'bg-black',
        (modalConfig.modalOpen ||
          isInactiveModalOpen ||
          uploadVideoModalOpen ||
          uploadFileModalOpen ||
          share.shareModalOpen) &&
          'z-[1]',
      )}
    >
      <Flex
        onPointerDown={(e) => dragControls.start(e)}
        variant="betweenCentered"
        className={cn(
          'w-full absolute px-2 z-10 group-hover:visible invisible duration-150 transition-all top-0 bg-black/50',
        )}
      >
        <Button
          id="video-controller-for-exit-PIP"
          onClick={() => {
            setShowVideo(true);
            setShowPip(false);
            setShowChatroom(false);
            setShowNotes(false);
            setShowTranscriptWithCC(false);
          }}
          variant="ghost"
          className="h-fit p-0 hover:bg-tranparent"
          icon={<Icon.PictureInPictureExit className="w-[1.5rem]" />}
        />

        <Button
          className="h-fit p-0 hover:bg-tranparent"
          variant="ghost"
          icon={
            <Icon.Drag
              className={cn(
                'w-8 h-8 cursor-grab fill-white active:cursor-grabbing',
              )}
            />
          }
        />
      </Flex>
      <VideoUploadPlayer isPip />
    </motion.div>
  );
};

export default PictureInPicture;
