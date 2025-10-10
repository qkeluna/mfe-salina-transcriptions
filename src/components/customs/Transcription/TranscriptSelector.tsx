import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import {
  transcribeStore,
  TranscriptView,
} from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';

import { useLocation, useNavigate } from 'react-router-dom';

const TranscriptSelector = () => {
  /**  ******************* HOOKS ******************* */
  const {
    setStepIndex,
    stepIndex,
    transcriptTypeDropdownOpen,
    setTranscriptTypeDropdownOpen,
  } = useOnboardingStore();

  const { isTourOpen } = useJoyride();

  const {
    setSelectedTranscriptView,
    isTranscriptEditing,
    isTranslationsEditing,
    isChangeLanguageTriggered,
  } = transcribeStore([
    'setSelectedTranscriptView',
    'isTranscriptEditing',
    'isTranslationsEditing',
    'isChangeLanguageTriggered',
  ]);

  const { status } = useVideoStore(['status']);

  const { search, pathname: pathnameFromLocation } = useLocation();
  const navigate = useNavigate();

  /**  ******************* HOOKS ******************* */

  const getLabelFromPath = (pathname: string): string => {
    const pathSegment = pathname.split('/').pop() || '';

    const matchedLink = transcriptionLang.link.find(
      (item) => pathSegment === item.path,
    );

    return matchedLink?.label || transcriptionLang.link[0].label;
  };

  return (
    <DropdownMenu open={isTourOpen ? transcriptTypeDropdownOpen : undefined}>
      <DropdownMenuTrigger
        disabled={status !== 'complete' || isChangeLanguageTriggered}
      >
        <Button
          id="transcript-type-dropdown-button"
          className={cn(
            'transcript-type-dropdown-button border-none bg-card-button font-medium capitalize text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph disabled:bg-hover-disabled disabled:opacity-100',
            (status !== 'complete' || isChangeLanguageTriggered) &&
              'disabled:bg-transparent disabled:opacity-50',
          )}
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass="flex-row-reverse"
          disabled={
            isTranscriptEditing ||
            isTranslationsEditing ||
            status !== 'complete' ||
            isChangeLanguageTriggered
          }
        >
          <p>{getLabelFromPath(pathnameFromLocation)}</p>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        id="transcript-type-dropdown-content"
        className="transcript-type-dropdown-content"
      >
        {transcriptionLang.link.map((itemMenu) => {
          return (
            <DropdownMenuItem
              id={`${itemMenu.path}-view`}
              key={`${itemMenu.path}-view`}
              className={`${itemMenu.path}-view cursor-pointer capitalize`}
              onClick={() => {
                setSelectedTranscriptView(itemMenu.label as TranscriptView);
                navigate(`${itemMenu.path}${search}`);

                if (isTourOpen && stepIndex === 2) {
                  setTranscriptTypeDropdownOpen(false);
                  setStepIndex(3);
                }

                if (isTourOpen && stepIndex === 4) {
                  setTranscriptTypeDropdownOpen(false);
                  setStepIndex(5);
                }

                if (isTourOpen && stepIndex === 6) {
                  setTranscriptTypeDropdownOpen(false);
                  setStepIndex(7);
                }
              }}
            >
              {itemMenu.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default TranscriptSelector;
