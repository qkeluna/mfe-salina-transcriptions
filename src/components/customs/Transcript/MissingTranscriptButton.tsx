/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import {
  TranscribeSentence,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { transcribeStore } from '@/zustand/stores';
import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import ReprocessModal from './ReprocessModal';

// Union type for all supported paragraph data types
type ParagraphDataUnion =
  | TranscriptByParagraphs
  | ITranscriptTimestamps
  | TranscribeSentence;

// Type guard to check if the data is TranscriptByParagraphs
const isTranscriptByParagraphs = (
  data: ParagraphDataUnion,
): data is TranscriptByParagraphs => {
  return (
    'version' in data &&
    typeof data.version === 'number' &&
    'words' in data &&
    Array.isArray(data.words)
  );
};

// Helper function to get reprocess_status from any type
const getReprocessStatus = (data: ParagraphDataUnion) => {
  if ('reprocess_status' in data) {
    return data.reprocess_status;
  }
  return undefined;
};

const MissingTranscriptButton = ({
  paragraphData,
  missing_transcript_duration,
}: {
  paragraphData: ParagraphDataUnion;
  missing_transcript_duration: number;
}) => {
  const { pathname } = useLocation();
  // TODO: allow reprocess in closecaption and sentences
  const isInTranscription = pathname.includes(
    `${MAIN_ROUTES.VIDEO_UPLOAD}/${MAIN_ROUTES.VIDEO_TRANSCRIPTION}`,
  );

  const [openReprocessModal, setOpenReprocessModal] = useState(false);

  const { openReprocessModalData, setOpenReprocessModalData } = transcribeStore(
    ['openReprocessModalData', 'setOpenReprocessModalData'],
  );

  const reprocessStatus = getReprocessStatus(paragraphData);
  const canShowReprocessModal = isTranscriptByParagraphs(paragraphData);

  return (
    <>
      <div className="flex items-center gap-2">
        {reprocessStatus === 'processing' ? (
          <div className="flex h-fit items-center gap-1 text-text-paragraph">
            <Icon.Reload className="size-4 animate-spin" />
            <p className="text-xs">Processing</p>
          </div>
        ) : (
          <div className="flex h-fit items-center gap-1 rounded-md border border-[#DD2026] bg-[#F9DCDA] px-2 py-[2px]">
            <AlertTriangle className="size-3 text-[#DD2026]" />
            <p className="text-xs text-[#DD2026]">Missing Transcript</p>
          </div>
        )}

        {reprocessStatus !== 'processing' &&
          canShowReprocessModal &&
          isInTranscription && (
            <TooltipWrapper side="right" content="Reprocess">
              <Button
                className="flex cursor-pointer items-center rounded-md bg-transparent px-2 text-text-paragraph duration-300 hover:bg-hover-dropdown hover:text-text-paragraph"
                size="icon"
                variant="ghost"
                icon={<Icon.Reload className="size-4" />}
                onClick={() => setOpenReprocessModal(true)}
              />
            </TooltipWrapper>
          )}
      </div>

      {canShowReprocessModal && (
        <ReprocessModal
          open={openReprocessModalData.openReprocessModal || openReprocessModal}
          onOpenChange={(openModal) => {
            if (openReprocessModalData.openReprocessModal) {
              setOpenReprocessModalData({
                ...openReprocessModalData,
                openReprocessModal: openModal,
              });
            } else {
              setOpenReprocessModal(openModal);
            }
          }}
          paragraphData={
            openReprocessModalData.openReprocessModal
              ? openReprocessModalData.reprocessData
              : paragraphData
          }
          missing_transcript_duration={
            openReprocessModalData.missing_transcript_duration ||
            missing_transcript_duration
          }
        />
      )}
    </>
  );
};

export default MissingTranscriptButton;
