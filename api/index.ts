import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildApp } from '../apps/api/dist/apps/api/src/app.js';

const appPromise = buildApp({ logger: false }).then(async (app) => {
  await app.ready();
  return app;
});

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const app = await appPromise;
  app.server.emit('request', req, res);
}
