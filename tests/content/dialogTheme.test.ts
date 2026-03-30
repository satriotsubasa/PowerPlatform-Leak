/// <reference types="node" />

import { readFileSync } from 'fs';
import { join } from 'path';

import { POWERPLATFORM_LEAK_DIALOG_THEME } from '../../src/content/modules/dialog-theme';

describe('PowerPlatform-Leak dialog theme tokens', () => {
  it('exports the maroon Material 3 container tokens for dialog chrome', () => {
    const theme = POWERPLATFORM_LEAK_DIALOG_THEME as Record<string, string>;

    expect(theme.surfaceContainer).toBe('#fff8f7');
    expect(theme.surfaceContainerHigh).toBe('#f8ecea');
    expect(theme.surfaceContainerHighest).toBe('#f1e1de');
    expect(theme.primaryContainer).toBe('#8f2333');
    expect(theme.primaryContainerHover).toBe('#5a0f19');
    expect(theme.outlineVariant).toBe('#d8c2bf');
  });

  it('uses the redesigned token names in the content dialog sources', () => {
    const dialogThemeSource = readFileSync(
      join(process.cwd(), 'src', 'content', 'modules', 'dialog-theme.ts'),
      'utf8'
    );
    const tableDialogSource = readFileSync(
      join(process.cwd(), 'src', 'content', 'modules', 'table-dialog.ts'),
      'utf8'
    );

    expect(dialogThemeSource).toContain('surfaceContainer');
    expect(tableDialogSource).toContain('POWERPLATFORM_LEAK_DIALOG_THEME.surfaceContainer');
    expect(tableDialogSource).toContain('options.maxWidth');
    expect(tableDialogSource).toContain('options.maxHeight');
  });
});
