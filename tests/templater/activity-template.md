# Templater integration smoke test

Copy `dist/templater/activity.js` into the User scripts folder configured in Templater.
The script filename determines the function name (`activity`).

Use this template in a test note:

```javascript
<%*
const result = await tp.user.activity(tp, { size: 'medium' });

if (result === null) {
  tR += 'Modal canceled.';
} else {
  tR += `Activity: ${result.name}\nCategory: ${result.category}\nPublic: ${result.isPublic}`;
}
%>
```

Expected behavior:

1. The native Obsidian modal opens.
2. The activity form can be completed using the keyboard and pointer.
3. Confirm returns an object with `name`, `category`, `isPublic`, and `notes`.
4. Cancel, Escape, and the native close button return `null`.
5. Reopening the script works; no duplicate React root or stale overlay remains.
6. Select and Popover render inside the modal and remain above its content.

Do not paste this generated script into a folder under a Node package configured with
`"type": "module"`; Templater user scripts are CommonJS. A normal Obsidian vault's
configured user-scripts folder is the intended destination.
