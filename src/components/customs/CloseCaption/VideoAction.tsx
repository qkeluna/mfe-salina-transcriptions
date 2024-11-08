/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import { CheckCircle, DeleteOutlined } from '@/assets/icons';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import {
  // persistVideoData,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  IProgressiveTranscription,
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

const VideoAction = ({
  captionDetails,
  setTranscription,
  transcription,
}: ActionProps) => {
  const {
    // _id,
    segment_idx,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    proofread,
    transcription_segment,
    // isPendingUpdate,
  } = captionDetails;
  let timeoutFollowUpButton: any;
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  // const translationLanguageFromParams = searchParams.get('translationLanguage');
  // const translationServiceFromParams = searchParams.get('translationService');

  const [followUpButton, setFollowUpButton] = useState(false);
  // const [isDeletingSegment, setisDeletingSegment] = useState(false);

  // const initialPayload = {
  //   process_id: processId!,
  //   segment_idx,
  //   timestamp_text,
  //   timestamp_start,
  //   timestamp_end,
  // };

  // const { deleteTranscribeItem } = useUpdateTimestamp();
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
  // const { getVideoDetails } = useVideo();
  // const { showTranslatedTranscript } = useTranslate();
  // const { updateProofread } = usePostProofread();

  const { isTranslatingTranscript } = useTranslatedStore([
    'isTranslatingTranscript',
  ]);
  const { theme } = useTheme();

  // const {
  //   mutateAsync: deleteCloseCaptionItem,
  //   isLoading: isDeletingCloseCaptionItem,
  // } = useMutation(deleteTranscribeItem);

  // const {
  //   mutateAsync: updateProofreadMutation,
  //   isLoading: isUpdatingProofread,
  // } = useMutation(updateProofread);

  const deleteItem = () => {
    // const filteredTimestamps = closeCaptionDetails
    //   ? closeCaptionDetails
    //       .filter(
    //         (cc) =>
    //           cc.segment_idx !== segment_idx &&
    //           cc.timestamp_start !== timestamp_start &&
    //           cc.timestamp_end !== timestamp_end,
    //       )
    //       .map((item, index) => ({
    //         ...item,
    //         segment_idx: index,
    //       }))
    //   : [];
    // setCloseCaptionDetails(filteredTimestamps);

    const updatedSegment = transcription
      ? transcription
          .filter((_, idx) => idx === transcription_segment)
          .map((item) => item.segments)
          .flat(1)
      : [];

    const updatedSegmentIndex = updatedSegment
      .filter(
        (cc) =>
          cc.timestamp_text !== timestamp_text &&
          cc.timestamp_start !== timestamp_start &&
          cc.timestamp_end !== timestamp_end,
      )
      .map((item, index) => ({
        ...item,
        segment_idx: index,
      }));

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
    // console.log({ updatedSegmentIndex, updatedTranscript, payload });

    setTranscription(updatedTranscript);

    // persistVideoData('files', processId || '', {
    //   ...transcodedData,

    //   transcript: updatedTranscript,
    // });

    persistVideoTranscriptIDB(
      processId || '',
      isTranscriptionComplete,
      currentTranscriptPage,
      updatedTranscript,
    );
    setTranscodedData({
      ...transcodedData,

      transcript: updatedTranscript,
    });
  };

  const handleMultipleProofRead = () => {
    setFollowUpButton(false);
    // const payload: any = { process_id: processId, timestamps: [] };
    // let updatedCloseCaptionDetails = closeCaptionDetails;

    let allSegments = transcription
      ? transcription.map((item) => item.segments).flat(1)
      : [];

    for (let i = segment_idx!; i >= 0; i--) {
      allSegments = allSegments?.map((ccDetails) =>
        ccDetails.segment_idx === i
          ? { ...ccDetails, proofread: !ccDetails.proofread }
          : ccDetails,
      );
    }

    // let updatedSegment = transcription
    //   ? transcription
    //       .filter((_, idx) => idx === transcription_segment)
    //       .map((item) => item.segments)
    //       .flat(1)
    //   : [];

    // for (let i = segment_idx!; i >= 0; i--) {
    //   // payload.timestamps.push({
    //   //   segment_idx: i,
    //   //   proofread: !proofread,
    //   // });

    //   updatedSegment = updatedSegment?.map((ccDetails) =>
    //     ccDetails.segment_idx === i
    //       ? { ...ccDetails, proofread: !ccDetails.proofread }
    //       : ccDetails,
    //   );
    // }

    const updateTranscript = transcription?.map((item) => {
      const segmentLength = item.segments.length;
      const a = allSegments.slice(0, segmentLength);
      allSegments.splice(0, segmentLength);

      return {
        ...item,
        segments: a,
      };
    });

    // const updatedTranscript = transcription
    //   ? transcription.map((item, idx) => {
    //       if (idx === transcription_segment) {
    //         return {
    //           ...item,
    //           segments: updatedSegment,
    //         };
    //       }
    //       return item;
    //     })
    //   : [];

    setTranscription(updateTranscript);
  };

  const handleUpdateProofRead = () => {
    setFollowUpButton(false);
    // const payload = {
    //   process_id: processId,
    //   timestamps: [
    //     {
    //       segment_idx,
    //       proofread: !proofread,
    //     },
    //   ],
    // };

    const updatedCC = closeCaptionDetails?.map((ccDetails: any) =>
      ccDetails.segment_idx === segment_idx
        ? { ...ccDetails, proofread: !ccDetails.proofread }
        : ccDetails,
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

    // persistVideoData('files', processId || '', {
    //   ...transcodedData,

    //   transcript: updatedTranscript,
    // });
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

    // updateProofreadMutation(payload, {
    //   onSuccess: async () => {
    //     // await getVideoDetails();
    //   },
    // });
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
        // disabled={isDeletingCloseCaptionItem}
        icon={
          <DeleteOutlined
            className={cn(
              'aspect-square w-[1.5rem]',
              theme !== 'light' && 'text-placeholder-main',
            )}
          />
        }
        variant="ghost"
        onClick={deleteItem}
      />

      <div className={cn('relative')}>
        <Button
          id="update-button-videoaction"
          // disabled={isUpdatingProofread || isPendingUpdate}
          className={cn('p-1 hover:bg-message-bar-files')}
          icon={
            <CheckCircle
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
