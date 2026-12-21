import {sameOrigin,rateLimit} from '../../../lib/request';
import {db} from '../../../lib/db';
import {currentUser} from '../../../lib/session';
import {compressImage,processCover} from '../../../lib/images';
export async function POST(req:Request){
 if(!sameOrigin(req))return new Response(null,{status:403});
 const u=await currentUser();if(!u)return new Response(null,{status:401});
 if(!await rateLimit('publish:'+u.id,12,3600000))return new Response(null,{status:429});
 if(Number(req.headers.get('content-length'))>33*1024*1024)return new Response(null,{status:413});
 try{
  const f=await req.formData();const title=String(f.get('title')??'').trim();const images=f.getAll('image');
  if(!title||title.length>160||!images.length||images.length>4||!images.every(x=>x instanceof File))return new Response('Invalid pin',{status:400});
  const cover=await processCover(images[0] as File);const gallery:string[]=[];
  for(const image of images.slice(1))gallery.push(await compressImage(image as File));
  const pin=await db.pin.create({data:{title,...cover,gallery,category:String(f.get('category')??'Other').slice(0,40),tags:[...new Set(String(f.get('tags')??'').split(',').map(t=>t.trim().toLowerCase().slice(0,40)).filter(Boolean))].slice(0,10),userId:u.id},select:{id:true}});
  return Response.json({ok:true,id:pin.id},{status:201});
 }catch{return new Response('Upload failed: choose a valid image under 8 MB',{status:400})}
}
