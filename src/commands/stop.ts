import { loadConfig } from "../config.js";
import { connect } from "../rpc.js";

/**
 * Clear the current Rich Presence for the given application. Pass a config
 * path to resolve the applicationId from it, or an explicit applicationId to
 * clear without a config file.
 */
export async function stop(configPath?: string, applicationId?: string): Promise<void> {
    const appId = applicationId ?? (configPath ? (await loadConfig(configPath)).config.applicationId : undefined);
    if (!appId) {
        throw new Error("No applicationId: provide a --config file or a --appid value.");
    }

    const rpc = await connect(appId);
    await rpc.set(null);
    await rpc.close();
}
