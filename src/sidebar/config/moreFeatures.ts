import { DynamicsAction } from '#types/global';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import type { ActionConfig } from './actions';

const DeleteOutline = createMaterialSymbolIcon('delete');

export interface MoreFeaturePageContext {
  pageType?: string;
  entityName?: string;
  entityId?: string;
}

interface MoreFeatureDefinition extends ActionConfig {
  description: string;
  allowedPageTypes: string[];
}

const MORE_FEATURE_DEFINITIONS: MoreFeatureDefinition[] = [
  {
    id: 'form:delete-current-record',
    label: 'Delete Record',
    shortLabel: 'Delete',
    shortIcon: '🗑️',
    icon: DeleteOutline,
    tooltip: 'Delete the current record after confirmation.',
    category: 'advanced',
    description: 'Delete the record currently open in this form after confirmation.',
    allowedPageTypes: ['entityrecord'],
  },
];

export const normalizeMoreFeaturePageContext = (pageContext: unknown): MoreFeaturePageContext => {
  if (!pageContext || typeof pageContext !== 'object') {
    return {};
  }

  const rawContext = pageContext as Record<string, unknown>;

  return {
    pageType: typeof rawContext.pageType === 'string' ? rawContext.pageType : undefined,
    entityName: typeof rawContext.entityName === 'string' ? rawContext.entityName : undefined,
    entityId: typeof rawContext.entityId === 'string' ? rawContext.entityId : undefined,
  };
};

const toActionConfig = (item: MoreFeatureDefinition): ActionConfig => ({
  id: item.id,
  label: item.label,
  icon: item.icon,
  tooltip: item.tooltip,
  category: item.category,
  priority: item.priority,
  featuredTone: item.featuredTone,
  shortLabel: item.shortLabel,
  shortIcon: item.shortIcon,
});

export const getResolvedMoreFeatureActions = (
  pageContext: MoreFeaturePageContext
): ActionConfig[] =>
  MORE_FEATURE_DEFINITIONS.map(item => ({
    ...toActionConfig(item),
    disabled: !item.allowedPageTypes.includes(pageContext.pageType ?? ''),
  }));

export const appendMoreFeaturesToFormActions = (
  baseActions: ActionConfig[],
  pageContext: MoreFeaturePageContext
): ActionConfig[] => [...baseActions, ...getResolvedMoreFeatureActions(pageContext)];

export const isMoreFeatureAction = (actionId: DynamicsAction): boolean =>
  MORE_FEATURE_DEFINITIONS.some(item => item.id === actionId);
