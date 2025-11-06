import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import useMoveTime from '@/hooks/useMoveTime';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { cloneElement } from 'react';
import { useLocation } from 'react-router-dom';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const SidePanelIcons = () => {
  // ********************* HOOKS *********************

  const { videoControls } = useMoveTime();
  const { theme } = useTheme();

  const { setActiveSidePannel, activeSidePannel } = transcribeStore([
    'setActiveSidePannel',
    'activeSidePannel',
  ]);

  const { setShowPdfViewer, showPdfViewer } = useMainStore([
    'setShowPdfViewer',
    'showPdfViewer',
  ]);

  const { status } = useVideoStore(['status']);

  const { pathname } = useLocation();
  const makewithsalina = pathname.includes('makewithsalina');

  const {
    isInPiP,
    showPip,
    setShowPip,
    setVideoJSPlayerRef,
    previousVideoJSPlayerRef,
  } = videoPlayerStore([
    'isInPiP',
    'showPip',
    'setShowPip',
    'setVideoJSPlayerRef',
    'previousVideoJSPlayerRef',
  ]);

  // ********************* HOOKS *********************

  const handlePanelToggle = (panelId: string) => {
    const isCurrentlyActive = activeSidePannel.includes(panelId);

    if (showPip && panelId === 'video') {
      setShowPip(false);

      if (previousVideoJSPlayerRef) {
        setVideoJSPlayerRef(previousVideoJSPlayerRef);
      }
    }

    if (isCurrentlyActive) {
      // If panel is active, remove it (collapse)
      const newActivePanels = activeSidePannel.filter(
        (panel) => panel !== panelId,
      );
      setActiveSidePannel(newActivePanels);
    } else {
      // If panel is not active, set it as the only active panel
      setActiveSidePannel([panelId]);
    }

    if (!isInPiP) {
      videoControls({ play: false });
    }
  };

  const sidePanelIcons = [
    {
      id: 'video',
      icon: <Icon.VideoToggle className="h-5 w-5 text-icon-main" />,
      content: 'Show video',
      onClick: () => handlePanelToggle('video'),
      tooltipContent: `${activeSidePannel.includes('video') ? 'Hide' : 'Show'} video`,
    },
    {
      id: 'chat',
      icon: <Icon.ChatBubbleIcon className="h-5 w-5 text-icon-main" />,
      content: 'Show chat',
      onClick: () => handlePanelToggle('chat'),
      tooltipContent: `${activeSidePannel.includes('chat') ? 'Hide' : 'Show'} chat`,
      disabled: status !== 'complete',
    },
    {
      id: 'notes',
      icon: <Icon.Note className="h-5 w-5 text-icon-main" />,
      content: 'Show notes',
      onClick: () => handlePanelToggle('notes'),
      tooltipContent: `${activeSidePannel.includes('notes') ? 'Hide' : 'Show'} notes`,
    },
    {
      id: 'transcript',
      icon: <Icon.SpeechToText className="h-5 w-5 text-icon-main" />,
      content: 'Show transcript',
      onClick: () => handlePanelToggle('transcript'),
      tooltipContent: `${activeSidePannel.includes('transcript') ? 'Hide' : 'Show'} transcript`,
      disabled: !makewithsalina,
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
          <TooltipWrapper
            key={icon.id}
            side="left"
            content={icon.tooltipContent}
          >
            <Button
              onClick={() => {
                if (showPdfViewer) {
                  setShowPdfViewer(false);
                }

                icon.onClick();
              }}
              variant="ghost"
              className={cn(
                'p-2 hover:bg-hover-icon',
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
