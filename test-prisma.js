const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');
require('dotenv').config();

async function main() {
  const connectionString = process.env.DATABASE_URL;
  console.log('Connecting to:', connectionString.split('?')[0] + '...');
  
  try {
    const pool = new pg.Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });
    
    console.log('Attempting findMany...');
    const docs = await prisma.document.findMany();
    console.log('Success!', docs.length);
  } catch (e) {
    console.error('Error:', e);
  }
}

main();
