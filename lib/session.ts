import {cookies} from 'next/headers';
import {createHash,randomBytes} from 'node:crypto';
import {db} from './db';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function currentUser(){
  const token=(await cookies()).get('pushpin_session')?.value;
  if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
  const s=await db.session.findUnique({where:{token:hash(token)},select:{expires:true,user:{select:{id:true,name:true,handle:true,bio:true,admin:true,allowComments:true,notifySocial:true,personalize:true}}}});
  return s&&s.expires>new Date()?s.user:null;
}
export async function login(userId:string){
  await logout();
  const token=randomBytes(32).toString('hex');
  const expires=new Date(Date.now()+7*86400000);
  await db.session.create({data:{token:hash(token),userId,expires}});
  (await cookies()).set('pushpin_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(process.env.APP_ORIGIN??''),expires,path:'/'});
}
export async function logout(){
  const c=await cookies();const token=c.get('pushpin_session')?.value;
  if(token)await db.session.deleteMany({where:{token:hash(token)}});
  c.delete('pushpin_session');
}
