import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { idiomsLang } from '@/lib/lang/idiomTranscribedLang';
import { cn } from '@/lib/utils';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { MenuType, useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import ApplyAllButton from '../Translate/ApplyAllButton';
import WordMatchButton from '../Translate/WordMatchButton';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import { useWebSocket } from '../Wrappers/WebsocketProvider';

interface HeaderProps {
  processIdFromParams: string | null;
  isTranslatingTranscript: boolean;
  hideTranslatedData: boolean;
}

const SentencesHeader = ({
  processIdFromParams,
  isTranslatingTranscript,
  hideTranslatedData,
}: HeaderProps) => {
  const { socket } = useWebSocket();
  const { pathname } = useLocation();
  const isInSentenceRoute = pathname.includes('sentence');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { selectedMenu, setSelectedMenu, hasDataSentence } = useIdiomsStore([
    'selectedMenu',
    'setSelectedMenu',
    'hasDataSentence',
  ]);
  const { status } = useVideoStore(['status']);

  const {
    processStatus,
    isWordConfidenceOn,
    setIsWordConfidenceOn,
    isTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'processStatus',
    'isWordConfidenceOn',
    'setIsWordConfidenceOn',
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  // const { isReprocessingChunk } = useTranslatedStore(['isReprocessingChunk']);

  const { hideFOSHeader } = useHighlightSearchStore(['hideFOSHeader']);

  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <TooltipWrapper side="bottom" content="More">
        <PopoverTrigger
          className={cn(
            'flex items-center focus-visible:outline-none',
            (status !== 'complete' ||
              isTranscriptEditing ||
              isTranslationsEditing) &&
              'pointer-events-none opacity-50',
          )}
        >
          <div className="relative">
            <Button
              id="more-button-videotranslated"
              className={cn(
                'cursor-pointer rounded-md px-2 duration-300 hover:bg-hover-dropdown hover:text-text-paragraph',
                (status !== 'complete' ||
                  isTranscriptEditing ||
                  isTranslationsEditing) &&
                  'pointer-events-none opacity-50',
              )}
              variant="ghost"
              icon={<Icon.ThreeVerticalDots className="w-4 text-icon-main" />}
              childClass="flex-row-reverse"
            />
          </div>
        </PopoverTrigger>
      </TooltipWrapper>

      <PopoverContent
        className="flex w-full items-center gap-3"
        onMouseLeave={() => setIsOpen(false)}
        onPointerLeave={() => setIsOpen(false)}
      >
        {isInSentenceRoute && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              disabled={
                isTranslatingTranscript ||
                processStatus?.statusInPercentage !== '' ||
                !hasDataSentence
              }
            >
              <Button
                id="selected-menu-button-videotranslated"
                className="min-w-[12rem] border-none bg-background-main capitalize hover:bg-hover-main hover:text-text-paragraph"
                variant="outline"
                icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
                childClass="flex-row-reverse justify-between"
                disabled={
                  isTranslatingTranscript ||
                  processStatus?.statusInPercentage !== '' ||
                  !hasDataSentence
                }
              >
                <p>{selectedMenu}</p>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-2">
              {idiomsLang.menu.map((itemMenu) => {
                return (
                  <DropdownMenuItem
                    id={`${itemMenu.label}-item-translatedTo`}
                    key={`${itemMenu.label}-key-translatedTo`}
                    className={cn(
                      'cursor-pointer capitalize',
                      itemMenu.disable && 'pointer-events-none opacity-50',
                      hideFOSHeader &&
                        itemMenu.label === selectedMenu &&
                        'bg-hover-dropdown',
                    )}
                    onClick={() => {
                      setSelectedMenu(itemMenu.label as MenuType);
                      resetReactVirtualized();

                      if (itemMenu.label === 'figurative language') {
                        socket.emit('join_room', processIdFromParams!);
                      }
                    }}
                  >
                    {itemMenu.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {!hideTranslatedData &&
          selectedMenu === 'figurative language' &&
          isInSentenceRoute && <ApplyAllButton />}

        {!hideTranslatedData && <WordMatchButton isInDropdown />}

        <div className="flex items-center gap-2">
          <Switch
            checked={isWordConfidenceOn}
            onCheckedChange={(value) => setIsWordConfidenceOn(value)}
          />
          <p className="whitespace-nowrap text-[.85rem]">Word Confidence</p>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default SentencesHeader;
