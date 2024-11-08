import { Chevron, Share } from '@/assets/icons';
import { Switch } from '@/components/ui/switch';
import { Button, Label } from '@/components/ui';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import BodyText from '../Typography/BodyText';
import { Flex } from '../Wrappers';

const Header = () => {
  const { vidToProcess, processed } = useChatWithVideo();
  const titleFromAPI = processed?.transcription_name;

  return (
    <Flex
      variant="betweenCentered"
      className="w-full max-w-full bg-white rounded-lg gap-2 flex-wrap py-4 px-6"
    >
      <Flex variant="startCentered" className="flex-auto gap-4 w-96">
        <Chevron className="w-4 fill-[#0E1629]" />
        <BodyText level={3} className="text-[#0E1629] font-semibold text-base">
          {titleFromAPI || vidToProcess.name}
        </BodyText>
      </Flex>
      <Flex variant="endCentered" className="flex-auto gap-8 w-96 ">
        <Flex variant="centered" className="gap-2 w-fit">
          <Switch id="suggested_replies" className="bg-[#27286D]" />
          <Label htmlFor="suggested_replies" className="text-[#000000]">
            {chatWithVideo.suggested}
          </Label>
        </Flex>
        <Button
          id="share-button-header"
          variant="outline"
          size="sm"
          icon={<Share className="w-4" />}
        >
          {chatWithVideo.share}
        </Button>
      </Flex>
    </Flex>
  );
};

export default Header;
