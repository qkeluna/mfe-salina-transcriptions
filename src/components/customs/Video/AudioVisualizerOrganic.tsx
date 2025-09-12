/* eslint-disable consistent-return */
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface VoiceBlobVisualizerProps {
  className?: string;
  size?: number;
  color?: string;
  isActive?: boolean;
}

type Point = [number, number];

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

const AudioVisualizerOrganic = ({
  className,
  size = 300,
  color = '#D9D9D9',
  isActive = true,
}: VoiceBlobVisualizerProps) => {
  const {
    videoJSPlayerRef,
    isVideoPlaying,
    resetAudioContext,
    setResetAudioContext,
  } = videoPlayerStore([
    'videoJSPlayerRef',
    'isVideoPlaying',
    'resetAudioContext',
    'setResetAudioContext',
  ]);

  const [points, setPoints] = useState<Point[]>([]);
  const [rotation, setRotation] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const dataArrayRef = useRef<Uint8Array>();
  const intervalRef = useRef<NodeJS.Timeout>();

  // Configuration inspired by the voice blob animation
  const config = {
    numPoints: 12,
    baseRadius: size * 0.25,
    maxVariance: 30,
    animationSpeed: 50, // ms
  };

  // Generate points using audio-reactive approach
  const generatePoints = () => {
    const { numPoints } = config;
    const radius =
      isActive && isVideoPlaying
        ? config.baseRadius + audioLevel * 40
        : config.baseRadius;
    const variance =
      isActive && isVideoPlaying
        ? config.maxVariance * (1 + audioLevel * 2)
        : config.maxVariance * 0.3;

    const newPoints: Point[] = [];

    for (let i = 0; i < numPoints; i += 1) {
      const angle = (i / numPoints) * 2 * Math.PI;
      const randomVariance =
        isActive && isVideoPlaying
          ? Math.random() * variance - variance / 2
          : Math.sin(Date.now() * 0.001 + i) * (variance * 0.2);
      const x = Math.cos(angle) * (radius + randomVariance);
      const y = Math.sin(angle) * (radius + randomVariance);
      newPoints.push([x, y]);
    }

    setPoints(newPoints);
  };

  // Create smooth path using cubic bezier curves
  const createPath = (pointsArray: Point[]): string => {
    if (pointsArray.length === 0) return '';

    const pathData =
      pointsArray.length > 0
        ? `M ${pointsArray[0][0]},${pointsArray[0][1]} ${pointsArray
            .map((point, i) => {
              const nextPoint = pointsArray[(i + 1) % pointsArray.length];
              const controlPoint1: Point = [
                (point[0] + nextPoint[0]) / 2 - (nextPoint[1] - point[1]) / 8,
                (point[1] + nextPoint[1]) / 2 + (nextPoint[0] - point[0]) / 8,
              ];
              const controlPoint2: Point = [
                (point[0] + nextPoint[0]) / 2 + (nextPoint[1] - point[1]) / 8,
                (point[1] + nextPoint[1]) / 2 - (nextPoint[0] - point[0]) / 8,
              ];
              return `C ${controlPoint1[0]},${controlPoint1[1]} ${controlPoint2[0]},${controlPoint2[1]} ${nextPoint[0]},${nextPoint[1]}`;
            })
            .join(' ')} Z`
        : '';

    return pathData;
  };

  // Audio analysis function
  const analyzeAudio = () => {
    if (!analyserRef.current || !dataArrayRef.current) return;

    analyserRef.current.getByteFrequencyData(dataArrayRef.current);

    // Calculate average audio level
    const dataArray = dataArrayRef.current;
    let sum = 0;
    for (let i = 0; i < dataArray.length; i += 1) {
      sum += dataArray[i];
    }
    const average = sum / dataArray.length;
    const normalized = Math.min(average / 255, 1);
    const scaled = normalized ** 0.7 * 1.2; // Enhance sensitivity
    setAudioLevel(Math.min(scaled, 1));

    // Continue animation if playing
    if (isVideoPlaying) {
      animationFrameRef.current = requestAnimationFrame(analyzeAudio);
    }
  };

  // Initialize audio analysis
  const initializeAudioAnalysis = () => {
    if (!videoJSPlayerRef?.el()?.querySelector('audio, video') || isInitialized)
      return;

    try {
      const mediaElement = videoJSPlayerRef
        .el()
        .querySelector('audio, video') as HTMLMediaElement;

      // Check if we need to create a new global context or reuse existing one
      if (
        !globalAudioContext ||
        globalAudioContext.state === 'closed' ||
        globalMediaElement !== mediaElement
      ) {
        // Create new audio context
        globalAudioContext = new (window.AudioContext ||
          (window as any).webkitAudioContext)();

        // Create new source only if media element changed
        if (globalMediaElement !== mediaElement) {
          globalAudioSource =
            globalAudioContext.createMediaElementSource(mediaElement);
          globalMediaElement = mediaElement;

          // Connect source directly to destination to ensure audio playback
          globalAudioSource.connect(globalAudioContext.destination);
        }
      }

      // Use the global context and source
      audioContextRef.current = globalAudioContext;
      sourceRef.current = globalAudioSource;

      // Create a new analyser for this instance
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;

      // Connect source to analyser
      if (sourceRef.current && analyserRef.current) {
        sourceRef.current.connect(analyserRef.current);
      }

      // Initialize data array
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      setIsInitialized(true);

      // Start analysis if currently playing
      if (isVideoPlaying) {
        analyzeAudio();
      }
    } catch (error) {
      // Audio analysis initialization failed - silently continue
    }
  };

  // Animation loop using interval approach
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        generatePoints();
        setRotation((prev) => (prev + 1) % 360);
      }, config.animationSpeed);

      // Generate initial points
      generatePoints();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, audioLevel, isVideoPlaying]);

  // Initialize audio analysis when player is ready
  useEffect(() => {
    if (videoJSPlayerRef && !isInitialized) {
      const timer = setTimeout(() => {
        initializeAudioAnalysis();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [videoJSPlayerRef, isInitialized]);

  // Handle play/pause state changes
  useEffect(() => {
    if (isVideoPlaying && isInitialized && analyserRef.current) {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      analyzeAudio();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (!isVideoPlaying) {
        setAudioLevel((prev) => prev * 0.9);
      }
    }
  }, [isVideoPlaying, isInitialized]);

  // Handle audio context reset
  useEffect(() => {
    if (resetAudioContext) {
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch (error) {
          // Continue cleanup
        }
      }

      analyserRef.current = null;
      setIsInitialized(false);
      setResetAudioContext(false);

      const timer = setTimeout(() => {
        if (videoJSPlayerRef) {
          initializeAudioAnalysis();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [resetAudioContext]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch (error) {
          // Continue cleanup
        }
      }
    };
  }, []);

  const pathData = createPath(points);

  return (
    <div
      className={cn(
        'pointer-events-none relative flex items-center justify-center',
        className,
      )}
    >
      <motion.div
        whileHover={{ scale: 1.05 }}
        animate={{
          scale: 1 + audioLevel * 0.1,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 20,
          scale: { duration: 0.1 },
        }}
        className="flex items-center justify-center"
      >
        <svg
          width={size}
          height={size}
          viewBox={`-${size / 2} -${size / 2} ${size} ${size}`}
          className="overflow-visible"
          style={{
            filter:
              isActive && isVideoPlaying && audioLevel > 0.1
                ? `drop-shadow(0 0 ${10 + audioLevel * 20}px rgba(217, 217, 217, 0.6))`
                : 'none',
            transition: 'filter 0.3s ease',
            transform: `rotate(${rotation}deg)`,
            transformOrigin: 'center',
          }}
        >
          <defs>
            <linearGradient
              id="voiceBlobGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={color} stopOpacity="0.9" />
              <stop offset="50%" stopColor={color} stopOpacity="0.7" />
              <stop offset="100%" stopColor={color} stopOpacity="0.5" />
            </linearGradient>
            <filter id="voiceBlobGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d={pathData}
            fill="url(#voiceBlobGradient)"
            fillOpacity={
              isActive && isVideoPlaying ? 0.7 + audioLevel * 0.3 : 0.4
            }
            filter="url(#voiceBlobGlow)"
            style={{
              transition: 'fill-opacity 0.3s ease',
            }}
          />
        </svg>

        {/* Center audio icon */}
        <div className="bg-[#D9D9D9]/59 absolute z-10 flex size-10 items-center justify-center rounded-full p-2 drop-shadow-[0_0_4px_rgba(0,0,0,0.25)]">
          {/* <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 1C11.4477 1 11 1.44772 11 2V11C11 11.5523 11.4477 12 12 12C12.5523 12 13 11.5523 13 11V2C13 1.44772 12.5523 1 12 1Z"
              fill="black"
            />
            <path
              d="M9 11C9 13.2091 10.7909 15 13 15C15.2091 15 17 13.2091 17 11"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 18V22"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M8 22H16"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg> */}
        </div>
      </motion.div>
    </div>
  );
};

export default AudioVisualizerOrganic;
