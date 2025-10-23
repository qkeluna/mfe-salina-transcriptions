/* eslint-disable consistent-return */
/* eslint-disable no-lonely-if */
/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { Button, Checkbox, Input, Label } from '@/components/ui';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import { useAnimation } from '@/hooks/useAnimation';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { motion, useDragControls } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import Heading from '../../Typography/Heading';

interface Props {
  parentRef: React.RefObject<HTMLDivElement>;
}

const FindAndReplaceModal = ({ parentRef }: Props) => {
  const { isFindAndReplaceModalOpen, setIsFindAndReplaceModalOpen } =
    useMainStore(['isFindAndReplaceModalOpen', 'setIsFindAndReplaceModalOpen']);
  const {
    isMatchCase,
    setIsMatchCase,
    setSearchQuery,
    original: {
      query: originalSearchQuery,
      currentIndex: originalHighlightIndex,
      totalHighlights: originalTotalHighlights,
    },
    translated: {
      currentIndex: translatedHighlightIndex,
      totalHighlights: translatedTotalHighlights,
    },
    setCurrentHighlightIndex,
    setActiveTranscriptType,
    activeTranscriptType,
  } = useHighlightSearchStore([
    'isMatchCase',
    'setIsMatchCase',
    'setSearchQuery',
    'original',
    'translated',
    'setCurrentHighlightIndex',
    'setActiveTranscriptType',
    'activeTranscriptType',
  ]);
  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const { showTranslatedData, hideTranslatedData } = useTranslatedStore([
    'showTranslatedData',
    'setShowTranslatedData',
    'hideTranslatedData',
    'isWordCountMatch',
  ]);

  const originalHighlightSearch = useHighlightSearch('original');
  const translatedHighlightSearch = useHighlightSearch('translated');
  const { fadeIn, fadeOut, scaleIn, scaleOut } = useAnimation();
  const { theme } = useTheme();

  const controls = useDragControls();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const { pathname } = useLocation();
  const isChapterView = pathname.includes('chapter');

  const [findQuery, setFindQuery] = useState(originalSearchQuery);
  const [currentMatchCase, setCurrentMatchCase] = useState(isMatchCase);
  const [replaceQuery, setReplaceQuery] = useState('');
  const [isReplaceAll, setIsReplaceAll] = useState(false);

  // Helper function to update search queries based on active transcript type
  const updateSearchQueries = useCallback(
    (query: string) => {
      const trimmedQuery = query.trim();

      if (trimmedQuery !== '') {
        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'original'
        ) {
          setSearchQuery('original', trimmedQuery);
          originalHighlightSearch.scanTextForHighlights(
            transcriptByParagraphs,
            trimmedQuery,
          );
        }

        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'translated'
        ) {
          setSearchQuery('translated', trimmedQuery);
          translatedHighlightSearch.scanTextForHighlights(
            showTranslatedData,
            trimmedQuery,
          );
        }
      } else {
        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'original'
        ) {
          setSearchQuery('original', '');
          originalHighlightSearch.resetHighlight();
        }

        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'translated'
        ) {
          setSearchQuery('translated', '');
          translatedHighlightSearch.resetHighlight();
        }
      }
    },
    [
      activeTranscriptType,
      setSearchQuery,
      originalHighlightSearch,
      translatedHighlightSearch,
      transcriptByParagraphs,
      showTranslatedData,
    ],
  );

  // Input handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newQuery = e.target.value;
    setFindQuery(newQuery);
    updateSearchQueries(newQuery);
  };

  const handleReplaceChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setReplaceQuery(e.target.value);
  };

  // Reset all state
  const resetState = () => {
    originalHighlightSearch.resetHighlight();
    translatedHighlightSearch.resetHighlight();

    setFindQuery('');
    setReplaceQuery('');
    setCurrentMatchCase(false);
    setActiveTranscriptType('both');
    setIsMatchCase(false);
    setIsFindAndReplaceModalOpen(false);
  };

  // Match case and transcript type handlers
  const handleMatchCaseChange = () => {
    const newMatchCase = !currentMatchCase;
    setCurrentMatchCase(newMatchCase);
    setIsMatchCase(newMatchCase);

    if (findQuery.trim() !== '') {
      updateSearchQueries(findQuery);
    }
  };

  const handleTranscriptTypeChange = (
    value: 'both' | 'original' | 'translated',
  ) => {
    setActiveTranscriptType(value);

    if (value === 'original') {
      setSearchQuery('translated', '');
      setCurrentHighlightIndex('translated', -1);
      translatedHighlightSearch.resetHighlight();
    } else if (value === 'translated') {
      setSearchQuery('original', '');
      setCurrentHighlightIndex('original', -1);
      originalHighlightSearch.resetHighlight();
    }

    if (findQuery.trim() !== '') {
      setTimeout(() => {
        if (value === 'both' || value === 'original') {
          setSearchQuery('original', findQuery);
          originalHighlightSearch.scanTextForHighlights(
            transcriptByParagraphs,
            findQuery,
          );
        }

        if (value === 'both' || value === 'translated') {
          setSearchQuery('translated', findQuery);
          translatedHighlightSearch.scanTextForHighlights(
            showTranslatedData,
            findQuery,
          );
        }
      }, 1);
    }
  };

  // Replace handlers
  const handleReplaceSingle = async () => {
    try {
      if (activeTranscriptType === 'both') {
        const originalActive = originalHighlightIndex !== -1;
        const translatedActive = translatedHighlightIndex !== -1;

        if (originalActive) {
          await originalHighlightSearch.replaceSingleMatch(
            findQuery,
            replaceQuery,
            processId,
          );
        } else if (translatedActive) {
          await translatedHighlightSearch.replaceSingleMatch(
            findQuery,
            replaceQuery,
            processId,
          );
        }
      } else if (activeTranscriptType === 'original') {
        await originalHighlightSearch.replaceSingleMatch(
          findQuery,
          replaceQuery,
          processId,
        );
      } else {
        await translatedHighlightSearch.replaceSingleMatch(
          findQuery,
          replaceQuery,
          processId,
        );
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: `Failed to replace single match for ${findQuery} with ${replaceQuery}: ${error}`,
      });
    }
  };

  const handleReplaceAll = async () => {
    setIsReplaceAll(true);

    try {
      if (
        activeTranscriptType === 'both' ||
        activeTranscriptType === 'original'
      ) {
        await originalHighlightSearch.replaceAllMatches(
          findQuery,
          replaceQuery,
          processId,
        );
      }

      if (
        activeTranscriptType === 'both' ||
        activeTranscriptType === 'translated'
      ) {
        await translatedHighlightSearch.replaceAllMatches(
          findQuery,
          replaceQuery,
          processId,
        );
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: `Failed to replace all matches for ${findQuery} with ${replaceQuery}: ${error}`,
      });
    }
  };

  // Helper function to calculate new index
  const calculateNewIndex = (
    currentIndex: number,
    totalHighlights: number,
    direction: 'prev' | 'next',
  ) => {
    if (direction === 'next') {
      return (currentIndex + 1) % totalHighlights;
    }

    return currentIndex <= 0 ? totalHighlights - 1 : currentIndex - 1;
  };

  // Main navigation function
  const moveHighlight = (direction: 'prev' | 'next') => {
    if (isChapterView) {
      const transcriptType =
        activeTranscriptType === 'both'
          ? hideTranslatedData
            ? 'original'
            : 'translated'
          : activeTranscriptType;
      const totalHighlights =
        transcriptType === 'original'
          ? originalTotalHighlights
          : translatedTotalHighlights;

      if (totalHighlights === 0) return;

      const currentIndex =
        transcriptType === 'original'
          ? originalHighlightIndex
          : translatedHighlightIndex;

      const highlightSearch =
        transcriptType === 'original'
          ? originalHighlightSearch
          : translatedHighlightSearch;

      let newIndex = currentIndex;
      if (direction === 'next') {
        newIndex = (currentIndex + 1) % totalHighlights;
      } else {
        newIndex = currentIndex <= 0 ? totalHighlights - 1 : currentIndex - 1;
      }

      setCurrentHighlightIndex(
        transcriptType as 'original' | 'translated',
        newIndex,
      );
      highlightSearch.scrollToHighlight(newIndex);
      return;
    }

    if (activeTranscriptType === 'both') {
      const originalTotal = originalTotalHighlights;
      const translatedTotal = translatedTotalHighlights;

      if (originalTotal === 0 && translatedTotal === 0) return;

      const isOriginalActive = originalHighlightIndex !== -1;
      const isTranslatedActive = translatedHighlightIndex !== -1;

      // If no highlight is active, start with the first one
      if (!isOriginalActive && !isTranslatedActive) {
        if (originalTotal > 0) {
          setCurrentHighlightIndex('original', 0);
          originalHighlightSearch.scrollToHighlight(0);
        } else {
          setCurrentHighlightIndex('translated', 0);
          translatedHighlightSearch.scrollToHighlight(0);
        }
        return;
      }

      const orderedHighlights = originalHighlightSearch.getCombinedHighlights(
        translatedHighlightSearch,
      );

      const currentPosition = orderedHighlights.findIndex(
        (pos) =>
          (pos.type === 'original' &&
            isOriginalActive &&
            pos.index === originalHighlightIndex) ||
          (pos.type === 'translated' &&
            isTranslatedActive &&
            pos.index === translatedHighlightIndex),
      );

      if (currentPosition !== -1) {
        let nextPosition;
        if (direction === 'next') {
          nextPosition = (currentPosition + 1) % orderedHighlights.length;
        } else {
          nextPosition =
            (currentPosition - 1 + orderedHighlights.length) %
            orderedHighlights.length;
        }

        const nextHighlight = orderedHighlights[nextPosition];

        if (nextHighlight.type === 'original') {
          setCurrentHighlightIndex('translated', -1);
          setCurrentHighlightIndex('original', nextHighlight.index);
          originalHighlightSearch.scrollToHighlight(nextHighlight.index);
        } else {
          setCurrentHighlightIndex('original', -1);
          setCurrentHighlightIndex('translated', nextHighlight.index);
          translatedHighlightSearch.scrollToHighlight(nextHighlight.index);
        }
      }
    } else {
      const transcriptType = activeTranscriptType as 'original' | 'translated';
      const totalHighlights =
        transcriptType === 'original'
          ? originalTotalHighlights
          : translatedTotalHighlights;

      if (totalHighlights === 0) return;

      const currentIndex =
        transcriptType === 'original'
          ? originalHighlightIndex
          : translatedHighlightIndex;

      const highlightSearch =
        transcriptType === 'original'
          ? originalHighlightSearch
          : translatedHighlightSearch;

      const newIndex = calculateNewIndex(
        currentIndex,
        totalHighlights,
        direction,
      );

      setCurrentHighlightIndex(transcriptType, newIndex);
      highlightSearch.scrollToHighlight(newIndex);
    }
  };

  // Get current highlight information
  const getCurrentHighlightInfo = () => {
    if (activeTranscriptType === 'both') {
      const originalActive = originalHighlightIndex !== -1;
      const translatedActive = translatedHighlightIndex !== -1;

      if (!originalActive && !translatedActive) {
        return {
          currentIndex: -1,
          totalHighlights: originalTotalHighlights + translatedTotalHighlights,
          activeType: null,
          currentPosition: -1,
        };
      }

      const orderedHighlights = originalHighlightSearch.getCombinedHighlights(
        translatedHighlightSearch,
      );

      const currentPosition = orderedHighlights.findIndex(
        (pos) =>
          (pos.type === 'original' &&
            originalActive &&
            pos.index === originalHighlightIndex) ||
          (pos.type === 'translated' &&
            translatedActive &&
            pos.index === translatedHighlightIndex),
      );

      // If position not found in combined highlights, use individual index
      const effectivePosition =
        currentPosition !== -1
          ? currentPosition
          : originalActive
            ? originalHighlightIndex
            : translatedHighlightIndex;

      return {
        currentIndex: originalActive
          ? originalHighlightIndex
          : translatedHighlightIndex,
        totalHighlights: orderedHighlights.length,
        activeType: originalActive ? 'original' : 'translated',
        currentPosition: effectivePosition,
      };
    }

    const isOriginal = activeTranscriptType === 'original';
    return {
      currentIndex: isOriginal
        ? originalHighlightIndex
        : translatedHighlightIndex,
      totalHighlights: isOriginal
        ? originalTotalHighlights
        : translatedTotalHighlights,
      activeType: activeTranscriptType,
      currentPosition: isOriginal
        ? originalHighlightIndex
        : translatedHighlightIndex,
    };
  };

  // Utility functions for button states
  const isReplaceDisabled = (type: 'replace' | 'replaceAll') => {
    if (replaceQuery.trim() === '') return true;
    if (
      originalHighlightSearch.isReplacing ||
      translatedHighlightSearch.isReplacing
    )
      return true;

    // Check if there are any highlights to replace
    if (type === 'replaceAll') {
      if (activeTranscriptType === 'both') {
        return originalTotalHighlights === 0 && translatedTotalHighlights === 0;
      }
      return activeTranscriptType === 'original'
        ? originalTotalHighlights === 0
        : translatedTotalHighlights === 0;
    }

    if (activeTranscriptType === 'both') {
      return originalHighlightIndex === -1 && translatedHighlightIndex === -1;
    }
    return activeTranscriptType === 'original'
      ? originalHighlightIndex === -1
      : translatedHighlightIndex === -1;
  };

  const isNavigationDisabled = () => {
    if (activeTranscriptType === 'both') {
      return originalTotalHighlights === 0 && translatedTotalHighlights === 0;
    }

    return activeTranscriptType === 'original'
      ? originalTotalHighlights === 0
      : translatedTotalHighlights === 0;
  };

  // check if on first result
  const isOnFirstResult = () => {
    if (activeTranscriptType === 'both') {
      const originalActive = originalHighlightIndex !== -1;
      const translatedActive = translatedHighlightIndex !== -1;

      if (!originalActive && !translatedActive) return true;

      const orderedHighlights = originalHighlightSearch.getCombinedHighlights(
        translatedHighlightSearch,
      );

      const currentPosition = orderedHighlights.findIndex(
        (pos) =>
          (pos.type === 'original' &&
            originalActive &&
            pos.index === originalHighlightIndex) ||
          (pos.type === 'translated' &&
            translatedActive &&
            pos.index === translatedHighlightIndex),
      );

      return currentPosition === 0;
    }

    const currentIndex =
      activeTranscriptType === 'original'
        ? originalHighlightIndex
        : translatedHighlightIndex;

    return currentIndex === 0;
  };

  // check if on last result
  const isOnLastResult = () => {
    if (activeTranscriptType === 'both') {
      const originalActive = originalHighlightIndex !== -1;
      const translatedActive = translatedHighlightIndex !== -1;

      if (!originalActive && !translatedActive) return false;

      const orderedHighlights = originalHighlightSearch.getCombinedHighlights(
        translatedHighlightSearch,
      );

      const currentPosition = orderedHighlights.findIndex(
        (pos) =>
          (pos.type === 'original' &&
            originalActive &&
            pos.index === originalHighlightIndex) ||
          (pos.type === 'translated' &&
            translatedActive &&
            pos.index === translatedHighlightIndex),
      );

      return currentPosition === orderedHighlights.length - 1;
    }

    const currentIndex =
      activeTranscriptType === 'original'
        ? originalHighlightIndex
        : translatedHighlightIndex;

    const totalHighlights =
      activeTranscriptType === 'original'
        ? originalTotalHighlights
        : translatedTotalHighlights;

    return currentIndex === totalHighlights - 1;
  };

  // Get the current highlight info
  const { totalHighlights, currentPosition } = getCurrentHighlightInfo();

  const isLoading =
    originalHighlightSearch.isReplacing ||
    translatedHighlightSearch.isReplacing;

  useEffect(() => {
    if (hideTranslatedData) {
      setActiveTranscriptType('original');
    }
  }, [hideTranslatedData]);

  useEffect(() => {
    if (isFindAndReplaceModalOpen) {
      fadeIn();
      scaleIn('+=0.1');
    } else {
      scaleOut();
      fadeOut();
    }
  }, [isFindAndReplaceModalOpen]);

  useEffect(() => {
    const findInputElement = document.getElementById('find-input');

    if (findInputElement) {
      findInputElement.focus();
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isFindAndReplaceModalOpen) {
        const isTranscriptContainer = !!(event.target as Element).closest(
          '.transcript-content',
        );

        const isFindAndReplaceModal = !!(event.target as Element).closest(
          '.find-and-replace-modal',
        );

        if (isTranscriptContainer || isFindAndReplaceModal) return true;

        event.preventDefault();
        event.stopPropagation();

        setIsFindAndReplaceModalOpen(false);
        resetState();
      }
    };

    if (isFindAndReplaceModalOpen) {
      document.addEventListener('click', handleClickOutside, true);

      return () => {
        document.removeEventListener('click', handleClickOutside, true);
      };
    }
  }, [isFindAndReplaceModalOpen]);

  // Scroll to the first highlight when highlights are found
  useEffect(() => {
    if (
      activeTranscriptType === 'original' &&
      originalHighlightIndex === 0 &&
      originalTotalHighlights > 0
    ) {
      setTimeout(() => {
        originalHighlightSearch.scrollToHighlight(0);
      }, 200);
    } else if (
      activeTranscriptType === 'translated' &&
      translatedHighlightIndex === 0 &&
      translatedTotalHighlights > 0
    ) {
      setTimeout(() => {
        translatedHighlightSearch.scrollToHighlight(0);
      }, 200);
    } else if (activeTranscriptType === 'both') {
      // For 'both', scroll to whichever has index 0
      if (originalHighlightIndex === 0 && originalTotalHighlights > 0) {
        setTimeout(() => {
          originalHighlightSearch.scrollToHighlight(0);
        }, 200);
      } else if (
        translatedHighlightIndex === 0 &&
        translatedTotalHighlights > 0
      ) {
        setTimeout(() => {
          translatedHighlightSearch.scrollToHighlight(0);
        }, 200);
      }
    }
  }, [
    originalHighlightIndex,
    translatedHighlightIndex,
    originalTotalHighlights,
    translatedTotalHighlights,
    activeTranscriptType,
    originalHighlightSearch,
    translatedHighlightSearch,
  ]);

  return (
    <motion.div
      className="find-and-replace-modal scale absolute left-[35%] top-[40%] z-[999] h-fit w-[30rem] scale-0 cursor-move rounded-md bg-audio-visualizer text-text-paragraph shadow-popupMenu"
      drag
      dragControls={controls}
      dragMomentum={false}
      dragConstraints={parentRef}
      dragListener={false}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest('input')) {
          controls.start(e);
        }
      }}
    >
      <div className="flex items-center px-6 pb-6 pt-6">
        <Heading level={4} className="text-base font-semibold leading-6">
          Find and Replace
        </Heading>

        <Button
          id="modal-close-button"
          variant="ghost"
          onClick={resetState}
          className="ml-auto cursor-pointer p-0 hover:bg-transparent"
          icon={<Icon.Close className="w-4 text-icon-main" />}
        />
      </div>

      <div className="px-6">
        <div className="flex items-center">
          <div className="w-[100px] flex-shrink-0">
            <Label htmlFor="find-input" className="whitespace-nowrap">
              Find
            </Label>
          </div>
          <div className="relative flex-1">
            <Input
              id="find-input"
              name="find"
              placeholder="Find"
              value={findQuery}
              onChange={handleInputChange}
              parentDivClassName="w-full"
              className="bg-message-bar-main pr-10 text-sm focus:shadow-inputFieldFocused"
              title={findQuery}
            />

            {findQuery.trim() !== '' && (
              <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
                <span className="text-xs font-medium text-text-main">
                  {/* {`${currentPosition !== -1 ? currentPosition + 1 : 0}/${totalHighlights}`} */}
                  {`${totalHighlights > 0 ? currentPosition + 1 : 0}/${totalHighlights}`}
                </span>
              </div>
            )}
          </div>

          <div className="ml-4 flex items-center gap-2">
            <Checkbox
              id="match-case-checkbox"
              name="matchCase"
              checked={currentMatchCase}
              onCheckedChange={handleMatchCaseChange}
            />
            <Label htmlFor="match-case-checkbox">Match Case</Label>
          </div>
        </div>

        <div className="mt-4 flex items-center">
          <div className="w-[100px] flex-shrink-0">
            <Label htmlFor="replace-input" className="whitespace-nowrap">
              Replace with
            </Label>
          </div>
          <div className="flex-1">
            <Input
              id="replace-input"
              name="replace"
              placeholder="Replace"
              value={replaceQuery}
              onChange={handleReplaceChange}
              parentDivClassName="w-full"
              className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
              title={replaceQuery}
            />
          </div>
        </div>

        <RadioGroup
          defaultValue={hideTranslatedData ? 'original' : 'both'}
          className="mt-4 flex pb-6"
          name="replaceOption"
          onValueChange={handleTranscriptTypeChange}
          value={activeTranscriptType}
        >
          <div className="group relative flex items-center space-x-2">
            <RadioGroupItem
              value="both"
              id="both"
              disabled={hideTranslatedData}
              className="border-text-paragraph"
            />
            <Label htmlFor="both">Both</Label>
            {hideTranslatedData && (
              <div className="pointer-events-none absolute -top-8 left-0 z-50 w-48 rounded bg-background-translated p-2 text-xs text-text-paragraph opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                Translate the content to enable this option.
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem
              value="original"
              id="original"
              className="border-text-paragraph"
            />
            <Label htmlFor="original">Transcript</Label>
          </div>
          <div className="group relative flex items-center space-x-2">
            <RadioGroupItem
              value="translated"
              id="translated"
              disabled={hideTranslatedData}
              className="border-text-paragraph"
            />
            <Label htmlFor="translated">Translated</Label>
            {hideTranslatedData && (
              <div className="pointer-events-none absolute -top-8 left-0 z-50 w-48 rounded bg-background-translated p-2 text-xs text-text-paragraph opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                Translate the content to enable this option.
              </div>
            )}
          </div>
        </RadioGroup>
      </div>

      <div className="flex items-center justify-between gap-2 bg-home-card p-2 px-4">
        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            className="w-fit bg-black text-white hover:bg-black/60"
            type="button"
            disabled={isReplaceDisabled('replace')}
            loading={isLoading && !isReplaceAll}
            onClick={handleReplaceSingle}
          >
            Replace
          </Button>
          <Button
            variant="default"
            size="sm"
            className={cn(
              'w-fit border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph',
              theme === 'light' &&
                'bg-background-main hover:bg-background-main/65',
            )}
            type="button"
            disabled={isReplaceDisabled('replaceAll')}
            loading={isLoading && isReplaceAll}
            onClick={handleReplaceAll}
          >
            Replace All
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            className={cn(
              'w-fit border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph',
              theme === 'light' &&
                'bg-background-main hover:bg-background-main/65',
            )}
            type="button"
            disabled={isNavigationDisabled() || isOnFirstResult()}
            onClick={() => moveHighlight('prev')}
          >
            Previous
          </Button>
          <Button
            variant="default"
            size="sm"
            className={cn(
              'w-fit border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph',
              theme === 'light' &&
                'bg-background-main hover:bg-background-main/65',
            )}
            type="button"
            disabled={isNavigationDisabled() || isOnLastResult()}
            onClick={() => moveHighlight('next')}
          >
            Next
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default FindAndReplaceModal;
