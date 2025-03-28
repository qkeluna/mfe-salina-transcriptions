// Speaker caption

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

import { useVideoStore, ISegments } from '@/zustand/stores/videoStore';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { persistVideoTranscriptCloseCaptionIDB } from '@/lib/helpers/localforagehelper';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  updateSpeakerName,
  updateSpeakerNameInBatches,
} from '@/dataServices/salina/speakerServices';
// import { debounce } from 'lodash';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';

interface SpeakerCaptionProps {
  timestamp_start: string;
  timestamp_end: string;
  processId?: string;
  segment_idx: number;
  segment_id: string;
  // transcription_segment?: number;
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
  // transcription_segment,
  onSpeakerChange,
}: SpeakerCaptionProps) => {
  const { speakers, updateSpeaker, currentProcessId } = useSpeakerStore();
  // Use a single state object instead of multiple states
  const [state, setState] = useState({
    speakerName: '',
    inputValue: '',
    open: false,
  });

  // Add a state to track if API data loading is complete
  const [isDataLoadingComplete, setIsDataLoadingComplete] = useState(true);

  const { isTranscriptionComplete, currentTranscriptPage } = useVideoStore([
    'isTranscriptionComplete',
    'currentTranscriptPage',
  ]);

  const { isTranscriptEditing, closeCaptionDetails, setCloseCaptionDetails } =
    transcribeStore([
      'isTranscriptEditing',
      'closeCaptionDetails',
      'setCloseCaptionDetails',
    ]);

  const previousSpeakerNameRef = useRef<string | null>(null);
  const { updateTranscript } = syncTranscript();

  // Memoize segment data lookup using closeCaptionDetails
  const segmentData = useMemo(() => {
    if (!closeCaptionDetails || !segment_id) {
      return null;
    }

    return (
      closeCaptionDetails.find((item) => item._id === segment_id.toString()) ||
      null
    );
  }, [closeCaptionDetails, segment_id]);

  const uniqueSpeakers = useCallback(() => {
    if (!closeCaptionDetails) return [];

    // Collect all speakers from closeCaptionDetails
    const allSpeakers = closeCaptionDetails.map((segment) => {
      const speakerName = segment.speaker
        ? getUserSpeakerName(segment.speaker)
        : '';
      return !shouldDisplayAsEmpty(segment.speaker || '') ? speakerName : '';
    });

    // Filter out empty speakers and return unique values
    return Array.from(new Set(allSpeakers)).filter(Boolean);
  }, [closeCaptionDetails]);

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
      segment_id,
    });

    // Update all other segments with matching speaker names
    // Skip this if the old name is just the original speaker name
    if (speakers[processId] && !shouldDisplayAsEmpty(oldName)) {
      const userOldName = getUserSpeakerName(oldName);

      Object.values(speakers[processId]).forEach((segment) => {
        const segmentSpeakerName = getUserSpeakerName(segment.speaker);

        // Skip the current segment, non-matching speakers, and speakers that are just original names
        if (
          segment.segment_id === segment_id ||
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
      segment_id,
    });

    setState((prev) => ({
      ...prev,
      speakerName: originalName,
      inputValue: '',
    }));

    // Update the closeCaptionDetails and API
    if (closeCaptionDetails && processId) {
      // Create a copy of closeCaptionDetails
      const updatedCloseCaptions = [...closeCaptionDetails];

      // Find only the current segment
      const segmentIndex = updatedCloseCaptions.findIndex(
        (item) => item._id === segment_id,
      );

      if (segmentIndex !== -1) {
        // Update only the current segment with the original name
        updatedCloseCaptions[segmentIndex] = {
          ...updatedCloseCaptions[segmentIndex],
          speaker: originalName,
        };

        // Prepare only the current segment for API update
        const segmentToUpdate = updatedCloseCaptions[segmentIndex];

        // Update the closeCaptionDetails state
        setCloseCaptionDetails(updatedCloseCaptions);

        // First persist to IndexedDB
        persistVideoTranscriptCloseCaptionIDB(
          processId,
          isTranscriptionComplete,
          currentTranscriptPage,
          updatedCloseCaptions,
        ).then(async () => {
          // Update only the current speaker in the API
          try {
            const response = await updateSpeakerNameInBatches({
              process_id: processId,
              speaker_updates: [
                {
                  segment_id: segmentToUpdate._id || '',
                  new_speaker: originalName, // Empty string for removing speaker
                },
              ],
            });

            // Handle the API response with new segment ID
            if (response?.data?.segments && response.data.segments.length > 0) {
              const updatedSegmentId = response.data.segments[0].segment_id;

              // Update the segment ID in closeCaptionDetails
              const newDetails = updatedCloseCaptions.map((item) => {
                if (item._id === segmentToUpdate._id) {
                  return {
                    ...item,
                    _id: updatedSegmentId,
                  };
                }
                return item;
              });
              setCloseCaptionDetails(newDetails);

              // Also update the segment in the speaker store
              updateSpeaker(processId, {
                speaker: originalName,
                timestamp_start,
                timestamp_end,
                segment_idx,
                segment_id: updatedSegmentId,
              });
            }
          } catch (error) {
            console.error('Error updating speaker name:', error);
          }
        });
      }
    }
    onSpeakerChange?.('');
  };

  // Initialize speaker name from closeCaptionDetails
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

    // New logic using segment_id
    const matchingSpeaker = Object.values(speakers[processId]).find(
      (segment) => segment.segment_id === segment_id,
    );

    if (matchingSpeaker) {
      setState((prev) => ({
        ...prev,
        speakerName: matchingSpeaker.speaker,
      }));
    }
  }, [processId, segment_id, speakers]);

  // Initialize inputValue when speakerName changes
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      inputValue: getDisplayName(state.speakerName),
    }));
  }, [state.speakerName]);

  // Update closeCaptionDetails and API
  const updateCloseCaptionsAndAPI = (
    currentCloseCaptions: any[],
    oldSpeakerName: string,
    newFormattedName: string,
  ) => {
    // Get the user part of the old speaker name
    const userOldName = getUserSpeakerName(oldSpeakerName);

    // Create a copy of the closeCaptionDetails array
    const updatedCloseCaptions = [...currentCloseCaptions];

    // Track all segments that were updated for API call
    const updatedSegments: any[] = [];

    // Update matching segments
    updatedCloseCaptions.forEach((segment, index) => {
      // Always update the current segment
      if (segment._id === segment_id) {
        const updatedSegment = { ...segment, speaker: newFormattedName };
        updatedCloseCaptions[index] = updatedSegment;
        updatedSegments.push(updatedSegment);
        return;
      }

      // For other segments, only update if they have exactly the same user name
      const segmentUserName = getUserSpeakerName(segment.speaker || '');
      if (
        segmentUserName === userOldName &&
        !shouldDisplayAsEmpty(segment.speaker || '')
      ) {
        const updatedSegment = { ...segment, speaker: newFormattedName };
        updatedCloseCaptions[index] = updatedSegment;
        updatedSegments.push(updatedSegment);
      }
    });

    // Update the closeCaptionDetails state
    setCloseCaptionDetails(updatedCloseCaptions);

    if (updatedSegments.length > 0 && processId) {
      // First persist to IndexedDB
      persistVideoTranscriptCloseCaptionIDB(
        processId,
        isTranscriptionComplete,
        currentTranscriptPage,
        updatedCloseCaptions,
      ).then(() => {
        // Then update the API with all updated segments
        updateTranscript({
          process_id: processId,
          transcribe_timestamps: updatedSegments,
        });
      });
    }
  };

  const handleInputBlur = async () => {
    const newName = state.inputValue.trim();
    const oldName = state.speakerName;
    console.log(newName, getUserSpeakerName(oldName));
    // Skip processing if no change was made
    if (newName === getUserSpeakerName(oldName)) {
      return;
    }
    console.log('passed first retunr');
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
      formattedNewName = `${newName} [orig: ${originalName}]`;
    } else {
      // If new name matches original, just use that
      formattedNewName = newName;
    }
    console.log(formattedNewName);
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

    // Find all segments with matching speaker names
    if (closeCaptionDetails && processId) {
      // Get the user part of the old speaker name for matching
      const userOldName = getUserSpeakerName(oldName);
      console.log(userOldName);
      // Create a copy of closeCaptionDetails for updates
      const updatedCloseCaptions = [...closeCaptionDetails];

      // Find all segments that should be updated (current segment + matching names)
      const segmentsToUpdate = updatedCloseCaptions.reduce<{
        segments: any[];
        indices: number[];
      }>(
        (acc, item, index) => {
          // Always update the current segment
          if (item._id === segment_id) {
            acc.segments.push({
              ...item,
              speaker: formattedNewName,
            });
            acc.indices.push(index);
            return acc;
          }
          // For other segments, only update if they have the same user name
          // and are not empty speaker names
          const segmentUserName = getUserSpeakerName(item.speaker || '');
          if (
            segmentUserName === userOldName &&
            !shouldDisplayAsEmpty(item.speaker || '')
          ) {
            acc.segments.push({
              ...item,
              speaker: formattedNewName,
            });
            acc.indices.push(index);
          }

          return acc;
        },
        { segments: [], indices: [] },
      );
      console.log(segmentsToUpdate);
      // Update closeCaptionDetails with the new speaker names
      segmentsToUpdate.indices.forEach((index, i) => {
        updatedCloseCaptions[index] = segmentsToUpdate.segments[i];
      });
      console.log(updatedCloseCaptions);
      // Update the closeCaptionDetails state
      setCloseCaptionDetails(updatedCloseCaptions);

      // First persist to IndexedDB
      persistVideoTranscriptCloseCaptionIDB(
        processId,
        isTranscriptionComplete,
        currentTranscriptPage,
        updatedCloseCaptions,
      ).then(async () => {
        // Collect all speaker updates into a single array
        const allSpeakerUpdates = segmentsToUpdate.segments.map((segment) => ({
          segment_id: segment._id || '',
          new_speaker: formattedNewName,
        }));

        console.log(`Batching ${allSpeakerUpdates.length} speaker updates`);

        // Make a single API call with all updates
        try {
          const response = await updateSpeakerNameInBatches({
            process_id: processId,
            speaker_updates: allSpeakerUpdates,
          });

          // Handle the API response with new segment IDs
          if (response?.data?.segments && response.data.segments.length > 0) {
            // Create a mapping of old segment IDs to new segment IDs
            const segmentIdMap: Record<string, string> = {};
            response.data.segments.forEach((segment: any) => {
              // Map original_segment_id to segment_id
              // Assuming the API returns each segment with its original ID and new ID
              segmentIdMap[segment.original_segment_id] = segment.segment_id;
            });

            // Update the segment IDs in closeCaptionDetails
            if (updatedCloseCaptions) {
              const newDetails = updatedCloseCaptions.map((item) => {
                if (segmentIdMap[item._id]) {
                  return {
                    ...item,
                    _id: segmentIdMap[item._id],
                  };
                }
                return item;
              });
              setCloseCaptionDetails(newDetails);
            }

            // Also update the segments in the speaker store
            if (speakers[processId]) {
              segmentsToUpdate.segments.forEach((segment) => {
                if (segmentIdMap[segment._id]) {
                  updateSpeaker(processId, {
                    speaker: formattedNewName,
                    timestamp_start: segment.timestamp_start,
                    timestamp_end: segment.timestamp_end,
                    segment_idx: segment.segment_idx,
                    segment_id: segmentIdMap[segment._id],
                  });
                }
              });
            }
          }
        } catch (error) {
          console.error('Error updating speaker names:', error);
        }
      });
    } else if (processId) {
      // Just update the speaker store if no closeCaptionDetails
      // Update current segment
      updateSpeaker(processId, {
        speaker: formattedNewName,
        timestamp_start,
        timestamp_end,
        segment_idx,
        segment_id,
      });

      // Update matching segments in speaker store
      if (currentProcessId && oldName && !shouldDisplayAsEmpty(oldName)) {
        const userOldName = getUserSpeakerName(oldName);

        Object.values(speakers[processId] || {}).forEach((segment) => {
          const segmentSpeakerName = getUserSpeakerName(segment.speaker);

          if (
            segment.segment_id !== segment_id &&
            segmentSpeakerName === userOldName
          ) {
            updateSpeaker(processId, {
              ...segment,
              speaker: formattedNewName,
            });
          }
        });
      }
    }

    onSpeakerChange?.(newName);
  };

  const handleSelectSpeaker = (selectedName: string) => {
    // Get the original name directly from segmentData
    const originalName = segmentData
      ? getOriginalSpeakerName(segmentData.speaker || '')
      : '';

    // Format the new name to preserve the original
    let formattedName;
    if (originalName && originalName !== selectedName) {
      // Always include original name if it exists and is different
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

    if (processId && closeCaptionDetails) {
      // Update ONLY this segment in the store
      updateSpeaker(processId, {
        speaker: formattedName,
        timestamp_start,
        timestamp_end,
        segment_idx,
        segment_id,
      });

      // Find ONLY the current segment in closeCaptionDetails by exact ID match
      const segmentIndex = closeCaptionDetails.findIndex(
        (item) => item._id === segment_id,
      );

      if (segmentIndex !== -1) {
        // Create a copy of closeCaptionDetails
        const updatedCloseCaptions = [...closeCaptionDetails];

        // Get the specific segment to update
        const segmentToUpdate = updatedCloseCaptions[segmentIndex];

        // Update ONLY this segment with the new formatted name
        updatedCloseCaptions[segmentIndex] = {
          ...segmentToUpdate,
          speaker: formattedName,
        };

        // Update the closeCaptionDetails state
        setCloseCaptionDetails(updatedCloseCaptions);

        // First persist to IndexedDB
        persistVideoTranscriptCloseCaptionIDB(
          processId,
          isTranscriptionComplete,
          currentTranscriptPage,
          updatedCloseCaptions,
        ).then(async () => {
          // Update ONLY this segment in the API
          try {
            const response = await updateSpeakerNameInBatches({
              process_id: processId,
              speaker_updates: [
                {
                  segment_id: segmentToUpdate._id || '',
                  new_speaker: formattedName,
                },
              ],
            });

            // Handle the API response with new segment ID
            if (response?.data?.segments && response.data.segments.length > 0) {
              const updatedSegmentId = response.data.segments[0].segment_id;

              // Update ONLY this segment ID in closeCaptionDetails
              const newDetails = updatedCloseCaptions.map((item) => {
                if (item._id === segmentToUpdate._id) {
                  return {
                    ...item,
                    _id: updatedSegmentId,
                  };
                }
                return item;
              });

              setCloseCaptionDetails(newDetails);

              // Also update ONLY this segment in the speaker store
              updateSpeaker(processId, {
                speaker: formattedName,
                timestamp_start,
                timestamp_end,
                segment_idx,
                segment_id: updatedSegmentId,
              });
            }
          } catch (error) {
            console.error('Error updating speaker name:', error);
          }
        });
      }
    }

    onSpeakerChange?.(selectedName);
  };

  // Listen for the closecaption-data-complete event
  useEffect(() => {
    const handleCloseCaptionComplete = (event: CustomEvent) => {
      // Check if this is the correct process ID before enabling
      if (event.detail?.id === processId) {
        setIsDataLoadingComplete(true);
      }
    };

    document.addEventListener(
      'closecaption-data-complete',
      handleCloseCaptionComplete as EventListener,
    );
    console.log(isDataLoadingComplete);
    return () => {
      document.removeEventListener(
        'closecaption-data-complete',
        handleCloseCaptionComplete as EventListener,
      );
    };
  }, [processId, closeCaptionDetails]);

  const displayName = getDisplayName(state.speakerName);
  return (
    <div
      className={cn(
        '!flex items-center !gap-2 relative',
        (isTranscriptEditing || !isDataLoadingComplete) &&
          'pointer-events-none',
      )}
    >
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
                  disabled={!isDataLoadingComplete}
                />
                {state.inputValue && (
                  <Button
                    type="button"
                    onClick={handleRemoveSpeaker}
                    variant="ghost"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-2 p-0 
                   duration-200"
                    disabled={!isDataLoadingComplete}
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
              <div className="max-h-[150px] h-auto overflow-y-auto scrollbar">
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

      {!isDataLoadingComplete && (
        <HoverCard>
          <HoverCardTrigger asChild>
            <div
              className="absolute inset-0 z-999"
              style={{ pointerEvents: 'all' }}
            />
          </HoverCardTrigger>
          <HoverCardContent
            side="top"
            align="center"
            sideOffset={-22}
            className="w-fit p-2 z-[999]"
            style={{
              backgroundColor: 'white',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transform: 'translateX(-40%)', // Shift left to better center
            }}
          >
            Waiting for Segments data to load...
          </HoverCardContent>
        </HoverCard>
      )}
    </div>
  );
};

export default SpeakerCaption;
