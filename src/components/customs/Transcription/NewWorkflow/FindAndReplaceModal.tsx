/* eslint-disable no-lonely-if */
/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { Button, Checkbox, Input, Label } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion, useDragControls } from 'framer-motion';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import {
  transcribeStore,
  useTranslatedStore,
  useVideoStore,
} from '@/zustand/stores';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import Heading from '../../Typography/Heading';

interface Props {
  parentRef: React.RefObject<HTMLDivElement>;
}

const FindAndReplaceModal = ({ parentRef }: Props) => {
  const { setIsFindAndReplaceModalOpen } = useMainStore([
    'setIsFindAndReplaceModalOpen',
  ]);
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
  const originalHighlightSearch = useHighlightSearch('original');
  const translatedHighlightSearch = useHighlightSearch('translated');
  const { transcriptDetails } = transcribeStore(['transcriptDetails']);
  const { numberpagescached, setTranscription } = useVideoStore([
    'numberpagescached',
    'setTranscription',
  ]);
  const {
    showTranslatedData,
    setShowTranslatedData,
    hideTranslatedData,
    isWordCountMatch,
  } = useTranslatedStore([
    'showTranslatedData',
    'setShowTranslatedData',
    'hideTranslatedData',
    'isWordCountMatch',
  ]);

  const controls = useDragControls();
  const { updateTranscript } = syncTranscript();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationService = searchParams.get('translationService');
  const translationLanguage = searchParams.get('translationLanguage');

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
        }

        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'translated'
        ) {
          setSearchQuery('translated', query);
        }
      } else {
        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'original'
        ) {
          setSearchQuery('original', '');
        }

        if (
          activeTranscriptType === 'both' ||
          activeTranscriptType === 'translated'
        ) {
          setSearchQuery('translated', '');
        }
      }
    },
    [activeTranscriptType, setSearchQuery],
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
            transcriptDetails,
            findQuery,
            replaceQuery,
            processId,
            numberpagescached,
            setTranscription,
            updateTranscript,
            'original',
          );
        } else if (translatedActive) {
          await translatedHighlightSearch.replaceSingleMatch(
            showTranslatedData,
            findQuery,
            replaceQuery,
            processId,
            numberpagescached,
            undefined,
            updateTranscript,
            'translated',
            setShowTranslatedData,
            translationService || '',
            translationLanguage || '',
            isWordCountMatch || false,
          );
        }
      } else if (activeTranscriptType === 'original') {
        await originalHighlightSearch.replaceSingleMatch(
          transcriptDetails,
          findQuery,
          replaceQuery,
          processId,
          numberpagescached,
          setTranscription,
          updateTranscript,
          'original',
        );
      } else {
        await translatedHighlightSearch.replaceSingleMatch(
          showTranslatedData,
          findQuery,
          replaceQuery,
          processId,
          numberpagescached,
          undefined,
          updateTranscript,
          'translated',
          setShowTranslatedData,
          translationService || '',
          translationLanguage || '',
          isWordCountMatch || false,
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
          transcriptDetails,
          findQuery,
          replaceQuery,
          processId,
          numberpagescached,
          setTranscription,
          updateTranscript,
          'original',
        );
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
          numberpagescached,
          undefined,
          updateTranscript,
          'translated',
          setShowTranslatedData,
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

      if (isOriginalActive) {
        const currentOriginalIndex = originalHighlightIndex;

        if (currentOriginalIndex < translatedTotal) {
          setCurrentHighlightIndex('original', -1);
          setCurrentHighlightIndex('translated', currentOriginalIndex);
          translatedHighlightSearch.scrollToHighlight(currentOriginalIndex);
        } else {
          if (direction === 'next') {
            if (currentOriginalIndex === originalTotal - 1) {
              setCurrentHighlightIndex('original', 0);
              originalHighlightSearch.scrollToHighlight(0);
            } else {
              const nextOriginalIndex = currentOriginalIndex + 1;
              setCurrentHighlightIndex('original', nextOriginalIndex);
              originalHighlightSearch.scrollToHighlight(nextOriginalIndex);
            }
          } else {
            if (currentOriginalIndex === 0) {
              if (translatedTotal > 0) {
                setCurrentHighlightIndex('original', -1);
                setCurrentHighlightIndex('translated', translatedTotal - 1);
                translatedHighlightSearch.scrollToHighlight(
                  translatedTotal - 1,
                );
              } else {
                setCurrentHighlightIndex('original', originalTotal - 1);
                originalHighlightSearch.scrollToHighlight(originalTotal - 1);
              }
            } else {
              const prevOriginalIndex = currentOriginalIndex - 1;
              setCurrentHighlightIndex('original', prevOriginalIndex);
              originalHighlightSearch.scrollToHighlight(prevOriginalIndex);
            }
          }
        }
      } else if (isTranslatedActive) {
        const currentTranslatedIndex = translatedHighlightIndex;

        if (direction === 'next') {
          const nextOriginalIndex = currentTranslatedIndex + 1;

          if (nextOriginalIndex < originalTotal) {
            setCurrentHighlightIndex('translated', -1);
            setCurrentHighlightIndex('original', nextOriginalIndex);
            originalHighlightSearch.scrollToHighlight(nextOriginalIndex);
          } else {
            if (currentTranslatedIndex === translatedTotal - 1) {
              setCurrentHighlightIndex('translated', -1);
              setCurrentHighlightIndex('original', 0);
              originalHighlightSearch.scrollToHighlight(0);
            } else {
              const nextTranslatedIndex = currentTranslatedIndex + 1;
              setCurrentHighlightIndex('translated', nextTranslatedIndex);
              translatedHighlightSearch.scrollToHighlight(nextTranslatedIndex);
            }
          }
        } else {
          if (currentTranslatedIndex === 0) {
            if (currentTranslatedIndex < originalTotal) {
              setCurrentHighlightIndex('translated', -1);
              setCurrentHighlightIndex('original', currentTranslatedIndex);
              originalHighlightSearch.scrollToHighlight(currentTranslatedIndex);
            } else {
              setCurrentHighlightIndex('translated', -1);
              setCurrentHighlightIndex('original', originalTotal - 1);
              originalHighlightSearch.scrollToHighlight(originalTotal - 1);
            }
          } else {
            const prevTranslatedIndex = currentTranslatedIndex - 1;
            setCurrentHighlightIndex('translated', prevTranslatedIndex);
            translatedHighlightSearch.scrollToHighlight(prevTranslatedIndex);
          }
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

      const combinedTotal = originalTotalHighlights + translatedTotalHighlights;

      let currentPosition = 0;

      if (originalActive) {
        currentPosition = 2 * originalHighlightIndex + 1;
      } else if (translatedActive) {
        currentPosition = 2 * translatedHighlightIndex + 2;
      }

      if (currentPosition > combinedTotal) {
        currentPosition = combinedTotal;
      }

      return {
        currentIndex: originalActive
          ? originalHighlightIndex
          : translatedHighlightIndex,
        totalHighlights: combinedTotal,
        activeType: originalActive
          ? 'original'
          : translatedActive
            ? 'translated'
            : null,
        currentPosition: currentPosition > 0 ? currentPosition - 1 : -1,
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

  return (
    <motion.div
      className="w-[30rem] bg-input-and-foreground-main h-fit z-[999] absolute top-[40%] left-[35%] rounded-md border border-stroke-card shadow-2xl space-y-4 cursor-move text-text-paragraph"
      drag
      dragControls={controls}
      dragMomentum={false}
      dragConstraints={parentRef}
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
            <Label htmlFor="original">Original</Label>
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
              loading={isLoading}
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
