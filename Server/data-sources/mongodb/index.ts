import mongoose from 'mongoose';

const PING_TIMEOUT_MS = 2000;

export async function connect(): Promise<void> {
  const uri = process.env.MONGODB_ATLAS_URI;

  if (!uri) {
    throw new Error('MONGODB_ATLAS_URI environment variable is required');
  }

  // Without a name Mongo uses `test`, which development already holds.
  const connection = await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DATABASE || 'test',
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
      { readPreference: 'primary', timeoutMS: PING_TIMEOUT_MS }
    );
    return true;
  } catch (error) {
    console.error('MongoDB primary did not answer:', error);
    return false;
  }
}

export { mongoose };
