# PowerPlatform-Leak

PowerPlatform-Leak is a Manifest V3 browser extension for Microsoft Dynamics 365 and Power Apps. It combines a popup, a side panel, a background service worker, a content script, and an injected page runtime so actions can execute inside the Dynamics page context where `Xrm` and Dataverse APIs are available.

This README documents the repository as it exists today. It is intended to describe the actual codebase, file layout, build pipeline, tests, and known gaps rather than serve as a marketing page.

## What This Repository Contains

- A Chromium-first extension with popup, side panel, background, content, and injected runtimes
- TypeScript + React + Vite source under `src/`
- Jest-based automated tests under `tests/`
- Packaging/version/release helpers under `scripts/`
- Internal planning/design docs under `docs/superpowers/`
- GitHub issue templates under `.github/`
- VS Code workspace helpers under `.vscode/`

Generated directories you may see locally but should not commit:

- `node_modules/`
- `build/`
- `release/`

## Runtime Surfaces

| Surface | Main files | Responsibility |
| --- | --- | --- |
| Manifest | `src/manifest.json` | Declares permissions, service worker, popup, side panel, icons, and web-accessible assets |
| Background service worker | `src/background/background.ts` | Registers handlers, manages side panel state, creates context menu entries, coordinates impersonation, and brokers messages |
| Content script | `src/content/content.ts` | Injects the page runtime on Dynamics pages, forwards messages, handles page-context requests, and shows request loading overlays |
| Injected page runtime | `src/content/levelup.extension.ts` and `src/content/modules/*.ts` | Runs Dynamics actions inside the page context using `Xrm`, page metadata, and Web API helpers |
| Popup UI | `src/popup.html`, `src/popup/popup.tsx`, `src/popup/components/*` | Compact quick-action UI with form, navigation, diagnostics, and impersonation access |
| Side panel UI | `src/sidebar/sidebar.html`, `src/sidebar/sidebar.tsx`, `src/sidebar/components/*` | Full-featured workflow UI with favorites, recently used actions, custom commands, diagnostics, impersonation, and mode switching |

## Functional Coverage

### UI modes

- Popup mode: the compact 356x600 quick-action surface defined by `src/popup.html` and `src/popup/popup.tsx`
- Side panel mode: the main workspace defined by `src/sidebar/sidebar.html`, `src/sidebar/sidebar.css`, and `src/sidebar/sidebar.tsx`
- Display modes: `default` and `simple`, persisted by `src/services/ExtensionConfigService.ts`

### Form actions

Configured in `src/sidebar/config/actions.ts` and executed through `src/content/modules/form-actions.ts`.

| Action | Purpose |
| --- | --- |
| Logical Names | Show logical names for tabs and fields |
| Show All Fields | Render a searchable field/value table |
| God Mode | Force visibility/editability for fields |
| Changed Fields | Highlight modified controls |
| Record URL | Copy the current record URL |
| Record ID | Copy the current record GUID |
| Web API | Open the record's Dataverse Web API endpoint |
| Refresh Subgrids | Refresh all subgrids on the form |
| OptionSet Values | Inspect option-set text and numeric values |
| Clone Record | Duplicate the current record |
| Refresh Without Save | Refresh without auto-save |
| Clear Names | Remove logical-name overlays |
| Open Form Editor | Open maker form editor URLs |
| Table Processes | Inspect workflows, business rules, BPFs, custom APIs, and actions |
| Delete Record | Exposed via `src/sidebar/config/moreFeatures.ts` on supported record pages |

### Navigation actions

Configured in `src/sidebar/config/actions.ts` and routed by `src/content/modules/navigation-actions.ts`.

| Action | Purpose |
| --- | --- |
| Open by ID | Open a record from logical name + GUID |
| New Record | Open a new form for an entity |
| Open List | Open a main grid/list for an entity |
| Security | Open security-role and permission management |
| System Jobs | Open system jobs/workflow history |
| Solutions | Open solution management |
| Processes | Open process management |
| Mailboxes | Open mailbox configuration/status |
| Home | Go to the main Dynamics landing page |
| Advanced Find | Open advanced search/query UI |
| Mobile | Open the mobile client |
| Solutions History | Inspect solution import history |
| Pin to Side Panel | Pin the current page into the browser side panel |
| Open Power Platform Admin | Triggered from the sidebar bottom rail rather than the main action list |

### Debugging actions

Configured in `src/sidebar/config/actions.ts` and executed through `src/content/modules/debugging-actions.ts`.

| Action | Purpose |
| --- | --- |
| Forms Monitor | Enable runtime form-event tracing |
| Command Checker | Open ribbon/command diagnostics |
| Perf Center | Launch performance tooling |
| Disable Form Handlers | Turn off form handlers for debugging |
| Disable Business Rules | Turn off business rules |
| Disable Form Libraries | Turn off form libraries |
| Enable Dark Mode | Toggle Dynamics dark-mode-related behavior |
| Clear Flags | Remove previously applied debugging flags |

### Diagnostics and ALM actions

Configured in `src/sidebar/config/diagnostics.ts`, executed via `src/content/modules/diagnostics-actions.ts`, and rendered with shared UI in `src/ui/diagnostics/*`.

| Action | Purpose |
| --- | --- |
| Plug-in Trace Logs | Failure-first trace log view |
| Environment Config | Environment variables and connection references |
| Live Monitor | Launch Microsoft Live Monitor for the current app |
| Solution Layers | Resolve the current object and open solution layers |
| Flow Runs | Inspect recent cloud-flow executions |
| True Record Count | Compute exact record counts when the UI stops at 5000+ |

### Additional extension workflows

- Impersonation: `src/services/ImpersonationService.ts`, `src/sidebar/hooks/useImpersonation.ts`, and `src/sidebar/components/Impersonation.tsx`
- Custom commands with validation/import/export: `src/services/CustomCommandsService.ts`, `src/sidebar/components/CodeMirrorEditor.tsx`, `src/sidebar/components/CommandEditorDialog.tsx`, `src/sidebar/components/MyCommands.tsx`
- Favorites and recent actions: `src/sidebar/components/Favorites.tsx`, `src/sidebar/components/RecentlyUsed.tsx`
- Community/GitHub sharing: `src/services/GitHubApiService.ts`, `src/sidebar/components/CommunityCommands.tsx`, `src/sidebar/components/ShareCollectionDialog.tsx`
- Release-note display data: `src/data/release-notes.json` and `src/data/release-notes.template.json`

## Shared Architecture

### Build and packaging

- `vite.config.ts` builds five entry points: `background`, `sidebar`, `content`, `levelup-extension`, and `popup`
- The Vite pipeline copies `src/manifest.json`, `src/sidebar/sidebar.html`, `src/sidebar/sidebar.css`, `src/popup.html`, and the icon set into `build/`
- `scripts/package.js` validates the built output and creates versioned ZIP archives under `release/<browser>/<version>/`
- `scripts/bump-version.js` updates both `package.json` and `src/manifest.json`
- `scripts/update-release-notes.js` updates `src/data/release-notes.json`

### Messaging and action routing

- `src/services/MessageService.ts` is the extension-side message bus
- `src/services/ActionHandlerRegistry.ts` registers Dynamics actions and routes them into the active tab
- `src/content/content.ts` forwards extension requests into the page runtime and collects responses
- `src/content/page-context-bridge.ts` provides a narrow bridge for page-context discovery
- `src/content/levelup.extension.ts` maps action IDs to concrete in-page methods and delegates to the module layer

### Shared state and helpers

- `src/services/ExtensionConfigService.ts` persists UI/display-mode configuration
- `src/utils/activePageContext.ts` and `src/content/modules/diagnostics-context.ts` build page-aware context payloads
- `src/utils/dynamicsDetection.ts` and `src/background/dynamics-detection.ts` detect usable Dynamics/Power Apps tabs
- `src/ui/material3/*` defines the current Material 3 design tokens and theme

## Local Development

### Prerequisites

- Node.js and npm
- Chrome or Edge with Developer Mode enabled

### Install dependencies

```bash
npm ci
```

On this Windows machine, `npm.cmd` is the reliable entrypoint:

```powershell
npm.cmd ci
```

### Build the unpacked extension

```powershell
npm.cmd run build
```

That produces `build/`, which you can load from `chrome://extensions` or `edge://extensions` with **Load unpacked**.

### Watch mode

```powershell
npm.cmd run dev
```

or

```powershell
npm.cmd run watch
```

### Package release ZIPs

```powershell
npm.cmd run pack
npm.cmd run pack:dev
npm.cmd run pack:firefox
```

## NPM Scripts

### Working scripts backed by files in this repository

| Script | Purpose |
| --- | --- |
| `build` | Production build into `build/` |
| `build:dev` | Development-oriented build |
| `dev` | Development build in watch mode |
| `watch` | Production-mode watch build |
| `clean` | Remove `build/` and `release/` |
| `pack` | Clean, build, then ZIP Chromium artifacts |
| `pack:dev` | Clean, development build, then package |
| `pack:firefox` | Build and package a Firefox-adjusted bundle |
| `test` | Run Jest tests |
| `test:watch` | Run Jest in watch mode |
| `test:coverage` | Run Jest with coverage |
| `lint` | Run ESLint against `src/**/*.ts` |
| `lint:fix` | Auto-fix lint findings |
| `format` | Run Prettier over source assets |
| `format:check` | Check formatting |
| `type-check` | Run TypeScript without emit |
| `code-quality` | Lint + format check + type-check |
| `code-quality:fix` | Lint fix + format |
| `validate` | Code quality + tests + build |
| `size` | Build and print bundle sizes |
| `bundle-analyze` | Run bundle analysis |
| `bump` | Update package and manifest versions |
| `tag` | Create and push a version tag |
| `tag:check` | Print current package version |
| `update-release-notes` | Update `src/data/release-notes.json` metadata |

### Declared scripts that currently have missing support files

| Script | Current issue |
| --- | --- |
| `test:verify` | References `scripts/test-verification.js`, which is not present |
| `test:e2e` | Expects Playwright configuration that is not present in the repository root |
| `test:e2e:headed` | Same gap as `test:e2e` |
| `test:e2e:debug` | Same gap as `test:e2e` |

## Test Layout

The Jest suite is configured by `jest.config.cjs` and currently covers:

- `tests/background/`: 2 tests for side-panel behavior
- `tests/content/`: 10 tests for diagnostics, page context, overlays, and content utilities
- `tests/popup/`: 3 tests for popup layout and runtime behavior
- `tests/services/`: 4 tests for message/config/action services
- `tests/sidebar/`: 9 tests for layout, accessibility, diagnostics, impersonation, and theming
- Harness files: `tests/global-setup.ts`, `tests/global-teardown.ts`, `tests/setup.ts`, `tests/styleMock.ts`

## Repository Map

The tree below documents the source repository layout. It intentionally excludes generated folders such as `build/`, `node_modules/`, and `.git/`.

```text
.
├─ .github/
│  └─ ISSUE_TEMPLATE/
│     ├─ bug_report.yml
│     └─ config.yml
├─ .vscode/
│  ├─ mcp.json
│  └─ tasks.json
├─ docs/
│  └─ superpowers/
│     ├─ plans/
│     │  ├─ 2026-03-26-powerplatform-leak-impersonation-dialog.md
│     │  ├─ 2026-03-26-powerplatform-leak-rebrand.md
│     │  ├─ 2026-03-27-powerplatform-leak-more-features.md
│     │  ├─ 2026-03-29-powerplatform-leak-material3-migration.md
│     │  ├─ 2026-03-30-powerplatform-leak-diagnostics-alm.md
│     │  └─ 2026-03-30-powerplatform-leak-material3-baseline-redesign.md
│     └─ specs/
│        ├─ 2026-03-26-powerplatform-leak-impersonation-dialog-design.md
│        ├─ 2026-03-26-powerplatform-leak-rebrand-design.md
│        ├─ 2026-03-27-powerplatform-leak-more-features-design.md
│        ├─ 2026-03-29-powerplatform-leak-material3-migration-design.md
│        ├─ 2026-03-30-powerplatform-leak-diagnostics-alm-design.md
│        └─ 2026-03-30-powerplatform-leak-material3-baseline-redesign-design.md
├─ scripts/
│  ├─ bump-version.js
│  ├─ package.js
│  └─ update-release-notes.js
├─ src/
│  ├─ background/
│  │  ├─ background.ts
│  │  └─ dynamics-detection.ts
│  ├─ content/
│  │  ├─ modules/
│  │  │  ├─ admin-actions.ts
│  │  │  ├─ confetti-effects.ts
│  │  │  ├─ custom-commands.ts
│  │  │  ├─ debugging-actions.ts
│  │  │  ├─ diagnostics-actions.ts
│  │  │  ├─ diagnostics-context.ts
│  │  │  ├─ diagnostics-dialog.ts
│  │  │  ├─ diagnostics-fetchxml.ts
│  │  │  ├─ diagnostics-links.ts
│  │  │  ├─ dialog-theme.ts
│  │  │  ├─ form-actions.ts
│  │  │  ├─ more-features-actions.ts
│  │  │  ├─ navigation-actions.ts
│  │  │  ├─ request-loading-overlay.ts
│  │  │  ├─ table-dialog.ts
│  │  │  ├─ ui-framework.ts
│  │  │  ├─ utils.ts
│  │  │  └─ webapi-client.ts
│  │  ├─ content.ts
│  │  ├─ levelup.extension.ts
│  │  └─ page-context-bridge.ts
│  ├─ data/
│  │  ├─ release-notes.json
│  │  └─ release-notes.template.json
│  ├─ icons/
│  │  ├─ icon128.png
│  │  ├─ icon16.png
│  │  ├─ icon32.png
│  │  └─ icon48.png
│  ├─ popup/
│  │  ├─ components/
│  │  │  ├─ PopupActionSection.tsx
│  │  │  ├─ PopupHeaderCard.tsx
│  │  │  └─ PopupSidebarModes.tsx
│  │  └─ popup.tsx
│  ├─ services/
│  │  ├─ ActionHandlerRegistry.ts
│  │  ├─ CustomCommandsService.ts
│  │  ├─ ExtensionConfigService.ts
│  │  ├─ GitHubApiService.ts
│  │  ├─ ImpersonationService.ts
│  │  └─ MessageService.ts
│  ├─ sidebar/
│  │  ├─ components/
│  │  │  ├─ ActionSection.tsx
│  │  │  ├─ AdminActions.tsx
│  │  │  ├─ CodeMirrorEditor.tsx
│  │  │  ├─ CommandEditorDialog.tsx
│  │  │  ├─ CommunityCommands.tsx
│  │  │  ├─ DisplayModeSelector.tsx
│  │  │  ├─ ExtendedDisplayModeSelector.tsx
│  │  │  ├─ Favorites.tsx
│  │  │  ├─ FormEditorButton.css
│  │  │  ├─ FormEditorButton.tsx
│  │  │  ├─ GitHubIntegrationSettings.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ Icon.tsx
│  │  │  ├─ Impersonation.tsx
│  │  │  ├─ ImpersonationStatusBanner.tsx
│  │  │  ├─ InformationButton.tsx
│  │  │  ├─ InformationDialog.tsx
│  │  │  ├─ InlineAlert.tsx
│  │  │  ├─ InputDialog.tsx
│  │  │  ├─ LoadingOverlay.tsx
│  │  │  ├─ MyCommands.tsx
│  │  │  ├─ PrivilegeWarning.tsx
│  │  │  ├─ RecentlyUsed.tsx
│  │  │  ├─ ReservedAlert.tsx
│  │  │  ├─ ShareCollectionDialog.tsx
│  │  │  ├─ SidebarBottomRail.tsx
│  │  │  ├─ SidebarHeaderCard.tsx
│  │  │  ├─ StandardActionButton.tsx
│  │  │  ├─ StatusIndicator.tsx
│  │  │  ├─ ThemeSwitchButtons.tsx
│  │  │  ├─ Toast.tsx
│  │  │  ├─ UserSearchInput.tsx
│  │  │  └─ xrm-completions.ts
│  │  ├─ config/
│  │  │  ├─ actions.ts
│  │  │  ├─ diagnostics.ts
│  │  │  ├─ featuredActionTheme.ts
│  │  │  └─ moreFeatures.ts
│  │  ├─ contexts/
│  │  │  ├─ ThemeContext.tsx
│  │  │  └─ themePreferences.ts
│  │  ├─ hooks/
│  │  │  ├─ useFavoriteUsers.ts
│  │  │  └─ useImpersonation.ts
│  │  ├─ utils/
│  │  │  ├─ common-icons.ts
│  │  │  ├─ debounce.ts
│  │  │  ├─ iconMap.ts
│  │  │  └─ overlayFocus.ts
│  │  ├─ sidebar.css
│  │  ├─ sidebar.html
│  │  └─ sidebar.tsx
│  ├─ types/
│  │  ├─ custom-commands.ts
│  │  ├─ diagnostics.ts
│  │  ├─ global.d.ts
│  │  └─ messaging.ts
│  ├─ ui/
│  │  ├─ diagnostics/
│  │  │  ├─ DiagnosticsDialog.tsx
│  │  │  ├─ DiagnosticsState.tsx
│  │  │  ├─ DiagnosticsTable.tsx
│  │  │  └─ useDiagnosticsLauncher.ts
│  │  └─ material3/
│  │     ├─ material3Theme.ts
│  │     └─ material3Tokens.ts
│  ├─ utils/
│  │  ├─ activePageContext.ts
│  │  ├─ common-icons.ts
│  │  ├─ debounce.ts
│  │  ├─ dynamicsDetection.ts
│  │  ├─ iconMap.ts
│  │  └─ materialSymbolIcon.tsx
│  ├─ manifest.json
│  └─ popup.html
├─ tests/
│  ├─ background/
│  │  ├─ popupSidebarToggleClose.test.ts
│  │  └─ sidePanelTabScope.test.ts
│  ├─ content/
│  │  ├─ diagnosticsContext.test.ts
│  │  ├─ diagnosticsDataMapping.test.ts
│  │  ├─ diagnosticsDialog.test.ts
│  │  ├─ diagnosticsFetchXml.test.ts
│  │  ├─ diagnosticsLinks.test.ts
│  │  ├─ dialogTheme.test.ts
│  │  ├─ moreFeaturesActions.test.ts
│  │  ├─ pageContextBridge.test.ts
│  │  ├─ requestLoadingOverlay.test.ts
│  │  └─ webapiClientDiagnosticsQueries.test.ts
│  ├─ popup/
│  │  ├─ diagnosticsSection.test.ts
│  │  ├─ popupRuntimeInteraction.test.ts
│  │  └─ popupShellLayout.test.ts
│  ├─ services/
│  │  ├─ actionHandlerRegistryDiagnostics.test.ts
│  │  ├─ ExtensionConfigService.test.ts
│  │  ├─ MessageService.test.ts
│  │  └─ messageServiceToast.test.ts
│  ├─ sidebar/
│  │  ├─ diagnosticsSection.test.ts
│  │  ├─ featuredActions.test.ts
│  │  ├─ impersonationMaterialFlow.test.ts
│  │  ├─ materialSidebarLayout.test.ts
│  │  ├─ moreFeatures.test.ts
│  │  ├─ overlayFocus.test.ts
│  │  ├─ sidebarInteractionAccessibility.test.ts
│  │  ├─ standardActionButtonFocus.test.tsx
│  │  └─ themePreferences.test.ts
│  ├─ global-setup.ts
│  ├─ global-teardown.ts
│  ├─ setup.ts
│  └─ styleMock.ts
├─ .eslintignore
├─ .eslintrc.json
├─ .gitignore
├─ .prettierignore
├─ .prettierrc.json
├─ jest.config.cjs
├─ LICENSE
├─ package-lock.json
├─ package.json
├─ PRIVACY.md
├─ README.md
├─ tsconfig.json
├─ tsconfig.test.json
└─ vite.config.ts
```

## License and Privacy

- License: `MIT` via `LICENSE`
- Privacy note: `PRIVACY.md`

## Credits

- Bob Guidinger for the original impersonation concept
- Ivan Ficko for the original Level Up v3 impersonation contribution that this codebase builds on
