import { DynamicsAction } from '#types/global';

export type FeaturedActionTone = 'oxblood' | 'claret' | 'garnet';

export interface FeaturedActionPalette {
  background: string;
  hoverBackground: string;
  border: string;
  text: string;
  icon: string;
  shadow: string;
}

const FEATURED_ACTION_PALETTES: Record<
  FeaturedActionTone,
  Record<'light' | 'dark', FeaturedActionPalette>
> = {
  oxblood: {
    light: {
      background: '#7a1f2b',
      hoverBackground: '#5a0f19',
      border: '#5a0f19',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: '0 12px 20px rgba(122, 31, 43, 0.24)',
    },
    dark: {
      background: '#8f2333',
      hoverBackground: '#a13c4d',
      border: '#d98b98',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: '0 12px 24px rgba(0, 0, 0, 0.32)',
    },
  },
  claret: {
    light: {
      background: '#8f2333',
      hoverBackground: '#7a1f2b',
      border: '#7a1f2b',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: 'none',
    },
    dark: {
      background: '#8f2333',
      hoverBackground: '#7a1f2b',
      border: '#7a1f2b',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: 'none',
    },
  },
  garnet: {
    light: {
      background: '#b55263',
      hoverBackground: '#8f2333',
      border: '#8f2333',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: '0 12px 20px rgba(181, 82, 99, 0.24)',
    },
    dark: {
      background: '#c46b7a',
      hoverBackground: '#d98b98',
      border: '#ffd8de',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: '0 12px 24px rgba(0, 0, 0, 0.32)',
    },
  },
};

export const FEATURED_FORM_ACTION_TONES: Partial<Record<DynamicsAction, FeaturedActionTone>> = {
  'form:show-logical-names': 'claret',
  'form:all-fields': 'claret',
  'form:god-mode': 'claret',
};

export const getFeaturedActionTone = (actionId: DynamicsAction): FeaturedActionTone | undefined =>
  FEATURED_FORM_ACTION_TONES[actionId];

export const isFeaturedAction = (actionId: DynamicsAction): boolean =>
  getFeaturedActionTone(actionId) !== undefined;

export const getFeaturedActionPalette = (
  tone: FeaturedActionTone,
  mode: 'light' | 'dark'
): FeaturedActionPalette => FEATURED_ACTION_PALETTES[tone][mode];
