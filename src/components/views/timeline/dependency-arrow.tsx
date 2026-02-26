'use client';

/**
 * SVG arrow placeholder for dependency visualization.
 * This is a minimal component that can be extended later
 * to show actual task dependencies with SVG arrows.
 */
interface DependencyArrowProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export function DependencyArrow({ fromX, fromY, toX, toY }: DependencyArrowProps) {
  // Minimal placeholder: draws an SVG path between two points
  const midX = (fromX + toX) / 2;

  return (
    <svg
      className="absolute top-0 left-0 pointer-events-none"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="8"
          markerHeight="6"
          refX="8"
          refY="3"
          orient="auto"
        >
          <polygon
            points="0 0, 8 3, 0 6"
            fill="currentColor"
            className="text-slate-400 dark:text-slate-500"
          />
        </marker>
      </defs>
      <path
        d={`M${fromX},${fromY} C${midX},${fromY} ${midX},${toY} ${toX},${toY}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="4 3"
        markerEnd="url(#arrowhead)"
        className="text-slate-400 dark:text-slate-500"
      />
    </svg>
  );
}
