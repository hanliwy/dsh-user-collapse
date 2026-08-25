# dsh-user-collapse

English | [中文](README.zh.md)

A presentation-only dsh Web UI plugin that collapses long user messages. Short messages keep the built-in bubble layout; messages taller than the default 192px (about eight lines) show an expand/collapse control instead of occupying the full conversation column.

## What it is

- **Long-message control**: user and steering bubbles are clamped to 192px by default.
- **Explicit disclosure**: an `Expand (N lines)` button reveals the complete message; `Collapse` restores the compact view.
- **Built-in message features retained**: images, reference chips, extra JSON blocks, hover time, and copy action remain available.
- **Theme-aware presentation**: the plugin uses dsh `--dsw-*` semantic tokens and works with light and dark skins.
- **No model-plane changes**: it does not append events, modify prompts, or change provider requests.

## Install

### From a local checkout

From the directory containing this plugin:

```sh
dsh plugin --profile web add link:$(pwd)
```

Or, from the DeepSeek Harness checkout:

```sh
pnpm dsh plugin --profile web add ../dsh-user-collapse
```

Restart the Web profile after installing or removing the bundle:

```sh
./restart.sh
```

The package ships its built `lib/` and `client/` artifacts, so a local checkout does not need a build step during `dsh plugin add`.

### From GitHub

After publishing the repository, install the checkout directly from GitHub:

```sh
dsh plugin --profile web add github:<owner>/<repository>
```

For a GitHub-hosted source install, keep the generated `client/client.js` and `lib/` artifacts in the repository. The package's `prepare` script can rebuild them when the install environment permits package scripts.

## Behavior

A user or steering bubble is collapsed only when its rendered content exceeds the 192px default height. The collapsed edge uses a subtle fade into the bubble background. The toggle is keyboard-focusable and exposes `aria-expanded`.

The expand label reports the approximate rendered line count. The value is measured from the actual bubble content, so wrapping changes caused by the viewport are reflected when the message is rendered.

The renderer keeps the original text as the copy source. Copying a message does not include the expand/collapse label or the clock.

## Implementation

The package is an installable dsh bundle with a browser client half:

- `cordis.patch.yml` inserts the `dsh-user-collapse` Loader row.
- `dsh.client` declares the Web client module and its `conversation.chat.node` dependency.
- The client registers priority `-1` shadow entries for the keyed `user` and `steering` renderers. dsh's built-in renderers use the default priority `0`, so the lower-priority plugin renderer wins while the bundle is mounted.
- Removing the bundle disposes those registrations and exposes the built-in renderers again.

The external bundle layout follows the [dsh-skins package pattern](https://github.com/DamonKoy/dsh-web-ui/tree/main/packages/dsh-skins): a Node Loader entry, a `dsh.bundle` patch, and a prebuilt browser client artifact.

## Build and typecheck

```sh
npm install
npm run typecheck
npm run build
```

Build output:

```text
lib/index.js
lib/types/index.d.ts
client/client.js
client/client.js.map
```

## Model Experience

None. This plugin changes browser presentation only. It does not add tools, system-prompt text, model-visible context, or durable session events.

### KV Cache effect

None. The plugin does not change any model request or prompt prefix.

## Known Limitations and Deferred Work

- **Web GUI only** — the plugin requires the dsh Web conversation slot and has no effect in headless or non-Web profiles.
- **Built-in renderer takeover** — the plugin shadows the current `user` and `steering` keyed renderers. If dsh changes those renderer props or the slot contract, this package may need a compatibility update.
- **Fixed default height** — the current default is 192px. Runtime settings for user-configurable height are not implemented.
- **Reference icons** — reference labels remain visible as chips, but the external bundle does not import the built-in conversation package's private reference-icon component.
