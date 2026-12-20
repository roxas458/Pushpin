import {db} from './db';
export async function isBlocked(a:string,b:string){return !!await db.block.findFirst({where:{OR:[{blockerId:a,blockedId:b},{blockerId:b,blockedId:a}]},select:{blockerId:true}})}
export async function excludedAuthors(userId?:string){
 if(!userId)return [];
 const rows=await db.block.findMany({where:{OR:[{blockerId:userId},{blockedId:userId}]},select:{blockerId:true,blockedId:true}});
 return rows.map(r=>r.blockerId===userId?r.blockedId:r.blockerId);
}
