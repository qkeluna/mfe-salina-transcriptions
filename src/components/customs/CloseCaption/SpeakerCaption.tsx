/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { Input, Button } from '@/components/ui';
import { CiMicrophoneOn } from 'react-icons/ci';
import { IoMdClose } from 'react-icons/io';
import { useSpeakerStore } from '@/zustand/stores/SpeakerStore';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';

import { useVideoStore } from '@/zustand/stores/videoStore';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
// import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
// import { debounce } from 'lodash';

interface SpeakerCaptionProps {
  timestamp_start: string;
  timestamp_end: string;
  processId?: string;
  segment_idx: number;
  segment_id: string;
  transcription_segment?: number;
  onSpeakerChange?: (speaker: string) => void;
}

/**
 * Extracts the user-modified name from a formatted speaker name
 */
const getUserSpeakerName = (formattedName: string): string => {
  const match = formattedName.match(/^(.*?)(?: \[orig: .*\])?$/);
  return match ? match[1] : formattedName;
};

/**
 * Extracts the original name from a formatted speaker name
 * Handles nested [orig: ] tags
 */
const getOriginalSpeakerName = (formattedName: string): string => {
  // Handle nested [orig: ] tags by recursively extracting
  const extractOriginal = (name: string): string => {
    const match = name.match(/\[orig: (.*?)\]$/);
    if (!match) return name;

    // If we find another [orig: ] tag in the extracted part, extract again
    if (match[1].includes('[orig:')) {
      return extractOriginal(match[1]);
    }
    return match[1];
  };

  return extractOriginal(formattedName);
};

/**
 * Determines if a speaker name should be displayed as empty
 * (when it only contains the original speaker name)
 */
const shouldDisplayAsEmpty = (speakerName: string): boolean => {
  const userPart = getUserSpeakerName(speakerName);
  const originalPart = getOriginalSpeakerName(speakerName);
  return userPart === originalPart && originalPart === speakerName;
};

/**
 * Gets the display name for UI purposes
 */
const getDisplayName = (speakerName: string): string => {
  return shouldDisplayAsEmpty(speakerName)
    ? ''
    : getUserSpeakerName(speakerName);
};

const SpeakerCaption = ({
  timestamp_start,
  timestamp_end,
  processId,
  segment_idx,
  segment_id,
  transcription_segment,
  onSpeakerChange,
}: SpeakerCaptionProps) => {
  const { speakers, updateSpeaker, currentProcessId } = useSpeakerStore();
  // Use a single state object instead of multiple states
  const [state, setState] = useState({
    speakerName: '',
    inputValue: '',
    open: false,
  });
  // current situation - just fixed bug where the update matching speaker includes matched speaker names even when its just the og. then fixed it again by making it ensure the current segment is always updated
  // one problem noticed is that when blank, the speaker in updatedTranscript/matching segments is blank, the original speaker is not show when it should be: if blank just leave original speaker

  const {
    transcodedData,
    setTranscodedData,
    isTranscriptionComplete,
    currentTranscriptPage,
  } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'isTranscriptionComplete',
    'currentTranscriptPage',
  ]);

  const previousSpeakerNameRef = useRef<string | null>(null);
  const { transcription, setTranscription } = useVideoStore([
    'transcription',
    'setTranscription',
  ]);
  const { updateTranscript } = syncTranscript();

  // Memoize segment data lookup
  const segmentData = useMemo(() => {
    if (!transcription || transcription_segment === undefined || !segment_id) {
      return null;
    }
    const currentTranscriptionPage = transcription[transcription_segment];
    if (!currentTranscriptionPage?.segments) {
      return null;
    }
    return (
      currentTranscriptionPage.segments.find(
        (item) => item._id === segment_id.toString(),
      ) || null
    );
  }, [transcription, transcription_segment, segment_id]);

  const uniqueSpeakers = useCallback(() => {
    if (!transcription) return [];
    // Collect all speakers from all transcription pages
    const allSpeakers = transcription.flatMap((page) => {
      if (!page || !page.segments) return [];

      // Extract speaker names from each segment
      return page.segments.map((segment) => {
        const speakerName = segment.speaker
          ? getUserSpeakerName(segment.speaker)
          : '';
        return !shouldDisplayAsEmpty(segment.speaker || '') ? speakerName : '';
      });
    });

    // Filter out empty speakers and return unique values
    return Array.from(new Set(allSpeakers)).filter(Boolean);
  }, [transcription]);
  // Use a debounced function for API updates
  /* const debouncedUpdateAPI = useCallback(
    debounce((updatedTranscript, matchingSegments) => {
      // API update logic here
      // This prevents multiple rapid API calls
    }, 500),
    [processId],
  ); */

  // Clean, simple version of updateAllMatchingSpeakers
  const updateAllMatchingSpeakers = (newName: string, oldName: string) => {
    if (!processId || !oldName) return;
    // Skip the update if the names are the same
    if (newName === getUserSpeakerName(oldName)) return;

    // Get the original name
    const oldOriginalName = getOriginalSpeakerName(oldName);
    // Format the new name
    const formattedNewName =
      oldOriginalName !== oldName && oldOriginalName !== newName
        ? `${newName} [orig: ${oldOriginalName}]`
        : newName;

    // Update the current segment
    updateSpeaker(processId, {
      speaker: formattedNewName,
      timestamp_start,
      timestamp_end,
      segment_idx,
    });

    // Update all other segments with matching speaker names
    // Skip this if the old name is just the original speaker name
    if (speakers[processId] && !shouldDisplayAsEmpty(oldName)) {
      const userOldName = getUserSpeakerName(oldName);

      Object.values(speakers[processId]).forEach((segment) => {
        const segmentSpeakerName = getUserSpeakerName(segment.speaker);

        // Skip the current segment, non-matching speakers, and speakers that are just original names
        if (
          segment.segment_idx === segment_idx ||
          segmentSpeakerName !== userOldName ||
          shouldDisplayAsEmpty(segment.speaker)
        ) {
          return;
        }

        // Update the matching segment
        updateSpeaker(processId, {
          ...segment,
          speaker: formattedNewName,
        });
      });
    }
  };

  const handleRemoveSpeaker = () => {
    if (!processId) return;

    // Get the original name
    const originalName =
      getOriginalSpeakerName(state.speakerName) ||
      previousSpeakerNameRef.current ||
      '';

    // When removing, set to original name (will display as blank)
    updateSpeaker(processId, {
      speaker: originalName,
      timestamp_start,
      timestamp_end,
      segment_idx,
    });

    setState((prev) => ({
      ...prev,
      speakerName: originalName,
      inputValue: '',
    }));

    // Update the transcription and API
    if (transcription && transcription_segment !== undefined && processId) {
      const updatedTranscript = [...transcription];
      const currentPage = updatedTranscript[transcription_segment];

      if (currentPage && currentPage.segments) {
        // Find the current segment
        const segmentIndex = currentPage.segments.findIndex(
          (item: any) => item._id === segment_id,
        );

        if (segmentIndex !== -1) {
          // Update the segment with the original name
          currentPage.segments[segmentIndex] = {
            ...currentPage.segments[segmentIndex],
            speaker: originalName,
          };

          // Create an array with just the current segment for API update
          const segmentForAPI = [currentPage.segments[segmentIndex]];
          console.log(updatedTranscript);
          console.log(segmentForAPI);
          // Update the transcription state
          setTranscription(updatedTranscript);

          // Persist to IndexedDB and update API
          if (processId) {
            persistVideoTranscriptIDB(
              processId,
              isTranscriptionComplete,
              currentTranscriptPage,
              updatedTranscript,
            ).then(() => {
              // Update the API with just the current segment
              updateTranscript({
                process_id: processId,
                transcribe_timestamps: segmentForAPI,
              });
            });
            // Update transcoded data if available
            if (setTranscodedData && transcodedData) {
              setTranscodedData({
                ...transcodedData,
                transcript: updatedTranscript,
              });
            }
          }
        }
      }
    }
    onSpeakerChange?.('');
  };

  // Initialize speaker name from transcription data
  useEffect(() => {
    if (segmentData && segmentData.speaker) {
      setState((prev) => ({
        ...prev,
        speakerName: segmentData.speaker || '',
      }));
    }
  }, [segmentData]);

  // Initialize speaker name from store
  useEffect(() => {
    if (!processId || !speakers[processId]) return;

    // New logic using segment_idx
    const matchingSpeaker = Object.values(speakers[processId]).find(
      (segment) => segment.segment_idx === segment_idx, // Match by segment_idx
    );

    if (matchingSpeaker) {
      setState((prev) => ({
        ...prev,
        speakerName: matchingSpeaker.speaker,
      }));
    }
  }, [processId, segment_idx, speakers]); // Added segment_idx to dependencies

  // Initialize inputValue when speakerName changes
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      inputValue: getDisplayName(state.speakerName),
    }));
  }, [state.speakerName]);

  // Move the heavy processing to a separate function
  const updateTranscriptionAndAPI = (
    currentTranscription: any[],
    currentTranscriptionSegment: number,
    oldSpeakerName: string,
    newFormattedName: string,
  ) => {
    // First, find all segments with the same speaker name
    const updatedTranscript = [...currentTranscription];
    const currentPage = updatedTranscript[currentTranscriptionSegment];

    if (currentPage && currentPage.segments) {
      console.log('Old speaker name:', oldSpeakerName);
      console.log(
        'getUserSpeakerName(oldSpeakerName):',
        getUserSpeakerName(oldSpeakerName),
      );

      const matchingSegments = currentPage.segments
        .filter((segment: any) => {
          const speakerMatches =
            getUserSpeakerName(segment.speaker || '') ===
            getUserSpeakerName(oldSpeakerName);
          const notEmpty = !shouldDisplayAsEmpty(segment.speaker || '');
          const isCurrentSegment = segment._id === segment_id;
          const isNewNameBlank =
            newFormattedName === getOriginalSpeakerName(newFormattedName);

          // Always include the current segment
          if (isCurrentSegment) {
            return true;
          }

          // If new name is blank, don't include other segments
          if (isNewNameBlank) {
            return false;
          }

          // Otherwise, include if it matches AND it's not empty
          return speakerMatches && notEmpty;
        })
        .map((segment: any) => ({
          ...segment,
          speaker: newFormattedName,
        }));

      // Update each matching segment in the transcription
      matchingSegments.forEach((updatedSegment: any) => {
        const segmentIndex = currentPage.segments.findIndex(
          (item: any) => item._id === updatedSegment._id,
        );
        if (segmentIndex !== -1) {
          currentPage.segments[segmentIndex] = updatedSegment;
        }
      });
      console.log(matchingSegments);
      console.log(updatedTranscript);

      // Update the transcription state
      setTranscription(updatedTranscript);
      if (matchingSegments.length > 0 && processId) {
        // First persist to IndexedDB
        persistVideoTranscriptIDB(
          processId,
          isTranscriptionComplete,
          currentTranscriptPage,
          updatedTranscript,
        ).then(() => {
          // Then update the API with all matching segments
          updateTranscript({
            process_id: processId,
            transcribe_timestamps: matchingSegments,
          });
        });

        // Update transcoded data if available
        if (setTranscodedData && transcodedData) {
          setTranscodedData({
            ...transcodedData,
            transcript: updatedTranscript,
          });
        }
      }
    }
  };

  // Optimize handleInputBlur to use batch updates and async processing
  const handleInputBlur = async () => {
    const newName = state.inputValue.trim();
    const oldName = state.speakerName;

    // Skip processing if no change was made
    if (newName === getUserSpeakerName(oldName)) {
      return;
    }

    // Get the original name - extract the deepest original name
    const originalName =
      getOriginalSpeakerName(oldName) ||
      previousSpeakerNameRef.current ||
      oldName;
    // Format the new name to preserve the original
    let formattedNewName;

    if (newName === '') {
      // If input is blank, use only the original name
      formattedNewName = originalName;
    } else if (originalName !== newName) {
      // If there's a new name different from original, format with [orig: ]
      // Make sure we're not creating nested tags
      formattedNewName = `${newName} [orig: ${originalName}]`;
    } else {
      // If new name matches original, just use that
      formattedNewName = newName;
    }

    // Batch state updates
    setState((prev) => ({
      ...prev,
      speakerName: formattedNewName,
      inputValue: newName,
    }));

    // Store original name reference
    if (previousSpeakerNameRef.current === null) {
      previousSpeakerNameRef.current = oldName;
    }

    // Update the store with the formatted name
    if (processId) {
      if (currentProcessId && oldName) {
        // Use requestIdleCallback for non-critical updates
        requestIdleCallback(() => {
          updateAllMatchingSpeakers(newName, oldName);
        });
      } else {
        updateSpeaker(processId, {
          speaker: formattedNewName,
          timestamp_start,
          timestamp_end,
          segment_idx,
        });
      }
    }

    // Use requestAnimationFrame for UI-blocking operations
    if (transcription && transcription_segment !== undefined && processId) {
      requestAnimationFrame(() => {
        updateTranscriptionAndAPI(
          transcription,
          transcription_segment,
          oldName,
          formattedNewName,
        );
      });
    }

    onSpeakerChange?.(newName);
  };

  const handleSelectSpeaker = (selectedName: string) => {
    // Get the original name directly from segmentData instead of state
    const originalName = segmentData
      ? getOriginalSpeakerName(segmentData.speaker || '')
      : '';

    // Format the new name to preserve the original
    let formattedName;
    if (originalName && originalName !== selectedName) {
      // Always include original name if it exists and is different from selected name
      formattedName = `${selectedName} [orig: ${originalName}]`;
    } else {
      formattedName = selectedName;
    }

    setState((prev) => ({
      ...prev,
      speakerName: formattedName,
      inputValue: selectedName,
      open: false,
    }));

    if (processId) {
      // Update the store
      updateSpeaker(processId, {
        speaker: formattedName,
        timestamp_start,
        timestamp_end,
        segment_idx,
      });

      // Update the API
      if (transcription && transcription_segment !== undefined) {
        const updatedTranscript = [...transcription];
        const currentPage = updatedTranscript[transcription_segment];

        if (currentPage && currentPage.segments) {
          // Find the current segment
          const segmentIndex = currentPage.segments.findIndex(
            (item: any) => item._id === segment_id,
          );

          if (segmentIndex !== -1) {
            // Update the segment with the new formatted name
            currentPage.segments[segmentIndex] = {
              ...currentPage.segments[segmentIndex],
              speaker: formattedName,
            };

            // Create an array with just the current segment for API update
            const segmentForAPI = [currentPage.segments[segmentIndex]];
            console.log(segmentForAPI);
            console.log(updatedTranscript);

            // Update the transcription state
            setTranscription(updatedTranscript);

            // Persist to IndexedDB and update API
            persistVideoTranscriptIDB(
              processId,
              isTranscriptionComplete,
              currentTranscriptPage,
              updatedTranscript,
            ).then(() => {
              // Update the API with just the current segment
              updateTranscript({
                process_id: processId,
                transcribe_timestamps: segmentForAPI,
              });
            });

            // Update transcoded data if available
            if (setTranscodedData && transcodedData) {
              setTranscodedData({
                ...transcodedData,
                transcript: updatedTranscript,
              });
            }
          }
        }
      }
    }

    onSpeakerChange?.(selectedName);
  };
  // issues: double original tagging when selecting / verify if selecting is working now
  // Display only the user-friendly part of the name
  const displayName = getDisplayName(state.speakerName);
  return (
    <div className="!flex items-center !gap-2">
      <div className="relative w-auto min-w-[100px]">
        <Popover
          open={state.open}
          onOpenChange={(open) => setState((prev) => ({ ...prev, open }))}
        >
          <PopoverTrigger asChild>
            <div className="relative w-fit">
              <div className="relative w-fit group/input">
                <Input
                  type="text"
                  placeholder="Add Speaker"
                  icon={<CiMicrophoneOn color="grey" size={18} />}
                  searchTextOffset="pl-7"
                  iconPosition="-left-1"
                  className={cn(
                    'text-[0.855rem] p-1 !px-2 border-transparent bg-transparent shadow-none ml-4 text-text-paragraph',
                    state.inputValue && 'pr-8',
                  )}
                  value={state.inputValue}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      inputValue: e.target.value,
                    }))
                  }
                  onBlur={handleInputBlur}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      open: true,
                    }))
                  }
                />
                {state.inputValue && (
                  <Button
                    type="button"
                    onClick={handleRemoveSpeaker}
                    variant="ghost"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-2 p-0 
                   hover:bg-transparent opacity-0 group-hover/input:opacity-100 transition-opacity duration-200"
                  >
                    <IoMdClose
                      size={16}
                      className="hover:text-red-500/90 text-text-paragraph"
                    />
                  </Button>
                )}
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Search speaker..." />
              <CommandEmpty>No speaker found.</CommandEmpty>
              <div className="h-[75px] overflow-y-auto scrollbar">
                <CommandGroup>
                  {uniqueSpeakers().map((speaker) => (
                    <CommandItem
                      key={speaker}
                      value={speaker}
                      onSelect={() => handleSelectSpeaker(speaker)}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4 text-icon-main',
                          displayName === speaker ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      {speaker}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </div>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default SpeakerCaption;
