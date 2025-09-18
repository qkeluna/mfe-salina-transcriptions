/* eslint-disable consistent-return */
// AudioVisualizerBlob.tsx
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef, useState } from 'react';

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

const AudioVisualizerBlob = () => {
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

  const [isInitialized, setIsInitialized] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const dataArrayRef = useRef<Uint8Array>();
  const rotationRef = useRef(0);

  const draw = () => {
    if (!canvasRef.current || !analyserRef.current || !dataArrayRef.current)
      return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 4;
    const bars = Math.min(bufferLength, 360);
    const angleStep = (2 * Math.PI) / bars;

    // Rotate the visualization
    rotationRef.current += 0.003; // Animation speed
    if (rotationRef.current >= 2 * Math.PI) {
      rotationRef.current = 0;
    }

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotationRef.current);

    // Create gradient with red color variations
    const gradient = ctx.createRadialGradient(0, 0, radius, 0, 0, radius * 2);
    gradient.addColorStop(0, 'rgb(242, 115, 102)'); // Light red (0.950, 0.450, 0.400)
    gradient.addColorStop(0.5, 'rgb(224, 80, 68)'); // Base color (0.878, 0.314, 0.267)
    gradient.addColorStop(1, 'rgb(166, 51, 38)'); // Dark red (0.650, 0.200, 0.150)

    for (let i = 0; i < bars; i += 1) {
      const angle = i * angleStep;
      const magnitude = dataArray[i] / 255.0;
      const barHeight = magnitude * radius * 1.5;

      const x1 = Math.cos(angle) * radius;
      const y1 = Math.sin(angle) * radius;
      const x2 = Math.cos(angle) * (radius + barHeight);
      const y2 = Math.sin(angle) * (radius + barHeight);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();

    // Continue animation if playing
    if (isVideoPlaying) {
      animationFrameRef.current = requestAnimationFrame(draw);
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
      analyserRef.current.fftSize = 2048;
      analyserRef.current.smoothingTimeConstant = 0.8;
      analyserRef.current.minDecibels = -90;
      analyserRef.current.maxDecibels = -10;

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
        draw();
      }
    } catch (error) {
      // Audio analysis initialization failed - silently continue
      // eslint-disable-next-line no-console
      console.warn(
        'AudioVisualizerBlob: Failed to initialize audio analysis',
        error,
      );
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

  // Initialize audio analysis when player is ready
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
      draw();
    } else if (animationFrameRef.current) {
      // Cancel animation when paused
      cancelAnimationFrame(animationFrameRef.current);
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

  // Set canvas size when it's ready
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = 800;
      canvasRef.current.height = 800;
    }
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[50%] bg-transparent">
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: '100%',
          }}
        />
      </div>
    </div>
  );
};

export default AudioVisualizerBlob;
