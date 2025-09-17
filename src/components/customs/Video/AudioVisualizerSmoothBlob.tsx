/* eslint-disable consistent-return */
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef, useState } from 'react';
import { Blob } from 'react-interactive-blob';

interface Props {
  classname?: string;
}

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

const AudioVisualizerSmoothBlob = ({ classname }: Props) => {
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

  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const dataArrayRef = useRef<Uint8Array>();

  const analyzeAudio = () => {
    if (!analyserRef.current || !dataArrayRef.current) return;

    analyserRef.current.getByteFrequencyData(dataArrayRef.current);

    // Calculate average audio level across all frequencies
    const dataArray = dataArrayRef.current;
    const { length } = dataArray;

    let sum = 0;
    for (let i = 0; i < length; i += 1) {
      sum += dataArray[i];
    }

    // Normalize to 0-1 range and apply scaling for better visual effect
    const average = sum / length;
    const normalized = Math.min(average / 255, 1);
    const scaled = normalized ** 0.5 * 1.5; // Enhance sensitivity for blob animation

    setAudioLevel(Math.min(scaled, 1));

    // Continue animation if playing
    if (isVideoPlaying) {
      animationFrameRef.current = requestAnimationFrame(analyzeAudio);
    }
  };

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

      // Connect source to analyser (but keep the direct connection to destination)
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

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Only disconnect our analyser, not the global source
    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch (error) {
        // Error disconnecting analyser - continue cleanup
      }
    }

    // Reset only our local references, keep global ones intact
    audioContextRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
    dataArrayRef.current = undefined;
    setIsInitialized(false);
  };

  // Initialize audio analysis when player is ready (regardless of play state)
  useEffect(() => {
    if (videoJSPlayerRef && !isInitialized) {
      // Small delay to ensure media element is ready
      const timer = setTimeout(() => {
        initializeAudioAnalysis();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [videoJSPlayerRef, isInitialized]);

  // Handle play/pause state changes
  useEffect(() => {
    if (isVideoPlaying && isInitialized && analyserRef.current) {
      // Resume audio context if suspended
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      analyzeAudio();
    } else {
      // Cancel animation when paused
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Gradually fade out the audio level when paused
      if (!isVideoPlaying) {
        setAudioLevel((prev) => prev * 0.95);
      }
    }
  }, [isVideoPlaying, isInitialized]);

  // Handle audio context reset when entering/exiting PiP
  useEffect(() => {
    if (resetAudioContext) {
      // Only cleanup our local analyser, not the global audio context
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch (error) {
          // Continue cleanup
        }
      }

      // Reset local state
      analyserRef.current = null;
      setIsInitialized(false);
      setResetAudioContext(false);
      // Reinitialize after a short delay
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
    return cleanup;
  }, []);

  // Calculate dynamic blob properties based on audio level
  const baseSensitivity = 0.5;
  const baseRadius = 128;
  const baseElasticity = 0.001;
  const baseSpeed = 0.5;

  // Scale properties based on audio level (0-1)
  const dynamicSensitivity = baseSensitivity + audioLevel * 2; // 0.5 to 2.5
  const dynamicRadius = baseRadius + audioLevel * 50; // 128 to 178
  const dynamicElasticity = baseElasticity + audioLevel * 0.01; // 0.001 to 0.011
  const dynamicSpeed = baseSpeed + audioLevel * 1; // 0.5 to 1.5

  return (
    <div className={cn('h-full w-full', classname)}>
      <Blob
        acceleration={-0.920947311379238}
        color="#2f4acf"
        elasticity={dynamicElasticity}
        friction={0.0095}
        height={601}
        points={32}
        radial={0.1}
        radius={dynamicRadius}
        sensitivity={dynamicSensitivity}
        smoothing
        speed={dynamicSpeed}
        markers={false}
      />
    </div>
  );
};

export default AudioVisualizerSmoothBlob;
