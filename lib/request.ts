import {createHash} from 'node:crypto';
import {db} from './db';
export function sameOrigin(req:Request){
 try{return req.headers.get('origin')===new URL(process.env.APP_ORIGIN||req.url).origin}catch{return false}
}
export async function rateLimit(scope:string,max:number,periodMs=600000){
 const window=Math.floor(Date.now()/periodMs);
 const key=createHash('sha256').update(scope).digest('hex');
 const row=await db.rateWindow.upsert({where:{key_window:{key,window}},create:{key,window,hits:1},update:{hits:{increment:1}}});
 return row.hits<=max;
}
export const authLimit=(email:string)=>rateLimit('auth:'+email,10);
