/* eslint-disable no-console */
// Speaker Modal
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/button-has-type */
/* eslint-disable @typescript-eslint/naming-convention */
import { Button, Input } from '@/components/ui';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '@/components/ui/theme-provider';
import { useToast } from '@/components/ui/use-toast';
import {
  getSpeakers,
  updateSpeakerNameInBatches,
} from '@/dataServices/salina/speakerServices';
import useMoveTime from '@/hooks/useMoveTime';
import { TRANSCRIPT_YT } from '@/lib/constants';
import { persistVideoTranscriptCloseCaptionIDB } from '@/lib/helpers/localforagehelper';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useSpeakerStore } from '@/zustand/stores/SpeakerStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ISegments, useVideoStore } from '@/zustand/stores/videoStore';
import { useEffect, useRef, useState } from 'react';
import { BiSolidRightArrow } from 'react-icons/bi';
import { IoMdArrowRoundBack, IoMdArrowRoundForward } from 'react-icons/io';
import { useSearchParams } from 'react-router-dom';
import screenfull from 'screenfull';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import VideoUploadController from '../Video/VideoUploadController';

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

  const { setSpeakerModalOpen, speakerModalOpen } = useTranslatedStore([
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

  const {
    videoCurrentTime,
    insideModal,
    isVideoPlaying,
    previousVideoJSPlayerRef,
    setVideoJSPlayerRef,
  } = videoPlayerStore([
    'videoCurrentTime',
    'insideModal',
    'isVideoPlaying',
    'previousVideoJSPlayerRef',
    'setVideoJSPlayerRef',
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
  const { setCurrentProcessId } = useSpeakerStore();
  const { toast } = useToast();

  // Changes
  const { isTranscriptionComplete, currentTranscriptPage } = useVideoStore([
    'isTranscriptionComplete',
    'currentTranscriptPage',
  ]);

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

  const handleClose = () => {
    setSpeakerModalOpen(false);

    // Reset the video to the start
    jumpTime({
      time: 0,
      playVideo: false,
    });
    setCurrentSpeakerIndex(0);

    onClose();

    // Restore the previous player reference after modal closes
    setTimeout(() => {
      if (previousVideoJSPlayerRef) {
        setVideoJSPlayerRef(previousVideoJSPlayerRef);
      }
    }, 300);
  };

  const handleFocusInput = () => {
    const findInputElement = document.getElementById('speaker-name-input');

    if (findInputElement) {
      findInputElement.focus();
    }
  };

  useEffect(() => {
    const fetchAndGroupSpeakers = async () => {
      if (!processId || !isOpen || !fileIdFromParams) return;

      setIsLoading(true);
      try {
        let speakersData;

        // Fall back to API call if no closeCaptionDetails to avoid duplicate calls to the API
        if (closeCaptionDetails && closeCaptionDetails.length > 0) {
          speakersData = closeCaptionDetails;
        } else {
          speakersData = await getSpeakers({
            process_id: fileIdFromParams,
            closeCaptionDetails,
          });
        }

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
        // console.log(speakerGroups.map((group) => group.newName));

        // Group speakers by their original names
        const groups = speakersData.reduce<Record<string, SpeakerGroup>>(
          (acc, speaker) => {
            // Extract original speaker name if it exists
            let originalName = speaker.speaker || 'Unknown';

            // Check if the speaker name has an original name in brackets
            const origMatch = originalName.match(/^(.*?)\s*\[orig:\s*(.*?)\]$/);
            if (origMatch) {
              const [, , extractedOriginalName] = origMatch;
              // Use the original name for grouping
              originalName = extractedOriginalName;
            }

            if (!acc[originalName]) {
              // Get the current count of unique speakers to generate the index
              const speakerIndex = Object.keys(acc).length + 1;
              acc[originalName] = {
                originalName,
                newName:
                  speakerGroups.find((g) => g.originalName === originalName)
                    ?.newName || `Speaker ${speakerIndex}`,
                segments: [],
              };
            }

            acc[originalName].segments.push({
              timestamp_start: speaker.timestamp_start,
              timestamp_end: speaker.timestamp_end,
              timestamp_text:
                speaker.timestamp_text ||
                speaker.words.map((word) => word.timestamp_text).join(' '),
              words: speaker.words,
              _id: speaker._id,
              segment_idx: speaker.segment_idx || 0,
            });
            return acc;
          },
          {},
        );

        const groupsArray = Object.values(groups);
        setSpeakerGroups(groupsArray);

        // Initialize the manually changed names for speakers that already have custom names
        const initialManuallyChanged = new Set<number>();
        groupsArray.forEach((group, index) => {
          // If the name is not in the format "Speaker X" or is not the original name, mark as manually changed
          // Only consider it manually changed if it's different from both the original name
          // and our default Speaker X format
          if (
            group.newName !== group.originalName &&
            group.newName !== `Speaker ${index + 1}`
          ) {
            initialManuallyChanged.add(index);
          }
        });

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
  }, [processId, isOpen, toast, closeCaptionDetails]);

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
          playVideo: false, // pause video on initial load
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

      handleFocusInput();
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

      handleFocusInput();
    }
  };

  const handleApply = () => {
    // Update closeCaptionDetails separately after mapping all segments
    const updatedCloseCaptionDetails = closeCaptionDetails?.map((item) => {
      // Find the matching segment from any group
      const matchingGroup = speakerGroups.find((group) =>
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
          // Only update the speaker property while preserving all other properties
          return {
            ...item,
            speaker: formattedName,
          };
        }
      }
      return item;
    });

    // First persist to IndexedDB
    if (updatedCloseCaptionDetails && fileIdFromParams) {
      setCloseCaptionDetails(updatedCloseCaptionDetails);

      persistVideoTranscriptCloseCaptionIDB(
        processId,
        isTranscriptionComplete,
        currentTranscriptPage,
        updatedCloseCaptionDetails!,
      ).then(async () => {
        // Format proper speaker names with [orig: ] tags when needed
        const allSpeakerUpdates = speakerGroups.flatMap((group) =>
          group.segments.map((segment) => {
            const { originalName } = group;
            const speakerName = group.newName;
            const formattedName =
              originalName !== speakerName && originalName !== 'Unknown'
                ? `${speakerName} [orig: ${originalName}]`
                : speakerName;

            return {
              segment_id: segment._id || '',
              new_speaker: formattedName,
            };
          }),
        );

        try {
          // Call updateSpeakerNameInBatches once with all updates
          await updateSpeakerNameInBatches({
            process_id: fileIdFromParams,
            speaker_updates: allSpeakerUpdates,
          });
        } catch (error) {
          console.error('Error updating speaker names:', error);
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
        // Format proper speaker names with [orig: ] tags when needed
        const allSpeakerUpdates = updatedGroups.flatMap((group) =>
          group.segments.map((segment) => {
            const { originalName } = group;
            const speakerName = group.newName;
            const formattedName =
              originalName !== speakerName && originalName !== 'Unknown'
                ? `${speakerName} [orig: ${originalName}]`
                : speakerName;

            return {
              segment_id: segment._id || '',
              new_speaker: formattedName,
            };
          }),
        );

        try {
          // Call updateSpeakerNameInBatches once with all updates
          await updateSpeakerNameInBatches({
            process_id: fileIdFromParams,
            speaker_updates: allSpeakerUpdates,
          });
        } catch (error) {
          console.error('Error updating speaker names:', error);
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

  useEffect(() => {
    setTimeout(() => {
      handleFocusInput();
    }, 0);
  }, [speakerModalOpen]);

  // console.log('currentSpeaker', currentSpeaker.newName);

  const getSpeakerDisplayName = () => {
    // Do NOT rely on `currentSpeaker`, use the current state directly
    const currentGroup = speakerGroups[currentSpeakerIndex];
    if (!currentGroup) return '';

    const trimmed = currentGroup.newName?.trim();
    return trimmed || `Speaker ${currentSpeakerIndex + 1}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-background-main sm:!max-w-[800px]">
        <DialogTitle className="-mt-2 text-sm font-bold">
          <h2>Identify Speakers</h2>
        </DialogTitle>

        <Separator className="-ml-6 -mr-8 -mt-2 w-[calc(100%+48px)] bg-stroke-card" />

        {isLoading ? (
          <div className="py-6 text-text-paragraph">Loading speakers...</div>
        ) : (
          <div className="-mt-3 grid gap-4">
            {currentSpeaker ? (
              <div className="flex flex-row gap-2">
                <div className="grid-row-2 grid w-4/5 gap-3 pr-4">
                  {/* Video section */}
                  <h1 className="text-center text-text-paragraph">
                    Speaker {currentSpeakerIndex + 1} of {speakerGroups.length}
                  </h1>
                  <div
                    id="video-parent-container"
                    ref={videoContainerRef}
                    className={cn(
                      'relative w-full bg-red-500/0 md:w-auto',
                      videoDetails?.file_type !== TRANSCRIPT_YT && 'h-full',
                    )}
                  >
                    <div
                      className={cn(
                        'relative aspect-video w-full md:w-auto',
                        isFullscreen && 'h-full',
                      )}
                    >
                      {insideModal && <VideoUploadPlayer />}

                      <div className="absolute bottom-1 right-1/2 w-[32rem] translate-x-1/2 bg-black/70 text-center">
                        {currentCloseCaption && selectedCCToShow !== 'off' && (
                          <p className="mx-auto w-[70%] break-words text-white">
                            {currentCloseCaption}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className={cn(
                        'hidden w-80 border-b border-stroke-card bg-red-500/0 pt-2',
                        isFullscreen && 'bg-black/50',
                      )}
                    >
                      <VideoUploadController
                        toggleFullScreen={toggleFullscreen}
                      />
                    </div>
                  </div>

                  {/* Input section */}
                  <div className="flex w-full flex-row items-center justify-between text-text-paragraph">
                    <span className="mr-1 block text-sm font-medium">
                      Who&apos;s Speaking?
                    </span>
                    <Input
                      id="speaker-name-input"
                      value={getSpeakerDisplayName()}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Enter speaker name"
                      className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused focus:ring-1"
                    />
                  </div>
                </div>

                {/* Text section */}
                <div className="scrollbar -mb-4 -mr-5 -mt-3 max-h-[317px] w-5/6 space-y-2 overflow-y-auto border-l border-l-stroke-card p-4">
                  {currentSpeaker.segments.map((segment, idx) => {
                    // const newTime = timestampToSeconds(segment.timestamp_start);
                    return (
                      <div
                        role="button"
                        tabIndex={0}
                        id={`segment-${currentSpeakerIndex}-${idx}`}
                        key={`${segment.timestamp_start}-${segment.timestamp_end}`}
                        className="cursor-default text-sm" // cursor-pointer
                        onClick={() => handleJumpTime()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            handleJumpTime();
                          }
                        }}
                      >
                        <div className="flex flex-row">
                          <div className="ml-1 mt-1 flex flex-row items-center gap-2 text-text-paragraph">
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
                                    key={`word-${word._id}`}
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
                        <div className="mb-4 mr-20 mt-2 flex gap-2 p-1 pl-5 text-start text-xs text-text-paragraph">
                          <div
                            className={cn(
                              'flex items-center gap-1 rounded-[4px] bg-card-main px-2',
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
                              'flex items-center gap-1 rounded-[4px] bg-card-main px-2',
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
            '-mx-6 -mb-6 -mt-4 rounded-b-lg bg-card-main p-4 text-black',
            theme === 'light' && 'bg-background-500',
          )}
        >
          <div className="flex justify-between gap-2">
            <Button
              variant="secondary"
              onClick={handlePrevious}
              disabled={currentSpeakerIndex === 0}
              className="rounded-md bg-white px-4 py-2 text-black hover:bg-white/70"
            >
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleAutoNameSpeakers}
                className="rounded-md border-none bg-card-button px-4 py-2 text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
              >
                Skip
              </Button>

              {isLastSpeaker ? (
                <Button
                  onClick={handleApply}
                  className="rounded-md px-4 py-2"
                  variant="default"
                >
                  Update Speakers
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  variant="secondary"
                  className="rounded-md px-4 py-2 hover:bg-red-500/90"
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
