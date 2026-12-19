import {currentUser} from '../../lib/session';import {db} from '../../lib/db';import Link from 'next/link';import Settings from './settings';
export const dynamic='force-dynamic';
export default async function Page(){const u=await currentUser();const blocks=u?await db.block.findMany({where:{blockerId:u.id},select:{blockedId:true,blocked:{select:{name:true}}}}):[];return <main><Link href="/">← Explore</Link><h1>Privacy & safety</h1>{u?<Settings comments={u.allowComments} notifications={u.notifySocial} blocks={blocks}/>:<p>Sign in to manage settings.</p>}</main>}
