import express from 'express';
import dotenv from 'dotenv';
import dns from 'dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

dotenv.config();

import apiRouter, { processGoogleCallback } from '../server/api.ts';

const app = express();

app.use(express.json());
app.use('/api', apiRouter);
app.get(['/auth/google/callback', '/auth/google/callback/'], processGoogleCallback);

export default app;
