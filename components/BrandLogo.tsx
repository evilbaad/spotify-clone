import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

interface BrandLogoProps {
  size?: number;
  color?: string;
  markColor?: string;
}

// A green circular sound-wave mark — three nested curved arcs inside
// a filled circle. Recognizable music-app design language, rendered
// with vector paths so it scales crisply at any size.
export default function BrandLogo({
  size = 120,
  color = '#1DB954',
  markColor = '#000',
}: BrandLogoProps) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 168 168">
      <Circle cx="84" cy="84" r="84" fill={color} />
      {/* Outer arc — widest */}
      <Path
        d="M36 108c30-18 66-18 96 0"
        stroke={markColor}
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      {/* Middle arc */}
      <Path
        d="M44 86c24-14 56-14 80 0"
        stroke={markColor}
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
      {/* Inner arc — smallest */}
      <Path
        d="M52 66c18-10 46-10 64 0"
        stroke={markColor}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
