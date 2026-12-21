export function mentionHandles(body){
 return [...new Set([...body.matchAll(/(?:^|\s)@([a-z0-9_]{3,30})(?=$|[^a-zA-Z0-9_])/gi)].map(m=>m[1].toLowerCase()))].slice(0,5);
}
