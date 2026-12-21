import Link from 'next/link';
import {db} from '../../lib/db';
import {currentUser} from '../../lib/session';
import {excludedAuthors} from '../../lib/social-policy';
import {feed} from '../../lib/feed';
export const dynamic='force-dynamic';
export default async function Search({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}){
 const params=await searchParams;const q=(typeof params.q==='string'?params.q:'').trim().slice(0,100);const category=typeof params.category==='string'?params.category.slice(0,40):'';
 const u=await currentUser();const excluded=await excludedAuthors(u?.id);
 const [result,authors,boards]=q?await Promise.all([
  feed(q,undefined,category),
  db.user.findMany({where:{id:{notIn:excluded},name:{contains:q,mode:'insensitive'}},take:12,select:{id:true,name:true}}),
  db.board.findMany({where:{name:{contains:q,mode:'insensitive'},userId:{notIn:excluded},OR:[{private:false},...(u?[{userId:u.id},{members:{some:{userId:u.id}}}]:[])]},take:12,select:{id:true,name:true,private:true}}),
 ]):[{pins:[],next:null},[],[]] as const;
 return <main className="search-page"><Link href="/">← Explore</Link><h1>Search</h1><form className="search-form"><input name="q" defaultValue={q} aria-label="Search all" maxLength={100} required/><select name="category" defaultValue={category}><option value="">All categories</option>{['Art','Design','Nature','Architecture','Other'].map(c=><option key={c}>{c}</option>)}</select><button className="primary">Search</button></form>
 {q&&<><h2>Creators</h2><div className="boards">{authors.map(a=><Link key={a.id} href={'/author/'+a.id}>{a.name}</Link>)}</div>{!authors.length&&<p>No matching creators.</p>}<h2>Collections</h2><div className="boards">{boards.map(b=><Link key={b.id} href={'/board/'+b.id}>{b.name}{b.private?' · Private':''}</Link>)}</div>{!boards.length&&<p>No matching collections.</p>}<h2>Pins</h2><div className="feed">{result.pins.map(p=><article key={p.id}><Link href={'/pin/'+p.id}><img className="related" src={p.image} alt={p.title} loading="lazy"/>{p.title}</Link></article>)}</div>{!result.pins.length&&<p>No matching pins.</p>}{result.next&&<Link href={'/?q='+encodeURIComponent(q)}>More results in Explore</Link>}</>}
 </main>
}
