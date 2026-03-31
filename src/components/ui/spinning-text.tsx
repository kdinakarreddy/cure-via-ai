"use client";

import { cn } from "@/lib/utils";
import React, { useMemo } from "react";

type SpinningTextProps = {
  text: string;
  radius?: number;
  textClassName?: string;
  speed?: number;
  direction?: "normal" | "reverse";
  className?: string;
};

const SpinningText: React.FC<SpinningTextProps> = ({
  text,
  radius = 37,
  textClassName = "text-[8px]",
  speed = 10,
  direction = "normal",
  className,
}) => {
  const pathId = useMemo(
    () => `circlePath-${Math.random().toString(36).substring(2, 9)}`,
    []
  );

  const size = radius * 2 + 20;

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className={cn("animate-spin", textClassName)}
        style={{
          animationDuration: `${speed}s`,
          animationDirection: direction,
          animationTimingFunction: "linear",
        }}
      >
        <defs>
          <path
            id={pathId}
            d={`M ${size / 2},${size / 2} m -${radius},0 a ${radius},${radius} 0 1,1 ${radius * 2},0 a ${radius},${radius} 0 1,1 -${radius * 2},0`}
            fill="none"
          />
        </defs>
        <text fill="currentColor">
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

export default SpinningText;
