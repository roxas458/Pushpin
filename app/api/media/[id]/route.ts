import {excludedAuthors} from '../../../../lib/social-policy';
import {currentUser} from '../../../../lib/session';
import {db} from '../../../../lib/db';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const u=await currentUser();const excluded=await excludedAuthors(u?.id);
 const url=new URL(req.url);const index=Number(url.searchParams.get('index')??0);
 if(!Number.isInteger(index)||index<0||index>3)return new Response(null,{status:404});
 const where={id,hidden:false,userId:{notIn:excluded}};
 let source:string|undefined|null;
 if(index===0&&url.searchParams.get('size')==='thumb'){
  const p=await db.pin.findFirst({where,select:{thumbnail:true}});if(!p)return new Response(null,{status:404});source=p.thumbnail;
 }
 if(!source){
  if(index===0)source=(await db.pin.findFirst({where,select:{image:true}}))?.image;
  else source=(await db.pin.findFirst({where,select:{gallery:true}}))?.gallery[index-1];
 }
 const m=source?.match(/^data:(image\/(?:png|jpeg|webp|avif));base64,(.+)$/);
 if(!m)return new Response(null,{status:404});
 return new Response(new Uint8Array(Buffer.from(m[2],'base64')),{headers:{'Content-Type':m[1],'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
