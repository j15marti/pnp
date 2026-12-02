function check(){
 const R=16,F=1<<R, intersections=new Uint8Array(F);intersections[0]=15;
 for(let f=1;f<F;f++){const b=f&-f;intersections[f]=intersections[f^b] & (31-Math.clz32(b));}
 const H=Array.from({length:16},()=>new Uint8Array(F));
 for(let d=1;d<16;d++)for(let f=1;f<F;f++){
  let max=0,size=0,minimal=(intersections[f]&d)===0;
  for(let a=f;a;a&=a-1){const b=a&-a;size++;max=Math.max(max,H[d][f^b]);if((intersections[f^b]&d)===0)minimal=false;}
  H[d][f]=minimal?Math.max(max,size):max;
 }
 const partitions=[];
 function part(remaining,arr){if(!remaining){partitions.push(arr);return;}const first=remaining&-remaining;for(let d=remaining;d;d=(d-1)&remaining)if(d&first)part(remaining^d,[...arr,d]);}
 part(15,[]);
 let comparisons=0,lateFalsePos=0,globalTests=0;
 for(let f=0;f<F;f++)for(const p of partitions){
  let sum=0,max=0,possible=false;
  for(const d of p){sum+=H[d][f];max=Math.max(max,H[d][f]);possible||=(intersections[f]&d)!==0;}
  if(H[15][f]>sum||sum>p.length*max)throw Error("Helly inequality");
  if(possible!==(intersections[f]!==0))throw Error("partition");
  comparisons++;
  // For at most one selected relation, can a late choice of cell and witness pass?
  if(p.length===2){let local=true;for(let a=f;a;a&=a-1){const b=a&-a;if(intersections[b]===0)local=false;}
   if(local&&!possible&&p.every(d=>H[d][f]<=1))lateFalsePos++;
   globalTests++;}
 }
 const sharp=[];
 for(let m=1;m<=16;m++)for(let b=0;b<=m;b++){
  const H0=2**m,Hb=2**(m-b);if(H0!==2**b*Hb)throw Error("sharp");sharp.push([m,b]);
 }
 return {families:F,partitions:partitions.length,comparisons,globalTests,lateFalsePos,sharpChecks:sharp.length};
}
console.log(JSON.stringify(check(),null,2));
