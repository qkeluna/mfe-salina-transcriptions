import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion, useDragControls } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import { Flex } from '../Wrappers';

type Props = {
  parentRef?: any;
};

const PictureInPicture = ({ parentRef }: Props) => {
  const { transcodedData } = useVideoStore(['transcodedData']);
  const { modalConfig, isInactiveModalOpen, share } = useMainStore([
    'modalConfig',
    'isInactiveModalOpen',
    'share',
  ]);
  const dragControls = useDragControls();
  const {
    setShowPip,
    setShowVideo,
    setVideoJSPlayerRef,
    previousVideoJSPlayerRef,
  } = videoPlayerStore([
    'setShowPip',
    'setShowVideo',
    'setVideoJSPlayerRef',
    'previousVideoJSPlayerRef',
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

  const handleExitPIP = () => {
    setShowVideo(true);
    setShowPip(false);
    setShowChatroom(false);
    setShowNotes(false);
    setShowTranscriptWithCC(false);

    // Restore the previous player reference after exiting PIP
    setTimeout(() => {
      if (previousVideoJSPlayerRef) {
        setVideoJSPlayerRef(previousVideoJSPlayerRef);
      }
    }, 300);
  };

  return (
    <motion.div
      style={{
        overflow: 'hidden',
        minWidth: '24rem',
        minHeight: '13.5rem',
      }}
      dragListener={false}
      dragControls={dragControls}
      drag
      dragConstraints={parentRef}
      dragMomentum={false}
      className={cn(
        'group absolute bottom-12 right-6 z-[999] aspect-video rounded-md border border-stroke-card bg-background-main',
        uploadFileTypeChecker(transcodedData.file_name) === 'audio' &&
          'bg-white shadow-2xl',
        (modalConfig.modalOpen ||
          isInactiveModalOpen ||
          uploadVideoModalOpen ||
          uploadFileModalOpen ||
          share.shareModalOpen) &&
          'z-[1]',
      )}
    >
      <Flex
        variant="betweenCentered"
        className="invisible absolute top-0 z-10 w-full bg-black/50 px-2 py-1 transition-all duration-150 group-hover:visible"
      >
        <Button
          onPointerDown={(e) => dragControls.start(e)}
          className="m-0 h-fit p-0 hover:bg-transparent"
          variant="ghost"
          icon={
            <Icon.Drag className="size-6 cursor-grab fill-white active:cursor-grabbing" />
          }
        />

        <Button
          id="video-controller-for-exit-PIP"
          onClick={handleExitPIP}
          variant="ghost"
          className="hover:bg-tranparent h-fit p-0"
          icon={<FiX className="cursor-pointer text-white" size={16} />}
        />
      </Flex>
      <VideoUploadPlayer />
    </motion.div>
  );
};

export default PictureInPicture;
