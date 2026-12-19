import {db} from '../../lib/db';import {currentUser} from '../../lib/session';import {notFound} from 'next/navigation';import Review from './review';
export const dynamic='force-dynamic';
export default async function Moderation(){const u=await currentUser();if(!u?.admin)notFound();const reports=await db.report.findMany({take:100,orderBy:{createdAt:'desc'},select:{userId:true,pinId:true,reason:true,pin:{select:{title:true}}}});return <main><h1>Moderation</h1>{reports.map(r=><article key={r.userId+r.pinId}><h2>{r.pin.title}</h2><p>{r.reason}</p><Review id={r.pinId}/></article>)}</main>}
