import { z } from "zod";
import { readFile } from "node:fs/promises";

export const ActivityTypeSchema = z.enum(["playing", "streaming", "listening", "watching", "competing"]);
export const TimestampModeSchema = z.enum(["none", "now", "time", "custom"]);

export const ButtonSchema = z.object({
    text: z.string().max(31).optional(),
    url: z.string().optional(),
});

export const ConfigSchema = z.object({
    applicationId: z.string().regex(/^\d+$/, "applicationId must be numeric"),
    name: z.string().min(1).max(128),
    details: z.string().max(128).optional(),
    state: z.string().max(128).optional(),
    type: ActivityTypeSchema.default("playing"),
    streamUrl: z.string().optional(),
    timestampMode: TimestampModeSchema.default("none"),
    startTime: z.number().int().nonnegative().optional(),
    endTime: z.number().int().nonnegative().optional(),
    largeImage: z.string().optional(),
    largeText: z.string().max(128).optional(),
    smallImage: z.string().optional(),
    smallText: z.string().max(128).optional(),
    button0: ButtonSchema.optional(),
    button1: ButtonSchema.optional(),
    button2: ButtonSchema.optional(),
    /** Variables declared directly in activity.json; merged with vars.json/env when resolving placeholders. */
    vars: z.record(z.string()).optional(),
}).passthrough().superRefine((cfg, ctx) => {
    if (cfg.type === "streaming" && !cfg.streamUrl) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["streamUrl"], message: "streamUrl required for streaming type" });
    }
    if (cfg.type === "streaming" && cfg.streamUrl && !/https?:\/\/(www\.)?(twitch\.tv|youtube\.com)\/\w+/.test(cfg.streamUrl)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["streamUrl"], message: "invalid stream url" });
    }
    if (cfg.timestampMode === "custom" && (cfg.startTime === undefined && cfg.endTime === undefined)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["timestampMode"], message: "startTime or endTime required for custom mode" });
    }
});

export type Config = z.infer<typeof ConfigSchema>;

export interface LoadedConfig {
    config: Config;
    /** Variables declared directly in activity.json (under the "vars" key). */
    vars: Record<string, string>;
}

export async function loadConfig(path: string): Promise<LoadedConfig> {
    const raw = await readFile(path, "utf8");
    const json = JSON.parse(raw);
    const parsed = ConfigSchema.parse(json);
    const vars: Record<string, string> = {};
    if (parsed.vars && typeof parsed.vars === "object" && !Array.isArray(parsed.vars)) {
        for (const [k, v] of Object.entries(parsed.vars)) vars[k] = String(v);
    }
    return { config: parsed, vars };
}