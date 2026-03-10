import { Pool, QueryResult } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
});

pool.on('error', (err: Error) => {
  console.error('Unexpected error on idle client', err.message);
});

export const query = (text: string, params?: unknown[]): Promise<QueryResult> => {
  return pool.query(text, params as any[]);
};

export const getConnection = () => {
  return pool.connect();
};

export default pool;
