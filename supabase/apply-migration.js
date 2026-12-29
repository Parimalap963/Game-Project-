/**
 * AgriAssist AI: Supabase Database Migration Runner
 * 
 * Applies `/supabase/migrations/001_initial_schema.sql` to Supabase PostgreSQL.
 * Supports:
 *  1. Direct connection via DATABASE_URL (or SUPABASE_DB_URL)
 *  2. Supabase SQL REST endpoint via SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dynamically load dotenv and pg from local or server/node_modules
let dotenv, pg;

try {
  dotenv = (await import('dotenv')).default;
} catch {
  dotenv = (await import(pathToFileURL(path.resolve(__dirname, '../server/node_modules/dotenv/lib/main.js')).href)).default;
}

try {
  pg = (await import('pg')).default;
} catch {
  pg = (await import(pathToFileURL(path.resolve(__dirname, '../server/node_modules/pg/lib/index.js')).href)).default;
}

// Load environment variables from root or server .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../server/.env') });

const { Client } = pg;

async function runDirectSqlMigration(connectionString, sqlContent) {
  console.log('🔄 Connecting to PostgreSQL database...');
  const client = new Client({
    connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database successfully.');
    console.log('⚡ Executing migration: 001_initial_schema.sql...');
    
    await client.query(sqlContent);
    console.log('✅ Migration executed successfully!');

    // Verification check
    const tablesRes = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'farms', 'advisories');
    `);
    console.log(`📊 Verified tables created:`, tablesRes.rows.map(r => r.table_name).join(', '));

    const usersCount = await client.query('SELECT count(*) FROM users;');
    const farmsCount = await client.query('SELECT count(*) FROM farms;');
    const advisoriesCount = await client.query('SELECT count(*) FROM advisories;');

    console.log(`🌱 Seed Data Summary:`);
    console.log(`   - Users:      ${usersCount.rows[0].count}`);
    console.log(`   - Farms:      ${farmsCount.rows[0].count}`);
    console.log(`   - Advisories: ${advisoriesCount.rows[0].count}`);

  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    if (err.position) {
      console.error(`   Error position: ${err.position}`);
    }
    throw err;
  } finally {
    await client.end();
  }
}

async function runSupabaseRestMigration(supabaseUrl, serviceRoleKey, sqlContent) {
  console.log(`🔄 Attempting to execute SQL via Supabase endpoint (${supabaseUrl})...`);
  
  // Clean url
  const cleanUrl = supabaseUrl.replace(/\/$/, '');
  const sqlEndpoint = `${cleanUrl}/rest/v1/rpc/exec_sql`;

  try {
    const response = await fetch(sqlEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': serviceRoleKey,
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ query: sqlContent })
    });

    if (response.ok) {
      console.log('✅ Migration applied successfully via Supabase service role RPC.');
      return;
    }

    const errText = await response.text();
    console.warn('⚠️ Supabase REST RPC did not accept direct SQL query (exec_sql RPC not exposed).');
    console.log('ℹ️ Tip: For Supabase Cloud, please set your direct DATABASE_URL in .env:');
    console.log('   DATABASE_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require"');
    console.log(`   Supabase response was: ${response.status} ${errText}`);
  } catch (err) {
    console.warn(`⚠️ Supabase REST error: ${err.message}`);
  }
}

async function main() {
  console.log('====================================================');
  console.log('🌱 AgriAssist AI - Database Schema & Seed Migration');
  console.log('====================================================');

  const migrationFile = path.resolve(__dirname, 'migrations/001_initial_schema.sql');
  if (!fs.existsSync(migrationFile)) {
    console.error(`❌ Migration file not found at: ${migrationFile}`);
    process.exit(1);
  }

  const sqlContent = fs.readFileSync(migrationFile, 'utf8');
  const databaseUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (databaseUrl) {
    try {
      await runDirectSqlMigration(databaseUrl, sqlContent);
      console.log('🎉 Database migration complete!');
      process.exit(0);
    } catch (e) {
      process.exit(1);
    }
  } else if (supabaseUrl && serviceRoleKey) {
    await runSupabaseRestMigration(supabaseUrl, serviceRoleKey, sqlContent);
  } else {
    console.log('ℹ️ No active DATABASE_URL or SUPABASE_URL found in environment variables.');
    console.log('👉 Please set DATABASE_URL in your .env file:');
    console.log('   DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:[PORT]/postgres?sslmode=require"');
    console.log('   or copy .env.example to .env and fill in your Supabase connection string.');
    console.log('----------------------------------------------------');
    console.log('📁 You can also copy the content of:');
    console.log(`   ${migrationFile}`);
    console.log('   directly into the Supabase Dashboard -> SQL Editor.');
    process.exit(0);
  }
}

main();
