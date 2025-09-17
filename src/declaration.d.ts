declare module 'react-interactive-blob' {
  import { CSSProperties } from 'react';

  export interface BlobProps {
    acceleration?: number;
    color?: string;
    elasticity?: number;
    friction?: number;
    height?: number;
    points?: number;
    radial?: number;
    radius?: number;
    sensitivity?: number;
    smoothing?: boolean;
    speed?: number;
    width?: number;
    className?: string;
    style?: CSSProperties;
    markers?: boolean;
    showMousePosition?: boolean;
  }

  export const Blob: React.ComponentType<BlobProps>;
}
