import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import useMoveTime from '@/hooks/useMoveTime';
import { cn } from '@/lib/utils';
import {
  transcribeStore,
  useVideoStore,
  videoPlayerStore,
} from '@/zustand/stores';
import { cloneElement } from 'react';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const SidePanelIcons = () => {
  // ********************* HOOKS *********************

  const { videoControls } = useMoveTime();
  const { theme } = useTheme();

  const { setActiveSidePannel, activeSidePannel } = transcribeStore([
    'setActiveSidePannel',
    'activeSidePannel',
  ]);

  const { status } = useVideoStore(['status']);

  // const { pathname } = useLocation();
  // const makewithsalina = pathname.includes('makewithsalina');

  const { isInPiP } = videoPlayerStore(['isInPiP']);

  // ********************* HOOKS *********************

  const sidePanelIcons = [
    {
      id: 'video',
      icon: <Icon.VideoToggle className="w-5 h-5 text-icon-main" />,
      content: 'Show video',
      onClick: () => {
        setActiveSidePannel(['video']);

        if (!isInPiP) {
          videoControls({ play: false });
        }
      },
      tooltipContent: `${activeSidePannel.includes('video') ? 'Hide' : 'Show'} video`,
    },
    {
      id: 'chat',
      icon: <Icon.ChatBubbleIcon className="w-5 h-5 text-icon-main" />,
      content: 'Show chat',
      onClick: () => {
        setActiveSidePannel(['chat']);

        if (!isInPiP) {
          videoControls({ play: false });
        }
      },
      tooltipContent: `${activeSidePannel.includes('chat') ? 'Hide' : 'Show'} chat`,
      disabled: status !== 'complete',
    },
    {
      id: 'notes',
      icon: <Icon.Note className="w-5 h-5 text-icon-main" />,
      content: 'Show notes',
      onClick: () => {
        setActiveSidePannel(['notes']);

        if (!isInPiP) {
          videoControls({ play: false });
        }
      },
      tooltipContent: `${activeSidePannel.includes('notes') ? 'Hide' : 'Show'} notes`,
    },
    {
      id: 'transcript',
      icon: <Icon.SpeechToText className="w-5 h-5 text-icon-main" />,
      content: 'Show transcript',
      onClick: () => {
        setActiveSidePannel(['transcript']);

        if (!isInPiP) {
          videoControls({ play: false });
        }
      },
      tooltipContent: `${activeSidePannel.includes('transcript') ? 'Hide' : 'Show'} transcript`,

      // disabled: !makewithsalina,
      disabled: true,
    },
  ];

  return (
    <div className="flex flex-col gap-1 pt-3" id="transcription-sidepanel-tab">
      {sidePanelIcons.map((icon) => {
        const isActive = activeSidePannel.includes(icon.id);

        const iconWithColor = cloneElement(icon.icon, {
          className: cn(
            icon.icon.props.className,
            isActive && 'text-[#E05044]',
          ),
        });

        return (
          <TooltipWrapper side="left" content={icon.tooltipContent}>
            <Button
              key={icon.id}
              onClick={icon.onClick}
              variant="ghost"
              className={cn(
                'hover:bg-hover-icon p-2',
                isActive && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
                isActive &&
                  theme !== 'light' &&
                  'bg-card-main hover:bg-card-main',
              )}
              icon={iconWithColor}
              disabled={icon.disabled}
            />
          </TooltipWrapper>
        );
      })}
    </div>
  );
};

export default SidePanelIcons;
