import React from 'react';
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import 'material-symbols/outlined.css';

export interface MaterialSymbolIconProps {
  sx?: SxProps<Theme>;
  filled?: boolean;
  weight?: number;
  grade?: number;
  opticalSize?: number;
  titleAccess?: string;
  className?: string;
  fontSize?: 'inherit' | 'small' | 'medium' | 'large' | number | string;
  color?: string;
}

interface BaseMaterialSymbolIconProps extends MaterialSymbolIconProps {
  symbol: string;
}

const MATERIAL_SYMBOL_STYLE_ID = 'powerplatform-leak-material-symbols-outlined';

const getMaterialSymbolsFontUrl = () => {
  if (typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
    return chrome.runtime.getURL('material-symbols-outlined.woff2');
  }

  return 'material-symbols-outlined.woff2';
};

const ensureMaterialSymbolsStyle = () => {
  if (typeof document === 'undefined') {
    return;
  }

  if (document.getElementById(MATERIAL_SYMBOL_STYLE_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = MATERIAL_SYMBOL_STYLE_ID;
  style.textContent = `
    @font-face {
      font-family: "Material Symbols Outlined";
      font-style: normal;
      font-weight: 100 700;
      font-display: block;
      src: url("${getMaterialSymbolsFontUrl()}") format("woff2");
    }

    .material-symbols-outlined {
      font-family: "Material Symbols Outlined";
      font-weight: 400;
      font-style: normal;
      font-size: 24px;
      line-height: 1;
      letter-spacing: normal;
      text-transform: none;
      display: inline-block;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: "liga";
    }
  `;

  document.head.appendChild(style);
};

export const MaterialSymbolIcon = React.forwardRef<HTMLSpanElement, BaseMaterialSymbolIconProps>(
  (
    {
      symbol,
      sx,
      filled = false,
      weight = 400,
      grade = 0,
      opticalSize = 24,
      titleAccess,
      className,
      fontSize = 'medium',
      color,
    },
    ref
  ) => {
    React.useEffect(() => {
      ensureMaterialSymbolsStyle();
    }, []);

    const resolvedFontSize =
      fontSize === 'inherit'
        ? 'inherit'
        : fontSize === 'small'
          ? '1.25rem'
          : fontSize === 'large'
            ? '2.1875rem'
            : fontSize === 'medium'
              ? '1.5rem'
              : fontSize;

    const mergedSx: SxProps<Theme>[] = [
      {
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' ${grade}, 'opsz' ${opticalSize}`,
        fontSize: resolvedFontSize,
        lineHeight: 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        letterSpacing: 'normal',
        textTransform: 'none',
        whiteSpace: 'nowrap',
        direction: 'ltr',
        color,
      },
    ];

    if (Array.isArray(sx)) {
      mergedSx.push(...sx.filter(Boolean));
    } else if (sx) {
      mergedSx.push(sx);
    }

    const resolvedSx = mergedSx as unknown as SxProps<Theme>;

    return (
      <Box
        ref={ref}
        component='span'
        className={className ?? 'material-symbols-outlined'}
        aria-hidden={titleAccess ? undefined : true}
        aria-label={titleAccess}
        role={titleAccess ? 'img' : undefined}
        sx={resolvedSx}
      >
        {symbol}
      </Box>
    );
  }
);

MaterialSymbolIcon.displayName = 'MaterialSymbolIcon';

export const createMaterialSymbolIcon = (
  symbol: string,
  defaults?: Omit<BaseMaterialSymbolIconProps, 'symbol'>
): React.ComponentType<MaterialSymbolIconProps> => {
  const MaterialSymbolComponent: React.FC<MaterialSymbolIconProps> = props => (
    <MaterialSymbolIcon symbol={symbol} {...defaults} {...props} />
  );

  MaterialSymbolComponent.displayName = `MaterialSymbol(${symbol})`;

  return MaterialSymbolComponent;
};
