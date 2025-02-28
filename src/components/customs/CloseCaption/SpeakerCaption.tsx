/* eslint-disable no-underscore-dangle */
import { useCallback, useEffect, useRef, useState } from 'react';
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
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';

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
 */
const getOriginalSpeakerName = (formattedName: string): string => {
  const match = formattedName.match(/\[orig: (.*?)\]$/);
  return match ? match[1] : formattedName; // If no [orig:] tag, assume the whole name is original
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
  const [speakerName, setSpeakerName] = useState('');
  const [open, setOpen] = useState(false);
  const { transcription, setTranscription } = useVideoStore([
    'transcription',
    'setTranscription',
  ]);
  const { setTranscodedData } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'isTranscriptionComplete',
    'currentTranscriptPage',
  ]);

  const { updateTranscript } = syncTranscript();
  const previousSpeakerNameRef = useRef<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  // Get segment data from transcription
  const getSegmentSpeakerData = useCallback(() => {
    if (!transcription || transcription_segment === undefined || !segment_id) {
      return null;
    }
    // transcription page
    const currentTranscriptionPage = transcription[transcription_segment];
    if (!currentTranscriptionPage?.segments) {
      return null;
    }

    // segment by ID
    const segment = currentTranscriptionPage.segments.find(
      (item) => item._id === segment_id.toString(),
    );

    return segment || null;
  }, [transcription, transcription_segment, segment_id]);

  // Get unique speaker names from the current process
  const uniqueSpeakers = processId
    ? Array.from(
        new Set(
          Object.values(speakers[processId] || {}).map((segment) =>
            getUserSpeakerName(segment.speaker),
          ),
        ),
      ).filter(Boolean) // Remove empty strings
    : [];

  // Find all segments with the same speaker name for the current process
  const updateAllMatchingSpeakers = (newName: string, oldName: string) => {
    if (!processId || !currentProcessId || !oldName) return;

    // Get the original name if it exists
    const oldOriginalName = getOriginalSpeakerName(oldName);

    // Format the new name to preserve the original
    const formattedNewName =
      oldOriginalName !== oldName && oldOriginalName !== newName
        ? `${newName} [orig: ${oldOriginalName}]`
        : newName;

    // Check if speakers[processId] exists before using Object.entries
    // If speakers[processId] doesn't exist, initialize it with the current segment
    if (
      !speakers[processId] ||
      !Object.values(speakers[processId]).some(
        (seg) => seg.segment_idx === segment_idx,
      )
    ) {
      updateSpeaker(processId, {
        speaker: formattedNewName,
        timestamp_start,
        timestamp_end,
        segment_idx,
      });
      console.log(speakers[processId]);
      return;
    }
    console.log(speakers[processId]);
    Object.entries(speakers[processId]).forEach(([, segment]) => {
      if (getUserSpeakerName(segment.speaker) === getUserSpeakerName(oldName)) {
        updateSpeaker(processId, {
          ...segment,
          speaker: formattedNewName,
        });
      }
    });
  };

  const handleRemoveSpeaker = () => {
    if (!processId) return;

    updateSpeaker(processId, {
      speaker: '',
      timestamp_start,
      timestamp_end,
      segment_idx,
    });

    setSpeakerName('');
    onSpeakerChange?.('');
  };

  // Initialize speaker name from transcription data
  useEffect(() => {
    const segmentData = getSegmentSpeakerData();
    if (segmentData && segmentData.speaker) {
      setSpeakerName(segmentData.speaker);
    }
  }, [getSegmentSpeakerData]);

  // Initialize speaker name from store
  useEffect(() => {
    if (!processId || !speakers[processId]) return;

    // New logic using segment_idx
    const matchingSpeaker = Object.values(speakers[processId]).find(
      (segment) => segment.segment_idx === segment_idx, // Match by segment_idx
    );

    if (matchingSpeaker) {
      setSpeakerName(matchingSpeaker.speaker);
    }
  }, [processId, segment_idx, speakers]); // Added segment_idx to dependencies

  // Initialize inputValue when speakerName changes
  useEffect(() => {
    setInputValue(getUserSpeakerName(speakerName));
  }, [speakerName]);

  // Handle input changes without formatting or API updates
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  // Process updates only when the input loses focus
  const handleInputBlur = () => {
    const newName = inputValue;
    const oldName = speakerName;

    // Store the original name if this is the first edit
    if (previousSpeakerNameRef.current === null) {
      previousSpeakerNameRef.current = oldName;
    }

    // Get the original name
    const originalName =
      getOriginalSpeakerName(oldName) || previousSpeakerNameRef.current;

    // Format the new name to preserve the original
    const formattedNewName =
      originalName !== newName && newName !== ''
        ? `${newName} [orig: ${originalName}]`
        : newName;

    setSpeakerName(formattedNewName);

    // Update the store with the formatted name
    if (processId) {
      if (currentProcessId && oldName) {
        updateAllMatchingSpeakers(newName, oldName);
      } else {
        updateSpeaker(processId, {
          speaker: formattedNewName,
          timestamp_start,
          timestamp_end,
          segment_idx,
        });
      }
    }

    // Update transcription data for all matching speakers
    if (transcription && transcription_segment !== undefined && processId) {
      // First, find all segments with the same speaker name
      const updatedTranscription = [...transcription];
      const currentPage = updatedTranscription[transcription_segment];

      if (currentPage && currentPage.segments) {
        // Find all segments with matching speaker names
        const matchingSegments = currentPage.segments
          .filter(
            (segment) =>
              getUserSpeakerName(segment.speaker || '') ===
              getUserSpeakerName(oldName),
          )
          .map((segment) => ({
            ...segment,
            speaker: formattedNewName,
          }));

        // Update each matching segment in the transcription
        matchingSegments.forEach((updatedSegment) => {
          const segmentIndex = currentPage.segments.findIndex(
            (item) => item._id === updatedSegment._id,
          );
          if (segmentIndex !== -1) {
            currentPage.segments[segmentIndex] = updatedSegment;
          }
        });

        // Update the transcription state
        // setTranscription(updatedTranscription);
        console.log(updatedTranscription);
        console.log(matchingSegments);
        // Sync all updated segments with the API
        if (matchingSegments.length > 0) {
          /* (updateTranscript({
            process_id: processId,
            transcribe_timestamps: matchingSegments,
          }); */
        }
      }
    }

    onSpeakerChange?.(newName);
  };

  const handleSelectSpeaker = (selectedName: string) => {
    handleRemoveSpeaker();

    // Get the original name if it exists
    const originalName = getOriginalSpeakerName(speakerName);

    // Format the new name to preserve the original
    const formattedName =
      originalName !== selectedName && originalName !== speakerName
        ? `${selectedName} [orig: ${originalName}]`
        : selectedName;

    setSpeakerName(formattedName);
    setOpen(false);

    if (processId) {
      updateSpeaker(processId, {
        speaker: formattedName,
        timestamp_start,
        timestamp_end,
        segment_idx,
      });
    }

    onSpeakerChange?.(selectedName);
  };

  // Display only the user-friendly part of the name
  const displayName = getUserSpeakerName(speakerName);

  return (
    <div className="!flex items-center !gap-2">
      <div className="relative w-auto min-w-[100px]">
        <Popover open={open} onOpenChange={setOpen}>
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
                    inputValue && 'pr-8',
                  )}
                  value={inputValue}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  onClick={() => setOpen(true)}
                />
                {inputValue && (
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
              <CommandGroup>
                {uniqueSpeakers.map((speaker) => (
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
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default SpeakerCaption;
