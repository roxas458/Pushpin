import {test,expect,request as apiRequest} from '@playwright/test';
import sharp from 'sharp';
const origin='http://localhost:3000';
const makePng=()=>sharp({create:{width:80,height:110,channels:3,background:'#816cca'}}).png().toBuffer();
test('register, publish, search, collection, logout',async({page},info)=>{
 const email='beta-'+info.project.name+'-'+Date.now()+'@example.invalid';
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Find your next idea.'})).toBeVisible();
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.getByRole('button',{name:'Create account',exact:true}).click();
 await page.getByPlaceholder('Display name').fill('Beta tester');
 await page.getByPlaceholder('Email').fill(email);
 await page.getByPlaceholder('Password').fill('test-password-123');
 await page.getByRole('button',{name:'Continue'}).click();
 await expect(page.getByRole('button',{name:'Sign out'})).toBeVisible();
 const title='Beta pin '+info.project.name+' '+Date.now();
 const response=await page.request.post('/api/pins',{headers:{Origin:origin},multipart:{title,category:'Art',tags:'beta',image:{name:'example.png',mimeType:'image/png',buffer:await makePng()}}});
 expect(response.ok(),await response.text()).toBeTruthy();
 await page.reload();
 await page.getByRole('combobox',{name:'Search'}).fill(title);
 await expect(page.getByText(title,{exact:true})).toBeVisible();
 const board=await page.request.post('/api/boards',{headers:{Origin:origin},data:{name:'Private beta board',private:true}});
 expect(board.ok(),await board.text()).toBeTruthy();
 const {id:boardId}=await board.json();
 const stranger=await apiRequest.newContext({baseURL:origin});
 try{expect((await stranger.get('/board/'+boardId)).status()).toBe(404);const found=await stranger.get('/search?q=Private%20beta%20board');expect(await found.text()).not.toContain('/board/'+boardId)}finally{await stranger.dispose()}
 await page.getByRole('button',{name:'Sign out'}).click();
 await expect(page.getByRole('button',{name:'Sign in',exact:true})).toBeVisible();
 const denied=await page.request.post('/api/boards',{headers:{Origin:origin},data:{name:'Denied'}});
 expect(denied.status()).toBe(401);
 await page.screenshot({path:info.outputPath('home.png'),fullPage:true});
});
test('reject cross-origin writes and return health',async({request})=>{
 expect((await request.get('/api/health')).ok()).toBeTruthy();
 expect((await request.post('/api/auth',{headers:{Origin:'https://example.invalid'},data:{action:'logout'}})).status()).toBe(403);
});

test('private defaults, image variants and account deletion',async({page},info)=>{
 const email='privacy-'+info.project.name+'-'+Date.now()+'@example.invalid';
 const password='test-password-123';
 const auth=await page.request.post('/api/auth',{headers:{Origin:origin},data:{action:'register',name:'Privacy tester',email,password}});
 expect(auth.ok(),await auth.text()).toBeTruthy();
 await page.goto('/settings');
 await expect(page.getByText('Allow comments on my pins')).toBeVisible();
 await expect(page.locator('input[name=comments]')).not.toBeChecked();
 await expect(page.locator('input[name=personalize]')).not.toBeChecked();
 const png=await makePng();
 const form=new FormData();form.append('title','Private test '+info.project.name);form.append('category','Art');form.append('tags','privacy');
 form.append('image',new Blob([new Uint8Array(png)],{type:'image/png'}),'first.png');form.append('image',new Blob([new Uint8Array(png)],{type:'image/png'}),'second.png');
 const response=await page.request.post('/api/pins',{headers:{Origin:origin},multipart:form});
 expect(response.ok(),await response.text()).toBeTruthy();
 const {id}=await response.json();
 const thumb=await page.request.get('/api/media/'+id+'?size=thumb');
 expect(thumb.ok()).toBeTruthy();expect(thumb.headers()['content-type']).toBe('image/webp');
 expect((await page.request.get('/api/media/'+id+'?index=1')).ok()).toBeTruthy();
 expect((await page.request.get('/api/media/'+id+'?index=8')).status()).toBe(404);
 const deleted=await page.request.post('/api/privacy',{headers:{Origin:origin},data:{action:'delete-account',password,confirm:'DELETE'}});
 expect(deleted.ok(),await deleted.text()).toBeTruthy();
 expect((await page.request.get('/api/media/'+id)).status()).toBe(404);
 expect((await page.request.get('/api/notifications')).status()).toBe(401);
});

test('bounded concurrent read smoke',async({request})=>{
 const start=Date.now();const responses=await Promise.all(Array.from({length:12},(_,i)=>request.get(i%3===0?'/api/health':'/api/feed?mode=latest')));
 for(const r of responses)expect(r.ok(),await r.text()).toBeTruthy();
 console.log('12 concurrent reads in '+(Date.now()-start)+'ms');
});
