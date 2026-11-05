#!/usr/bin/env node
/**
 * Workspace-local Wrangler wrapper.
 *
 * Keeps the Wrangler session inside this repository (`.wrangler-home/`, ignored
 * by git) so deployments can be run from this workspace without relying on the
 * user-level Wrangler config directory.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const root = process.cwd();
const home = process.env.WRANGLER_HOME || path.join(root, '.wrangler-home');
const wrangler = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

const env = {
  ...process.env,
  WRANGLER_HOME: home,
  XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME || path.join(home, 'config'),
  WRANGLER_LOG_PATH: process.env.WRANGLER_LOG_PATH || path.join(home, 'logs'),
};

const child = spawn(process.execPath, [wrangler, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env,
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
