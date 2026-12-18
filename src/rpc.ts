import { Client } from "@xhayper/discord-rpc";
import type { Activity } from "./types.js";

export interface RpcHandle {
    set: (activity: Activity | null) => Promise<void>;
    close: () => Promise<void>;
}

export async function connect(appId: string): Promise<RpcHandle> {
    const client = new Client({ clientId: appId });

    await new Promise<void>((resolve, reject) => {
        const onError = (e: Error) => {
            client.off("ready", onReady);
            reject(new Error(`Discord RPC error: ${e.message}. Is Discord desktop running?`));
        };
        const onReady = () => {
            client.off("error", onError);
            resolve();
        };
        client.on("ready", onReady);
        client.on("error", onError);
        client.login().catch((e: Error) => {
            client.off("ready", onReady);
            reject(e);
        });
    });

    const set = async (activity: Activity | null): Promise<void> => {
        if (activity === null) {
            await client.user?.clearActivity(process.pid);
        } else {
            await client.user?.setActivity(activity, process.pid);
        }
    };

    const close = async (): Promise<void> => {
        try {
            await client.destroy();
        } catch {
            /* ignore close errors */
        }
    };

    return { set, close };
}
