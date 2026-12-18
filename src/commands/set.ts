import { loadConfig } from "../config.js";
import { createActivity } from "../activity.js";
import { connect } from "../rpc.js";

import { resolveVars, mergeVars } from "../vars.js";

export async function setOnce(configPath: string, varsPath?: string): Promise<void> {
    const { config: cfg, vars: activityVars } = await loadConfig(configPath);
    const fileVars = await resolveVars(configPath, varsPath);
    // Precedence: env < vars.json < activity.json "vars" block
    const vars = mergeVars(fileVars, activityVars);
    const activity = await createActivity(cfg, vars);
    const rpc = await connect(cfg.applicationId);
    await rpc.set(activity ?? null);
    await rpc.close();
}
