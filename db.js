require('dotenv').config();
const mysql = require('mysql2/promise');

function parseDbConfig() {
  const rawHost = process.env.DB_HOST || 'localhost';
  const host = rawHost.split(':')[0];
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  // On Railway, DB_HOST may end with /railway while DB_NAME is set to tigertix
  const hostDbMatch = rawHost.match(/\/([^/]+)$/);
  const database = hostDbMatch ? hostDbMatch[1] : (process.env.DB_NAME || 'tigertix');

  return {
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true
  };
}

const pool = mysql.createPool(parseDbConfig());

module.exports = pool;
