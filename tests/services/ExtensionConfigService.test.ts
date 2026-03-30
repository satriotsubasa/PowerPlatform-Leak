import { ExtensionConfigService } from '#services/ExtensionConfigService';

describe('ExtensionConfigService display mode presets', () => {
  it('keeps impersonation enabled in simple mode', () => {
    const modeConfigs = ExtensionConfigService.getDisplayModeConfigs();

    expect(modeConfigs.simple?.showImpersonation).toBe(true);
  });
});
