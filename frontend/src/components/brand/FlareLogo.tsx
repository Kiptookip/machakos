/**
 * Flare HEALTH mark and wordmark: the Flare spark plus "Flare" in a heavy sans and a small
 * letterspaced "HEALTH" - the same construction as the Flare CRM wordmark.
 */
import { BRAND, FLARE_MARK_PATH } from '@/lib/brand';

export function FlareMark({ size = 24, color = BRAND.color, title = BRAND.name }: {
  size?: number | string;
  color?: string;
  title?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={title} style={{ flexShrink: 0, display: 'block' }}>
      <path d={FLARE_MARK_PATH} fill={color} />
    </svg>
  );
}

/** `size` is the font size of "Flare" in px; everything else scales with it. */
export function FlareWordmark({ size = 22, color = 'var(--ink)', subColor = 'var(--muted)' }: {
  size?: number;
  color?: string;
  subColor?: string;
}) {
  return (
    <span
      aria-label={BRAND.name}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4em', lineHeight: 1, userSelect: 'none', fontSize: size }}
    >
      <FlareMark size="1.1em" title="" />
      <span style={{ fontWeight: 800, letterSpacing: '-0.03em', color }}>Flare</span>
      <span style={{ fontWeight: 600, letterSpacing: '0.22em', fontSize: '0.5em', color: subColor, marginTop: '0.15em' }}>HEALTH</span>
    </span>
  );
}
