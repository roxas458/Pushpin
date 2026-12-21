import {db} from '../../../lib/db';
import {login,logout} from '../../../lib/session';
import {sameOrigin,authLimit,rateLimit} from '../../../lib/request';
import {randomBytes} from 'node:crypto';
import {hash,compare} from 'bcryptjs';
export async function POST(req:Request){
  if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});
  try {
    const b=await req.json();
    if(b.action==='logout'){await logout();return Response.json({ok:true})}
    if(!['register','login'].includes(b.action)||typeof b.email!=='string'||typeof b.password!=='string')return Response.json({error:'Invalid credentials'},{status:400});
    const email=b.email.trim().toLowerCase();
    if(email.length>254||!/^\S+@\S+\.\S+$/.test(email)||b.password.length<8||Buffer.byteLength(b.password,'utf8')>72)return Response.json({error:'Invalid credentials'},{status:400});
    if(!await authLimit(email))return Response.json({error:'Try again later'},{status:429});
    let u=await db.user.findUnique({where:{email},select:{id:true,password:true}});
    if(b.action==='register'){
      if(!await rateLimit('register-global',100,3600000))return Response.json({error:'Try again later'},{status:429});
      if(u||typeof b.name!=='string'||!b.name.trim()||b.name.length>80)return Response.json({error:'Cannot register'},{status:400});
      u=await db.user.create({data:{email,name:b.name.trim(),handle:'creator_'+randomBytes(6).toString('hex'),password:await hash(b.password,12)},select:{id:true,password:true}});
    }else if(!u||!await compare(b.password,u.password))return Response.json({error:'Invalid credentials'},{status:401});
    await login(u.id);
    return Response.json({ok:true});
  }catch{return Response.json({error:'Request failed'},{status:400})}
}
