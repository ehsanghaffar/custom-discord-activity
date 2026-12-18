import { loadConfig } from "../config.js";
import { createActivity } from "../activity.js";
import { connect } from "../rpc.js";

import { resolveVars, mergeVars } from "../vars.js";

const REFRESH_MS = 15000;

export async function start(configPath: string, varsPath?: string): Promise<void> {
    const { config: cfg, vars: activityVars } = await loadConfig(configPath);
    // Precedence: env < vars.json < activity.json "vars" block
    const vars = mergeVars(await resolveVars(configPath, varsPath), activityVars);

    const rpc = await connect(cfg.applicationId);
    console.log(`Connected to Discord (application ${cfg.applicationId}). Broadcasting… (Ctrl+C to stop)`);

    const tick = async (): Promise<void> => {
        const activity = await createActivity(cfg, vars);
        await rpc.set(activity ?? null);
    };

    await tick().catch(console.error);
    const interval = setInterval(() => tick().catch(console.error), REFRESH_MS);

    const shutdown = async (): Promise<void> => {
        clearInterval(interval);
        await rpc.set(null).catch(() => {});
        await rpc.close().catch(() => {});
        console.log("Activity cleared. Goodbye.");
        process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

    // Keep the process alive until a signal arrives.
    await new Promise<void>(() => {});
}
