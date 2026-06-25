#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const mysql = require('mysql2/promise');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');
const ENV_EXAMPLE = path.join(ROOT, '.env.example');

const loadEnvFile = () => {
  if (!fs.existsSync(ENV_PATH)) {
    fs.copyFileSync(ENV_EXAMPLE, ENV_PATH);
    console.log('Created .env from .env.example');
  }

  const content = fs.readFileSync(ENV_PATH, 'utf8');
  const env = {};
  content.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx === -1) return;
    env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  });
  return env;
};

const saveEnvValue = (key, value) => {
  let content = fs.readFileSync(ENV_PATH, 'utf8');
  const pattern = new RegExp(`^${key}=.*$`, 'm');
  if (pattern.test(content)) {
    content = content.replace(pattern, `${key}=${value}`);
  } else {
    content += `\n${key}=${value}\n`;
  }
  fs.writeFileSync(ENV_PATH, content);
};

const promptPassword = () =>
  new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question('Enter MySQL root password: ', (answer) => {
      rl.close();
      resolve(answer);
    });
  });

const testConnection = async (config) => {
  const connection = await mysql.createConnection({
    host: config.DB_HOST || 'localhost',
    port: parseInt(config.DB_PORT, 10) || 3306,
    user: config.DB_USER || 'root',
    password: config.DB_PASSWORD || '',
  });
  await connection.ping();
  return connection;
};

const ensureDatabase = async (connection, dbName) => {
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
};

const runMigrations = () => {
  execSync('npx sequelize-cli db:migrate', {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...require('dotenv').config({ path: ENV_PATH }).parsed },
  });
};

const main = async () => {
  require('dotenv').config({ path: ENV_PATH });
  const env = loadEnvFile();

  let password = process.argv[2] || process.env.DB_PASSWORD || env.DB_PASSWORD;
  const isPlaceholder = !password || password === 'your_password';

  if (isPlaceholder) {
    console.log('\nSoftLend DB Setup');
    console.log('Use the same password that works with: mysql -u root -p\n');
    password = await promptPassword();
  }

  const config = {
    DB_HOST: env.DB_HOST || 'localhost',
    DB_PORT: env.DB_PORT || '3306',
    DB_USER: env.DB_USER || 'root',
    DB_PASSWORD: password,
    DB_NAME: env.DB_NAME || 'softlend_db',
  };

  try {
    console.log('Testing MySQL connection...');
    const connection = await testConnection(config);
    console.log('Connection successful.');

    console.log(`Ensuring database "${config.DB_NAME}" exists...`);
    await ensureDatabase(connection, config.DB_NAME);
    await connection.end();

    saveEnvValue('DB_PASSWORD', password);
    console.log('Updated DB_PASSWORD in .env');

    console.log('Running migrations...');
    process.env.DB_PASSWORD = password;
    runMigrations();

    console.log('\nSetup complete. Start the server with: npm start\n');
  } catch (error) {
    console.error('\nSetup failed:', error.message);
    console.error('\nTips:');
    console.error('  1. Confirm MySQL is running: brew services list | grep mysql');
    console.error('  2. Test manually: mysql -u root -p');
    console.error('  3. Re-run with password: npm run setup:db -- YOUR_PASSWORD\n');
    process.exit(1);
  }
};

main();
