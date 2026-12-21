import sharp from 'sharp';
import {differenceHash} from './visual.mjs';
const types=new Set(['image/jpeg','image/png','image/webp','image/avif']);
const data=(bytes:Buffer)=>'data:image/webp;base64,'+bytes.toString('base64');
async function pipeline(file:File,max:number){
 if(!types.has(file.type)||file.size>8*1024*1024||file.size===0)throw new Error('Invalid image');
 return sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:24000000}).rotate().resize({width:max,height:max,fit:'inside',withoutEnlargement:true});
}
export async function compressImage(file:File,max=1600){
 return data(await (await pipeline(file,max)).webp({quality:82}).toBuffer());
}
export async function processCover(file:File){
 const {data:bytes,info}=await (await pipeline(file,1600)).webp({quality:82}).toBuffer({resolveWithObject:true});
 const thumbnail=await sharp(bytes).resize({width:480,height:640,fit:'inside',withoutEnlargement:true}).webp({quality:76}).toBuffer();
 const pixels=await sharp(bytes).resize(9,8,{fit:'fill'}).greyscale().removeAlpha().raw().toBuffer();
 return {image:data(bytes),thumbnail:data(thumbnail),width:info.width,height:info.height,visualHash:differenceHash(pixels)};
}
