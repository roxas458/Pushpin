import {PrismaClient} from '../generated/prisma/client';
import {PrismaPg} from '@prisma/adapter-pg';
const g=globalThis as unknown as {db?:PrismaClient};
function connect(){
 const adapter=new PrismaPg({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:5000,idleTimeoutMillis:30000});
 return new PrismaClient({adapter});
}
export const db=g.db??connect();
if(process.env.NODE_ENV!=='production')g.db=db;
