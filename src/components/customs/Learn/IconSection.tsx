/* eslint-disable consistent-return */
import Button from '@/components/ui/button';
import { useLearnLayout } from '@/zustand/stores/learnStore';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { defaultLayout } from '@/lib/static/defaultValues';

import {
  ChatIcon,
  SpreadSheetIcon,
  FilmIcon,
  // PDFIcon,
  // FileAudio,
} from '@/assets/icons';
import { cn } from '@/lib/utils';

interface IContainer {
  icon: React.ReactNode;
  type: 'chat' | 'transcriptSummary';
  isFor: string;
}

const CONTAINERS: IContainer[] = [
  {
    icon: <ChatIcon className="w-4" />,
    type: 'chat',
    isFor: 'chat',
  },
  {
    icon: <FilmIcon className="w-4" />,
    type: 'chat',
    isFor: 'video',
  },
  {
    icon: <SpreadSheetIcon className="w-4" />,
    type: 'transcriptSummary',
    isFor: 'transcript summary',
  },
  // <SpreadSheetIcon className="w-4" />,
  // <FilmIcon className="w-4" />,
  // <PDFIcon className="w-4" />,
  // <FileAudio className="w-4" />,
];

type Props = {
  parentClassName?: string;
};

const IconSection = ({ parentClassName }: Props) => {
  const { layout, setLayout } = useLearnLayout();

  const addContainer = (type: 'chat' | 'transcriptSummary') => {
    let updatedLayout = layout;

    if (
      (layout.activeLayout === 'half' ||
        layout.activeLayout === 'threeForth') &&
      !layout.transcriptSummary.open
    ) {
      return setLayout(defaultLayout);
    }

    if (layout[type].allowedToOpen) {
      updatedLayout = {
        ...layout,
        [type]: {
          ...layout[type],
          open: true,
        },
      };
    }

    setLayout(updatedLayout);
  };

  return (
    <div className={cn(' w-full flex flex-col items-center', parentClassName)}>
      {CONTAINERS?.map((container: IContainer) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Button
                onClick={() => addContainer(container.type)}
                icon={container.icon}
                variant="ghost"
                childClass="gap-0 "
                className="px-[.5rem] pb-0 pt-0"
              />
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>Open {container.isFor}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ))}
    </div>
  );
};

export default IconSection;
