export function differenceHash(pixels){
 if(pixels.length!==72)throw Error('Expected 9x8 greyscale pixels');
 let hash='';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)hash+=pixels[y*9+x]>pixels[y*9+x+1]?'1':'0';
 return hash;
}
export function visualDistance(a,b){
 if(typeof a!=='string'||typeof b!=='string'||! /^[01]{64}$/.test(a)||! /^[01]{64}$/.test(b))return 65;
 let d=0;for(let i=0;i<64;i++)if(a[i]!==b[i])d++;
 return d;
}
