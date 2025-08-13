#!/usr/bin/env node

/**
 * Test database connection script
 * Tests both individual database config and DATABASE_URL
 */

require('dotenv').config();
const { Pool } = require('pg');

async function testConnection() {
  console.log('🔍 Testing database connection...\n');

  // Test individual config
  console.log('📋 Testing individual database configuration:');
  const individualConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'tree_api',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    ssl: process.env.DB_SSL === 'true',
  };

  console.log('   Host:', individualConfig.host);
  console.log('   Port:', individualConfig.port);
  console.log('   Database:', individualConfig.database);
  console.log('   User:', individualConfig.user);
  console.log('   SSL:', individualConfig.ssl);

  try {
    const individualPool = new Pool(individualConfig);
    const client = await individualPool.connect();
    const result = await client.query('SELECT NOW() as current_time, version()');
    console.log('   ✅ Individual config: Connected successfully');
    console.log('   Current time:', result.rows[0].current_time);
    client.release();
    await individualPool.end();
  } catch (error) {
    console.log('   ❌ Individual config: Connection failed');
    console.log('   Error:', error.message);
  }

  console.log('\n📋 Testing DATABASE_URL configuration:');

  if (process.env.DATABASE_URL) {
    console.log('   URL:', process.env.DATABASE_URL.replace(/:[^:@]*@/, ':****@'));

    try {
      const urlPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      });
      const client = await urlPool.connect();
      const result = await client.query('SELECT NOW() as current_time, version()');
      console.log('   ✅ DATABASE_URL: Connected successfully');
      console.log('   Current time:', result.rows[0].current_time);
      client.release();
      await urlPool.end();
    } catch (error) {
      console.log('   ❌ DATABASE_URL: Connection failed');
      console.log('   Error:', error.message);
    }
  } else {
    console.log('   ⚠️  DATABASE_URL not set');
  }

  console.log('\n🎯 Connection test completed!');
}

// Run the test
testConnection().catch(console.error);
