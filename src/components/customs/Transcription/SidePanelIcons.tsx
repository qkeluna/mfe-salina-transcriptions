import { cn } from '@/lib/utils';
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import useMoveTime from '@/hooks/useMoveTime';
import { transcribeStore } from '@/zustand/stores';
import { cloneElement } from 'react';

const SidePanelIcons = () => {
  const { videoControls } = useMoveTime();

  const { setActiveSidePannel, activeSidePannel } = transcribeStore([
    'setActiveSidePannel',
    'activeSidePannel',
  ]);

  const sidePanelIcons = [
    {
      id: 'video',
      icon: <Icon.VideoToggle className="w-5 h-5 text-icon-main" />,
      content: 'Show video',
      onClick: () => {
        setActiveSidePannel(['video']);

        videoControls({ play: false });
      },
      tooltipContent: `${activeSidePannel.includes('video') ? 'Hide' : 'Show'} video`,
    },
    {
      id: 'chat',
      icon: <Icon.ChatBubbleIcon className="w-5 h-5 text-icon-main" />,
      content: 'Show chat',
      onClick: () => {
        setActiveSidePannel(['chat']);

        videoControls({ play: false });
      },
      tooltipContent: `${activeSidePannel.includes('chat') ? 'Hide' : 'Show'} chat`,
    },
    {
      id: 'notes',
      icon: <Icon.Note className="w-5 h-5 text-icon-main" />,
      content: 'Show notes',
      onClick: () => {
        setActiveSidePannel(['notes']);

        videoControls({ play: false });
      },
      tooltipContent: `${activeSidePannel.includes('notes') ? 'Hide' : 'Show'} notes`,
    },
    {
      id: 'transcript',
      icon: <Icon.SpeechToText className="w-5 h-5 text-icon-main" />,
      content: 'Show transcript',
      onClick: () => {
        setActiveSidePannel(['transcript']);

        videoControls({ play: false });
      },
      tooltipContent: `${activeSidePannel.includes('transcript') ? 'Hide' : 'Show'} transcript`,

      disabled: true,
    },
  ];

  console.log(activeSidePannel);

  return (
    <div className="flex flex-col gap-1">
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
