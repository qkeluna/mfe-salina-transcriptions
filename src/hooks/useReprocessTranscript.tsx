/* eslint-disable no-underscore-dangle */
import { ReprocessStatus } from '@/lib/typings/ICommon';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';

const useReprocessTranscript = () => {
  const { updateParagraphReprocessStatus } = transcriptionStore([
    'updateParagraphReprocessStatus',
  ]);

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  /**
   * Universal handler to update reprocess status across different data types
   * Now centralized around transcriptByParagraphs as the primary data source
   * @param dataID - The unique identifier of the item to update
   * @param status - The new reprocess status
   * @param type - The data type to update ('paragraph' | 'segment' | 'sentence')
   */
  const updateReprocessStatus = ({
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
          ? { ...segment, reprocess_status: status }
          : segment,
      );
      setCloseCaptionDetails(updatedSegments);
    } else if (type === 'sentence' && sentencesDetails) {
      const updatedSentences = sentencesDetails.map((sentence) =>
        sentence._id === dataID
          ? { ...sentence, reprocess_status: status }
          : sentence,
      );
      setSentencesDetails(updatedSentences);
    } else {
      updateParagraphReprocessStatus(dataID, status);
    }
  };

  return {
    updateReprocessStatus,
  };
};

export default useReprocessTranscript;
