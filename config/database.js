const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

// Railway / PlanetScale / cloud providers set DATABASE_URL automatically.
// We parse it if present, otherwise fall back to individual env vars.
const parseDbUrl = (url) => {
  try {
    const u = new URL(url);
    return {
      username: u.username,
      password: u.password,
      database: u.pathname.replace('/', ''),
      host:     u.hostname,
      port:     parseInt(u.port, 10) || 3306,
    };
  } catch {
    return null;
  }
};

const fromUrl = process.env.DATABASE_URL ? parseDbUrl(process.env.DATABASE_URL) : null;

const base = {
  dialect: 'mysql',
  define: {
    underscored:  true,
    timestamps:   true,
    createdAt:    'created_at',
    updatedAt:    'updated_at',
  },
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
};

module.exports = {
  development: {
    ...base,
    username: fromUrl?.username || process.env.DB_USER     || 'root',
    password: fromUrl?.password || process.env.DB_PASSWORD || '',
    database: fromUrl?.database || process.env.DB_NAME     || 'softlend_db',
    host:     fromUrl?.host     || process.env.DB_HOST     || 'localhost',
    port:     fromUrl?.port     || parseInt(process.env.DB_PORT, 10) || 3306,
    logging:  false,
  },
  test: {
    ...base,
    username: process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME_TEST || 'softlend_test_db',
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT, 10) || 3306,
    logging:  false,
  },
  production: {
    ...base,
    username: fromUrl?.username || process.env.DB_USER,
    password: fromUrl?.password || process.env.DB_PASSWORD,
    database: fromUrl?.database || process.env.DB_NAME,
    host:     fromUrl?.host     || process.env.DB_HOST,
    port:     fromUrl?.port     || parseInt(process.env.DB_PORT, 10) || 3306,
    logging:  false,
    pool:     { max: 20, min: 5, acquire: 30000, idle: 10000 },
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    },
  },
};
