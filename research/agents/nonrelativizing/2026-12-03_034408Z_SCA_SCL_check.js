'use strict';
function check(){
 const assert=(p,msg)=>{if(!p)throw Error(msg)};
 const bank=cols=>{let best=[];function rec(u,path){if(path.length>best.length)best=path.slice();for(let i=0;i<cols.length;i++){let v=u|cols[i];if(v!==u)rec(v,[...path,i]);}}rec(0,[]);return best};
 const union=(cols,ids)=>ids.reduce((u,i)=>u|cols[i],0);
 const monotone=[0,8,10,12,14,15]; // H(x,y) bit (2*x+y)
 const stats={exhaustive:0,random:0,outerChecks:0,exampleChecks:0,naiveCounterexamples:0};
 function trial(C,D,A,S,H,kind){
   const c=bank(C),d=bank(D),u=union(C,c),v=union(D,d);assert(u===C.reduce((x,y)=>x|y,0)&&v===D.reduce((x,y)=>x|y,0),"local coverage");
   let residual=Array(S).fill(0),direct=Array(S).fill(0);
   for(let a=0;a<A;a++)for(let s=0;s<S;s++){
     let bit=1<<(a*S+s),val=(H>>(2*Number(!!(u&bit))+Number(!!(v&bit))))&1;
     if(val)residual[s]|=1<<a;
     let brute=0;for(const x of C)for(const y of D)brute|=(H>>(2*Number(!!(x&bit))+Number(!!(y&bit))))&1;
     if(brute)direct[s]|=1<<a;
     assert(val===brute,"separator projection");
   }
   const e=bank(residual),out=union(residual,e);
   assert(out===direct.reduce((x,y)=>x|y,0),"outer coverage");
   // Check all candidate rows individually, plus naive deletion of shared separator.
   for(let a=0;a<A;a++){const actual=!!(out&(1<<a));assert(actual===direct.some(v=>!!(v&(1<<a))),"decision");
     let uA=0,vA=0;for(let s=0;s<S;s++){const bit=1<<(a*S+s);uA|=Number(!!(u&bit));vA|=Number(!!(v&bit));}
     if(!!((H>>(2*uA+vA))&1)!==actual)stats.naiveCounterexamples++;stats.outerChecks++;
   }
   stats[kind]++;
 }
 for(let x=0;x<256;x++)for(let y=0;y<256;y++)for(const h of monotone)trial([x&15,x>>4],[y&15,y>>4],2,2,h,"exhaustive");
 let seed=42;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let i=0;i<2000;i++)trial(Array.from({length:3},()=>rand()&65535),Array.from({length:3},()=>rand()&65535),4,4,monotone[rand()%6],"random");
 const parity=x=>{let p=0;while(x){p^=x&1;x>>>=1;}return p};
 for(let m=1;m<=7;m++){
   const n=1<<m,rows=new Set();
   for(let s=0;s<n;s++)for(let z=0;z<n;z++){
     const a=s^z,c=parity(s),key=2*a+c;
     rows.add(key);
     // Each fixed check uniquely identifies a and c=d, b=1.
     assert((a^s)===z&&parity(s)===c,"family row");
     stats.exampleChecks++;
   }
   assert(rows.size===2*n,"distinct singleton rows");
   for(let a=0;a<n;a++)for(let c=0;c<2;c++)for(let d=0;d<2;d++)for(let b=0;b<2;b++){
     let exists=false;for(let s=0;s<n;s++)if(b&&parity(s)===c&&parity(s)===d){const z=a^s;assert((z^s)===a,"private equality");exists=true;break}
     assert(exists===Boolean(b&&c===d),"family projection");stats.exampleChecks++;
   }
 }
 return stats;
}
console.log(JSON.stringify(check(),null,2));
