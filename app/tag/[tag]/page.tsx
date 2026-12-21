import {currentUser} from '../../../lib/session';
import {excludedAuthors} from '../../../lib/social-policy';
import {db} from '../../../lib/db';import Link from 'next/link';
export const dynamic='force-dynamic';
export default async function Tag({params}:{params:Promise<{tag:string}>}){const {tag}=await params;const u=await currentUser();const excluded=await excludedAuthors(u?.id);const pins=await db.pin.findMany({where:{hidden:false,userId:{notIn:excluded},tags:{has:tag.toLowerCase()}},take:60,orderBy:{createdAt:'desc'},select:{id:true,title:true}});return <main><Link href="/">← Explore</Link><h1>#{tag}</h1><div className="feed">{pins.map(p=><article key={p.id}><Link href={'/pin/'+p.id}><img className="related" src={'/api/media/'+p.id+'?size=thumb'} alt={p.title} loading="lazy"/>{p.title}</Link></article>)}</div></main>}
