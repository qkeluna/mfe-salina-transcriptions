import { useEffect, useState } from 'react';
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
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useLocation } from 'react-router-dom';
import WordMatchButton from '../Translate/WordMatchButton';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import ApplyAllButton from '../Translate/ApplyAllButton';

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

  const { selectedMenu, setSelectedMenu, hasDataSentence } = useIdiomsStore([
    'selectedMenu',
    'setSelectedMenu',
    'hasDataSentence',
  ]);

  const { processStatus } = transcribeStore(['processStatus']);

  const { isWordCountMatch } = useTranslatedStore(['isWordCountMatch']);

  const { hideFOSHeader } = useHighlightSearchStore(['hideFOSHeader']);

  const { supportedLanguages } = useSupportedLanguageStore();

  const [isOpen, setIsOpen] = useState(false);
  const [badgeCount, setBadgeCount] = useState<number>();

  useEffect(() => {
    if (isInSentenceRoute) {
      if (isWordCountMatch && selectedMenu === 'figurative language') {
        setBadgeCount(2);
      } else {
        setBadgeCount(1);
      }
    } else if (!isInSentenceRoute && isWordCountMatch) setBadgeCount(1);
  }, [pathname, selectedMenu, isWordCountMatch]);

  if (!hideTranslatedData) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <HoverCard>
          <HoverCardTrigger>
            <PopoverTrigger
              disabled={
                isTranslatingTranscript ||
                processStatus?.statusInPercentage !== '' ||
                supportedLanguages.sieve.length === 0 ||
                supportedLanguages.yandex.length === 0
              }
              className="flex items-center focus-visible:outline-none"
            >
              <div className="relative">
                <Button
                  id="selected-menu-button-videotranslated"
                  className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph px-2"
                  variant="outline"
                  icon={<Icon.ThreeVerticalDots className="w-4" />}
                  childClass="flex-row-reverse"
                  disabled={
                    isTranslatingTranscript ||
                    processStatus?.statusInPercentage !== '' ||
                    !hasDataSentence
                  }
                />
                <span className="absolute top-[-2px] right-[-5px] flex size-4 items-center">
                  <span className="absolute size-4 rounded-full bg-accent-main text-white text-[10px] py-[1px]">
                    {badgeCount}
                  </span>
                </span>
              </div>
            </PopoverTrigger>
          </HoverCardTrigger>
          <HoverCardContent className="w-fit">More</HoverCardContent>
        </HoverCard>
        <PopoverContent
          className="flex gap-2 w-full items-center"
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

          <WordMatchButton isInDropdown />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        asChild
        disabled={
          isTranslatingTranscript ||
          processStatus?.statusInPercentage !== '' ||
          supportedLanguages.sieve.length === 0 ||
          supportedLanguages.yandex.length === 0
        }
        className={cn(
          'flex items-center gap-2 focus-visible:outline-none', // ml-auto
          !isInSentenceRoute && 'hidden',
        )}
      >
        <Button
          id="selected-menu-button-videotranslated"
          className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph"
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass="flex-row-reverse"
          disabled={
            isTranslatingTranscript ||
            processStatus?.statusInPercentage !== '' ||
            !hasDataSentence
          }
        >
          {selectedMenu}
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
  );
};

export default SentencesHeader;
