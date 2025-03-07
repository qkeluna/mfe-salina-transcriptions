/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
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
  segment_id: string;
  onSpeakerChange?: (speaker: string) => void;
}

const SpeakerCaption = ({
  timestamp_start,
  timestamp_end,
  processId,
  segment_idx,
  segment_id,
  onSpeakerChange,
}: SpeakerCaptionProps) => {
  const { speakers, updateSpeaker } = useSpeakerStore();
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
    if (!processId || !oldName || !segment_id) return;

    Object.entries(speakers[processId]).forEach(([, segment]) => {
      if (segment.speaker === oldName) {
        updateSpeaker(processId, {
          ...segment,
          speaker: newName,
          segment_id,
        });
      }
    });
  };

  const handleRemoveSpeaker = () => {
    if (!processId || !segment_id || !speakers[processId]) return;

    updateSpeaker(processId, {
      speaker: '',
      timestamp_start,
      timestamp_end,
      segment_idx,
      segment_id,
    });

    setSpeakerName('');
    onSpeakerChange?.('');
  };

  useEffect(() => {
    if (!processId || !segment_id || !speakers[processId]) return;

    const segmentKey = `${timestamp_start}-${timestamp_end}`;
    const exactMatch = speakers[processId][segmentKey];

    if (exactMatch) {
      setSpeakerName(exactMatch.speaker);
      return;
    }

    // Look for a match by segment_id first
    const matchingSegmentById = Object.values(speakers[processId]).find(
      (segment) => segment.segment_id === segment_id,
    );

    if (matchingSegmentById) {
      setSpeakerName(matchingSegmentById.speaker);
      return;
    }

    // If no match by segment_id, try to match by timestamp
    const matchingSegmentByTimestamp = Object.values(speakers[processId]).find(
      (segment) =>
        segment.timestamp_start === timestamp_start &&
        segment.timestamp_end === timestamp_end,
    );

    if (matchingSegmentByTimestamp) {
      setSpeakerName(matchingSegmentByTimestamp.speaker);
    }
  }, [processId, segment_id, speakers, timestamp_start, timestamp_end]);

  const handleSpeakerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    const oldName = speakerName;
    setSpeakerName(newName);

    if (processId) {
      // Update all segments with the same speaker name
      if (oldName && oldName.trim() !== '') {
        updateAllMatchingSpeakers(newName, oldName);
        // Find all segments with the same speaker name and update them
        Object.entries(speakers[processId] || {}).forEach(([_, segment]) => {
          if (segment.speaker === oldName) {
            updateSpeaker(processId, {
              ...segment,
              speaker: newName,
            });
          }
        });
      } else {
        // Just update this segment if there was no previous name
        updateSpeaker(processId, {
          speaker: newName,
          timestamp_start,
          timestamp_end,
          segment_idx,
          segment_id,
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
      updateSpeaker(processId, {
        speaker: selectedName,
        timestamp_start,
        timestamp_end,
        segment_idx,
        segment_id,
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
