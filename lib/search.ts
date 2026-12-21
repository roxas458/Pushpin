import {Prisma} from '../generated/prisma/client';
import {db} from './db';
export async function searchPinIds(query:string,excluded:string[],category?:string){
 const q=query.trim().slice(0,100);if(!q)return [];
 const authors=excluded.length?Prisma.sql`AND "userId" NOT IN (${Prisma.join(excluded)})`:Prisma.empty;
 const cat=category?Prisma.sql`AND "category" = ${category}`:Prisma.empty;
 const rows=await db.$queryRaw<{id:string}[]>`
 SELECT "id" FROM "Pin"
 WHERE NOT "hidden" ${authors} ${cat}
 AND (to_tsvector('simple', "title" || ' ' || "category") @@ websearch_to_tsquery('simple',${q})
 OR strpos(lower("title"),lower(${q})) > 0 OR lower(${q}) = ANY("tags"))
 ORDER BY ts_rank_cd(to_tsvector('simple', "title" || ' ' || "category"),websearch_to_tsquery('simple',${q})) DESC,
 "createdAt" DESC, "id" DESC LIMIT 120`;
 return rows.map(r=>r.id);
}
