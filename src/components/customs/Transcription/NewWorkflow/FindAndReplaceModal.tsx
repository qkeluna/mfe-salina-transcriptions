/* eslint-disable no-lonely-if */
/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { Button, Checkbox, Input, Label } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { motion, useDragControls } from 'framer-motion';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import {
  transcribeStore,
  useTranslatedStore,
  // useVideoStore,
} from '@/zustand/stores';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useAnimation } from '@/hooks/useAnimation';
// import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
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
  // const { transcriptDetails } = transcribeStore(['transcriptDetails']);
  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const { sentencesDetails } = useIdiomsStore(['sentencesDetails']);

  // console.log('transcriptByParagraphs:', transcriptByParagraphs);
  // const { numberpagescached } = useVideoStore([
  //   'numberpagescached',
  //   'setTranscription',
  // ]);
  const {
    showTranslatedData,
    // setShowTranslatedData,
    hideTranslatedData,
    isWordCountMatch,
  } = useTranslatedStore([
    'showTranslatedData',
    'setShowTranslatedData',
    'hideTranslatedData',
    'isWordCountMatch',
  ]);

  const originalHighlightSearch = useHighlightSearch('original');
  const translatedHighlightSearch = useHighlightSearch('translated');
  const { fadeIn, fadeOut, scaleIn, scaleOut } = useAnimation();

  const controls = useDragControls();
  // const { updateTranscript } = syncTranscript();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationService = searchParams.get('translationService');
  const translationLanguage = searchParams.get('translationLanguage');

  const { pathname } = useLocation();
  const isChapterView = pathname.includes('chapter');
  const dataSource = pathname.includes('/transcriptions/closecaption')
    ? closeCaptionDetails
    : pathname.includes('/transcriptions/sentence')
      ? sentencesDetails
      : pathname.includes('/transcriptions/chapter') ||
          pathname.includes('/transcriptions/transcription')
        ? transcriptByParagraphs
        : transcriptByParagraphs; // fallback

  const [findQuery, setFindQuery] = useState(originalSearchQuery);
  const [currentMatchCase, setCurrentMatchCase] = useState(isMatchCase);
  const [replaceQuery, setReplaceQuery] = useState('');
  const [isReplaceAll, setIsReplaceAll] = useState(false);

  // console.log('showTranslatedData', showTranslatedData);
  // console.log('parsedCloseCaption', parsedCloseCaption);

  // Helper function to update search queries based on active transcript type
  const updateSearchQueries = useCallback(
    (query: string) => {
      const trimmedQuery = query.trim();

      if (trimmedQuery !== '') {
        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'original'
        ) {
          setSearchQuery('original', query);
          originalHighlightSearch.scanTextForHighlights(
            transcriptByParagraphs,
            // closeCaptionDetails,
            query,
          );
        }

        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'translated'
        ) {
          setSearchQuery('translated', query);
          translatedHighlightSearch.scanTextForHighlights(
            showTranslatedData,
            query,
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

    // Reset highlights for non-selected transcript types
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
      updateSearchQueries(findQuery);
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
            // dataSource,
            findQuery,
            replaceQuery,
            processId,
            // numberpagescached,
            // setTranscription,
            // updateTranscript,
            // 'original',
          );
        } else if (translatedActive) {
          await translatedHighlightSearch.replaceSingleMatch(
            // showTranslatedData,
            findQuery,
            replaceQuery,
            processId,
            // numberpagescached,
            // undefined,
            // updateTranscript,
            // 'translated',
            // setShowTranslatedData,
            // translationService || '',
            // translationLanguage || '',
            // isWordCountMatch || false,
          );
        }
      } else if (activeTranscriptType === 'original') {
        // console.log('[1Find & Replace] Triggered replaceSingleMatch', {
        //   findQuery,
        //   replaceQuery,
        //   processId,
        //   currentHighlightIndex: originalHighlightIndex,
        // });

        await originalHighlightSearch.replaceSingleMatch(
          // dataSource,
          findQuery,
          replaceQuery,
          processId,
          // numberpagescached,
          // setTranscription,
          // updateTranscript,
          // 'original',
        );
      } else {
        await translatedHighlightSearch.replaceSingleMatch(
          // showTranslatedData,
          findQuery,
          replaceQuery,
          processId,
          // numberpagescached,
          // undefined,
          // updateTranscript,
          // 'translated',
          // setShowTranslatedData,
          // translationService || '',
          // translationLanguage || '',
          // isWordCountMatch || false,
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
          dataSource,
          findQuery,
          replaceQuery,
          processId,
          // numberpagescached,
          'original',
          true,
        );
        // console.log('[2Find & Replace] Triggered replaceAllMatches', {
        //   findQuery,
        //   replaceQuery,
        //   processId,
        //   currentHighlightIndex: originalHighlightIndex,
        // });
      }

      if (
        activeTranscriptType === 'both' ||
        activeTranscriptType === 'translated'
      ) {
        await translatedHighlightSearch.replaceAllMatches(
          showTranslatedData,
          findQuery,
          replaceQuery,
          processId,
          // numberpagescached,
          'translated',
          isWordCountMatch || false,
          // setShowTranslatedData,
          translationService || '',
          translationLanguage || '',
        );
      }
      // console.log('transcriptByParagraphs', transcriptByParagraphs);
      // Dispatch events to ensure UI gets updated
      // document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
      // document.dispatchEvent(new CustomEvent('refresh-transcript'));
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
        activeTranscriptType === 'both' ? 'original' : activeTranscriptType;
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

      // console.log('newIndex', newIndex);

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
      // console.log('orderedHighlights', orderedHighlights);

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
      // console.log('currentPosition', currentPosition);

      return {
        currentIndex: originalActive
          ? originalHighlightIndex
          : translatedHighlightIndex,
        totalHighlights: orderedHighlights.length,
        activeType: originalActive ? 'original' : 'translated',
        currentPosition,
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
  const isReplaceDisabled = () => {
    if (replaceQuery.trim() === '') return true;
    if (
      originalHighlightSearch.isReplacing ||
      translatedHighlightSearch.isReplacing
    )
      return true;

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

  // // Add an effect to refresh transcript data when needed
  // useEffect(() => {
  //   const handleRefreshTranscript = () => {
  //     // No need to access the store directly
  //     // Just dispatching the event will trigger other components to refresh
  //     console.log('[FindAndReplace] Refreshing transcript data');
  //   };

  //   document.addEventListener('refresh-transcript', handleRefreshTranscript);

  //   return () => {
  //     document.removeEventListener(
  //       'refresh-transcript',
  //       handleRefreshTranscript,
  //     );
  //   };
  // }, [processId]);

  useEffect(() => {
    if (isFindAndReplaceModalOpen) {
      fadeIn();
      scaleIn('+=0.1');
    } else {
      scaleOut();
      fadeOut();
    }
  }, [isFindAndReplaceModalOpen]);

  return (
    <motion.div
      className="scale scale-0 w-[30rem] bg-input-and-foreground-main h-fit z-[999] absolute top-[40%] left-[35%] rounded-md border border-stroke-card shadow-2xl space-y-4 cursor-move text-text-paragraph"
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
      <div className="flex items-center border-b border-stroke-card px-4">
        <Heading level={7} className="font-semibold">
          Find and Replace
        </Heading>

        <Button
          id="modal-close-button"
          variant="ghost"
          onClick={resetState}
          className="cursor-pointer hover:bg-transparent ml-auto p-0"
          icon={<Icon.Close className="w-4 text-icon-main" />}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center px-4 pt-2">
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
            />

            {findQuery.trim() !== '' && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <span className="text-xs font-medium text-text-main">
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

        <div className="flex items-center px-4">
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
            />
          </div>
        </div>

        <RadioGroup
          defaultValue={hideTranslatedData ? 'original' : 'both'}
          className="flex px-4"
          name="replaceOption"
          onValueChange={handleTranscriptTypeChange}
          value={activeTranscriptType}
        >
          <div className="flex items-center space-x-2 relative group">
            <RadioGroupItem
              value="both"
              id="both"
              disabled={hideTranslatedData}
              className="border-text-paragraph"
            />
            <Label htmlFor="both">Both</Label>
            {hideTranslatedData && (
              <div className="absolute left-0 -top-8 w-48 bg-background-translated text-text-paragraph text-xs rounded p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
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
          <div className="flex items-center space-x-2 relative group">
            <RadioGroupItem
              value="translated"
              id="translated"
              disabled={hideTranslatedData}
              className="border-text-paragraph"
            />
            <Label htmlFor="translated">Translated</Label>
            {hideTranslatedData && (
              <div className="absolute left-0 -top-8 w-48 bg-background-translated text-text-paragraph text-xs rounded p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                Translate the content to enable this option.
              </div>
            )}
          </div>
        </RadioGroup>

        <div className="flex justify-between items-center gap-2 bg-home-card p-2">
          <div className="flex gap-2 items-center">
            <Button
              variant="default"
              className="w-fit bg-black text-white hover:bg-black/60"
              type="button"
              disabled={isReplaceDisabled()}
              loading={isLoading && !isReplaceAll}
              onClick={handleReplaceSingle}
            >
              Replace
            </Button>
            <Button
              variant="default"
              className="w-fit bg-transparent border border-stroke-card text-text-paragraph hover:bg-hover-main"
              type="button"
              disabled={isReplaceDisabled()}
              loading={isLoading && isReplaceAll}
              onClick={handleReplaceAll}
            >
              Replace All
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant="default"
              className="w-fit bg-transparent border border-stroke-card text-text-paragraph hover:bg-hover-main"
              type="button"
              disabled={isNavigationDisabled()}
              onClick={() => moveHighlight('prev')}
            >
              Previous
            </Button>
            <Button
              variant="default"
              className="w-fit bg-transparent border border-stroke-card text-text-paragraph hover:bg-hover-main"
              type="button"
              disabled={isNavigationDisabled()}
              onClick={() => moveHighlight('next')}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FindAndReplaceModal;
