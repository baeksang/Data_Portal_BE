import { buildApp } from './app.js';
import { env } from './utils/env.js';

async function start() {
  const app = await buildApp();

  if (app.server.listening) return;

  await app.listen({ port: Number(env.PORT), host: '0.0.0.0' });

  let isClosing = false;
  const close = async () => {
    if (isClosing) return;
    isClosing = true;

    try {
      await app.close();
    } finally {
      process.exit(0);
    }
  };

  // Ensure job-control signals (Ctrl+C/Z) cleanly close the server so the port is released.
  process.on('SIGINT', close);
  process.on('SIGTERM', close);
  process.on('SIGTSTP', close);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
