import { ActivityType } from "discord-api-types/v10";
import type { GatewayActivityButton } from "discord-api-types/v10";

/**
 * The rich-presence object passed to `setActivity`. Uses the camelCase shape
 * the `@xhayper/discord-rpc` client expects and translates to the raw RPC
 * payload — this is the library's public contract, not the wire format.
 */
export interface Activity {
    name: string;
    type: ActivityType;
    url?: string;
    state?: string;
    details?: string;
    startTimestamp?: number;
    endTimestamp?: number;
    largeImageKey?: string;
    smallImageKey?: string;
    largeImageText?: string;
    smallImageText?: string;
    partyId?: string;
    partySize?: number;
    partyMax?: number;
    instance?: boolean;
    buttons?: GatewayActivityButton[];
    flags?: number;
}

export { ActivityType };
export type { GatewayActivityButton };
