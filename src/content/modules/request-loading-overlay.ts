import { DynamicsAction } from '#types/global';

const STYLE_ID = 'levelup-page-loading-overlay-style';
const OVERLAY_ID = 'levelup-page-loading-overlay';
const DEFAULT_DELAY_MS = 220;
const LOADING_THEME = {
  outline: '#e6d2cf',
  surfaceContainerLowest: '#ffffff',
  surfaceContainer: '#fff8f7',
  primaryContainer: '#8f2333',
  primaryContainerHover: '#5a0f19',
  textPrimary: '#2f171b',
  textSecondary: '#7c5a61',
  headerGradient: 'linear-gradient(145deg, #5a0f19, #8f2333)',
} as const;

const ACTION_LABELS: Partial<Record<DynamicsAction, string>> = {
  'diagnostics:view-plugin-trace-logs': 'Loading plug-in trace logs',
  'diagnostics:view-environment-config': 'Loading environment configuration',
  'diagnostics:launch-live-monitor': 'Preparing Live Monitor',
  'diagnostics:view-solution-layers': 'Resolving solution layers',
  'diagnostics:view-flow-runs': 'Loading flow runs',
  'diagnostics:view-true-record-count': 'Calculating true record count',
};

const toHumanActionLabel = (action: DynamicsAction): string => {
  const mapped = ACTION_LABELS[action];
  if (mapped) {
    return mapped;
  }

  const [, rawName = action] = action.split(':');
  const label = rawName
    .split('-')
    .map(token => token.charAt(0).toUpperCase() + token.slice(1))
    .join(' ');

  return `Working on ${label}`;
};

export class RequestLoadingOverlay {
  private readonly delayMs: number;
  private readonly pendingTimers = new Map<string, number>();
  private readonly visibleLabels = new Map<string, string>();

  constructor(delayMs: number = DEFAULT_DELAY_MS) {
    this.delayMs = delayMs;
  }

  track(requestId: string, action: DynamicsAction): () => void {
    const label = toHumanActionLabel(action);

    const timerId = window.setTimeout(() => {
      this.pendingTimers.delete(requestId);
      this.visibleLabels.set(requestId, label);
      this.show(label);
    }, this.delayMs);

    this.pendingTimers.set(requestId, timerId);
    return () => this.finish(requestId);
  }

  private finish(requestId: string): void {
    const pendingTimerId = this.pendingTimers.get(requestId);
    if (pendingTimerId) {
      window.clearTimeout(pendingTimerId);
      this.pendingTimers.delete(requestId);
    }

    if (!this.visibleLabels.delete(requestId)) {
      return;
    }

    if (this.visibleLabels.size === 0) {
      this.hide();
      return;
    }

    const visibleLabels = Array.from(this.visibleLabels.values());
    const latestVisibleLabel = visibleLabels[visibleLabels.length - 1];
    if (latestVisibleLabel) {
      this.updateLabel(latestVisibleLabel);
    }
  }

  private ensureStyles(): void {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(36, 36, 36, 0.28);
        backdrop-filter: blur(3px);
        z-index: 2147483647;
      }

      #${OVERLAY_ID}[data-visible="true"] {
        display: flex;
      }

      #${OVERLAY_ID} .levelup-loading-card {
        min-width: 280px;
        max-width: min(420px, 88vw);
        padding: 24px 26px;
        border-radius: 24px;
        border: 1px solid ${LOADING_THEME.outline};
        background: linear-gradient(180deg, ${LOADING_THEME.surfaceContainerLowest}, ${LOADING_THEME.surfaceContainer});
        box-shadow: 0 18px 36px rgba(47, 23, 27, 0.22);
        display: flex;
        align-items: center;
        gap: 16px;
      }

      #${OVERLAY_ID} .levelup-loading-spinner {
        width: 42px;
        height: 42px;
        border-radius: 999px;
        border: 4px solid rgba(143, 35, 51, 0.14);
        border-top-color: ${LOADING_THEME.primaryContainer};
        border-right-color: ${LOADING_THEME.primaryContainerHover};
        animation: levelup-loading-spin 0.8s linear infinite;
        flex-shrink: 0;
      }

      #${OVERLAY_ID} .levelup-loading-copy {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }

      #${OVERLAY_ID} .levelup-loading-badge {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 6px 10px;
        border-radius: 999px;
        background: ${LOADING_THEME.headerGradient};
        color: white;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      #${OVERLAY_ID} .levelup-loading-title {
        font-size: 20px;
        font-weight: 700;
        color: ${LOADING_THEME.textPrimary};
        line-height: 1.2;
      }

      #${OVERLAY_ID} .levelup-loading-subtitle {
        font-size: 14px;
        color: ${LOADING_THEME.textSecondary};
        line-height: 1.4;
      }

      @keyframes levelup-loading-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  private ensureOverlay(): HTMLElement {
    let overlay = document.getElementById(OVERLAY_ID);
    if (overlay) {
      return overlay;
    }

    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.setAttribute('data-visible', 'false');
    overlay.innerHTML = `
      <div class="levelup-loading-card" role="status" aria-live="polite" aria-busy="true">
        <div class="levelup-loading-spinner" aria-hidden="true"></div>
        <div class="levelup-loading-copy">
          <div class="levelup-loading-badge">PowerPlatform-Leak</div>
          <div class="levelup-loading-title">Working on the page</div>
          <div class="levelup-loading-subtitle"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  private updateLabel(label: string): void {
    const overlay = this.ensureOverlay();
    const subtitle = overlay.querySelector('.levelup-loading-subtitle');
    if (subtitle) {
      subtitle.textContent = `${label}. Please wait...`;
    }
  }

  private show(label: string): void {
    this.ensureStyles();
    const overlay = this.ensureOverlay();
    this.updateLabel(label);
    overlay.setAttribute('data-visible', 'true');
  }

  private hide(): void {
    const overlay = document.getElementById(OVERLAY_ID);
    if (overlay) {
      overlay.setAttribute('data-visible', 'false');
    }
  }
}
