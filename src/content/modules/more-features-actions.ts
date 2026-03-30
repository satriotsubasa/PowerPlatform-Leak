/// <reference types="xrm" />

import { DynamicsUtils } from './utils';

type MoreFeatureActionId = 'form:delete-current-record';

interface RecordReference {
  entityName: string;
  entityId: string;
}

interface MinimalPageContext {
  pageType?: string;
  entityName?: string;
  entityId?: string;
}

const MORE_FEATURE_PAGE_TYPES: Record<MoreFeatureActionId, 'entityrecord' | 'entitylist'> = {
  'form:delete-current-record': 'entityrecord',
};

export const isMoreFeatureActionAllowedOnPage = (
  actionId: MoreFeatureActionId,
  pageType?: string
): boolean => MORE_FEATURE_PAGE_TYPES[actionId] === pageType;

export const buildEntityListUrl = (organizationUrl: string, entityName: string): string =>
  `${organizationUrl}/main.aspx?pagetype=entitylist&etn=${encodeURIComponent(entityName)}`;

export class MoreFeaturesActions {
  private getPageContext(): MinimalPageContext | null {
    try {
      const pageContext = Xrm.Utility?.getPageContext?.();
      if (pageContext?.input && typeof pageContext.input === 'object') {
        const input = pageContext.input as {
          pageType?: string;
          entityName?: string;
          entityId?: string;
        };

        return {
          pageType: input.pageType,
          entityName: input.entityName,
          entityId: input.entityId,
        };
      }
    } catch {
      // Ignore page-context errors and fall back below.
    }

    return null;
  }

  private assertAllowedPageType(actionId: MoreFeatureActionId): MinimalPageContext | null {
    const pageContext = this.getPageContext();
    const pageType = typeof pageContext?.pageType === 'string' ? pageContext.pageType : undefined;

    if (!isMoreFeatureActionAllowedOnPage(actionId, pageType)) {
      const expectedPageType = MORE_FEATURE_PAGE_TYPES[actionId];
      throw new Error(`This action is only available on ${expectedPageType} pages.`);
    }

    return pageContext;
  }

  private getCurrentRecordReference(): RecordReference | null {
    try {
      if (Xrm.Page?.data?.entity) {
        return {
          entityName: Xrm.Page.data.entity.getEntityName(),
          entityId: Xrm.Page.data.entity.getId().replace(/[{}]/g, ''),
        };
      }
    } catch {
      // Fall back to page context.
    }

    const pageContext = this.getPageContext();
    const entityName =
      typeof pageContext?.entityName === 'string' ? pageContext.entityName : undefined;
    const entityId =
      typeof pageContext?.entityId === 'string'
        ? pageContext.entityId.replace(/[{}]/g, '')
        : undefined;

    if (entityName && entityId) {
      return { entityName, entityId };
    }

    return null;
  }

  private async confirmDelete(recordReference: RecordReference): Promise<boolean> {
    const dialogOptions = {
      title: 'Delete Current Record',
      text: `Delete this ${recordReference.entityName} record? This action cannot be undone.`,
      confirmButtonLabel: 'Delete',
      cancelButtonLabel: 'Cancel',
    };

    if (Xrm.Navigation?.openConfirmDialog) {
      const response = await Xrm.Navigation.openConfirmDialog(dialogOptions);
      return Boolean(response?.confirmed);
    }

    if (Xrm.Utility?.confirmDialog) {
      return await new Promise(resolve => {
        Xrm.Utility.confirmDialog(
          dialogOptions.text,
          () => resolve(true),
          () => resolve(false)
        );
      });
    }

    return false;
  }

  async deleteCurrentRecord(): Promise<string> {
    this.assertAllowedPageType('form:delete-current-record');

    const recordReference = this.getCurrentRecordReference();
    if (!recordReference) {
      throw new Error('Unable to resolve the current record context.');
    }

    const confirmed = await this.confirmDelete(recordReference);
    if (!confirmed) {
      return 'Record delete cancelled.';
    }

    const collectionName = DynamicsUtils.getEntityCollectionName(recordReference.entityName);
    const { WebApiClient } = await import('./webapi-client');
    const webApiClient = WebApiClient.getInstance();

    await webApiClient.deleteRecord(collectionName, recordReference.entityId);

    const organizationUrl = DynamicsUtils.getOrganizationUrl();
    const redirectUrl = buildEntityListUrl(organizationUrl, recordReference.entityName);

    DynamicsUtils.showToast(
      `Deleted ${recordReference.entityName}. Redirecting to the entity list...`,
      'success'
    );

    window.setTimeout(() => {
      window.location.href = redirectUrl;
    }, 300);

    return `Deleted current ${recordReference.entityName} record.`;
  }
}
