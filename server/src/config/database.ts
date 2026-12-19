import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import { env } from './env.js';

export type SqlParam = string | number | boolean | null | Date | Buffer;

export const dbPool: Pool = mysql.createPool({
  host: env.mysqlHost,
  port: env.mysqlPort,
  user: env.mysqlReadUser,
  password: env.mysqlReadPassword,
  database: env.mysqlDatabase,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+00:00',
});

export async function queryDb<T extends RowDataPacket[]>(
  sql: string,
  params: SqlParam[] = []
): Promise<T> {
  const [rows] = await dbPool.execute<T>(sql, params);
  return rows;
}

export async function checkDbHealth(): Promise<{
  connected: boolean;
  database: string;
  host: string;
  error?: string;
}> {
  try {
    await dbPool.query('SELECT 1');
    return {
      connected: true,
      database: env.mysqlDatabase,
      host: env.mysqlHost,
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message || (err as { code?: string }).code || err.name
        : 'Database connection failed';
    return {
      connected: false,
      database: env.mysqlDatabase,
      host: env.mysqlHost,
      error: msg,
    };
  }
}

export async function closeDbPool(): Promise<void> {
  await dbPool.end().catch(() => undefined);
}
