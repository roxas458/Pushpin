import {cookies} from 'next/headers';
import {createHash,randomBytes} from 'node:crypto';
import {db} from './db';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function currentUser(){const token=(await cookies()).get('pushpin_session')?.value;if(!token)return null;const s=await db.session.findUnique({where:{token:hash(token)},include:{user:true}});return s&&s.expires>new Date()?s.user:null;}
export async function login(userId:string){const token=randomBytes(32).toString('hex');const expires=new Date(Date.now()+7*86400000);await db.session.create({data:{token:hash(token),userId,expires}});(await cookies()).set('pushpin_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',expires,path:'/'});}
export async function logout(){const c=await cookies();const token=c.get('pushpin_session')?.value;if(token)await db.session.deleteMany({where:{token:hash(token)}});c.delete('pushpin_session');}
