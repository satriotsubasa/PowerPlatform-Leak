/** @jest-environment jsdom */

import { RequestLoadingOverlay } from '../../src/content/modules/request-loading-overlay';

describe('RequestLoadingOverlay', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows a themed page overlay only after the delay elapses', async () => {
    const overlay = new RequestLoadingOverlay(200);
    const finish = overlay.track('req-1', 'diagnostics:view-plugin-trace-logs');

    expect(document.getElementById('levelup-page-loading-overlay')).toBeNull();

    await jest.advanceTimersByTimeAsync(199);
    expect(document.getElementById('levelup-page-loading-overlay')).toBeNull();

    await jest.advanceTimersByTimeAsync(1);

    const element = document.getElementById('levelup-page-loading-overlay');
    expect(element).not.toBeNull();
    expect(element?.getAttribute('data-visible')).toBe('true');
    expect(element?.textContent).toContain('Loading plug-in trace logs');

    finish();
    expect(element?.getAttribute('data-visible')).toBe('false');
  });

  it('never shows the overlay when the request finishes before the delay', async () => {
    const overlay = new RequestLoadingOverlay(200);
    const finish = overlay.track('req-2', 'diagnostics:view-flow-runs');

    finish();
    await jest.advanceTimersByTimeAsync(250);

    expect(document.getElementById('levelup-page-loading-overlay')).toBeNull();
  });

  it('keeps the overlay visible for long-running requests until finish is called', async () => {
    const overlay = new RequestLoadingOverlay(200);
    const finish = overlay.track('req-3', 'diagnostics:view-true-record-count');

    await jest.advanceTimersByTimeAsync(250);

    const element = document.getElementById('levelup-page-loading-overlay');
    expect(element?.getAttribute('data-visible')).toBe('true');

    await jest.advanceTimersByTimeAsync(5 * 60 * 1000);
    expect(element?.getAttribute('data-visible')).toBe('true');

    finish();
    expect(element?.getAttribute('data-visible')).toBe('false');
  });
});
