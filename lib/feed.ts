import {excludedAuthors} from './social-policy';
import {currentUser} from './session';
import {db} from './db';
export const pinSelect={id:true,title:true,category:true,tags:true,user:{select:{id:true,name:true}},_count:{select:{reactions:true,comments:true}}} as const;
export async function feed(q='',cursor?:string,category?:string){const user=await currentUser();const excluded=await excludedAuthors(user?.id);const rows=await db.pin.findMany({where:{hidden:false,userId:{notIn:excluded},...(category?{category}:{}),...(q?{OR:[{title:{contains:q,mode:'insensitive'}},{tags:{has:q.toLowerCase()}}]}:{})},orderBy:[{createdAt:'desc'},{id:'desc'}],take:25,...(cursor?{cursor:{id:cursor},skip:1}:{}) ,select:pinSelect});return {pins:rows.slice(0,24).map(p=>({...p,image:'/api/media/'+p.id})),next:rows.length>24?rows[23].id:null}}
