import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';
import TagsModal from './TagsModal';

const VideoTagButton = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const handleTags = () => {
    setModalConfig({
      modalChildren: <TagsModal />,
      modalClass: 'w-[40rem] p-8 bg-input-and-foreground-main',
      modalOpen: true,
    });
  };

  //   const refetchVideoDetails = async () => {
  //     const payload = {
  //       _id: processId,
  //     };
  //     try {
  //       const response = await mutateAsync(payload);
  //       //   setVideoDetails(response.data[0]);
  //       setTags(response.data[0].tags || []);
  //     } catch (error: any) {
  //       const { message } = extractServerErrorMessage(error);
  //       toast({
  //         variant: 'destructive',
  //         title: toastLang.error,
  //         description: message || 'Invalid Tags',
  //       });
  //     }
  //   };

  return (
    <Button
      id="handle-tags-button-transcript"
      className="font-semibold"
      size="sm"
      variant="ghost"
      onClick={() => {
        handleTags();
      }}
    >
      <div className="flex gap-2 items-center">
        <Icon.Tags /> Tags
      </div>
    </Button>
  );
};

export default VideoTagButton;
