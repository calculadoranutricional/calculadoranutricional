export type SocialNetworkId = 'youtube' | 'tiktok' | 'facebook' | 'instagram';

export interface SocialLinkItem {
  readonly id: SocialNetworkId;
  readonly nombre: string;
  readonly ariaLabel: string;
  readonly url: string | null;
}

export const SOCIAL_LINKS_LEFT: readonly SocialLinkItem[] = [
  {
    id: 'youtube',
    nombre: 'YouTube',
    ariaLabel: 'YouTube',
    url: null,
  },
  {
    id: 'tiktok',
    nombre: 'TikTok',
    ariaLabel: 'TikTok',
    url: null,
  },
];

export const SOCIAL_LINKS_RIGHT: readonly SocialLinkItem[] = [
  {
    id: 'facebook',
    nombre: 'Facebook',
    ariaLabel: 'Facebook',
    url: null,
  },
  {
    id: 'instagram',
    nombre: 'Instagram',
    ariaLabel: 'Instagram',
    url: null,
  },
];

export const ALL_SOCIAL_LINKS: readonly SocialLinkItem[] = [
  ...SOCIAL_LINKS_LEFT,
  ...SOCIAL_LINKS_RIGHT,
];

/**
 * Validates that a configured social profile URL is a safe https:// link.
 * Returns null when empty, invalid, or using a disallowed scheme.
 */
export function getSafeSocialUrl(url: string | null | undefined): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (!parsed.hostname) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function getPendingSocialToastMessage(item: SocialLinkItem): string {
  return `Próximamente: enlace de ${item.nombre}`;
}

export const GEMINI_LIVE_ENABLED = false;
export const GEMINI_LIVE_DISABLED_TOAST = 'Gemini Live está momentáneamente desactivado';

