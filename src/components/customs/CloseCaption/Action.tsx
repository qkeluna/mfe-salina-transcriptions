/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { usePostProofread } from '@/dataServices/salina';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { updateSegmentServices } from '@/dataServices/salina/updateSegmentService';
import useTranslate from '@/hooks/useTranslate';
// import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
// import useTranslate from '@/hooks/useTranslate';
import { useVideo } from '@/hooks/useVideo';
import { toastLang } from '@/lib/lang/toastLang';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';

type ActionProps = {
  captionDetails: ITranscriptTimestamps;
  TranslatedSegmentId: string;
};

/**
 * Render the action buttons for managing caption details.
 * Handles deletion and proofread updates for the specified caption.
 *
 * @param {ITranscriptTimestamps} captionDetails - The details of the caption to be managed.
 * @param {string} TranslatedSegmentId - The ID of the translated segment.
 */
const Action = ({ captionDetails, TranslatedSegmentId }: ActionProps) => {
  const { _id, segment_idx, proofread, isPendingUpdate } = captionDetails;
  let timeoutFollowUpButton: any;
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const translationServiceFromParams = searchParams.get('translationService');

  const [followUpButton, setFollowUpButton] = useState(false);
  const [isDeletingSegment, setisDeletingSegment] = useState(false);

  const { deleteTranslatedSegment } = useTranslateService();
  const { deteleteSegement } = updateSegmentServices();
  const { closeCaptionDetails, setCloseCaptionDetails, currentTimestamp } =
    transcribeStore([
      'closeCaptionDetails',
      'setCloseCaptionDetails',
      'currentTimestamp',
    ]);
  const { getVideoDetails, getTranscript } = useVideo();
  const { updateProofread } = usePostProofread();

  const {
    showTranslatedCloseCaption,
    setShowTranslatedCloseCaption,
    isTranslatingTranscript,
    isWordCountMatch,
  } = useTranslatedStore([
    'showTranslatedCloseCaption',
    'isTranslatingTranscript',
    'setShowTranslatedCloseCaption',
    'isWordCountMatch',
  ]);
  const { showTranslatedTranscript, showTranslatedSentences } = useTranslate();

  const {
    mutateAsync: updateProofreadMutation,
    isLoading: isUpdatingProofread,
  } = useMutation(updateProofread);

  /**
   * Delete the specified caption segment and update the state accordingly.
   * Handles the deletion of both the original and translated segments.
   *
   * @returns {Promise<void>} A promise that resolves when the deletion is complete.
   */
  const deleteItem = async () => {
    const initialPayload = {
      process_id: processId!,
      segment_id: _id!,
    };

    setisDeletingSegment(true);

    try {
      await deteleteSegement({
        ...initialPayload,
      });

      if (translationLanguageFromParams && translationServiceFromParams) {
        await deleteTranslatedSegment({
          ...initialPayload,
          segment_id: TranslatedSegmentId!,
          language_code: translationLanguageFromParams!,
          translated_by: translationServiceFromParams!,
        });
      }

      const filteredTranslatedCC = showTranslatedCloseCaption.filter(
        (tranlated) => tranlated._id !== TranslatedSegmentId!,
      );

      const updatedTranslatedCC = filteredTranslatedCC?.map((item, idx) => {
        return {
          ...item,
          segment_idx: idx,
        };
      });

      const filteredCC = closeCaptionDetails?.filter(
        (details: any) => details._id !== _id,
      );

      const updatedCC = filteredCC?.map((item: any, idx: any) => {
        return {
          ...item,
          segment_idx: idx,
        };
      });

      if (updatedTranslatedCC) {
        setShowTranslatedCloseCaption(updatedTranslatedCC);
      }

      if (updatedCC) {
        setCloseCaptionDetails(updatedCC);
      }

      toast({
        variant: 'success',
        title: toastLang.success,
        description: 'Transcription segement deleted successfully',
      });
    } catch (error) {
      console.error(error);
    } finally {
      setisDeletingSegment(false);

      getTranscript(30);

      if (translationLanguageFromParams && translationServiceFromParams) {
        showTranslatedTranscript({
          target_translation_iso_code: translationLanguageFromParams!,
          callCC: false,
          isWordCountMatchPayload: isWordCountMatch,
        });

        showTranslatedSentences({
          target_translation_iso_code: translationLanguageFromParams!,
          current_timestamp: currentTimestamp!,
          isWordCountMatchPayload: isWordCountMatch,
        });
      }
    }
  };

  const handleMultipleProofRead = () => {
    setFollowUpButton(false);
    const payload: any = { process_id: processId, timestamps: [] };
    let updatedCloseCaptionDetails = closeCaptionDetails;

    for (let i = segment_idx!; i >= 0; i--) {
      payload.timestamps.push({
        segment_idx: i,
        proofread: !proofread,
      });

      updatedCloseCaptionDetails = updatedCloseCaptionDetails?.map(
        (ccDetails: any) =>
          ccDetails.segment_idx === i
            ? { ...ccDetails, isPendingUpdate: true }
            : ccDetails,
      );
    }

    setCloseCaptionDetails(updatedCloseCaptionDetails!);

    updateProofreadMutation(payload, {
      onSuccess: async () => {
        await getVideoDetails();
      },
    });
  };

  const handleUpdateProofRead = () => {
    setFollowUpButton(false);
    const payload = {
      process_id: processId,
      timestamps: [
        {
          segment_idx,
          proofread: !proofread,
        },
      ],
    };

    const updatedCC = closeCaptionDetails?.map((ccDetails: any) =>
      ccDetails.segment_idx === segment_idx
        ? { ...ccDetails, isPendingUpdate: true }
        : ccDetails,
    );

    setCloseCaptionDetails(updatedCC!);

    updateProofreadMutation(payload, {
      onSuccess: async () => {
        await getVideoDetails();
      },
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        id="delete-button-action"
        className={cn('p-1')}
        disabled={isDeletingSegment || isTranslatingTranscript}
        icon={<Icon.DeleteOutlined className="aspect-square w-[1.5rem]" />}
        variant="ghost"
        onClick={deleteItem}
      />

      <div className={cn('relative')}>
        <Button
          id="update-button-action"
          disabled={isUpdatingProofread || isPendingUpdate}
          className={cn('p-1')}
          icon={
            <Icon.CheckCircle
              fillColor={proofread}
              checkColor={!proofread ? 'black' : undefined}
              className={cn(
                'aspect-square w-[1.4rem]',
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
            id="follow-up-button-action"
            variant="outline"
            onClick={() => handleMultipleProofRead()}
            className="absolute top-0 -translate-y-[100%] -translate-x-[90%] left-0 bg-white z-10 shadow-md"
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

export default Action;
