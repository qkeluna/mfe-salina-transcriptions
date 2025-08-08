import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion, useDragControls } from 'framer-motion';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import { Flex } from '../Wrappers';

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
        'group absolute bottom-5 right-5 z-[999] aspect-video min-w-[24rem] rounded-md border border-stroke-card bg-black',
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
          'invisible absolute top-0 z-10 w-full bg-black/50 px-2 transition-all duration-150 group-hover:visible',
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
          className="hover:bg-tranparent h-fit p-0"
          icon={<Icon.PictureInPictureExit className="w-[1.5rem]" />}
        />

        <Button
          className="hover:bg-tranparent h-fit p-0"
          variant="ghost"
          icon={
            <Icon.Drag
              className={cn(
                'h-8 w-8 cursor-grab fill-white active:cursor-grabbing',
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
