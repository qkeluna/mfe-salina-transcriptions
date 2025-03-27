// Speaker Modal
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/button-has-type */
/* eslint-disable @typescript-eslint/naming-convention */
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input, Button } from '@/components/ui';
import { useState, useEffect, useRef } from 'react';
import { useSpeakerStore } from '@/zustand/stores/SpeakerStore';
// import { getSpeakers } from '@/dataServices/salina/speakerServices';
import { useToast } from '@/components/ui/use-toast';
import { TRANSCRIPT_YT } from '@/lib/constants';
import screenfull from 'screenfull';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { useSearchParams } from 'react-router-dom';
import {
  getSpeakers,
  updateSpeakerName,
} from '@/dataServices/salina/speakerServices';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { useTheme } from '@/components/ui/theme-provider';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import useMoveTime from '@/hooks/useMoveTime';
import { IoMdArrowRoundBack, IoMdArrowRoundForward } from 'react-icons/io';
import { BiSolidRightArrow } from 'react-icons/bi';
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useVideoStore, ISegments } from '@/zustand/stores/videoStore';
import VideoUploadController from '../Video/VideoUploadController';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';

interface SpeakerAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  processId: string;
}

// Adjusting speaker to match ISegment values do the same with SpeakerCaption
interface SpeakerGroup {
  originalName: string;
  newName: string;
  segments: ISegments[]; // Updated to use ISegments type
}

const SPEAKER_COLORS = [
  '#E05044', // red
  '#4285F4', // blue
  '#34A853', // green
  '#FBBC05', // yellow
  '#AA47BC', // purple
  '#00ACC1', // cyan
];

export const SpeakerAssignmentModal = ({
  isOpen,
  onClose,
  processId,
}: SpeakerAssignmentModalProps) => {
  const { theme } = useTheme();

  const { setSpeakerModalOpen } = useTranslatedStore([
    'speakerModalOpen',
    'setSpeakerModalOpen',
  ]);
  // Video Section Setup
  const { jumpTime } = useMoveTime();

  const { setIsFullscreen, isFullscreen } = videoPlayerStore([
    'setIsFullscreen',
    'isFullscreen',
  ]);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const { videoDetails, currentCloseCaption, selectedCCToShow } =
    transcribeStore([
      'videoDetails',
      'currentCloseCaption',
      'selectedCCToShow',
      'closeCaptionDetails',
    ]);

  const { videoCurrentTime, insideModal, isVideoPlaying } = videoPlayerStore([
    'videoCurrentTime',
    'insideModal',
    'isVideoPlaying',
  ]);

  const toggleFullscreen = () => {
    if (videoContainerRef.current && screenfull.isEnabled) {
      screenfull.toggle(videoContainerRef.current);
      screenfull.on('change', () => {
        setIsFullscreen(screenfull.isFullscreen);
      });
    }
  };

  // Params Section Setup

  const [searchParams] = useSearchParams();
  const fileIdFromParams = searchParams.get('processId');

  // Speaker Section Setup

  const [speakerGroups, setSpeakerGroups] = useState<SpeakerGroup[]>([]);
  const [currentSpeakerIndex, setCurrentSpeakerIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { setCurrentProcessId, updateSpeaker } = useSpeakerStore();
  const { toast } = useToast();

  // track if names have been manually changed
  const [manuallyChangedNames, setManuallyChangedNames] = useState<Set<number>>(
    new Set(),
  );

  // Changes
  const { updateTranscript } = syncTranscript();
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

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

  const handleClose = () => {
    setManuallyChangedNames(new Set());
    setSpeakerModalOpen(false);
    onClose();
  };

  useEffect(() => {
    const fetchAndGroupSpeakers = async () => {
      if (!processId || !isOpen || !fileIdFromParams) return;

      setIsLoading(true);
      try {
        const speakersData = await getSpeakers({
          process_id: fileIdFromParams,
        });

        if (!speakersData || speakersData.length === 0) {
          toast({
            variant: 'destructive',
            title: 'No speakers found',
            description: 'No speaker data available for this process',
            duration: 3000,
          });
          setSpeakerGroups([]);
          handleClose();
          return;
        }

        // Group speakers by their original names
        const groups = speakersData.reduce<Record<string, SpeakerGroup>>(
          (acc, speaker) => {
            // Extract original speaker name if it exists
            let originalName = speaker.speaker || 'Unknown';
            // Check if the speaker name has an original name in brackets
            const origMatch = originalName.match(/^.*\[orig: (.*?)\]$/);
            if (origMatch) {
              const [, extractedOriginalName] = origMatch;
              // Use the original name for grouping
              originalName = extractedOriginalName;
            }

            if (!acc[originalName]) {
              acc[originalName] = {
                originalName,
                newName: originalName,
                segments: [],
              };
            }

            acc[originalName].segments.push({
              timestamp_start: speaker.timestamp_start,
              timestamp_end: speaker.timestamp_end,
              segment_idx: speaker.segment_idx,
              timestamp_text: speaker.timestamp_text,
              words: speaker.words,
              _id: speaker._id,
            });
            return acc;
          },
          {},
        );

        setSpeakerGroups(Object.values(groups));
        setCurrentSpeakerIndex(0);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to fetch speakers. Please try again.',
          duration: 3000,
        });
        setSpeakerGroups([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndGroupSpeakers();
  }, [processId, isOpen, toast]);

  useEffect(() => {
    if (isOpen && processId) {
      setCurrentProcessId(processId);
    }
  }, [isOpen, processId, setCurrentProcessId]);

  useEffect(() => {
    if (isOpen && speakerGroups.length > 0) {
      const firstSpeaker = speakerGroups[0];
      if (firstSpeaker?.segments.length > 0) {
        const firstTimestamp = firstSpeaker.segments[0].timestamp_start;
        const newTime = timestampToSeconds(firstTimestamp);
        jumpTime({
          time: newTime,
          playVideo: true,
        });
      }
    }
  }, [isOpen]);

  const handleJumpTime = () => {
    /* jumpTime({
      time: firstTimestamp,
      playVideo: true,
    }); */
  };

  const handleNameChange = (newName: string) => {
    setManuallyChangedNames((prev) => new Set([...prev, currentSpeakerIndex]));
    setSpeakerGroups((groups) =>
      groups.map((group, index) =>
        index === currentSpeakerIndex ? { ...group, newName } : group,
      ),
    );
  };

  const handleNext = () => {
    if (currentSpeakerIndex < speakerGroups.length - 1) {
      const nextIndex = currentSpeakerIndex + 1;
      setCurrentSpeakerIndex(nextIndex);

      if (speakerGroups[nextIndex]?.segments.length > 0) {
        const firstTimestamp =
          speakerGroups[nextIndex].segments[0].timestamp_start;
        const newTime = timestampToSeconds(firstTimestamp);

        jumpTime({
          time: newTime,
          playVideo: isVideoPlaying,
        });
      }
    }
  };

  const handlePrevious = () => {
    if (currentSpeakerIndex > 0) {
      const prevIndex = currentSpeakerIndex - 1;
      setCurrentSpeakerIndex(prevIndex);

      if (speakerGroups[prevIndex]?.segments.length > 0) {
        const firstTimestamp =
          speakerGroups[prevIndex].segments[0].timestamp_start;
        const newTime = timestampToSeconds(firstTimestamp);

        jumpTime({
          time: newTime,
          playVideo: isVideoPlaying,
        });
      }
    }
  };

  const handleApply = () => {
    console.log(closeCaptionDetails);
    // Flatten the groups back into individual speaker segments
    /*
    const updatedSpeakers = speakerGroups.flatMap((group, groupIndex) => {
      const speakerName = manuallyChangedNames.has(groupIndex)
        ? group.newName
        : `Speaker ${groupIndex + 1}`;
      
      return group.segments.map((segment) => {
        // Format the speaker name to preserve the original name
        const { originalName } = group;
        const formattedName =
          originalName !== speakerName && originalName !== 'Unknown'
            ? `${speakerName} [orig: ${originalName}]`
            : originalName;

        // Use updateSpeaker for each segment
        if (processId) {
          updateSpeaker(processId, {
            speaker: formattedName,
            timestamp_start: segment.timestamp_start,
            timestamp_end: segment.timestamp_end,
            segment_idx: segment.segment_idx,
            segment_id: segment._id || '', // Add default empty string if _id is undefined
          });
        }

        return {
          ...segment,
          speaker: formattedName,
        };
      });
    });
    */
    // Update closeCaptionDetails separately after mapping all segments
    const updatedCloseCaptionDetails = closeCaptionDetails?.map((item) => {
      // Find the matching segment from any group
      const matchingGroup = speakerGroups.find((group) =>
        group.segments.some((segment) => segment._id === item._id),
      );
      console.log(matchingGroup);

      if (matchingGroup) {
        const { originalName } = matchingGroup;
        console.log(originalName);
        console.log(matchingGroup);
        const speakerName = matchingGroup.newName;
        const formattedName =
          originalName !== speakerName && originalName !== 'Unknown'
            ? `${speakerName} [orig: ${originalName}]`
            : speakerName;

        if (
          matchingGroup.segments.some((segment) => segment._id === item._id)
        ) {
          // Only update the speaker property while preserving all other properties
          return {
            ...item,
            speaker: formattedName,
          };
        }
      }
      return item;
    });
    console.log(updatedCloseCaptionDetails);

    // First persist to IndexedDB
    /// / persistVideotranscriptCloseCaption
    // ... existing code ...
    if (updatedCloseCaptionDetails && fileIdFromParams) {
      setCloseCaptionDetails(updatedCloseCaptionDetails);

      persistVideoTranscriptCloseCaptionIDB(
        processId,
        isTranscriptionComplete,
        currentTranscriptPage,
        updatedCloseCaptionDetails!,
      ).then(async () => {
        // Replace nested for-of loops with array methods
        const updatePromises = speakerGroups.flatMap((group) =>
          group.segments.map((segment) =>
            updateSpeakerName({
              process_id: fileIdFromParams,
              speaker_updates: [
                {
                  segment_id: segment._id || '',
                  new_speaker: group.newName,
                },
              ],
            })
              .then((response) => {
                // Check if response contains the updated segment ID
                if (
                  response?.data?.segments &&
                  response.data.segments.length > 0
                ) {
                  const updatedSegmentId = response.data.segments[0].segment_id;

                  // Update the segment ID in closeCaptionDetails
                  if (updatedCloseCaptionDetails) {
                    const newDetails = updatedCloseCaptionDetails.map(
                      (item) => {
                        if (item._id === segment._id) {
                          return { ...item, _id: updatedSegmentId };
                        }
                        return item;
                      },
                    );
                    setCloseCaptionDetails(newDetails);
                  }

                  // Instead of directly modifying the parameter:
                  // segment._id = updatedSegmentId;

                  // Update the speakerGroups state if needed
                  setSpeakerGroups((prevGroups) =>
                    prevGroups.map((g) => ({
                      ...g,
                      segments: g.segments.map((s) =>
                        s._id === segment._id
                          ? { ...s, _id: updatedSegmentId }
                          : s,
                      ),
                    })),
                  );
                }
              })
              .catch((error) => {
                console.error('Error updating speaker name:', error);
              }),
          ),
        );

        // Wait for all updates to complete
        await Promise.all(updatePromises);

        // Fetch updated speakers after all updates are complete
        try {
          const updatedSpeakers = await getSpeakers({
            process_id: fileIdFromParams,
          });

          // Refresh local state with the latest data from the server
          if (updatedSpeakers.length > 0) {
            // Group speakers by their names again
            const updatedGroups = updatedSpeakers.reduce<
              Record<string, SpeakerGroup>
            >((acc, speaker) => {
              const speakerName = speaker.speaker || 'Unknown';

              if (!acc[speakerName]) {
                acc[speakerName] = {
                  originalName: speakerName,
                  newName: speakerName,
                  segments: [],
                };
              }

              acc[speakerName].segments.push({
                timestamp_start: speaker.timestamp_start,
                timestamp_end: speaker.timestamp_end,
                segment_idx: speaker.segment_idx,
                timestamp_text: speaker.timestamp_text,
                words: speaker.words,
                _id: speaker._id,
              });

              return acc;
            }, {});

            // Refresh close caption details with updated IDs
            const latestCloseCaptionDetails = updatedSpeakers.map(
              (speaker) => ({
                speaker: speaker.speaker,
                timestamp_start: speaker.timestamp_start,
                timestamp_end: speaker.timestamp_end,
                timestamp_text: speaker.timestamp_text,
                _id: speaker._id,
                segment_idx: speaker.segment_idx,
                words: speaker.words.map((word) => ({
                  _id: word._id || '',
                  timestamp_text: word.timestamp_text || '',
                  timestamp_start: word.timestamp_start || '',
                  timestamp_end: word.timestamp_end || '',
                  speaker: speaker.speaker,
                  version: word.version,
                  confidence: word.confidence || undefined,
                  word: (word as any).word || '',
                  word_segment_idx: (word as any).word_segment_idx || 0,
                })),
                version: speaker.version,
              }),
            );
            console.log(latestCloseCaptionDetails);
            setCloseCaptionDetails(latestCloseCaptionDetails);
          }
        } catch (error) {
          console.error('Error refreshing speakers:', error);
        }
      });
    }

    toast({
      variant: 'success',
      title: 'Success',
      description: 'Speaker names updated successfully',
      duration: 3000,
    });
    handleClose();
  };

  const currentSpeaker = speakerGroups[currentSpeakerIndex];
  const isLastSpeaker = currentSpeakerIndex === speakerGroups.length - 1;

  useEffect(() => {
    if (!currentSpeaker) return;

    // Find the segment that matches the current video time
    const activeSegmentIndex = currentSpeaker.segments.findIndex(
      (segment) =>
        videoCurrentTime >= timestampToSeconds(segment.timestamp_start) &&
        videoCurrentTime <= timestampToSeconds(segment.timestamp_end),
    );

    if (activeSegmentIndex !== -1) {
      const activeSegmentElement = document.getElementById(
        `segment-${currentSpeakerIndex}-${activeSegmentIndex}`,
      );

      if (activeSegmentElement) {
        activeSegmentElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [videoCurrentTime, currentSpeakerIndex]);

  const handleAutoNameSpeakers = () => {
    // Create new speaker groups with auto-generated names
    const updatedGroups = speakerGroups.map((group, index) => ({
      ...group,
      newName: `Speaker ${index + 1}`,
    }));

    setSpeakerGroups(updatedGroups);

    // Update closeCaptionDetails with auto-generated names
    const updatedCloseCaptionDetails = closeCaptionDetails?.map((item) => {
      // Find the matching segment from any group
      const matchingGroup = updatedGroups.find((group) =>
        group.segments.some((segment) => segment._id === item._id),
      );

      if (matchingGroup) {
        const { originalName } = matchingGroup;
        const speakerName = matchingGroup.newName;
        const formattedName =
          originalName !== speakerName && originalName !== 'Unknown'
            ? `${speakerName} [orig: ${originalName}]`
            : speakerName;

        if (
          matchingGroup.segments.some((segment) => segment._id === item._id)
        ) {
          return {
            ...item,
            speaker: formattedName,
          };
        }
      }
      return item;
    });

    if (updatedCloseCaptionDetails && fileIdFromParams) {
      setCloseCaptionDetails(updatedCloseCaptionDetails);

      persistVideoTranscriptCloseCaptionIDB(
        processId,
        isTranscriptionComplete,
        currentTranscriptPage,
        updatedCloseCaptionDetails!,
      ).then(async () => {
        // Update speaker names in the API
        const updatePromises = updatedGroups.flatMap((group) =>
          group.segments.map((segment) =>
            updateSpeakerName({
              process_id: fileIdFromParams,
              speaker_updates: [
                {
                  segment_id: segment._id || '',
                  new_speaker: group.newName,
                },
              ],
            })
              .then((response) => {
                // Update segment IDs if needed
                if (
                  response?.data?.segments &&
                  response.data.segments.length > 0
                ) {
                  const updatedSegmentId = response.data.segments[0].segment_id;

                  // Update the segment ID in closeCaptionDetails
                  if (updatedCloseCaptionDetails) {
                    const newDetails = updatedCloseCaptionDetails.map(
                      (item) => {
                        if (item._id === segment._id) {
                          return {
                            ...item,
                            _id: updatedSegmentId,
                            speaker: group.newName,
                          };
                        }
                        return item;
                      },
                    );
                    setCloseCaptionDetails(newDetails);
                  }

                  // Update speakerGroups with new IDs
                  setSpeakerGroups((prevGroups) =>
                    prevGroups.map((g) => ({
                      ...g,
                      segments: g.segments.map((s) =>
                        s._id === segment._id
                          ? { ...s, _id: updatedSegmentId }
                          : s,
                      ),
                    })),
                  );
                }
              })
              .catch((error) => {
                console.error('Error updating speaker name:', error);
              }),
          ),
        );

        // Wait for all updates to complete
        await Promise.all(updatePromises);

        // Fetch updated speakers after all updates are complete
        try {
          const updatedSpeakers = await getSpeakers({
            process_id: fileIdFromParams,
          });

          // Refresh local state with the latest data from the server
          if (updatedSpeakers.length > 0) {
            // Group speakers by their names again
            const refreshedGroups = updatedSpeakers.reduce<
              Record<string, SpeakerGroup>
            >((acc, speaker) => {
              const speakerName = speaker.speaker || 'Unknown';

              if (!acc[speakerName]) {
                acc[speakerName] = {
                  originalName: speakerName,
                  newName: speakerName,
                  segments: [],
                };
              }

              acc[speakerName].segments.push({
                timestamp_start: speaker.timestamp_start,
                timestamp_end: speaker.timestamp_end,
                segment_idx: speaker.segment_idx,
                timestamp_text: speaker.timestamp_text,
                words: speaker.words,
                _id: speaker._id,
              });

              return acc;
            }, {});

            // Refresh close caption details with updated IDs
            const latestCloseCaptionDetails = updatedSpeakers.map(
              (speaker) => ({
                speaker: speaker.speaker,
                timestamp_start: speaker.timestamp_start,
                timestamp_end: speaker.timestamp_end,
                timestamp_text: speaker.timestamp_text,
                _id: speaker._id,
                segment_idx: speaker.segment_idx,
                words: speaker.words.map((word) => ({
                  _id: word._id || '',
                  timestamp_text: word.timestamp_text || '',
                  timestamp_start: word.timestamp_start || '',
                  timestamp_end: word.timestamp_end || '',
                  speaker: speaker.speaker,
                  version: word.version,
                  confidence: word.confidence || undefined,
                  word: (word as any).word || '',
                  word_segment_idx: (word as any).word_segment_idx || 0,
                })),
                version: (speaker as any).version || 1,
              }),
            );

            setCloseCaptionDetails(latestCloseCaptionDetails);
          }
        } catch (error) {
          console.error('Error refreshing speakers:', error);
        }
      });
    }

    toast({
      title: 'Success',
      description: 'Speakers auto-named successfully',
      duration: 3000,
    });
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:!max-w-[800px] border-stroke-card">
        <DialogTitle className="text-sm font-bold -mt-2">
          <h2>Identify Speakers</h2>
        </DialogTitle>

        <Separator className="-ml-6 -mr-8 -mt-2 w-[calc(100%+48px)] bg-stroke-card" />

        {isLoading ? (
          <div className="py-6 text-text-paragraph">Loading speakers...</div>
        ) : (
          <div className="grid gap-4 -mt-3">
            {currentSpeaker ? (
              <div className="flex flex-row gap-2">
                <div className="grid grid-row-2 gap-3 w-4/5 pr-4">
                  {/* Video section */}
                  <h1 className="text-center text-text-paragraph">
                    Speaker {currentSpeakerIndex + 1} of {speakerGroups.length}
                  </h1>
                  <div
                    id="video-parent-container"
                    ref={videoContainerRef}
                    className={cn(
                      'w-full md:w-auto relative bg-red-500/0',
                      videoDetails?.file_type !== TRANSCRIPT_YT && 'h-full',
                    )}
                  >
                    <div
                      className={cn(
                        'w-full md:w-auto relative aspect-video',
                        isFullscreen && 'h-full',
                      )}
                    >
                      {insideModal && <VideoUploadPlayer />}

                      <div className="absolute bg-black/70 bottom-1 right-1/2 translate-x-1/2 text-center w-[32rem]">
                        {currentCloseCaption && selectedCCToShow !== 'off' && (
                          <p className="text-white break-words w-[70%] mx-auto">
                            {currentCloseCaption}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className={cn(
                        'w-80 border-b border-stroke-card pt-2 bg-red-500/0 hidden',
                        isFullscreen && 'bg-black/50',
                      )}
                    >
                      <VideoUploadController
                        toggleFullScreen={toggleFullscreen}
                      />
                    </div>
                  </div>

                  {/* Input section */}
                  <div className="w-full flex flex-row items-center text-text-paragraph">
                    <span className="text-sm font-medium block mr-1">
                      Who&apos;s Speaking?
                    </span>
                    <Input
                      value={
                        manuallyChangedNames.has(currentSpeakerIndex)
                          ? currentSpeaker.newName
                          : `Speaker ${currentSpeakerIndex + 1}`
                      }
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Enter speaker name"
                    />
                  </div>
                </div>

                {/* Text section */}
                <div className="border-l-2 border-l-stroke-card w-5/6 max-h-[317px] overflow-y-auto space-y-2 p-4 -mt-3 -mb-4 -mr-5 scrollbar">
                  {currentSpeaker.segments.map((segment, idx) => {
                    // const newTime = timestampToSeconds(segment.timestamp_start);
                    return (
                      <div
                        role="button"
                        tabIndex={0}
                        id={`segment-${currentSpeakerIndex}-${idx}`}
                        key={`${segment.timestamp_start}-${segment.timestamp_end}`}
                        className="text-sm cursor-default" // cursor-pointer
                        onClick={() => handleJumpTime()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            handleJumpTime();
                          }
                        }}
                      >
                        <div className="flex flex-row">
                          <div className="ml-1 mt-1 text-text-paragraph flex flex-row items-center gap-2">
                            <BiSolidRightArrow size={14} />
                            <h1>{idx}</h1>
                          </div>
                          {segment.timestamp_text && (
                            <div className="ml-4 mt-1 text-text-paragraph">
                              {segment.words?.map((word) => {
                                const wordStart = timestampToSeconds(
                                  word.timestamp_start,
                                );
                                const wordEnd = timestampToSeconds(
                                  word.timestamp_end,
                                );
                                const isCurrentWord =
                                  videoCurrentTime >= wordStart &&
                                  videoCurrentTime <= wordEnd;
                                return (
                                  <span
                                    key={`word-${word.word_segment_idx}`}
                                    className={cn(
                                      'transition-colors duration-100',
                                      isCurrentWord && 'text-white',
                                    )}
                                    style={
                                      isCurrentWord
                                        ? {
                                            backgroundColor:
                                              SPEAKER_COLORS[
                                                currentSpeakerIndex %
                                                  SPEAKER_COLORS.length
                                              ],
                                          }
                                        : undefined
                                    }
                                  >
                                    {word.timestamp_text}{' '}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        <div className="mt-2 mb-4 mr-20 pl-5 text-start text-text-paragraph text-xs flex gap-4">
                          <div
                            className={cn(
                              'bg-card-main px-2 flex items-center gap-1',
                              theme === 'light' && 'bg-background-500',
                            )}
                          >
                            <IoMdArrowRoundForward
                              className="text-text-paragraph"
                              size={14}
                            />
                            <span>{segment.timestamp_start}</span>
                          </div>
                          <div
                            className={cn(
                              'bg-card-main px-2 flex items-center gap-1',
                              theme === 'light' && 'bg-background-500',
                            )}
                          >
                            <IoMdArrowRoundBack
                              className="text-text-paragraph"
                              size={14}
                            />
                            <span>{segment.timestamp_end}</span>
                          </div>
                        </div>
                        <Separator className="my-0 -ml-4 -mr-4 w-[calc(100%+32px)] bg-stroke-card" />
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <Separator className="my-0 -ml-6 -mr-8 w-[calc(100%+48px)] bg-stroke-card" />
        <div
          className={cn(
            'bg-card-main p-4 -mx-6 -mb-6 -mt-4 rounded-b-lg text-black',
            theme === 'light' && 'bg-background-500',
          )}
        >
          <div className="flex justify-between gap-2">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentSpeakerIndex === 0}
              className="px-4 py-2 bg-white text-black rounded-md hover:bg-red-500/90 hover:text-white"
            >
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleAutoNameSpeakers}
                className="px-4 py-2 bg-white text-black rounded-md hover:bg-red-500/90 hover:text-white"
              >
                Skip
              </Button>

              {isLastSpeaker ? (
                <Button
                  onClick={handleApply}
                  className="px-4 py-2 rounded-md hover:bg-red-500/90 hover:text-white"
                  variant="secondary"
                >
                  Update Speakers
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  variant="secondary"
                  className="px-4 py-2 rounded-md hover:bg-red-500/90"
                >
                  Next
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
