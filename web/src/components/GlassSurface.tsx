import type { HTMLAttributes } from 'react';
import { GlassCard } from '../vendor/liquid-glass/glass-card';
import type { GlassOptics } from '../vendor/liquid-glass/glass-layer';

const materials = {
  chrome: { tint: 0.51, darkTint: 0.58, blur: 6, refraction: 1.25 },
  hero: { tint: 0.29, darkTint: 0.36, blur: 3, refraction: 1.65 },
  panel: { tint: 0.69, darkTint: 0.72, blur: 5, refraction: 1.2 },
  card: { tint: 0.53, darkTint: 0.58, blur: 4, refraction: 1.4 },
} as const;

export function GlassSurface({ tone = 'panel', className = '', ...props }: HTMLAttributes<HTMLDivElement> & { tone?: keyof typeof materials }) {
  const { tint, darkTint, blur, refraction } = materials[tone];
  const optics: GlassOptics = {
    refraction, borderColor: '#ffffff', borderAlpha: 0.78, borderWidth: 1, outlineColor: '#536171', outlineAlpha: 0.22, outlineWidth: 0.8,
    dark: { tint: darkTint, tintColor: '#1a212b', borderColor: '#ffffff', borderAlpha: 0.34, outlineColor: '#000000', outlineAlpha: 0.45 },
  };
  return <GlassCard {...props} tint={tint} blur={blur} optics={optics} className={`glass-surface glass-${tone} rounded-[var(--surface-radius)] ${className}`} />;
}
