import { useEffect, useState } from 'react';
// import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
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

interface SpeakerCaptionProps {
  timestamp_start: string;
  timestamp_end: string;
  processId?: string;
  segment_idx: number;
  onSpeakerChange?: (speaker: string) => void;
}

const SpeakerCaption = ({
  timestamp_start,
  timestamp_end,
  processId,
  segment_idx,
  onSpeakerChange,
}: SpeakerCaptionProps) => {
  const { speakers, updateSpeaker, currentProcessId } = useSpeakerStore();
  const [speakerName, setSpeakerName] = useState('');
  const [open, setOpen] = useState(false);

  // Get unique speaker names from the current process
  const uniqueSpeakers = processId
    ? Array.from(
        new Set(
          Object.values(speakers[processId] || {}).map(
            (segment) => segment.speaker,
          ),
        ),
      ).filter(Boolean) // Remove empty strings
    : [];

  // Find all segments with the same speaker name for the current process
  const updateAllMatchingSpeakers = (newName: string, oldName: string) => {
    if (!processId || !currentProcessId || !oldName) return;

    Object.entries(speakers[processId]).forEach(([, segment]) => {
      if (segment.speaker === oldName) {
        updateSpeaker(processId, {
          ...segment,
          speaker: newName,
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

  useEffect(() => {
    if (!processId || !speakers[processId]) return;

    const segmentKey = `${timestamp_start}-${timestamp_end}`;
    const exactMatch = speakers[processId][segmentKey];

    if (exactMatch) {
      setSpeakerName(exactMatch.speaker);
      return;
    }

    // Old logic using timestamps
    /*
    const currentSegmentStart = timestampToSeconds(timestamp_start);
    const currentSegmentEnd = timestampToSeconds(timestamp_end);

    const matchingSpeaker = Object.values(speakers[processId]).find(
        (segment) => {
            const speakerStart = timestampToSeconds(segment.timestamp_start);
            const speakerEnd = timestampToSeconds(segment.timestamp_end);
            return (
                (currentSegmentStart >= speakerStart &&
                    currentSegmentStart <= speakerEnd) ||
                (currentSegmentEnd >= speakerStart && currentSegmentEnd <= speakerEnd)
            );
        },
    );

    if (matchingSpeaker) {
        setSpeakerName(matchingSpeaker.speaker);
    }
    */

    // New logic using segment_idx
    const matchingSpeaker = Object.values(speakers[processId]).find(
      (segment) => segment.segment_idx === segment_idx, // Match by segment_idx
    );

    if (matchingSpeaker) {
      setSpeakerName(matchingSpeaker.speaker);
    }
  }, [processId, segment_idx, speakers]); // Added segment_idx to dependencies

  const handleSpeakerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    const oldName = speakerName;
    setSpeakerName(newName);

    if (processId) {
      if (currentProcessId && oldName) {
        updateAllMatchingSpeakers(newName, oldName);
      } else {
        updateSpeaker(processId, {
          speaker: newName,
          timestamp_start,
          timestamp_end,
          segment_idx,
        });
      }
    }

    onSpeakerChange?.(newName);
  };

  const handleSelectSpeaker = (selectedName: string) => {
    handleRemoveSpeaker();
    setSpeakerName(selectedName);
    setOpen(false);

    if (processId) {
      /* if (currentProcessId) {
        updateAllMatchingSpeakers(selectedName, oldName);
      } else {
        updateSpeaker(processId, {
          speaker: selectedName,
          timestamp_start,
          timestamp_end,
        });
      } */
      updateSpeaker(processId, {
        speaker: selectedName,
        timestamp_start,
        timestamp_end,
        segment_idx,
      });
    }

    onSpeakerChange?.(selectedName);
  };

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
                    speakerName && 'pr-8',
                  )}
                  value={speakerName}
                  onChange={handleSpeakerChange}
                  onClick={() => setOpen(true)}
                />
                {speakerName && (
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
                        speakerName === speaker ? 'opacity-100' : 'opacity-0',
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
