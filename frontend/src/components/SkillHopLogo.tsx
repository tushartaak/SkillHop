import React from 'react';
import Image from 'next/image';

interface SkillHopLogoProps {
  className?: string;
  priority?: boolean;
  variant?: 'default' | 'icon';
  width?: number;
  height?: number;
}

/**
 * SkillHop Official Brand Logo Component
 * - 'default': Full official logo image containing emblem, wordmark, and tagline
 * - 'icon': Square emblem extracted from the official logo for compact/favicon contexts
 */
export function SkillHopLogo({
  className = 'h-9 sm:h-10 w-auto',
  priority = true,
  variant = 'default',
  width,
  height,
}: SkillHopLogoProps) {
  const defaultSize = variant === 'icon' ? 36 : 40;
  const w = width ?? defaultSize;
  const h = height ?? defaultSize;

  if (variant === 'icon') {
    return (
      <Image
        src="/icons/skillhop-emblem.png"
        alt="SkillHop"
        width={w}
        height={h}
        priority={priority}
        className={`object-contain shrink-0 ${className}`}
      />
    );
  }

  return (
    <Image
      src="/skillhop-logo.png"
      alt="SkillHop"
      width={w}
      height={h}
      priority={priority}
      className={`object-contain shrink-0 ${className}`}
    />
  );
}

export default SkillHopLogo;
