import dotenv from 'dotenv';
import mysql, { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';

export type SqlParam = string | number | boolean | null | Date | Buffer;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env (works whether running from src/ via tsx or dist/ via node)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const dbHost = process.env.MYSQL_HOST || 'localhost';
const dbPort = Number(process.env.MYSQL_PORT || 3306);
const dbName = process.env.MYSQL_DATABASE || 'krishimitra_db';

const writeUser = process.env.MYSQL_USER || 'root';
const writePassword = process.env.MYSQL_PASSWORD || '';

// Use dedicated read-only MySQL user if configured; otherwise fall back to MYSQL_USER
// while enforcing READ ONLY transactions inside executeReadQuery().
const readUser = process.env.MYSQL_READ_USER || writeUser;
const readPassword = process.env.MYSQL_READ_PASSWORD ?? writePassword;

export const readPool: Pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  user: readUser,
  password: readPassword,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 8,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+00:00',
});

export const writePool: Pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  user: writeUser,
  password: writePassword,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+00:00',
});

const READ_ONLY_PREFIX = /^\s*(SELECT|WITH)\b/i;
const FORBIDDEN_READ_TOKENS = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|REPLACE|GRANT|REVOKE|SET|CALL)\b/i;

/**
 * Executes a parameterized read-only SELECT query inside a READ ONLY transaction.
 */
export async function executeReadQuery<T extends RowDataPacket[]>(
  sql: string,
  params: SqlParam[] = []
): Promise<T> {
  if (!READ_ONLY_PREFIX.test(sql) || FORBIDDEN_READ_TOKENS.test(sql)) {
    throw new Error('Only safe parameterized SELECT queries are permitted in read-only mode.');
  }

  let conn: PoolConnection | undefined;
  try {
    conn = await readPool.getConnection();
    await conn.query('SET TRANSACTION READ ONLY');
    await conn.beginTransaction();
    const [rows] = await conn.execute<T>(sql, params);
    await conn.commit();
    return rows;
  } catch (err) {
    if (conn) {
      await conn.rollback().catch(() => undefined);
    }
    throw err;
  } finally {
    conn?.release();
  }
}

/**
 * Executes a parameterized write query (INSERT / UPDATE / DELETE) via the write pool.
 */
export async function executeWriteQuery(
  sql: string,
  params: SqlParam[] = []
): Promise<ResultSetHeader> {
  const [result] = await writePool.execute<ResultSetHeader>(sql, params);
  return result;
}

export async function testDatabaseConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    const [rows] = await readPool.query<RowDataPacket[]>('SELECT 1 AS ping');
    return { ok: Array.isArray(rows) && rows.length > 0 };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown database error' };
  }
}

export async function closePools(): Promise<void> {
  await Promise.allSettled([readPool.end(), writePool.end()]);
}
