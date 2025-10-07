import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMemo } from 'react';
import ProgressBar from '../ProgressBar/ProgressBar';

/**
 * Calculate and display the proofread progress percentage based on close caption details.
 */
const ProofreadProgress = () => {
  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const proofreadPercent = useMemo(() => {
    const whole = closeCaptionDetails?.length || 0;
    const part =
      closeCaptionDetails?.filter((item: any) => item.proofread === true)
        .length || 0;
    const percentage = (part / whole) * 100;
    return percentage || 0;
  }, [closeCaptionDetails]);

  return (
    <div className="flex items-center justify-between gap-4 font-normal">
      <p className="text-[12px] leading-[20px] text-text-paragraph">
        Proofread
      </p>
      <div className="w-full">
        <ProgressBar
          className="border-none bg-audio-visualizer"
          innerClassName="#E05044"
          progress={`${Math.round(proofreadPercent)}`}
        />
      </div>
      <p className="text-[12px] leading-[20px] text-text-paragraph">
        {Math.round(proofreadPercent)}%
      </p>
    </div>
  );
};

export default ProofreadProgress;
