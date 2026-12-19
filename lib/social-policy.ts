import {db} from './db';
export async function isBlocked(a:string,b:string){return !!await db.block.findFirst({where:{OR:[{blockerId:a,blockedId:b},{blockerId:b,blockedId:a}]},select:{blockerId:true}})}
