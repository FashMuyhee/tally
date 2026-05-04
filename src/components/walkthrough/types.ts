export interface SpotlightRegion {
  /** Fraction of screen height from the top (0–1) */
  top: number;
  /** Fraction of screen width from the left (0–1) */
  left: number;
  /** Fraction of screen width (0–1) */
  width: number;
  /** Fraction of screen height (0–1) */
  height: number;
  radius?: number;
}

export interface WalkthroughStep {
  id: string;
  title: string;
  description: string;
  /** Emoji shown in the card header */
  emoji: string;
  /** null → full-screen overlay with centred card (intro / outro) */
  spotlight: SpotlightRegion | null;
  /** Card placement relative to the spotlight */
  tooltipPosition: 'top' | 'bottom' | 'center';
  /** Route to navigate to before showing this step */
  tab: string | null;
}
