import {sameOrigin} from '../../../lib/request';
import {db} from '../../../lib/db';import {currentUser} from '../../../lib/session';
export async function POST(req:Request){if(!sameOrigin(req))return new Response(null,{status:403});const u=await currentUser();if(!u)return new Response(null,{status:401});const b=await req.json();if(typeof b.name!=='string'||!b.name.trim()||b.name.length>80||typeof b.bio!=='string'||b.bio.length>500)return new Response(null,{status:400});await db.user.update({where:{id:u.id},data:{name:b.name.trim(),bio:b.bio}});return Response.json({ok:true})}
