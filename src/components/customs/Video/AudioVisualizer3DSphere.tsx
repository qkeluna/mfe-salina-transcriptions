// SOLID SPHERE

/* eslint-disable consistent-return */
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef, useState } from 'react';
import { createNoise3D } from 'simplex-noise';
import * as THREE from 'three';

interface AudioVisualizer3DProps {
  className?: string;
}

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

const AudioVisualizer3D = ({ className }: AudioVisualizer3DProps) => {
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

  // Three.js refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sphereRef = useRef<THREE.Mesh | null>(null);
  const originalVerticesRef = useRef<THREE.Vector3[]>([]);

  // Utility functions from the original code
  const fractionate = (val: number, minVal: number, maxVal: number): number => {
    return (val - minVal) / (maxVal - minVal);
  };

  const modulate = (
    val: number,
    minVal: number,
    maxVal: number,
    outMin: number,
    outMax: number,
  ): number => {
    const fr = fractionate(val, minVal, maxVal);
    const delta = outMax - outMin;
    return outMin + fr * delta;
  };

  const max = (arr: Uint8Array): number => {
    return Math.max(...Array.from(arr));
  };

  const avg = (arr: Uint8Array): number => {
    const sum = Array.from(arr).reduce((acc, val) => acc + val, 0);
    return sum / arr.length;
  };

  // Create the 3D noise function using SimplexNoise
  const noise3D = createNoise3D();

  const makeRoughBall = (mesh: THREE.Mesh, bassFr: number, treFr: number) => {
    if (!mesh.geometry.isBufferGeometry) return;

    const geometry = mesh.geometry as THREE.BufferGeometry;
    const positionAttribute = geometry.getAttribute('position');

    if (!positionAttribute) return;

    const positions = positionAttribute.array as Float32Array;
    const originalVertices = originalVerticesRef.current;

    for (let i = 0; i < originalVertices.length; i += 1) {
      // Get the original vertex
      const originalVertex = originalVertices[i];

      // Create a working copy
      const vertex = originalVertex.clone();

      // Parameters adjusted for bigger geometry
      const offset = 20; // mesh.geometry.parameters.radius equivalent
      const amp = 7;
      const time = window.performance.now();
      const rf = 0.00001;

      // Normalize the vertex (like the original)
      vertex.normalize();

      // Apply the exact distance calculation from inspiration
      const distance =
        offset +
        bassFr +
        noise3D(
          vertex.x + time * rf * 7,
          vertex.y + time * rf * 8,
          vertex.z + time * rf * 9,
        ) *
          amp *
          treFr;

      // Scale the normalized vertex by the distance
      vertex.multiplyScalar(distance);

      // Update positions array
      positions[i * 3] = vertex.x;
      positions[i * 3 + 1] = vertex.y;
      positions[i * 3 + 2] = vertex.z;
    }

    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();
  };

  const initializeThreeJS = () => {
    if (!canvasRef.current || sceneRef.current) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      canvasRef.current.clientWidth / canvasRef.current.clientHeight,
      0.1,
      1000,
    );
    camera.position.z = 100;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(
      canvasRef.current.clientWidth,
      canvasRef.current.clientHeight,
    );
    renderer.setClearColor(0x000000, 0); // Transparent background
    rendererRef.current = renderer;

    // Create a bigger solid sphere for better visibility
    const geometry = new THREE.IcosahedronGeometry(20, 4);
    const material = new THREE.MeshLambertMaterial({
      color: '#E05044',
      wireframe: false, // Solid shape, no wireframe lines
    });
    const sphere = new THREE.Mesh(geometry, material);

    // Store original vertices for morphing
    const positionAttribute = geometry.getAttribute('position');
    const positions = positionAttribute.array as Float32Array;
    const originalVertices: THREE.Vector3[] = [];

    for (let i = 0; i < positions.length; i += 3) {
      originalVertices.push(
        new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]),
      );
    }
    originalVerticesRef.current = originalVertices;

    sphereRef.current = sphere;
    scene.add(sphere);

    // Lighting
    const light = new THREE.DirectionalLight('#ffffff', 0.8);
    light.position.set(0, 50, 100);
    scene.add(light);

    // Handle window resize
    const handleResize = () => {
      if (!canvasRef.current || !camera || !renderer) return;

      camera.aspect =
        canvasRef.current.clientWidth / canvasRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(
        canvasRef.current.clientWidth,
        canvasRef.current.clientHeight,
      );
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  };

  const render3D = () => {
    if (
      !analyserRef.current ||
      !dataArrayRef.current ||
      !sphereRef.current ||
      !rendererRef.current ||
      !sceneRef.current ||
      !cameraRef.current
    )
      return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    analyserRef.current.getByteFrequencyData(dataArrayRef.current as any);

    const dataArray = dataArrayRef.current;
    const lowerHalfArray = dataArray.slice(
      0,
      Math.floor(dataArray.length / 2) - 1,
    );
    const upperHalfArray = dataArray.slice(
      Math.floor(dataArray.length / 2) - 1,
      dataArray.length - 1,
    );

    const lowerMax = max(lowerHalfArray);
    const upperAvg = avg(upperHalfArray);

    const lowerMaxFr = lowerMax / lowerHalfArray.length;
    const upperAvgFr = upperAvg / upperHalfArray.length;

    // Rotate the sphere
    sphereRef.current.rotation.x += 0.001;
    sphereRef.current.rotation.y += 0.003;
    sphereRef.current.rotation.z += 0.005;

    // Apply the morphing using the exact inspiration logic
    makeRoughBall(
      sphereRef.current,
      modulate(lowerMaxFr ** 0.8, 0, 1, 0, 8),
      modulate(upperAvgFr, 0, 1, 0, 4),
    );

    // Render the scene
    rendererRef.current.render(sceneRef.current, cameraRef.current);

    // Continue animation if playing
    if (isVideoPlaying) {
      animationFrameRef.current = requestAnimationFrame(render3D);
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
      analyserRef.current.fftSize = 512; // Match the original code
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
        render3D();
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

    // Clean up Three.js resources
    if (rendererRef.current) {
      rendererRef.current.dispose();
      rendererRef.current = null;
    }

    if (sphereRef.current) {
      if (sphereRef.current.geometry) {
        sphereRef.current.geometry.dispose();
      }
      if (sphereRef.current.material) {
        if (Array.isArray(sphereRef.current.material)) {
          sphereRef.current.material.forEach((mat) => mat.dispose());
        } else {
          sphereRef.current.material.dispose();
        }
      }
      sphereRef.current = null;
    }

    sceneRef.current = null;
    cameraRef.current = null;
    originalVerticesRef.current = [];

    // Reset only our local references, keep global ones intact
    audioContextRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
    dataArrayRef.current = undefined;
    setIsInitialized(false);
  };

  // Initialize Three.js scene
  useEffect(() => {
    const cleanupThreeJS = initializeThreeJS();
    return cleanupThreeJS;
  }, []);

  // Initialize audio analysis when player is ready
  useEffect(() => {
    if (videoJSPlayerRef && !isInitialized && sceneRef.current) {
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
      render3D();
    } else if (animationFrameRef.current) {
      // Cancel animation when paused
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, [isVideoPlaying, isInitialized]);

  // Handle audio context reset when entering/exiting PiP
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
        if (videoJSPlayerRef && sceneRef.current) {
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

  return (
    <div
      className={cn(
        'pointer-events-none relative flex items-center justify-center',
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{
          width: '300px',
          height: '300px',
          maxWidth: '100%',
          maxHeight: '100%',
        }}
      />
    </div>
  );
};

export default AudioVisualizer3D;
