import type { Request, Response } from 'express';
import { createApiApp } from '../server/app.ts';
import { initStore } from '../server/store.ts';

const app = createApiApp();
let storeInitPromise: Promise<void> | null = null;

function ensureStoreInitialized(): Promise<void> {
  if (!storeInitPromise) {
    storeInitPromise = initStore().catch(() => {
      storeInitPromise = null;
    });
  }
  return storeInitPromise;
}

export default async function handler(req: Request, res: Response) {
  await ensureStoreInitialized();
  return app(req, res);
}
