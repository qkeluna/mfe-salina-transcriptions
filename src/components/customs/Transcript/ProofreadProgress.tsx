import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMemo } from 'react';
import ProgressBar from '../ProgressBar/ProgressBar';
import SubHeading from '../Typography/SubHeading';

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
    <div className="flex justify-between gap-2 items-center">
      {/* Proofread component */}
      <SubHeading level={6} className="text-gray-900">
        Proofread
      </SubHeading>
      <div className="w-full">
        <ProgressBar
          className="border-none "
          innerClassName="#32D291"
          // {`${
          //   Math.round(proofreadPercent) >= 75 ? '#32D291' : '!bg-[#27286D]'
          // }`}
          progress={`${Math.round(proofreadPercent)}`}
        />
      </div>
      <SubHeading level={6} className="text-gray-900">
        {Math.round(proofreadPercent)}%
      </SubHeading>
    </div>
  );
};

export default ProofreadProgress;
