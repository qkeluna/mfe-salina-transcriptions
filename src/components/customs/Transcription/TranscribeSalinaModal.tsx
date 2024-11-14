import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { videoServices } from '@/dataServices/salina/videoServices';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

/**
 * Transcribes the Salina video by reprocessing the link and updating the process status.
 * Closes the modal after initiating the transcription process.
 */
const TranscribeSalinaModal = () => {
  const { closeModal } = useMainStore(['closeModal']);
  const { setProcessStatus, setCloseCaptionDetails } = transcribeStore([
    'setProcessStatus',
    'setCloseCaptionDetails',
  ]);
  const { reprocessLink } = videoServices();
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname, state, search } = location;
  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId') || '';

  const handleTranscibeSalina = async () => {
    setProcessStatus({ statusInPercentage: '0%', statusInWords: '' });
    setCloseCaptionDetails([]);

    closeModal();

    try {
      await reprocessLink({ process_id: processIdFromParams });

      navigate(`${pathname}${search}`, {
        state: { ...state, processId: processIdFromParams },
        replace: true,
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="w-[95%] mx-auto space-y-[.5rem] flex items-start gap-2">
      <Icon.WarningIcon className="text-yellow-500 w-[1.3rem] flex-shrink-0 translate-y-[50%]" />

      <div className="space-y-[.5rem]">
        <h2 className="font-bold text-[1.1rem]">
          {transcriptionLang.modal.useSalinaTranscript.heading}
        </h2>

        <div className="space-y-[1rem] text-textPrimary-400 text-[.98rem] leading-[1.3rem]">
          <p>{transcriptionLang.modal.useSalinaTranscript.body1}</p>
          <p>{transcriptionLang.modal.useSalinaTranscript.body2}</p>
          <p>{transcriptionLang.modal.useSalinaTranscript.body3}</p>
        </div>
        <div className="flex justify-end gap-1">
          <Button
            id="cancel-transcribe-button-modal"
            variant="outline"
            onClick={() => closeModal()}
          >
            {transcriptionLang.modal.useSalinaTranscript.cancelBtn}
          </Button>
          <Button
            id="submit-transcribe-button-modal"
            onClick={handleTranscibeSalina}
          >
            {transcriptionLang.modal.useSalinaTranscript.submitBtn}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TranscribeSalinaModal;
