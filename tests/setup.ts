const createChromeMock = () => ({
  runtime: {
    onMessage: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
    onInstalled: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
    onStartup: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
    sendMessage: jest.fn(),
    lastError: undefined as chrome.runtime.LastError | undefined,
  },
  action: {
    onClicked: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
  },
  contextMenus: {
    removeAll: jest.fn(callback => callback?.()),
    create: jest.fn(),
    onClicked: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
  },
  tabs: {
    query: jest.fn().mockResolvedValue([]),
    sendMessage: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    onUpdated: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
    onActivated: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
    onRemoved: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
  },
  storage: {
    local: {
      get: jest.fn().mockResolvedValue({}),
      set: jest.fn().mockResolvedValue(undefined),
    },
  },
  scripting: {
    executeScript: jest.fn().mockResolvedValue([]),
  },
  sidePanel: {
    open: jest.fn().mockResolvedValue(undefined),
    close: jest.fn().mockResolvedValue(undefined),
    getOptions: jest.fn().mockResolvedValue({ enabled: false, path: 'sidebar.html' }),
    setOptions: jest.fn().mockResolvedValue(undefined),
  },
  windows: {
    WINDOW_ID_CURRENT: -2,
  },
});

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

Object.defineProperty(globalThis, 'chrome', {
  configurable: true,
  writable: true,
  value: createChromeMock(),
});

beforeEach(() => {
  (globalThis as typeof globalThis & { chrome: ReturnType<typeof createChromeMock> }).chrome =
    createChromeMock();
  jest.clearAllMocks();
});
