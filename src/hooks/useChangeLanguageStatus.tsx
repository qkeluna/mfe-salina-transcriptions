/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { ReprocessStatus } from '@/lib/typings/ICommon';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useReactVirtualizeHelpers } from './useReactVirtualizeHelpers';
import { useRefetchTranscriptById } from './useRefetchTranscriptById';

const useChangeLanguageStatus = () => {
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { refetchAllOriginalTranscripts, refetchAllDataTypes } =
    useRefetchTranscriptById();

  const { updateParagraphChangeLanguageStatus } = transcriptionStore([
    'updateParagraphChangeLanguageStatus',
  ]);

  const {
    closeCaptionDetails,
    setCloseCaptionDetails,
    selectedTextData,
    setSelectedTextData,
    setIsChangeLanguageTriggered,
  } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
    'selectedTextData',
    'setSelectedTextData',
    'setIsChangeLanguageTriggered',
  ]);

  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  /**
   * Universal handler to update change language status across different data types
   * @param dataID - The unique identifier of the item to update
   * @param status - The new change language status
   * @param type - The data type to update ('paragraph' | 'segment' | 'sentence')
   */
  const updateChangeLanguageStatus = ({
    dataID,
    status,
    type,
  }: {
    dataID: string;
    status: ReprocessStatus;
    type: 'paragraph' | 'segment' | 'sentence';
  }) => {
    if (type === 'segment' && closeCaptionDetails) {
      const updatedSegments = closeCaptionDetails.map((segment) =>
        segment._id === dataID
          ? { ...segment, change_language_status: status }
          : segment,
      );
      setCloseCaptionDetails(updatedSegments);
    } else if (type === 'sentence' && sentencesDetails) {
      const updatedSentences = sentencesDetails.map((sentence) =>
        sentence._id === dataID || sentence.timestamp_start === dataID
          ? { ...sentence, change_language_status: status }
          : sentence,
      );
      setSentencesDetails(updatedSentences);
    } else {
      updateParagraphChangeLanguageStatus(dataID, status);
    }

    resetReactVirtualized();
  };

  // Helper function to update status for all data types using same ID
  const updateStatusForAllDataTypes = (
    transcriptId: string,
    status: 'processing' | 'completed' | 'failed',
  ) => {
    updateChangeLanguageStatus({
      dataID: transcriptId,
      status,
      type: 'paragraph',
    });

    updateChangeLanguageStatus({
      dataID: transcriptId,
      status,
      type: 'segment',
    });

    updateChangeLanguageStatus({
      dataID: transcriptId,
      status,
      type: 'sentence',
    });

    resetReactVirtualized();
  };

  const refetchEndpoint = async (
    processId: string,
    dataType: 'paragraph' | 'closecaption' | 'sentence',
  ) => {
    // skip sentence refetching by ID and refetch all sentences instead
    if (dataType === 'sentence') {
      await refetchAllDataTypes({ dataType });
      return;
    }

    await refetchAllOriginalTranscripts({
      processId,
      paragraph_ids:
        dataType === 'paragraph' && selectedTextData?.containerId
          ? [selectedTextData.containerId]
          : undefined,
      segment_ids:
        dataType === 'closecaption' && selectedTextData?.containerId
          ? [selectedTextData.containerId]
          : undefined,
      isChangeLanguage: true,
    });

    await refetchAllDataTypes({ dataType });
  };

  // Handle completion of change language process
  const handleChangeLanguageCompletion = async ({
    processId,
  }: {
    processId: string;
  }) => {
    if (!selectedTextData) return;

    try {
      await refetchEndpoint(processId, selectedTextData.containerType);

      if (selectedTextData.containerId) {
        updateStatusForAllDataTypes(selectedTextData.containerId, 'completed');
      }

      setSelectedTextData(null);
      setIsChangeLanguageTriggered(false);
    } catch (error) {
      toast({
        title: toastLang.error,
        description: 'Failed to refresh transcript data',
        variant: 'destructive',
        duration: 3000,
      });

      // Update status to failed
      if (selectedTextData?.containerId) {
        updateStatusForAllDataTypes(selectedTextData.containerId, 'failed');
      }

      setIsChangeLanguageTriggered(false);
    }
  };

  return {
    updateChangeLanguageStatus,
    updateStatusForAllDataTypes,
    handleChangeLanguageCompletion,
  };
};

export default useChangeLanguageStatus;
