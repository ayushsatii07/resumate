import { useEffect, useRef, useState } from 'react';
import type { CVData } from '../../types';
import { A4_HEIGHT, A4_WIDTH, CVPreview } from './CVPreview';

interface ScaledCVPreviewProps {
  cv: CVData;
  className?: string;
  zoom?: number;
  clip?: boolean;
}

/**
 * Shows a full A4 CV scaled to the width of its container.
 * Use `clip` to show a fixed 3:4 thumbnail.
 */
export function ScaledCVPreview({ cv, className = '', zoom = 1, clip = false }: ScaledCVPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const updateWidth = () => setContainerWidth(container.clientWidth);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const updateHeight = () => setContentHeight(inner.scrollHeight || A4_HEIGHT);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [cv]);

  const scale = containerWidth > 0 ? (containerWidth / A4_WIDTH) * zoom : 0;

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden ${clip ? 'aspect-[210/297]' : ''} ${className}`}
      style={clip ? undefined : { height: Math.max(1, contentHeight * scale) }}
    >
      <div
        ref={innerRef}
        aria-hidden="true"
        className="absolute left-0 top-0 origin-top-left pointer-events-none select-none"
        style={{
          width: A4_WIDTH,
          transform: `scale(${scale})`,
          visibility: scale > 0 ? 'visible' : 'hidden',
        }}
      >
        <CVPreview cv={cv} />
      </div>
    </div>
  );
}
