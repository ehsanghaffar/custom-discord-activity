import type { Activity, GatewayActivityButton } from "./types.js";
import { ActivityType } from "./types.js";
import type { Config } from "./config.js";
import { applyVars } from "./vars.js";

const typeMap: Record<string, ActivityType> = {
    playing: ActivityType.Playing,
    streaming: ActivityType.Streaming,
    listening: ActivityType.Listening,
    watching: ActivityType.Watching,
    competing: ActivityType.Competing,
};

const PLACEHOLDER_RE = /^\{[a-zA-Z0-9_]+\}$/;

/** A resolved URL is non-empty, not a leftover {placeholder}, and parseable as a URI. */
function isResolvedUrl(value: string): boolean {
    if (!value) return false;
    if (PLACEHOLDER_RE.test(value)) return false;
    try {
        new URL(value);
        return true;
    } catch {
        return false;
    }
}

/**
 * Build the rich-presence payload from a config and resolved variables.
 *
 * The result uses the camelCase `SetActivity` shape consumed by
 * `@xhayper/discord-rpc`'s `setActivity` (which translates it to the raw RPC
 * payload) — NOT the snake_case wire format. This is what makes timestamps and
 * image assets actually reach Discord.
 */
export function createActivity(cfg: Config, vars: Record<string, string> = {}): Activity | undefined {
    if (!cfg.name) return;

    const activity: Activity = {
        name: applyVars(cfg.name, vars),
        type: typeMap[cfg.type],
        flags: 1 << 0,
        instance: true,
    };

    if (cfg.state) activity.state = applyVars(cfg.state, vars);
    if (cfg.details) activity.details = applyVars(cfg.details, vars);

    if (activity.type === ActivityType.Streaming && cfg.streamUrl) activity.url = applyVars(cfg.streamUrl, vars);

    switch (cfg.timestampMode) {
        case "now":
            activity.startTimestamp = Math.floor(Date.now() / 1000);
            break;
        case "time": {
            // Elapsed seconds since the start of the current local day.
            const now = new Date();
            activity.startTimestamp =
                Math.floor(Date.now() / 1000) - (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds());
            break;
        }
        case "custom":
            if (cfg.startTime !== undefined) activity.startTimestamp = cfg.startTime;
            if (cfg.endTime !== undefined) activity.endTimestamp = cfg.endTime;
            break;
        case "none":
        default:
            break;
    }

    if (cfg.largeImage) {
        activity.largeImageKey = applyVars(cfg.largeImage, vars);
        if (cfg.largeText) activity.largeImageText = applyVars(cfg.largeText, vars);
    }
    if (cfg.smallImage) {
        activity.smallImageKey = applyVars(cfg.smallImage, vars);
        if (cfg.smallText) activity.smallImageText = applyVars(cfg.smallText, vars);
    }

    const buttons: Array<GatewayActivityButton> = [];
    for (const b of [cfg.button0, cfg.button1, cfg.button2]) {
        if (!b?.text) continue;
        const label = applyVars(b.text, vars);
        const url = b.url ? applyVars(b.url, vars) : "";
        if (!isResolvedUrl(url)) continue;
        buttons.push({ label, url });
    }
    if (buttons.length) activity.buttons = buttons;

    return activity;
}
