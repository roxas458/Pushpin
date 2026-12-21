import {feed,type FeedMode} from '../../../lib/feed';
export async function GET(req:Request){
 const p=new URL(req.url).searchParams;
 const mode=p.get('mode');const selected:FeedMode=mode==='for-you'||mode==='trending'?mode:'latest';
 const result=await feed((p.get('q')??'').slice(0,100),p.get('cursor')?.slice(0,100)||undefined,p.get('category')?.slice(0,40)||undefined,selected);
 return Response.json(result,{headers:{'Cache-Control':'private, no-store'}});
}
