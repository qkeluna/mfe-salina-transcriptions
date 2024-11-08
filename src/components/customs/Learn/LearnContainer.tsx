import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { LayoutListIcon } from 'lucide-react';
import { useState } from 'react';
// import PictureInPicture from '../PIP/PictureInPicture';
import AgentsLearnList from './AgentsLearnList';
import HeaderLayout from './HeaderLayout';

interface Props {
  children: React.ReactNode;
}

const LearnContainer = ({ children }: Props) => {
  const [isHidden, setIsHidden] = useState<boolean>(true);
  const { videoDetails } = transcribeStore(['videoDetails']);
  return (
    <div className="bg-white relative w-full h-full shadow rounded-md">
      {/* <PictureInPicture /> */}
      <HeaderLayout isFor="learn">
        <Button
          title={videoDetails?.transcription_name}
          variant="outline"
          childClass="capitalize flex-row-reverse"
        >
          <p className="max-w-[25rem] truncate">
            {videoDetails?.transcription_name}
          </p>
        </Button>
      </HeaderLayout>

      <div
        className={cn(
          `h-[calc(100vh-230px)] bg-red-300/0 flex gap-10 transition-all duration-200 ease-in`,
          isHidden && '',
        )}
      >
        <div
          className={cn(
            'bg-red-500/0 w-[15rem] pl-3 pt-10 transition-all duration-200 ease-in-out',
            isHidden && 'w-[3rem]',
          )}
        >
          {/* bg-[#4318FF]/[.12] pina tanggal muna color for this button  */}
          <Button
            id="learnAgentToggle"
            size="icon"
            variant="ghost"
            icon={<LayoutListIcon className="w-6 rounded-sm  p-[.1em]" />}
            onClick={() => setIsHidden((prev) => !prev)}
          />

          <div
            className={cn(
              'grid bg-red-500/0 transition-all ease-out duration-100',
              isHidden && 'invisible',
            )}
          >
            <AgentsLearnList />
          </div>
        </div>

        <div
          children={children}
          className={cn('h-[calc(100vh-230px)] w-full bg-blue-200/0')}
        />
      </div>
    </div>
  );
};

export default LearnContainer;
