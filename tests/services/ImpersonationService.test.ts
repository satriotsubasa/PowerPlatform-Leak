import { ImpersonationUser } from '#types/global';

const flushPromises = async () => {
  await new Promise(resolve => setTimeout(resolve, 0));
};

describe('ImpersonationService', () => {
  beforeEach(() => {
    const sessionRules: chrome.declarativeNetRequest.Rule[] = [];
    const dynamicRules: chrome.declarativeNetRequest.Rule[] = [];
    const storageSessionState: Record<string, unknown> = {};
    const storageLocalState: Record<string, unknown> = {};

    const getFromStore = (store: Record<string, unknown>, keys?: string[] | string | null) => {
      if (!keys) {
        return { ...store };
      }

      const keyList = Array.isArray(keys) ? keys : [keys];
      return keyList.reduce<Record<string, unknown>>((result, key) => {
        if (Object.prototype.hasOwnProperty.call(store, key)) {
          result[key] = store[key];
        }
        return result;
      }, {});
    };

    (
      chrome as typeof chrome & {
        declarativeNetRequest: chrome.declarativeNetRequest.Static;
      }
    ).declarativeNetRequest = {
      RuleActionType: {
        MODIFY_HEADERS: 'modifyHeaders',
      },
      HeaderOperation: {
        SET: 'set',
      },
      ResourceType: {
        XMLHTTPREQUEST: 'xmlhttprequest',
        MAIN_FRAME: 'main_frame',
        SUB_FRAME: 'sub_frame',
      },
      getSessionRules: jest.fn(async () => [...sessionRules]),
      updateSessionRules: jest.fn(async update => {
        if (update.removeRuleIds?.length) {
          const removeRuleIds = new Set(update.removeRuleIds);
          for (let index = sessionRules.length - 1; index >= 0; index -= 1) {
            if (removeRuleIds.has(sessionRules[index].id)) {
              sessionRules.splice(index, 1);
            }
          }
        }

        if (update.addRules?.length) {
          sessionRules.push(...update.addRules);
        }
      }),
      getDynamicRules: jest.fn(async () => [...dynamicRules]),
      updateDynamicRules: jest.fn(async update => {
        if (update.removeRuleIds?.length) {
          const removeRuleIds = new Set(update.removeRuleIds);
          for (let index = dynamicRules.length - 1; index >= 0; index -= 1) {
            if (removeRuleIds.has(dynamicRules[index].id)) {
              dynamicRules.splice(index, 1);
            }
          }
        }
      }),
      MAX_NUMBER_OF_DYNAMIC_RULES: 5000,
      MAX_NUMBER_OF_SESSION_RULES: 5000,
      GETMATCHEDRULES_QUOTA_INTERVAL: 0,
      MAX_GETMATCHEDRULES_CALLS_PER_INTERVAL: 0,
      isRegexSupported: jest.fn(),
      getAvailableStaticRuleCount: jest.fn(),
      setExtensionActionOptions: jest.fn(),
      testMatchOutcome: jest.fn(),
      onRuleMatchedDebug: {
        addListener: jest.fn(),
        removeListener: jest.fn(),
        hasListener: jest.fn(),
        hasListeners: jest.fn(),
      },
      onRulesMatchedDebug: {
        addListener: jest.fn(),
        removeListener: jest.fn(),
        hasListener: jest.fn(),
        hasListeners: jest.fn(),
      },
      updateEnabledRulesets: jest.fn(),
      getEnabledRulesets: jest.fn(),
      getMatchedRules: jest.fn(),
    } as unknown as chrome.declarativeNetRequest.Static;

    chrome.action.setBadgeText = jest.fn();
    chrome.action.setBadgeBackgroundColor = jest.fn();
    chrome.action.setTitle = jest.fn();

    chrome.storage.session = {
      get: jest.fn(async keys => getFromStore(storageSessionState, keys)),
      set: jest.fn(async items => {
        Object.assign(storageSessionState, items);
      }),
      remove: jest.fn(async keys => {
        const keyList = Array.isArray(keys) ? keys : [keys];
        for (const key of keyList) {
          delete storageSessionState[key];
        }
      }),
      clear: jest.fn(async () => {
        for (const key of Object.keys(storageSessionState)) {
          delete storageSessionState[key];
        }
      }),
      setAccessLevel: jest.fn(async () => undefined),
      getBytesInUse: jest.fn(async () => 0),
      QUOTA_BYTES: 0,
    } as unknown as chrome.storage.SessionStorageArea;

    chrome.storage.local.get = jest.fn(async keys => getFromStore(storageLocalState, keys));
    chrome.storage.local.set = jest.fn(async items => {
      Object.assign(storageLocalState, items);
    });
  });

  it('rehydrates the active tab impersonation across worker wakeups without losing the selected user', async () => {
    const { ImpersonationService } = await import('../../src/services/ImpersonationService');
    const selectedUser: ImpersonationUser = {
      systemuserid: 'system-user-id',
      azureactivedirectoryobjectid: 'aad-object-id',
      fullname: 'Adele Vance',
      internalemailaddress: 'adele@contoso.com',
      domainname: 'CONTOSO\\adelev',
    };

    const firstWorker = new ImpersonationService();
    await flushPromises();

    await firstWorker.startImpersonation(
      91,
      'https://contoso.crm.dynamics.com/main.aspx?appid=123',
      selectedUser
    );

    const secondWorker = new ImpersonationService();
    await flushPromises();
    await secondWorker.initializeOnStartup();

    await expect(secondWorker.getImpersonationStatus(91)).resolves.toEqual(selectedUser);
  });
});
