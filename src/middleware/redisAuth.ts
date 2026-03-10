import { Request, Response, NextFunction } from 'express';
import { createClient, RedisClientType } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

let redisClient: RedisClientType | null = null;

const getRedisClient = async (): Promise<RedisClientType> => {
  if (redisClient) {
    return redisClient;
  }

  redisClient = createClient({
    socket: {
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
    },
    password: process.env.REDIS_PASSWORD || undefined,
  });

  redisClient.on('error', (err: Error) => {
    console.error('Redis Client Error', err.message);
  });

  await redisClient.connect();
  return redisClient;
};

/**
 * Middleware that expects an auth key in the `x-auth-key` header.
 * It looks up the key in Redis and ensures it exists and isn't expired
 * (TTL &gt; 0). If the check passes `next()` is called, otherwise a 401
 * response is sent.
 */
export const redisAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const headerName = process.env.REDIS_AUTH_HEADER || 'x-auth-key';
  const key = req.header(headerName);
  if (!key) {
    return res.status(401).json({
      success: false,
      error: { statusCode: 401, message: 'Missing authentication key' },
    });
  }

  try {
    const client = await getRedisClient();
    const exists = await client.exists(key);
    if (!exists) {
      return res.status(401).json({
        success: false,
        error: { statusCode: 401, message: 'Invalid or expired key' },
      });
    }

    const ttl = await client.ttl(key);
    // See Redis' TTL command docs: https://redis.io/docs/latest/commands/ttl/
    if (ttl === -1 || ttl > 0) {
      return next();
    } 

    return res.status(401).json({
      success: false,
      error: { statusCode: 401, message: 'Key is invalid or has expired' },
    });
  
  } catch (err: unknown) {
    // TS treats catch as `unknown` by default; narrow it for logging
    console.error('redisAuth middleware error', err instanceof Error ? err.message : err);
    return res.status(500).json({
      success: false,
      error: { statusCode: 500, message: 'Internal server error' },
    });
  }
};