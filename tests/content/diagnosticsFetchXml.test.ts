/** @jest-environment jsdom */

import {
  buildAllRecordsCountFetchXml,
  getAggregateCountFromFetchXmlResult,
  isDistinctFetchXml,
  toAggregateCountFetchXml,
  toPageableCountFetchXml,
} from '../../src/content/modules/diagnostics-fetchxml';

describe('diagnostics FetchXML helpers', () => {
  it('rewrites a saved view fetchxml into an aggregate count query', () => {
    const aggregateFetchXml = toAggregateCountFetchXml(
      "<fetch page='1' count='50'><entity name='account'><attribute name='name'/><link-entity name='contact' from='parentcustomerid' to='accountid'><attribute name='fullname'/></link-entity><order attribute='name'/><filter><condition attribute='statecode' operator='eq' value='0'/></filter></entity></fetch>",
      'accountid'
    );

    expect(aggregateFetchXml).toContain('aggregate="true"');
    expect(aggregateFetchXml).toContain('alias="levelup_exactcount"');
    expect(aggregateFetchXml).toContain('name="accountid"');
    expect(aggregateFetchXml).not.toContain('page=');
    expect(aggregateFetchXml).not.toContain('<order ');
    expect(aggregateFetchXml).not.toContain('fullname');
  });

  it('extracts the exact count value from an aggregate fetch response row', () => {
    expect(getAggregateCountFromFetchXmlResult({ levelup_exactcount: '5234' })).toBe(5234);
  });

  it('detects distinct saved views regardless of quote style', () => {
    expect(
      isDistinctFetchXml(
        '<fetch version="1.0" distinct="true"><entity name="account"></entity></fetch>'
      )
    ).toBe(true);
  });

  it('rewrites a saved view fetchxml into a pageable count scan query', () => {
    const pageableFetchXml = toPageableCountFetchXml(
      "<fetch page='2' count='250' top='50' returntotalrecordcount='true'><entity name='account'><attribute name='name'/><filter><condition attribute='statecode' operator='eq' value='0'/></filter></entity></fetch>",
      'accountid'
    );

    expect(pageableFetchXml).not.toContain("page='");
    expect(pageableFetchXml).not.toContain("count='250'");
    expect(pageableFetchXml).not.toContain("top='50'");
    expect(pageableFetchXml).not.toContain('returntotalrecordcount');
    expect(pageableFetchXml).toContain('name="accountid"');
    expect(pageableFetchXml).toContain('<order attribute="accountid"');
  });

  it('builds a whole-table pageable count query from the entity name and primary id', () => {
    const fetchXml = buildAllRecordsCountFetchXml('account', 'accountid');

    expect(fetchXml).toContain('name="account"');
    expect(fetchXml).toContain('name="accountid"');
    expect(fetchXml).toContain('<order attribute="accountid"');
  });
});
