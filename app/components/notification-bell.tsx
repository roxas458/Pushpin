'use client';
import {useEffect,useState} from 'react';
export default function NotificationBell(){
 const [count,setCount]=useState(0);
 useEffect(()=>{
  let active=true;const ctrl=new AbortController();
  const update=async()=>{if(document.visibilityState==='hidden')return;try{const r=await fetch('/api/notifications',{signal:ctrl.signal,cache:'no-store'});if(r.ok&&active)setCount((await r.json()).unread)}catch{}};
  void update();const timer=setInterval(update,30000);document.addEventListener('visibilitychange',update);
  return()=>{active=false;ctrl.abort();clearInterval(timer);document.removeEventListener('visibilitychange',update)};
 },[]);
 return <a className="nav-link" href="/notifications">Notifications {count>0&&<span className="unread" aria-label={count+' unread'}>{Math.min(count,99)}{count>99?'+':''}</span>}</a>
}
