import { useState } from 'react';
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
import { cn } from '@/lib/utils';
import { idiomsLang } from '@/lib/lang/idiomTranscribedLang';
import { MenuType, useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useLocation } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import WordMatchButton from '../Translate/WordMatchButton';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import ApplyAllButton from '../Translate/ApplyAllButton';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

interface HeaderProps {
  processIdFromParams: string | null;
  isTranslatingTranscript: boolean;
  hideTranslatedData: boolean;
  isWordCountLoading: boolean;
}

const SentencesHeader = ({
  processIdFromParams,
  isTranslatingTranscript,
  hideTranslatedData,
  isWordCountLoading,
}: HeaderProps) => {
  const { socket } = useWebSocket();
  const { pathname } = useLocation();
  const isInSentenceRoute = pathname.includes('sentence');

  const { selectedMenu, setSelectedMenu, hasDataSentence } = useIdiomsStore([
    'selectedMenu',
    'setSelectedMenu',
    'hasDataSentence',
  ]);

  const { processStatus, isWordConfidenceOn, setIsWordConfidenceOn } =
    transcribeStore([
      'processStatus',
      'isWordConfidenceOn',
      'setIsWordConfidenceOn',
    ]);

  const { isReprocessingChunk } = useTranslatedStore(['isReprocessingChunk']);

  const { hideFOSHeader } = useHighlightSearchStore(['hideFOSHeader']);

  // const { supportedLanguages } = useSupportedLanguageStore();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <TooltipWrapper side="bottom" content="More">
        <PopoverTrigger
          className="flex items-center focus-visible:outline-none"
          disabled={
            isTranslatingTranscript || isReprocessingChunk || isWordCountLoading
          }
        >
          <div className="relative">
            <Button
              id="more-button-videotranslated"
              className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 hover:text-text-paragraph"
              variant="ghost"
              icon={<Icon.ThreeVerticalDots className="w-4" />}
              childClass="flex-row-reverse"
              disabled={
                isTranslatingTranscript ||
                isReprocessingChunk ||
                isWordCountLoading
              }
            />
          </div>
        </PopoverTrigger>
      </TooltipWrapper>

      <PopoverContent
        className="flex gap-3 w-full items-center"
        onMouseLeave={() => setIsOpen(false)}
        onPointerLeave={() => setIsOpen(false)}
      >
        {isInSentenceRoute && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger>
              <Button
                id="selected-menu-button-videotranslated"
                className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph min-w-[12rem]"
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
            <DropdownMenuContent>
              {idiomsLang.menu.map((itemMenu) => {
                return (
                  <DropdownMenuItem
                    id={`${itemMenu.label}-item-translatedTo`}
                    key={`${itemMenu.label}-key-translatedTo`}
                    className={cn(
                      'capitalize cursor-pointer',
                      itemMenu.disable && 'pointer-events-none opacity-50',
                      hideFOSHeader &&
                        itemMenu.label === selectedMenu &&
                        'bg-hover-dropdown',
                    )}
                    onClick={() => {
                      setSelectedMenu(itemMenu.label as MenuType);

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
          <p className="text-[.85rem] whitespace-nowrap">Word Confidence</p>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default SentencesHeader;
