import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

export const template = {
    applicationId: "123456789012345678",
    name: "My Custom Activity",
    details: "Doing something cool",
    state: "In a custom state",
    type: "playing",
    timestampMode: "now",
    largeImage: "logo",
    largeText: "My App",
    button0: { text: "Website", url: "https://example.com" },
};

export async function initConfig(path: string): Promise<void> {
    await writeFile(path, JSON.stringify(template, null, 2) + "\n", "utf8");
}

const require = createRequire(import.meta.url);
const pkg = require("../../package.json") as { name: string };

export function initHint(): string {
    return [
        `Created ${pkg.name} config. Next steps:`,
        `  1. Replace "applicationId" with your app id from https://discord.com/developers/applications`,
        "  2. (Optional) Add image assets under the Rich Presence tab, then set largeImage/smallImage",
        `  3. Run "cda start" to broadcast, or "cda set" to set once`,
    ].join("\n");
}
