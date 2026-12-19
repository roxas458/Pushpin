import {feed} from '../../../lib/feed';
export async function GET(req:Request){const p=new URL(req.url).searchParams;return Response.json(await feed((p.get('q')??'').slice(0,100),p.get('cursor')??undefined,p.get('category')??undefined))}
