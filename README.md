# custom-discord-activity

CLI to broadcast a custom Discord Rich Presence activity via Discord RPC. Works with any app or no app (just configure an application).

## Setup

1. Create an application at https://discord.com/developers/applications and copy its ID.
2. (Optional) Upload images in the Rich Presence tab to get asset keys.
3. Install deps: `npm install`
4. Build: `npm run build`

## Usage

```bash
node dist/index.js init -o activity.json
# edit activity.json (and optionally vars.json)
node dist/index.js start -c activity.json   # Ctrl+C to stop
node dist/index.js start -c activity.json -v vars.json   # with a variables file
node dist/index.js set -c activity.json      # one-shot
node dist/index.js stop -c activity.json     # clear
```

## Variables

Any field in `activity.json` can use `{variable}` placeholders (e.g. `{app_name}`, `{button0_url}`). Placeholders are resolved from these sources, in order (later sources win):

1. Environment variables (seeded automatically)
2. `vars.json` (passed with `-v`, or the default `vars.json` next to `activity.json`)
3. A `vars` block declared directly inside `activity.json`

If a placeholder has no matching variable, it is left as-is in the output.

Example `vars.json`:
```json
{
  "app_name": "Ætheric Loom",
  "details": "unspooling the 9th filament",
  "state": "In a custom state",
  "button0_text": "Website",
  "button0_url": "https://eindev.ir"
}
```

You can also declare variables directly in `activity.json` under a top-level `vars` key (see `examples/activity.example.json`), so a separate `vars.json` is optional.

## Notes

- Requires Discord desktop client running and logged in.
- `largeImage`/`smallImage` must be registered asset keys in your app (arbitrary URLs are not supported by RPC).
- Activity appears as "Playing <name>".
EOF