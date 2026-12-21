import {currentUser} from '../../../lib/session';
import {db} from '../../../lib/db';
import {excludedAuthors} from '../../../lib/social-policy';
export async function GET(){
 const u=await currentUser();if(!u)return new Response(null,{status:401});
 const excluded=await excludedAuthors(u.id);
 const unread=await db.notification.count({where:{userId:u.id,read:false,OR:[{senderId:null},{senderId:{notIn:excluded}}]}});
 return Response.json({unread},{headers:{'Cache-Control':'private, no-store'}});
}
