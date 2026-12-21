import 'dotenv/config';
import pg from 'pg';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');
const client=new pg.Client({connectionString:process.env.DATABASE_URL});
try{await client.connect();await client.query(`CREATE INDEX IF NOT EXISTS "Pin_search_fts" ON "Pin" USING GIN (to_tsvector('simple', "title" || ' ' || "category")) WHERE NOT "hidden"`);}finally{await client.end()}
