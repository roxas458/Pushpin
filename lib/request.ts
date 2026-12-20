import {createHash} from 'node:crypto';
import {db} from './db';

export function sameOrigin(req:Request){
  try {
    const expected = process.env.APP_ORIGIN || new URL(req.url).origin;
    return req.headers.get('origin') === new URL(expected).origin;
  } catch { return false; }
}

export async function authLimit(email:string){
  const window = Math.floor(Date.now()/600000);
  const key = createHash('sha256').update('auth:'+email).digest('hex');
  const row = await db.rateWindow.upsert({
    where:{key_window:{key,window}},
    create:{key,window,hits:1},
    update:{hits:{increment:1}},
  });
  return row.hits <= 10;
}
