import {excludedAuthors} from './social-policy';
import {currentUser} from './session';
import {db} from './db';
import {searchPinIds} from './search';
import {score} from './ranking.mjs';
export const pinSelect={id:true,title:true,category:true,tags:true,width:true,height:true,createdAt:true,user:{select:{id:true,name:true}},_count:{select:{reactions:true,comments:true}}} as const;
export type FeedMode='latest'|'trending'|'for-you';
export function card<T extends {id:string}>(p:T){return {...p,image:'/api/media/'+p.id+'?size=thumb'}}
export async function feed(q='',cursor?:string,category?:string,mode:FeedMode='latest'){
 const user=await currentUser();const excluded=await excludedAuthors(user?.id);
 const where={hidden:false,userId:{notIn:excluded},...(category?{category}:{})};
 if(q.trim()){
  const ids=await searchPinIds(q,excluded,category||undefined);const start=cursor?ids.indexOf(cursor)+1:0;const page=ids.slice(start,start+24);
  const rows=await db.pin.findMany({where:{...where,id:{in:page}},select:pinSelect});const map=new Map(rows.map(p=>[p.id,p]));
  return {pins:page.flatMap(id=>{const p=map.get(id);return p?[card(p)]:[]}),next:ids.length>start+24?page.at(-1)??null:null};
 }
 if(mode!=='latest'){
  const personal=mode==='for-you'&&user?.personalize;
  const [rows,saved,following]=await Promise.all([
   db.pin.findMany({where,orderBy:{createdAt:'desc'},take:150,select:pinSelect}),
   personal?db.pin.findMany({where:{...where,boards:{some:{userId:user.id}}},take:80,select:{category:true,tags:true}}):[],
   personal?db.follow.findMany({where:{followerId:user.id},take:200,select:{authorId:true}}):[],
  ]);
  const interests=[...new Set(saved.flatMap(p=>[p.category,...p.tags]))];const authors=new Set(following.map(a=>a.authorId));const now=Date.now();
  const rank=(p:typeof rows[number])=>score(p,interests,now)+(authors.has(p.user.id)?3:0);
  rows.sort((a,b)=>rank(b)-rank(a)||a.id.localeCompare(b.id));
  const start=cursor?rows.findIndex(p=>p.id===cursor)+1:0;const page=rows.slice(start,start+24);
  return {pins:page.map(card),next:rows.length>start+24?page.at(-1)?.id??null:null};
 }
 const anchor=cursor?await db.pin.findFirst({where:{...where,id:cursor},select:{id:true,createdAt:true}}):null;
 if(cursor&&!anchor)return {pins:[],next:null};
 const rows=await db.pin.findMany({where:{...where,...(anchor?{OR:[{createdAt:{lt:anchor.createdAt}},{createdAt:anchor.createdAt,id:{lt:anchor.id}}]}:{})},orderBy:[{createdAt:'desc'},{id:'desc'}],take:25,select:pinSelect});
 return {pins:rows.slice(0,24).map(card),next:rows.length>24?rows[23].id:null};
}
