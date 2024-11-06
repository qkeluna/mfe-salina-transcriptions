/* eslint-disable no-plusplus */
/* eslint-disable react/no-array-index-key */
import { motion } from 'framer-motion';

interface Props {
  height: number;
  width: number;
  timelineWidth: number;
}

const AudioWaveformSkeleton = ({ width, height, timelineWidth }: Props) => {
  const generateAudioData = (numPoints: number, maxAmplitude: number) => {
    const audioData = [];
    for (let i = 0; i < numPoints; i++) {
      const randomAmplitude = Math.random() * maxAmplitude; // Generate a random amplitude
      const value = Math.sin((i / numPoints) * Math.PI * 2) * randomAmplitude;
      audioData.push(value);
    }
    return audioData;
  };

  const audioData = generateAudioData(5000, 10);

  const bars = audioData.map((value, index) => {
    const positiveValue = Math.abs(value); // Take the absolute value
    return (
      <motion.rect
        key={index}
        x={index * (width / audioData.length)}
        y={height / 2 - positiveValue / 2}
        width={width / audioData.length}
        height={positiveValue}
        fill="#717171"
        transition={{ duration: 0.1, delay: index * 0.01 }}
      />
    );
  });

  return (
    <svg width={timelineWidth} height={height}>
      {bars}
    </svg>
  );
};

export default AudioWaveformSkeleton;
