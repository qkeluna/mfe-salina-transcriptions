/* eslint-disable consistent-return */
// AudioVisualizerBlob.tsx
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

type Point = {
  x: number;
  y: number;
  angle: number;
  baseRadius: number;
  currentRadius: number;
  noiseOffset: number;
  audioSensitivity: number; // how much this point responds to audio
  phaseOffset: number; // for varied animation timing
};

interface AudioVisualizerBlobProps {
  size?: number;
  color?: string;
  points?: number;
  speed?: number;
  stroke?: string | null;
  minRadius?: number; // minimum blob size multiplier
  maxRadius?: number; // maximum blob size multiplier
  audioSensitivity?: number; // overall audio response strength
}

// Improved noise function with multiple octaves
function noise(t: number): number {
  return (
    Math.sin(t * 0.5) * 0.5 +
    Math.sin(t * 1.2) * 0.25 +
    Math.sin(t * 2.1) * 0.125 +
    Math.sin(t * 4.3) * 0.0625
  );
}

// Convert catmull-rom spline to cubic bezier with better smoothing
function catmullRom2bezier(points: { x: number; y: number }[]): string {
  if (points.length < 4) return '';

  const commands: string[] = [];
  const tension = 0.4; // Adjust for smoother curves

  for (let i = 0; i < points.length - 3; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const p2 = points[i + 2];
    const p3 = points[i + 3];

    // Calculate control points with tension
    const cp1x = p1.x + ((p2.x - p0.x) * tension) / 6;
    const cp1y = p1.y + ((p2.y - p0.y) * tension) / 6;
    const cp2x = p2.x - ((p3.x - p1.x) * tension) / 6;
    const cp2y = p2.y - ((p3.y - p1.y) * tension) / 6;

    if (i === 0) {
      commands.push(`M ${p1.x.toFixed(3)} ${p1.y.toFixed(3)}`);
    }

    commands.push(
      `C ${cp1x.toFixed(3)} ${cp1y.toFixed(3)}, ${cp2x.toFixed(3)} ${cp2y.toFixed(3)}, ${p2.x.toFixed(3)} ${p2.y.toFixed(3)}`,
    );
  }

  return `${commands.join(' ')} Z`;
}

const AudioVisualizerBlob = ({
  size = 300,
  color = '#D9D9D9',
  points = 8,
  speed = 1.2,
  stroke = null,
  minRadius = 0.7,
  maxRadius = 1.3,
  audioSensitivity = 1.5,
}: AudioVisualizerBlobProps) => {
  const { isVideoPlaying } = videoPlayerStore(['isVideoPlaying']);

  const [path, setPath] = useState('');
  const [audioData, setAudioData] = useState<number[]>([]);
  const ptsRef = useRef<Point[]>([]);
  const frameRef = useRef<number | null>(null);
  const timeRef = useRef(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array>();

  // Initialize points with individual characteristics
  useEffect(() => {
    const center = size / 2;
    const baseRadius = size * 0.35;
    const newPoints: Point[] = [];

    for (let i = 0; i < points; i += 1) {
      const angle = (i / points) * Math.PI * 2;
      newPoints.push({
        x: center,
        y: center,
        angle,
        baseRadius,
        currentRadius: baseRadius,
        noiseOffset: Math.random() * 1000,
        audioSensitivity: 0.7 + Math.random() * 0.6, // varied sensitivity per point
        phaseOffset: Math.random() * Math.PI * 2,
      });
    }
    ptsRef.current = newPoints;
  }, [points, size]);

  // Setup audio analyser with more frequency bins
  useEffect(() => {
    try {
      const ctx = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      const mediaEl = document.querySelector(
        'audio, video',
      ) as HTMLMediaElement;
      if (!mediaEl) return;

      const source = ctx.createMediaElementSource(mediaEl);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512; // More frequency data
      analyser.smoothingTimeConstant = 0.75;

      source.connect(analyser);
      source.connect(ctx.destination);

      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    } catch (error) {
      console.warn('Audio context setup failed:', error);
    }
  }, []);

  // Main animation loop
  useEffect(() => {
    if (!isVideoPlaying) return;

    const center = size / 2;

    function animate() {
      timeRef.current += 0.016 * speed;

      // Get audio frequency data
      let frequencyData: number[] = [];
      if (analyserRef.current && dataArrayRef.current) {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);

        // Split frequency data into bands for different points
        const bandSize = Math.floor(dataArrayRef.current.length / points);
        for (let i = 0; i < points; i += 1) {
          const start = i * bandSize;
          const end = Math.min(start + bandSize, dataArrayRef.current.length);
          let sum = 0;
          for (let j = start; j < end; j += 1) {
            sum += dataArrayRef.current[j];
          }
          const avg = sum / (end - start);
          frequencyData.push(Math.min(avg / 255, 1));
        }
        setAudioData(frequencyData);
      } else {
        frequencyData = new Array(points).fill(0);
      }

      const pts = ptsRef.current;
      const positions: { x: number; y: number }[] = [];

      // Update each point
      for (let i = 0; i < pts.length; i += 1) {
        const point = pts[i];
        const audioLevel = frequencyData[i] || 0;

        // Combine noise and audio for organic movement
        const noiseValue = noise(
          point.noiseOffset + timeRef.current + point.phaseOffset,
        );
        const audioInfluence =
          audioLevel ** 0.8 * point.audioSensitivity * audioSensitivity;

        // Calculate dynamic radius with limits
        const radiusMultiplier =
          minRadius +
          (maxRadius - minRadius) *
            (0.5 + noiseValue * 0.3 + audioInfluence * 0.7);

        point.currentRadius = point.baseRadius * radiusMultiplier;

        // Calculate position
        point.x = center + Math.cos(point.angle) * point.currentRadius;
        point.y = center + Math.sin(point.angle) * point.currentRadius;

        positions.push({ x: point.x, y: point.y });
      }

      // Create smooth closed curve
      const extendedPoints = [
        positions[positions.length - 1], // wrap around for smooth closure
        ...positions,
        positions[0],
        positions[1],
      ];

      const pathData = catmullRom2bezier(extendedPoints);
      setPath(pathData);

      frameRef.current = requestAnimationFrame(animate);
    }

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [
    size,
    speed,
    isVideoPlaying,
    points,
    minRadius,
    maxRadius,
    audioSensitivity,
  ]);

  // Calculate average audio level for additional effects
  const averageAudioLevel =
    audioData.length > 0
      ? audioData.reduce((sum, val) => sum + val, 0) / audioData.length
      : 0;

  return (
    <div className="flex items-center justify-center p-4">
      <motion.div
        whileHover={{ scale: 1.05 }}
        animate={{
          scale: 1 + averageAudioLevel * 0.1,
          filter: `blur(${averageAudioLevel * 2}px)`,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 20,
          scale: { duration: 0.1 },
          filter: { duration: 0.1 },
        }}
        className="rounded-3xl p-6"
        style={{
          background: 'transparent',
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="soft-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur
                stdDeviation={6 + averageAudioLevel * 8}
                result="blur"
              />
              <feBlend in="SourceGraphic" in2="blur" mode="normal" />
            </filter>

            <radialGradient id="blob-gradient" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor={color} stopOpacity="0.9" />
              <stop offset="70%" stopColor={color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={color} stopOpacity="0.3" />
            </radialGradient>
          </defs>

          {/* Soft background glow */}
          <path
            d={path}
            fill="url(#blob-gradient)"
            stroke="none"
            filter="url(#ultra-soft)"
            opacity={0.3 + averageAudioLevel * 0.2}
          />

          {/* Main blob */}
          <path
            d={path}
            fill={color}
            stroke={stroke || 'none'}
            strokeWidth={stroke ? 2 : 0}
            filter="url(#glow)"
            opacity={0.8 + averageAudioLevel * 0.2}
          />
        </svg>
      </motion.div>
    </div>
  );
};

export default AudioVisualizerBlob;
