import { Button } from '@/components/ui';
import { MinusCircle, PlusCircleIcon } from 'lucide-react';

interface Props {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  className?: string;
}
export const TimelineControls = ({ onZoomIn, onZoomOut, className }: Props) => {
  const handleOnZoomIn = () => {
    if (onZoomIn) onZoomIn();
  };

  const handleOnZoomOut = () => {
    if (onZoomOut) onZoomOut();
  };

  return (
    <div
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

      {/* Zoom In */}
      <Button
        id="zoom-in-timeline-button"
        className="px-2 py-1"
        variant="ghost"
        icon={<PlusCircleIcon className="h-4 w-4" />}
        onClick={() => handleOnZoomIn()}
      />
    </div>
  );
};
