import {
  appendMoreFeaturesToFormActions,
  getResolvedMoreFeatureActions,
  normalizeMoreFeaturePageContext,
  type MoreFeaturePageContext,
} from '#config/moreFeatures';
import { formActions } from '#config/actions';

describe('moreFeatures action config', () => {
  it('keeps the delete action visible when page context is unavailable', () => {
    const items = getResolvedMoreFeatureActions({});

    expect(items.map(item => item.id)).toEqual(['form:delete-current-record']);
    expect(items.every(item => item.disabled === true)).toBe(true);
  });

  it('enables the delete action on record pages', () => {
    const items = getResolvedMoreFeatureActions({ pageType: 'entityrecord' });

    expect(items).toHaveLength(1);
    expect(items.find(item => item.id === 'form:delete-current-record')?.disabled).toBe(false);
  });

  it('keeps the delete action disabled on list pages', () => {
    const items = getResolvedMoreFeatureActions({ pageType: 'entitylist' });

    expect(items).toHaveLength(1);
    expect(items.find(item => item.id === 'form:delete-current-record')?.disabled).toBe(true);
  });

  it('appends the delete action into the form section with stable order', () => {
    const items = appendMoreFeaturesToFormActions(formActions, {
      pageType: 'entityrecord',
    });

    expect(items.at(-1)?.id).toBe('form:delete-current-record');
  });

  it('normalizes unknown page-context payloads safely', () => {
    expect(normalizeMoreFeaturePageContext(null)).toEqual({});
    expect(
      normalizeMoreFeaturePageContext({ pageType: 'entityrecord', entityName: 'account' })
    ).toEqual({
      pageType: 'entityrecord',
      entityName: 'account',
    } satisfies MoreFeaturePageContext);
  });
});
