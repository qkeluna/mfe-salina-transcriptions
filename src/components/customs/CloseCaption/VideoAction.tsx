/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import syncTranscript, {
  IUpdateTimestampPayload,
} from '@/dataServices/salina/new-workflow/syncTranscript';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { updateSegmentServices } from '@/dataServices/salina/updateSegmentService';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import {
  // persistVideoData,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { parseInitialTranscript } from '@/lib/helpers/parseTranscript';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  IProgressiveTranscription,
  ISegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

type ActionProps = {
  captionDetails: ITranscriptTimestamps;
  setTranscription:
    | React.Dispatch<
        React.SetStateAction<IProgressiveTranscription[] | undefined>
      >
    | any;
  transcription?: IProgressiveTranscription[];
};

/**
 * Render the video action controls for managing captions.
 * Handles transcription updates and interactions with caption details.
 *
 * @param {ITranscriptTimestamps} captionDetails - Details of the caption segment.
 * @param {React.Dispatch<React.SetStateAction<IProgressiveTranscription[] | undefined>>} setTranscription - Function to update the transcription state.
 * @param {IProgressiveTranscription[]} [transcription] - Current transcription data.
 */
const VideoAction = ({
  captionDetails,
  setTranscription,
  transcription,
}: ActionProps) => {
  const { segment_idx, proofread, transcription_segment, _id } = captionDetails;
  let timeoutFollowUpButton: any;
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const [followUpButton, setFollowUpButton] = useState(false);

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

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

  const { isTranslatingTranscript, parsedCloseCaption, setParsedCloseCaption } =
    useTranslatedStore([
      'isTranslatingTranscript',
      'parsedCloseCaption',
      'setParsedCloseCaption',
    ]);
  const { theme } = useTheme();

  const { deleteTranslatedSegmentMutation } = useTranslateService();

  const {
    mutate: deleteTranslatedSegment,
    isLoading: isDeletingTranslatedSegment,
  } = deleteTranslatedSegmentMutation();

  const { deleteSegmentMutation } = updateSegmentServices();
  const { mutate: deleteSegment, isLoading: isDeletingSegment } =
    deleteSegmentMutation();

  const { updateTranscript: updateTranscriptSync } = syncTranscript();

  function mergeSegments(segments: ISegments[]) {
    return Object.values(
      segments.reduce<
        Record<
          number,
          { text: string; segments: ISegments[]; language_code: string }
        >
      >((acc, segment) => {
        const key = segment.transcription_segment;
        if (!acc[key!]) {
          acc[key!] = {
            text: segment.timestamp_text,
            segments: [segment],
            language_code: segment.language_code || '',
          };
        } else {
          acc[key!].text += ` ${segment.timestamp_text}`;
          acc[key!].segments.push(segment);
        }
        return acc;
      }, {}),
    );
  }

  const handleDeleteSegment = async () => {
    if (processId == null || _id == null) return;

    deleteSegment(
      {
        process_id: processId || '',
        segment_id: _id,
      },
      {
        onSuccess: async () => {
          const clonedArray = closeCaptionDetails;

          const filteredArray = clonedArray
            ?.filter((item) => item._id !== _id)
            .map((item, idx) => {
              return {
                ...item,
                segment_idx: idx,
              };
            });

          const updatedTranscription = mergeSegments(
            filteredArray as ISegments[],
          );

          await persistVideoTranscriptIDB(
            processId || '',
            isTranscriptionComplete,
            currentTranscriptPage,
            updatedTranscription,
          );

          setTranscription(updatedTranscription);

          resetReactVirtualized();
        },
      },
    );
  };

  const handleDeleteTranslatedSegment = async () => {
    let updatedParsedCloseCaption: ISegments[] = [];
    let deletedTranslatedSegment: ISegments[] = [];

    if (parsedCloseCaption.length !== 0) {
      const currentTranslatedCloseCaption = parsedCloseCaption;

      const updatedCloseCaptionTranslate = currentTranslatedCloseCaption.filter(
        (item) => item.segment_idx !== segment_idx,
      );

      deletedTranslatedSegment = currentTranslatedCloseCaption.filter(
        (item) => item.segment_idx === segment_idx,
      );

      const updateIndex = updatedCloseCaptionTranslate.map((item, idx) => ({
        ...item,
        segment_idx: idx,
      }));

      updatedParsedCloseCaption = updateIndex;
    }

    if (deletedTranslatedSegment.length !== 0) {
      deleteTranslatedSegment(
        {
          process_id: processId || '',
          segment_id: deletedTranslatedSegment[0]._id || '',
          language_code: translationLanguage || '',
          translated_by: 'gpt',
        },
        {
          onSuccess: async () => {
            if (updatedParsedCloseCaption.length !== 0) {
              setParsedCloseCaption(updatedParsedCloseCaption);
            }
          },
        },
      );
    }
  };

  const deleteItem = async () => {
    if (processId == null || _id == null) return;
    handleDeleteSegment();
    handleDeleteTranslatedSegment();
    resetReactVirtualized();
  };

  /**
   * Toggle the proofread status of multiple segments in the transcription.
   * Updates the transcription state with the modified segments.
   */
  const handleMultipleProofRead = async () => {
    setFollowUpButton(false);

    const arrayToBeUpdated = [];

    const allSegments = closeCaptionDetails;

    for (let i = segment_idx!; i >= 0; i--) {
      arrayToBeUpdated.push(
        allSegments?.find((item) => item.segment_idx === i),
      );
    }

    const updatedArray = arrayToBeUpdated.map((item) => ({
      ...item,
      proofread: !item?.proofread,
    }));

    const updatedSegments = allSegments?.map((segment) => {
      const updatedItem = updatedArray.find(
        (item) => item.segment_idx === segment.segment_idx,
      );

      if (updatedItem) {
        return { ...segment, proofread: updatedItem.proofread };
      }

      return segment;
    });

    const updateTranscript = transcription?.map((_, index) => {
      const segments = updatedSegments?.filter(
        (item) => item.transcription_segment === index,
      );

      return parseInitialTranscript(segments as ISegments[], undefined, index);
    });

    const updatedTranscript = updateTranscript?.flat(1).map((item) => {
      return {
        ...item,
        segments: item.segments,
      };
    });

    try {
      if (updatedTranscript) {
        if (updatedArray.length !== 0 && processId) {
          await updateTranscriptSync({
            process_id: processId!,
            transcribe_timestamps: updatedArray as IUpdateTimestampPayload[],
          });

          persistVideoTranscriptIDB(
            processId || '',
            isTranscriptionComplete,
            currentTranscriptPage,
            updatedTranscript,
          ).then();

          setTranscodedData({
            ...transcodedData,

            transcript: updatedTranscript,
          });

          setTranscription(updatedTranscript);
        }
      }
    } catch (error) {
      const reverseUpdatedArray = updatedArray.map((item) => ({
        ...item,
        proofread: !item.proofread,
      }));

      const reverseUpdatedSegments = allSegments?.map((segment) => {
        const updatedItem = reverseUpdatedArray.find(
          (item) => item.segment_idx === segment.segment_idx,
        );

        if (updatedItem) {
          return { ...segment, proofread: updatedItem.proofread };
        }

        return segment;
      });

      const reverseUpdateParsedTranscript = transcription?.map((_, index) => {
        const segments = reverseUpdatedSegments?.filter(
          (item) => item.transcription_segment === index,
        );

        return parseInitialTranscript(
          segments as ISegments[],
          undefined,
          index,
        );
      });

      const reverseUpdatedTranscript = reverseUpdateParsedTranscript
        ?.flat(1)
        .map((item) => {
          return {
            ...item,
            segments: item.segments,
          };
        });

      setTranscription(reverseUpdatedTranscript);
    }
  };

  /**
   * Update the proofread status of the current caption segment and its corresponding details.
   * Toggles the proofread state and updates the transcription data accordingly.
   */
  const handleUpdateProofRead = async () => {
    setFollowUpButton(false);

    const updatedCC = closeCaptionDetails?.map((ccDetails: any) =>
      ccDetails.segment_idx === segment_idx
        ? { ...ccDetails, proofread: !ccDetails.proofread }
        : ccDetails,
    );

    const filterUpdatedCC = updatedCC?.filter(
      (item: any) => item.segment_idx === segment_idx,
    );

    setCloseCaptionDetails(updatedCC!);

    const updatedSegment = transcription
      ? transcription
          .filter((_, idx) => idx === transcription_segment)
          .map((item) => item.segments)
          .flat(1)
      : [];

    const updatedSegmentIndex = updatedSegment.map((item) => {
      if (item.segment_idx === segment_idx) {
        return {
          ...item,
          proofread: !item.proofread || false,
        };
      }
      return item;
    });

    const updatedTranscript = transcription
      ? transcription.map((item, idx) => {
          if (idx === transcription_segment) {
            return {
              ...item,
              segments: updatedSegmentIndex,
            };
          }
          return item;
        })
      : [];

    setTranscription(updatedTranscript);

    try {
      if (filterUpdatedCC?.length !== 0 && processId) {
        await updateTranscriptSync({
          process_id: processId!,
          transcribe_timestamps: filterUpdatedCC!,
        });

        persistVideoTranscriptIDB(
          processId || '',
          isTranscriptionComplete,
          currentTranscriptPage,
          updatedTranscript,
        ).then();
        setTranscodedData({
          ...transcodedData,
          transcript: updatedTranscript,
        });
      }
    } catch (error) {
      const reverseCC = closeCaptionDetails?.map((ccDetails: any) =>
        ccDetails.segment_idx === segment_idx
          ? { ...ccDetails, proofread: !ccDetails.proofread }
          : ccDetails,
      );

      setCloseCaptionDetails(reverseCC!);

      const getAllSegments = transcription
        ? transcription
            .filter((_, idx) => idx === transcription_segment)
            .map((item) => item.segments)
            .flat(1)
        : [];

      const reverseSegments = getAllSegments.map((item) => {
        if (item.segment_idx === segment_idx) {
          return {
            ...item,
            proofread: !item.proofread || false,
          };
        }
        return item;
      });

      const reverseTranscript = transcription
        ? transcription.map((item, idx) => {
            if (idx === transcription_segment) {
              return {
                ...item,
                segments: reverseSegments,
              };
            }
            return item;
          })
        : [];
      setTranscription(reverseTranscript);
    }
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2',
        isTranslatingTranscript && 'pointer-events-none opacity-50',
      )}
    >
      <Button
        id="delete-button-videoaction"
        className={cn('p-1 hover:bg-message-bar-files')}
        icon={
          <Icon.DeleteOutlined
            className={cn(
              'aspect-square w-[1.5rem]',
              theme !== 'light' && 'text-placeholder-main',
            )}
          />
        }
        variant="ghost"
        // loading={isDeletingSegment}
        disabled={isDeletingSegment || isDeletingTranslatedSegment}
        onClick={deleteItem}
      />

      <div className={cn('relative')}>
        <Button
          id="update-button-videoaction"
          className={cn('p-1 hover:bg-message-bar-files')}
          icon={
            <Icon.CheckCircle
              fillColor={proofread}
              checkColor={
                !proofread && theme === 'light'
                  ? 'black'
                  : !proofread && theme !== 'light'
                    ? '#A4A39F'
                    : undefined
              }
              className={cn(
                'aspect-square w-[1.4rem]',
                theme !== 'light' && 'text-placeholder-main',
                proofread && 'text-green-500',
              )}
            />
          }
          variant="ghost"
          onClick={handleUpdateProofRead}
          onMouseEnter={() => setFollowUpButton(true)}
          onMouseLeave={() => {
            timeoutFollowUpButton = setTimeout(() => {
              setFollowUpButton(false);
            }, 100);
          }}
        />

        {followUpButton && segment_idx !== 0 && (
          <Button
            id="follow-up-button-videoaction"
            variant="outline"
            onClick={() => handleMultipleProofRead()}
            className="absolute top-0 -translate-y-[100%] -translate-x-[90%] left-0 bg-background-main text-text-paragraph border-stroke-card z-10 shadow-md"
            onMouseEnter={() => {
              clearTimeout(timeoutFollowUpButton);
              setFollowUpButton(true);
            }}
            onMouseLeave={() => {
              setFollowUpButton(false);
            }}
          >
            {!proofread
              ? 'Check all previous captions'
              : 'Uncheck all previous captions?'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default VideoAction;
