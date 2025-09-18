/* eslint-disable consistent-return */
// /* eslint-disable consistent-return */
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef, useState } from 'react';

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  size: number;
  color: {
    r: number;
    g: number;
    b: number;
  };
  life: number;
  maxLife: number;
}

const AudioVisualizerCircular = () => {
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
  const waveformDataRef = useRef<Uint8Array>();
  const frequencyDataRef = useRef<Uint8Array>();
  const particlesRef = useRef<Particle[]>([]);

  // Particle system with larger spawn area
  const createParticle = (centerX: number, centerY: number): Particle => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 200 + Math.random() * 80; // Increased from 120 + 50
    const x = centerX + Math.cos(angle) * distance;
    const y = centerY + Math.sin(angle) * distance;

    const speed = 0.8 + Math.random() * 2.0; // Increased speed
    const particleAngle = Math.random() * Math.PI * 2;

    return {
      x,
      y,
      vx: Math.cos(particleAngle) * speed,
      vy: Math.sin(particleAngle) * speed,
      ax: (Math.random() - 0.5) * 0.015, // Slightly increased acceleration
      ay: (Math.random() - 0.5) * 0.015,
      size: 3 + Math.random() * 5, // Increased from 2 + 3
      color: {
        r: 224 + Math.random() * 31, // Red channel: 224-255 (matching frequency bars)
        g: 80 + Math.random() * 35, // Green channel: 80-115
        b: 68 + Math.random() * 32, // Blue channel: 68-100
      },
      life: 1.0,
      maxLife: 80 + Math.random() * 160, // Increased lifespan
    };
  };

  const updateParticles = (centerX: number, centerY: number, amp: number) => {
    const particles = particlesRef.current;

    // Add new particles based on amplitude
    if (amp > 100 && particles.length < 250) {
      // Increased max particles
      particles.push(createParticle(centerX, centerY));
    }

    // Update existing particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];

      // Update velocity and position
      particle.vx += particle.ax;
      particle.vy += particle.ay;
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Apply slight attraction to center when amplitude is high
      if (amp > 150) {
        const dx = centerX - particle.x;
        const dy = centerY - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 0) {
          particle.vx += (dx / distance) * 0.08; // Increased attraction
          particle.vy += (dy / distance) * 0.08;
        }
      }

      // Update life
      particle.life -= 1 / particle.maxLife;

      // Remove dead particles or those outside bounds (larger bounds)
      if (
        particle.life <= 0 ||
        particle.x < -100 ||
        particle.x > canvasRef.current!.width + 100 ||
        particle.y < -100 ||
        particle.y > canvasRef.current!.height + 100
      ) {
        particles.splice(i, 1);
      }
    }
  };

  const drawParticles = (ctx: CanvasRenderingContext2D) => {
    const particles = particlesRef.current;

    particles.forEach((particle) => {
      const alpha = particle.life * 0.8;
      ctx.fillStyle = `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(
        particle.x,
        particle.y,
        particle.size * particle.life,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });
  };

  const draw = () => {
    if (
      !canvasRef.current ||
      !analyserRef.current ||
      !waveformDataRef.current ||
      !frequencyDataRef.current
    )
      return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const centerX = width / 2;
    const centerY = height / 2;

    // Get audio data
    if (waveformDataRef.current && frequencyDataRef.current) {
      analyserRef.current.getByteTimeDomainData(waveformDataRef.current as any);
      analyserRef.current.getByteFrequencyData(frequencyDataRef.current as any);
    }

    // Calculate amplitude for effects
    const amp =
      frequencyDataRef.current.slice(0, 50).reduce((sum, val) => sum + val, 0) /
      50;

    // Clear canvas with transparent background
    ctx.clearRect(0, 0, width, height);

    // Add screen shake effect for high amplitude (increased shake)
    if (amp > 180) {
      ctx.save();
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    // Draw circular waveform (larger radius)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3; // Increased line width
    ctx.fillStyle = 'transparent';

    // Draw two circular waveforms (mirrored) with larger radius
    for (let mirror = -1; mirror <= 1; mirror += 2) {
      ctx.beginPath();

      for (let angle = 0; angle <= Math.PI; angle += 0.01) {
        const index = Math.floor(
          (angle / Math.PI) * (waveformDataRef.current.length - 1),
        );
        const amplitude = (waveformDataRef.current[index] - 128) / 128.0;
        const radius = 140 + amplitude * 160; // Increased from 80 + 100

        const x = centerX + radius * Math.sin(angle) * mirror;
        const y = centerY + radius * Math.cos(angle);

        if (angle === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
    }

    // Draw frequency bars in circular pattern (larger)
    const numBars = 128;
    const barData = frequencyDataRef.current.slice(0, numBars);

    ctx.strokeStyle = '#e05044';
    ctx.lineWidth = 2.5; // Increased line width

    for (let i = 0; i < numBars; i += 1) {
      const angle = (i / numBars) * Math.PI * 2;
      const barHeight = (barData[i] / 255.0) * 120; // Increased from 80
      const innerRadius = 150; // Increased from 90
      const outerRadius = innerRadius + barHeight;

      const x1 = centerX + Math.cos(angle) * innerRadius;
      const y1 = centerY + Math.sin(angle) * innerRadius;
      const x2 = centerX + Math.cos(angle) * outerRadius;
      const y2 = centerY + Math.sin(angle) * outerRadius;

      // Color gradient based on frequency
      const intensity = barData[i] / 255.0;
      const r = Math.floor(224 + intensity * 31);
      const g = Math.floor(80 + intensity * 35);
      const b = Math.floor(68 + intensity * 32);

      ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Update and draw particles
    updateParticles(centerX, centerY, amp);
    drawParticles(ctx);

    // Draw central circle (larger)
    ctx.strokeStyle = 'rgba(224, 80, 68, 0.6)';
    ctx.lineWidth = 3; // Increased line width
    ctx.beginPath();
    ctx.arc(centerX, centerY, 130, 0, Math.PI * 2); // Increased from 75
    ctx.stroke();

    // Restore context if screen shake was applied
    if (amp > 180) {
      ctx.restore();
    }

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

      // Connect source to analyser
      if (sourceRef.current && analyserRef.current) {
        sourceRef.current.connect(analyserRef.current);
      }

      // Initialize data arrays
      const bufferLength = analyserRef.current.frequencyBinCount;
      waveformDataRef.current = new Uint8Array(bufferLength);
      frequencyDataRef.current = new Uint8Array(bufferLength);

      setIsInitialized(true);

      // Start analysis if currently playing
      if (isVideoPlaying) {
        draw();
      }
    } catch (error) {
      // Audio analysis initialization failed - silently continue
      // eslint-disable-next-line no-console
      console.warn(
        'AudioVisualizerCircular: Failed to initialize audio analysis',
        error,
      );
    }
  };

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Clear particles
    particlesRef.current = [];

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
    waveformDataRef.current = undefined;
    frequencyDataRef.current = undefined;
    setIsInitialized(false);
  };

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
      draw();
    } else if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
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
    return cleanup;
  }, []);

  // Set canvas size when it's ready (much larger)
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = 1000; // Increased from 600
      canvasRef.current.height = 1000; // Increased from 600
    }
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        className="rounded-[50%]"
        style={{
          display: 'block',
          width: '80vmin',
          height: '80vmin',
          filter: 'blur(0.5px)',
          background: 'transparent',
        }}
      />
    </div>
  );
};

export default AudioVisualizerCircular;
