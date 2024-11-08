import { Button } from '@/components/ui';
import { MinusCircle, PlusCircleIcon } from 'lucide-react';

interface Props {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  // onReset?: () => void;
  className?: string;
}
export const TimelineControls = ({
  onZoomIn,
  onZoomOut,
  // onReset,
  className,
}: Props) => {
  const handleOnZoomIn = () => {
    if (onZoomIn) onZoomIn();
  };

  const handleOnZoomOut = () => {
    if (onZoomOut) onZoomOut();
  };

  // const handleOnReset = () => {
  //   if (onReset) onReset();
  // };

  return (
    <div
      // className={`grid grid-cols-1 rounded-xl bg-white p-1 ${className}`}
      className={`bg-background-main text-text-paragraph w-full mr-6 ${className}`}
    >
      {/* Zoom Out */}
      <Button
        id="zoom-out-timeline-button"
        className="px-2 py-1"
        variant="ghost"
        icon={<MinusCircle className="h-4 w-4" />}
        onClick={() => handleOnZoomOut()}
      />

      {/* Reset */}
      {/* <Button
        variant="ghost"
        icon={<Undo className="text-white" />}
        onClick={() => handleOnReset()}
      /> */}

      {/* Zoom In */}
      <Button
        id="zoom-in-timeline-button"
        className="px-2 py-1"
        variant="ghost"
        icon={<PlusCircleIcon className="h-4 w-4" />}
        onClick={() => handleOnZoomIn()}
      />

      {/* <Button
        className="px-2 py-1"
        variant="ghost"
        icon={<Hand className="h-4 w-4" />}
      /> */}
    </div>
  );
};
