import {sameOrigin,rateLimit} from '../../../lib/request';
import {db} from '../../../lib/db';
import {currentUser} from '../../../lib/session';
import {excludedAuthors,isBlocked} from '../../../lib/social-policy';
import {mentionHandles} from '../../../lib/mentions.mjs';
export async function POST(req:Request){
 if(!sameOrigin(req))return new Response(null,{status:403});
 const u=await currentUser();if(!u)return new Response(null,{status:401});
 try{
  const b=await req.json();
  if(!await rateLimit('social:'+u.id,60,60000))return new Response(null,{status:429});
  if(b.action==='follow'||b.action==='unfollow'){
   if(typeof b.authorId!=='string'||b.authorId===u.id)return new Response(null,{status:400});const key={followerId:u.id,authorId:b.authorId};
   if(b.action==='unfollow')await db.follow.deleteMany({where:key});
   else{
    if(await isBlocked(u.id,b.authorId))return new Response(null,{status:403});
    await db.$transaction(async tx=>{const r=await tx.follow.createMany({data:[key],skipDuplicates:true});const a=await tx.user.findUnique({where:{id:b.authorId},select:{notifySocial:true}});if(r.count&&a?.notifySocial)await tx.notification.create({data:{userId:b.authorId,senderId:u.id,message:u.name+' followed you'}})});
   }return Response.json({ok:true});
  }
  if(typeof b.pinId!=='string')return new Response(null,{status:400});
  const p=await db.pin.findFirst({where:{id:b.pinId,hidden:false},select:{id:true,userId:true,user:{select:{allowComments:true,notifySocial:true}}}});
  if(!p)return new Response(null,{status:404});
  if(['like','comment'].includes(b.action)&&await isBlocked(u.id,p.userId))return new Response(null,{status:403});
  const key={userId:u.id,pinId:p.id};
  switch(b.action){
   case 'like':await db.$transaction(async tx=>{const r=await tx.reaction.createMany({data:[key],skipDuplicates:true});if(r.count&&p.userId!==u.id&&p.user.notifySocial)await tx.notification.create({data:{userId:p.userId,senderId:u.id,message:u.name+' liked your pin'}})});break;
   case 'unlike':await db.reaction.deleteMany({where:key});break;
   case 'comment':{
    if(!p.user.allowComments||typeof b.body!=='string'||!b.body.trim()||b.body.length>500)return new Response(null,{status:400});
    if(!await rateLimit('comment:'+u.id,5,60000))return new Response(null,{status:429});
    let parentId:string|undefined;const excluded=await excludedAuthors(u.id);
    const targets=new Set<string>();
    if(typeof b.parentId==='string'){
     const parent=await db.comment.findFirst({where:{id:b.parentId,pinId:p.id,parentId:null,userId:{notIn:excluded}},select:{id:true,userId:true,user:{select:{notifySocial:true}}}});
     if(!parent)return new Response(null,{status:400});parentId=parent.id;if(parent.user.notifySocial)targets.add(parent.userId);
    }
    if(p.user.notifySocial)targets.add(p.userId);
    const handles=mentionHandles(b.body);
    if(handles.length){
     const mentioned=await db.user.findMany({where:{handle:{in:handles},id:{notIn:excluded},notifySocial:true},select:{id:true}});
     for(const m of mentioned)if(!await isBlocked(m.id,p.userId))targets.add(m.id);
    }
    targets.delete(u.id);
    for(const id of excluded)targets.delete(id);
    await db.$transaction([db.comment.create({data:{...key,body:b.body.trim(),parentId}}),...(targets.size?[db.notification.createMany({data:[...targets].map(userId=>({userId,senderId:u.id,message:u.name+' mentioned or replied to you in a comment'}))})]:[])]);
    break;
   }
   case 'report':{
    if(typeof b.reason!=='string'||!b.reason.trim()||b.reason.length>300)return new Response(null,{status:400});
    if(!await rateLimit('report:'+u.id,10,3600000))return new Response(null,{status:429});
    await db.report.upsert({where:{userId_pinId:key},create:{...key,reason:b.reason.trim()},update:{reason:b.reason.trim(),status:'open',reviewedAt:null}});break;
   }
   case 'hide':if(p.userId!==u.id)return new Response(null,{status:403});await db.pin.update({where:{id:p.id},data:{hidden:true}});break;
   default:return new Response(null,{status:400});
  }
  return Response.json({ok:true});
 }catch{return new Response(null,{status:400})}
}
