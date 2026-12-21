import {excludedAuthors} from '../lib/social-policy';
import {db} from '../lib/db';
import {currentUser} from '../lib/session';
import {feed} from '../lib/feed';
import Studio from './studio';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{q?:string}>}){
 const params=await searchParams;const q=typeof params.q==='string'?params.q.slice(0,100):'';
 const u=await currentUser();const excluded=await excludedAuthors(u?.id);
 const [result,boards]=await Promise.all([feed(q),db.board.findMany({where:u?{userId:{notIn:excluded},OR:[{private:false},{userId:u.id},{members:{some:{userId:u.id}}}]}:{private:false},take:60,orderBy:{name:'asc'},select:{id:true,name:true,private:true,userId:true,members:{where:{userId:u?.id??''},select:{userId:true}},pins:{where:{hidden:false,userId:{notIn:excluded}},take:100,select:{id:true}}}})]);
 return <Studio pins={result.pins} initialNext={result.next} initialQuery={q} boards={boards} user={u?{id:u.id,name:u.name,bio:u.bio,personalize:u.personalize}:null}/>;
}
