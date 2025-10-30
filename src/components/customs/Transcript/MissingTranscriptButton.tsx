/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button, Checkbox } from '@/components/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import {
  TranscribeSentence,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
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

const AdditionalPromptModal = ({
  open,
  onOpenChange,
  setOpenReprocessModal,
  setSkipAdditionalPrompt,
  skipAdditionalPrompt,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  setOpenReprocessModal: (open: boolean) => void;
  setSkipAdditionalPrompt: (skip: boolean) => void;
  skipAdditionalPrompt: boolean;
}) => {
  const { setIsTranscriptEditing } = transcribeStore([
    'setIsTranscriptEditing',
  ]);

  return (
    <Dialog
      open={open}
      onOpenChange={(openModal) => {
        onOpenChange(openModal);
      }}
    >
      <DialogContent className="flex max-h-[90vh] max-w-xs flex-col gap-6 border-stroke-card p-8">
        <div className="flex w-full flex-col text-center text-text-paragraph">
          <h2 className="text-2xl font-semibold leading-[1.4]">Reprocess</h2>
          <p className="text-balance text-sm text-placeholder-dark">
            Token usage will be reduced;
          </p>
          <p className="text-balance text-sm text-placeholder-dark">
            it&apos;s advised to use the edit feature.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Checkbox
            checked={skipAdditionalPrompt}
            onCheckedChange={(checked) => {
              setSkipAdditionalPrompt(checked as boolean);
              localStorage.setItem(
                'skipAdditionalPromptModal',
                checked.toString(),
              );
            }}
          />
          <p className="text-sm text-placeholder-dark">
            Don&apos;t show this message again
          </p>
        </div>

        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            className="rounded-md"
            icon={<Icon.Reload className="size-4" />}
            onClick={() => {
              onOpenChange(false);
              setOpenReprocessModal(true);
            }}
          >
            Reprocess
          </Button>
          <Button
            variant="default"
            className="rounded-md"
            icon={<Icon.Edit className="size-4" />}
            onClick={() => {
              onOpenChange(false);
              setIsTranscriptEditing(true);
            }}
          >
            Edit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const MissingTranscriptButton = ({
  paragraphData,
  missing_transcript_duration,
}: {
  paragraphData: ParagraphDataUnion;
  missing_transcript_duration: number;
}) => {
  const [openReprocessModal, setOpenReprocessModal] = useState(false);
  const [openAdditionalPromptModal, setOpenAdditionalPromptModal] =
    useState(false);
  const [skipAdditionalPrompt, setSkipAdditionalPrompt] = useState(
    localStorage.getItem('skipAdditionalPromptModal') === 'true',
  );

  const {
    openReprocessModalData,
    setOpenReprocessModalData,
    isTranscriptEditing,
  } = transcribeStore([
    'openReprocessModalData',
    'setOpenReprocessModalData',
    'isTranscriptEditing',
  ]);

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

        {reprocessStatus !== 'processing' && canShowReprocessModal && (
          <TooltipWrapper side="right" content="Reprocess">
            <Button
              className="flex cursor-pointer items-center rounded-md bg-transparent px-2 text-text-paragraph duration-300 hover:bg-hover-dropdown hover:text-text-paragraph"
              size="icon"
              variant="ghost"
              icon={<Icon.Reload className="size-4" />}
              disabled={isTranscriptEditing}
              onClick={() => {
                if (skipAdditionalPrompt) {
                  setOpenReprocessModal(true);
                } else {
                  setOpenAdditionalPromptModal(true);
                }
              }}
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
          timestamp_start={
            openReprocessModalData.openReprocessModal
              ? openReprocessModalData.reprocessData.timestamp_start
              : paragraphData.timestamp_start
          }
          timestamp_end={
            openReprocessModalData.openReprocessModal
              ? openReprocessModalData.reprocessData.timestamp_end
              : paragraphData.timestamp_end
          }
          missing_transcript_duration={
            openReprocessModalData.missing_transcript_duration ||
            missing_transcript_duration
          }
          skipAdditionalPrompt={skipAdditionalPrompt}
          setOpenAdditionalPromptModal={setOpenAdditionalPromptModal}
        />
      )}

      <AdditionalPromptModal
        open={openAdditionalPromptModal}
        onOpenChange={setOpenAdditionalPromptModal}
        setOpenReprocessModal={setOpenReprocessModal}
        setSkipAdditionalPrompt={setSkipAdditionalPrompt}
        skipAdditionalPrompt={skipAdditionalPrompt}
      />
    </>
  );
};

export default MissingTranscriptButton;
