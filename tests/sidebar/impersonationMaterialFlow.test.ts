/// <reference types="node" />

import { readFileSync } from 'fs';
import { join } from 'path';

const readSource = (...segments: string[]) =>
  readFileSync(join(process.cwd(), ...segments), 'utf8');

describe('impersonation Material flow contract', () => {
  it('keeps the impersonation state wiring inside a Material card shell', () => {
    const impersonationSource = readSource('src', 'sidebar', 'components', 'Impersonation.tsx');

    expect(impersonationSource).toMatch(/<Card\b/);
    expect(impersonationSource).toContain('<PrivilegeWarning');
    expect(impersonationSource).toContain('hasImpersonationPrivilege === false');
    expect(impersonationSource).toContain('<ImpersonationStatusBanner');
    expect(impersonationSource).toContain('onStopImpersonation={stopImpersonation}');
    expect(impersonationSource).toContain('<UserSearchInput');
    expect(impersonationSource).toContain('!isImpersonating');
  });

  it('keeps inactive, selected-user, active-banner, stop, and privilege-warning affordances visible', () => {
    const userSearchInputSource = readSource('src', 'sidebar', 'components', 'UserSearchInput.tsx');
    const statusBannerSource = readSource(
      'src',
      'sidebar',
      'components',
      'ImpersonationStatusBanner.tsx'
    );
    const privilegeWarningSource = readSource(
      'src',
      'sidebar',
      'components',
      'PrivilegeWarning.tsx'
    );

    expect(userSearchInputSource).toMatch(/label='Find a user'/);
    expect(userSearchInputSource).toContain('Search results update as you type');
    expect(userSearchInputSource).toContain('Ready to impersonate');
    expect(userSearchInputSource).toContain('Start impersonation');
    expect(statusBannerSource).toContain('Stop session');
    expect(statusBannerSource).toContain(
      'Impersonation is not a native Dynamics 365/Power Apps feature.'
    );
    expect(privilegeWarningSource).toContain('Act on Behalf of Another User');
    expect(privilegeWarningSource).toContain('Retry privilege check');
  });
});
