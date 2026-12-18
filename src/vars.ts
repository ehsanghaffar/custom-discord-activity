import { readFile } from "node:fs/promises";
import path from "node:path";

const PLACEHOLDER_RE = /\{([a-zA-Z0-9_]+)\}/g;

export async function loadVars(path?: string): Promise<Record<string, string>> {
    const out: Record<string, string> = { ...process.env } as Record<string, string>;
    if (path) {
        const json = await readJsonSafe(path);
        if (json && typeof json === "object" && !Array.isArray(json)) {
            for (const [k, v] of Object.entries(json)) out[k] = String(v);
        }
    }
    return out;
}

export function mergeVars(...sources: Array<Record<string, string> | undefined>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const src of sources) {
        if (!src) continue;
        for (const [k, v] of Object.entries(src)) out[k] = String(v);
    }
    return out;
}

export function applyVars(value: string, vars: Record<string, string>): string {
    return value.replace(PLACEHOLDER_RE, (_, key) => (key in vars ? vars[key] : `{${key}}`));
}

/**
 * Load the variables for a config: the explicitly-passed `varsPath`, or the
 * default `vars.json` next to the config file. The result is seeded with
 * `process.env` and overlaid with the file's entries; a missing or invalid file
 * simply leaves the env seeding in place.
 */
export async function resolveVars(configPath: string, varsPath?: string): Promise<Record<string, string>> {
    const target = varsPath ?? path.join(path.dirname(configPath), "vars.json");
    return loadVars(target);
}

async function readJsonSafe(file: string): Promise<unknown> {
    try {
        return JSON.parse(await readFile(file, "utf8"));
    } catch {
        return null;
    }
}
