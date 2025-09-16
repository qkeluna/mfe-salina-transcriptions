import { Button } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';
import TagsModal from './TagsModal';

/**
 * Opens a modal for tagging videos.
 */
const VideoTagButton = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const handleTags = () => {
    setModalConfig({
      modalChildren: <TagsModal />,
      modalClass: 'w-[40rem] p-8 bg-input-and-foreground-main',
      modalOpen: true,
    });
  };

  return (
    <Button
      id="handle-tags-button-transcript"
      className="h-fit p-0 font-semibold"
      size="sm"
      variant="link"
      onClick={() => {
        handleTags();
      }}
    >
      <p className="text-xs text-text-paragraph">View tags</p>
      {/* <div className="flex gap-2 items-center">
        <Icon.Tags /> Tags
      </div> */}
    </Button>
  );
};

export default VideoTagButton;
