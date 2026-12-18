# ObsidianHost

`openObsidianModal` mounts a shared React view inside Obsidian's native `Modal` class.

## Runtime contract

The adapter receives the `app` instance and the Obsidian API module exposed by Templater:

```ts
const result = await openObsidianModal(
  { app: tp.app, obsidian: tp.obsidian },
  {
    component: ActivityModal,
    ariaLabelledBy: 'activity-modal-title',
    size: 'medium',
  },
);
```

The call resolves with the value passed to `onConfirm`, or `null` when the user cancels, presses Escape, or closes Obsidian's native modal. `includeBaseStyles` defaults to `true`; the browser lab sets it to `false` because Vite already loads the base stylesheet there.

## Lifecycle

- `onOpen`: add scoped host classes, create separate React and Radix portal roots, then mount the component.
- `onClose`: unmount React, remove rendered content and resolve the pending promise.
- Radix portals target the modal-owned `.radix-portal-container`, not `document.body`.
- Scoped styles are injected once per document and can be safely reused by later modal instances.

## Important boundary

This adapter deliberately uses a structural type for the small portion of the Obsidian API it needs. It does not import `obsidian` as a runtime dependency. Templater supplies the actual class at runtime through `tp.obsidian.Modal`.

The adapter is source implementation only at this stage. The CommonJS entry and final bundle are produced in Stage 4.
