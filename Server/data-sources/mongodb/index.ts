import mongoose from 'mongoose';

import * as environment from '@/Server/environment.js';

const PING_TIMEOUT_MS = 2000;

export async function connect(): Promise<void> {
  const connection = await mongoose.connect(environment.MONGODB_ATLAS_URI, {
    dbName: environment.MONGODB_DATABASE,
    retryWrites: true,
    w: 'majority',
  });

  console.log(`MongoDB connected to ${connection.connection.name}`);
}

/**
 * Whether the primary answers. A driver that has lost the primary stays
 * connected and fails every query after 30 seconds of server selection, so the
 * connection state alone doesn't show it.
 */
export async function pingPrimary(): Promise<boolean> {
  const { db } = mongoose.connection;

  if (!db) {
    return false;
  }

  try {
    await db.command(
      { ping: 1 },
      {
        readPreference: 'primary',
        signal: AbortSignal.timeout(PING_TIMEOUT_MS),
      }
    );
    return true;
  } catch (error) {
    console.error('MongoDB primary did not answer:', error);
    return false;
  }
}

export { mongoose };
