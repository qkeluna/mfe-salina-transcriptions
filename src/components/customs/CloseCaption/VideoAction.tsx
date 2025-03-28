/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { updateSegmentServices } from '@/dataServices/salina/updateSegmentService';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { mergeSegments } from '@/lib/helpers/adjustSegment';
import {
  // persistVideoData,
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { TranscribeSegment } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  ISegments,
  TranscriptionType,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

type ActionProps = {
  captionDetails: ITranscriptTimestamps;
  setTranscription:
    | React.Dispatch<React.SetStateAction<TranscriptionType[] | undefined>>
    | any;
  transcription?: TranscriptionType[];
  mapedIdx: number;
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
  mapedIdx,
}: ActionProps) => {
  const { segment_idx, proofread, transcription_segment, _id } = captionDetails;
  let timeoutFollowUpButton: any;
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const [followUpButton, setFollowUpButton] = useState(false);

  const {
    closeCaptionDetails,
    setCloseCaptionDetails,
    isTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
    'isTranscriptEditing',
    'isTranslationsEditing',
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

  const handleSaveToIndexedDB = async (
    updatedSegments: TranscribeSegment[],
  ) => {
    await persistVideoTranscriptCloseCaptionIDB(
      processId || '',
      true,
      0,
      updatedSegments,
    );
  };
  /**
   * Toggle the proofread status of multiple segments in the transcription.
   * Updates the transcription state with the modified segments.
   */
  const handleMultipleProofRead = async (proofread_multiple: boolean) => {
    setFollowUpButton(false);

    const clonedCloseCaptionDetails = closeCaptionDetails;

    console.log({ clonedCloseCaptionDetails });

    const arrayToBeUpdated = [];

    console.log({ mapedIdx });

    // const allSegments = closeCaptionDetails;

    for (let i = mapedIdx!; i >= 0; i--) {
      arrayToBeUpdated.push(clonedCloseCaptionDetails[i]);
    }

    console.log({ arrayToBeUpdated });

    const updatedArray = arrayToBeUpdated.map((item) => ({
      ...item,
      proofread: !proofread_multiple,
    }));

    console.log({ updatedArray });

    const updatedSegments = clonedCloseCaptionDetails?.map((segment) => {
      const updatedItem = updatedArray.find((item) => item._id === segment._id);

      if (updatedItem) {
        return { ...segment, proofread: updatedItem.proofread };
      }

      return segment;
    });

    console.log({ updatedSegments });

    setCloseCaptionDetails(updatedSegments!);

    handleSaveToIndexedDB(updatedSegments!);
  };

  /**
   * Update the proofread status of the current caption segment and its corresponding details.
   * Toggles the proofread state and updates the transcription data accordingly.
   */
  const handleUpdateProofRead = async () => {
    setFollowUpButton(false);

    console.log({ closeCaptionDetails, captionDetails });

    const clonedCloseCaptionDetails = closeCaptionDetails;

    const updatedCC = clonedCloseCaptionDetails?.map((ccDetails: any) =>
      ccDetails._id === captionDetails._id
        ? { ...ccDetails, proofread: !ccDetails.proofread }
        : ccDetails,
    );

    console.log({ updatedCC });
    setCloseCaptionDetails(updatedCC!);
    handleSaveToIndexedDB(updatedCC!);
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2',
        isTranslatingTranscript && 'pointer-events-none opacity-50',
        (isTranscriptEditing || isTranslationsEditing) && 'hidden',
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
            onClick={() => handleMultipleProofRead(proofread || false)}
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
