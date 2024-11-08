/* eslint-disable react/no-array-index-key */
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ellipseText } from '@/lib/helpers/ellipseText';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { User } from 'lucide-react';
import Heading from '../Typography/Heading';
import PromptInputLabel from './PromptInputLabel';

interface Props {
  agentName?: string;
  agentDesc?: string;
  agentIcon: string;
}

const PreviewModalContent = ({ agentName, agentDesc, agentIcon }: Props) => {
  // ZUSTAND GLOBAL STATE
  const { inputValue } = useInstructBotStore();

  return (
    <div className="flex flex-col gap-8 pb-2 h-[calc(100vh-100px)]">
      <Heading level={4} className="font-semi bold leading-6">
        Preview
      </Heading>

      <div className="flex gap-4">
        <div>
          <Avatar className="h-14 w-14">
            <AvatarImage src={agentIcon} />
            <AvatarFallback className="flex items-center justify-center bg-white w-full border">
              <User height={24} width={24} />
            </AvatarFallback>
          </Avatar>
        </div>
        <div className="flex flex-col items-start justify-evenly gap-1">
          <Heading level={4} className="font-semibold">
            {agentName ? ellipseText(agentName, 25) : '[Agent Name]'}
          </Heading>
          <p className="text-sm font-medium text-black text-opacity-[85%]">
            {agentDesc || 'Agent description'}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 h-[30rem] overflow-auto scrollbar">
        {inputValue.length > 0 &&
          inputValue.map((_, index) => (
            <PromptInputLabel
              key={index}
              index={index}
              // isReferenceLinkEmpty={isReferenceLinkEmpty}
            />
          ))}
      </div>

      {/* <div className="flex justify-start">
        <Button variant="default" onClick={() => setOpenPreviewModal(false)}>
          Submit
        </Button>
      </div> */}
    </div>
  );
};

export default PreviewModalContent;
