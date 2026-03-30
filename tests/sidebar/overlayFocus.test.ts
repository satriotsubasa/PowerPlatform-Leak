import { prepareOverlayAnchor } from '../../src/sidebar/utils/overlayFocus';

describe('prepareOverlayAnchor', () => {
  it('blurs the trigger before returning it as the overlay anchor', () => {
    const trigger = {
      blur: jest.fn(),
    } as unknown as HTMLButtonElement;

    const anchor = prepareOverlayAnchor(trigger);

    expect(anchor).toBe(trigger);
    expect(trigger.blur).toHaveBeenCalledTimes(1);
  });
});
