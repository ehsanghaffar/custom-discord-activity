#!/usr/bin/env node
import { createRequire } from "node:module";
import { Command } from "commander";
import { initConfig, initHint } from "./commands/init.js";
import { setOnce } from "./commands/set.js";
import { start } from "./commands/start.js";
import { stop } from "./commands/stop.js";

const require = createRequire(import.meta.url);
const pkg = require("../package.json") as { version: string };

const program = new Command();
program.name("cda").description("Custom Discord Activity CLI").version(pkg.version);

program
    .command("init")
    .description("Create an activity.json config")
    .option("-o, --output <path>", "output path", "activity.json")
    .action(async (opts) => {
        await initConfig(opts.output);
        console.log(`Wrote ${opts.output}`);
        console.log(initHint());
    });

program
    .command("start")
    .description("Start broadcasting activity")
    .option("-c, --config <path>", "config path", "activity.json")
    .option("-v, --vars <path>", "variables json/env file")
    .action(async (opts) => {
        await start(opts.config, opts.vars);
    });

program
    .command("set")
    .description("Set activity once")
    .option("-c, --config <path>", "config path", "activity.json")
    .option("-v, --vars <path>", "variables json/env file")
    .action(async (opts) => {
        await setOnce(opts.config, opts.vars);
        console.log("Activity set");
    });

program
    .command("stop")
    .description("Clear activity")
    .option("-c, --config <path>", "config path to read applicationId from")
    .option("-a, --appid <id>", "application id to clear directly (no config needed)")
    .action(async (opts) => {
        await stop(opts.config, opts.appid);
        console.log("Activity cleared");
    });

program.parseAsync(process.argv).catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
});
