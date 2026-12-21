import {sameOrigin,rateLimit} from '../../../lib/request';
import {db} from '../../../lib/db';
import {currentUser,logout} from '../../../lib/session';
import {compare} from 'bcryptjs';
export async function POST(req:Request){
 if(!sameOrigin(req))return new Response(null,{status:403});
 const u=await currentUser();if(!u)return new Response(null,{status:401});
 try{
  const b=await req.json();
  if(b.action==='settings'&&typeof b.allowComments==='boolean'&&typeof b.notifySocial==='boolean'&&typeof b.personalize==='boolean'){
   await db.user.update({where:{id:u.id},data:{allowComments:b.allowComments,notifySocial:b.notifySocial,personalize:b.personalize}});
  }else if(b.action==='handle'&&typeof b.handle==='string'&&/^[a-z0-9_]{3,30}$/.test(b.handle)){
   await db.user.update({where:{id:u.id},data:{handle:b.handle}});
  }else if(b.action==='revoke-sessions'){
   await db.session.deleteMany({where:{userId:u.id}});await logout();
  }else if(b.action==='delete-account'){
   if(!await rateLimit('delete-account:'+u.id,5))return new Response(null,{status:429});
   if(b.confirm!=='DELETE'||typeof b.password!=='string'||Buffer.byteLength(b.password)>72)return new Response(null,{status:400});
   const account=await db.user.findUnique({where:{id:u.id},select:{password:true}});
   if(!account||!await compare(b.password,account.password))return new Response(null,{status:403});
   await db.$transaction([db.notification.deleteMany({where:{senderId:u.id}}),db.user.delete({where:{id:u.id}})]);await logout();
  }else if(['block','unblock'].includes(b.action)&&typeof b.id==='string'&&b.id!==u.id){
   const key={blockerId:u.id,blockedId:b.id};
   if(b.action==='block')await db.$transaction([
    db.block.upsert({where:{blockerId_blockedId:key},create:key,update:{}}),
    db.follow.deleteMany({where:{OR:[{followerId:u.id,authorId:b.id},{followerId:b.id,authorId:u.id}]}}),
    db.boardMember.deleteMany({where:{OR:[{userId:u.id,board:{userId:b.id}},{userId:b.id,board:{userId:u.id}}]}}),
    db.notification.deleteMany({where:{OR:[{userId:u.id,senderId:b.id},{userId:b.id,senderId:u.id}]}}),
   ]);else await db.block.deleteMany({where:key});
  }else return new Response(null,{status:400});
  return Response.json({ok:true});
 }catch{return new Response(null,{status:400})}
}
