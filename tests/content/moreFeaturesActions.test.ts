/** @jest-environment jsdom */

import {
  buildEntityListUrl,
  isMoreFeatureActionAllowedOnPage,
} from '#content/modules/more-features-actions';

describe('moreFeatures content helpers', () => {
  it('gates delete-current-record by supported page type', () => {
    expect(isMoreFeatureActionAllowedOnPage('form:delete-current-record', 'entityrecord')).toBe(
      true
    );
    expect(isMoreFeatureActionAllowedOnPage('form:delete-current-record', 'entitylist')).toBe(
      false
    );
  });

  it('builds a same-tab entity list url after delete', () => {
    expect(buildEntityListUrl('https://org.crm.dynamics.com', 'account')).toBe(
      'https://org.crm.dynamics.com/main.aspx?pagetype=entitylist&etn=account'
    );
  });
});
