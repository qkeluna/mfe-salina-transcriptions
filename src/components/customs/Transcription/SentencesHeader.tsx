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
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useLocation } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import WordMatchButton from '../Translate/WordMatchButton';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import ApplyAllButton from '../Translate/ApplyAllButton';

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

  // if (hideTranslatedData) {
  //   return (
  //     <Popover open={isOpen} onOpenChange={setIsOpen}>
  //       <HoverCard>
  //         <HoverCardTrigger>
  //           <PopoverTrigger
  //             className="flex items-center focus-visible:outline-none"
  //             disabled={
  //               isTranslatingTranscript ||
  //               isReprocessingChunk ||
  //               isWordCountLoading
  //             }
  //           >
  //             <div className="relative">
  //               <Button
  //                 id="more-button-videotranslated"
  //                 className="bg-transparent hover:bg-transparent px-2 hover:text-text-paragraph"
  //                 variant="ghost"
  //                 icon={<Icon.ThreeVerticalDots className="w-4" />}
  //                 childClass="flex-row-reverse"
  //                 disabled={
  //                   isTranslatingTranscript ||
  //                   isReprocessingChunk ||
  //                   isWordCountLoading
  //                 }
  //               />
  //             </div>
  //           </PopoverTrigger>
  //         </HoverCardTrigger>
  //         <HoverCardContent className="w-fit">More</HoverCardContent>
  //       </HoverCard>
  //       <PopoverContent
  //         className="flex gap-2 w-full items-center"
  //         onMouseLeave={() => setIsOpen(false)}
  //         onPointerLeave={() => setIsOpen(false)}
  //       >
  //         {isInSentenceRoute && (
  //           <DropdownMenu modal={false}>
  //             <DropdownMenuTrigger>
  //               <Button
  //                 id="selected-menu-button-videotranslated"
  //                 className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph min-w-[12rem]"
  //                 variant="outline"
  //                 icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
  //                 childClass="flex-row-reverse justify-between"
  //                 disabled={
  //                   isTranslatingTranscript ||
  //                   processStatus?.statusInPercentage !== '' ||
  //                   !hasDataSentence
  //                 }
  //               >
  //                 <p>{selectedMenu}</p>
  //               </Button>
  //             </DropdownMenuTrigger>
  //             <DropdownMenuContent>
  //               {idiomsLang.menu.map((itemMenu) => {
  //                 return (
  //                   <DropdownMenuItem
  //                     id={`${itemMenu.label}-item-translatedTo`}
  //                     key={`${itemMenu.label}-key-translatedTo`}
  //                     className={cn(
  //                       'capitalize cursor-pointer',
  //                       itemMenu.disable && 'pointer-events-none opacity-50',
  //                       hideFOSHeader &&
  //                         itemMenu.label === selectedMenu &&
  //                         'bg-hover-dropdown',
  //                     )}
  //                     onClick={() => {
  //                       setSelectedMenu(itemMenu.label as MenuType);

  //                       if (itemMenu.label === 'figurative language') {
  //                         socket.emit('join_room', processIdFromParams!);
  //                       }
  //                     }}
  //                   >
  //                     {itemMenu.label}
  //                   </DropdownMenuItem>
  //                 );
  //               })}
  //             </DropdownMenuContent>
  //           </DropdownMenu>
  //         )}

  //         {!hideTranslatedData &&
  //           selectedMenu === 'figurative language' &&
  //           isInSentenceRoute && <ApplyAllButton />}

  //         <WordMatchButton isInDropdown />
  //       </PopoverContent>
  //     </Popover>
  //   );
  // }

  // return (
  //   <DropdownMenu modal={false}>
  //     <DropdownMenuTrigger
  //       asChild
  //       disabled={
  //         isTranslatingTranscript ||
  //         processStatus?.statusInPercentage !== '' ||
  //         supportedLanguages.sieve.length === 0 ||
  //         supportedLanguages.yandex.length === 0
  //       }
  //       className={cn(
  //         'flex items-center gap-2 focus-visible:outline-none', // ml-auto
  //         !isInSentenceRoute && 'hidden',
  //       )}
  //     >
  //       <Button
  //         id="selected-menu-button-videotranslated"
  //         className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph"
  //         variant="outline"
  //         icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
  //         childClass="flex-row-reverse"
  //         disabled={
  //           isTranslatingTranscript ||
  //           processStatus?.statusInPercentage !== '' ||
  //           !hasDataSentence
  //         }
  //       >
  //         {selectedMenu}
  //       </Button>
  //     </DropdownMenuTrigger>
  //     <DropdownMenuContent>
  //       {idiomsLang.menu.map((itemMenu) => {
  //         return (
  //           <DropdownMenuItem
  //             id={`${itemMenu.label}-item-translatedTo`}
  //             key={`${itemMenu.label}-key-translatedTo`}
  //             className={cn(
  //               'capitalize cursor-pointer',
  //               itemMenu.disable && 'pointer-events-none opacity-50',
  //             )}
  //             onClick={() => {
  //               setSelectedMenu(itemMenu.label as MenuType);

  //               if (itemMenu.label === 'figurative language') {
  //                 socket.emit('join_room', processIdFromParams!);
  //               }
  //             }}
  //           >
  //             {itemMenu.label}
  //           </DropdownMenuItem>
  //         );
  //       })}
  //     </DropdownMenuContent>
  //   </DropdownMenu>
  // );
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <HoverCard openDelay={1} closeDelay={1}>
        <HoverCardTrigger>
          <PopoverTrigger
            className="flex items-center focus-visible:outline-none"
            disabled={
              isTranslatingTranscript ||
              isReprocessingChunk ||
              isWordCountLoading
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
        </HoverCardTrigger>
        <HoverCardContent className="w-fit">More</HoverCardContent>
      </HoverCard>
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
