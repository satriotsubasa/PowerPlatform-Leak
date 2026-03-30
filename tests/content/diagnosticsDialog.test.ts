/** @jest-environment jsdom */

import { showDiagnosticsDialog } from '../../src/content/modules/diagnostics-dialog';
import { DynamicsUtils } from '../../src/content/modules/utils';
import { DiagnosticsResultPayload } from '../../src/types/diagnostics';

describe('diagnostics dialog mapping', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('maps diagnostics payloads into a centered in-page popup with overview, actions, and section tables', () => {
    const createMuiPopupSpy = jest.spyOn(DynamicsUtils, 'createMuiPopup').mockImplementation();

    const payload: DiagnosticsResultPayload = {
      action: 'diagnostics:view-plugin-trace-logs',
      title: 'Plug-in Trace Logs',
      subtitle: 'Recent Dataverse plug-in tracing with failure-first filtering.',
      scopeLabel: 'Environment · account',
      summary: 'Trace logs are environment-scoped.',
      warning: 'No trace logs were returned.',
      actions: [
        {
          type: 'open',
          label: 'Open Live Monitor',
          url: 'https://contoso.crm.dynamics.com/monitor',
        },
        {
          type: 'copy',
          label: 'Copy Monitor URL',
          value: 'https://contoso.crm.dynamics.com/monitor',
        },
      ],
      sections: [
        {
          id: 'resolved-context',
          label: 'Resolved Context',
          kind: 'details',
          details: [
            { label: 'Entity Name', value: 'account' },
            { label: 'View ID', value: 'saved-view-id' },
          ],
        },
        {
          id: 'trace-logs',
          label: 'Trace Logs',
          kind: 'table',
          columns: [
            { key: 'messageName', label: 'Message' },
            { key: 'primaryEntity', label: 'Primary Entity' },
          ],
          rows: [
            {
              id: 'trace-1',
              values: {
                messageName: 'Update',
                primaryEntity: 'account',
              },
            },
          ],
        },
      ],
    };

    showDiagnosticsDialog(payload);

    expect(createMuiPopupSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'levelup-diagnostics-view-plugin-trace-logs',
        title: 'Plug-in Trace Logs',
        enableSearch: false,
        layoutMode: 'dual-pane',
        itemsPerPage: 10,
        denseTables: true,
        tables: expect.arrayContaining([
          expect.objectContaining({
            title: 'Overview',
          }),
          expect.objectContaining({
            title: 'Actions',
            allowHtmlInColumns: [1],
          }),
          expect.objectContaining({
            title: 'Resolved Context',
            headers: ['Field', 'Value'],
          }),
          expect.objectContaining({
            title: 'Trace Logs',
            headers: ['Message', 'Primary Entity'],
          }),
        ]),
      })
    );
  });
});
