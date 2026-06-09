import mysql, { Pool } from "mysql2/promise";

declare global {
  var mariadbPool: Pool | undefined;
}

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.MARIADB_HOST ?? "localhost",
    port: Number(process.env.MARIADB_PORT ?? 3306),
    user: process.env.MARIADB_USER ?? "admin",
    password: process.env.MARIADB_PASSWORD ?? "admin123",
    database: process.env.MARIADB_DATABASE ?? "spotify",
    connectionLimit: 10,
    waitForConnections: true,
    namedPlaceholders: true,
  });
}

export const pool: Pool = global.mariadbPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  global.mariadbPool = pool;
}

export async function pingMariaDB(): Promise<boolean> {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
}
