'use strict';
function check(){
 let cases=0,states=0,edges=0,functions=0,maxRounds=0;
 function one(n,f){
   functions++;const M=1<<n,full=M-1, val=x=>(f>>>x)&1;
   const cubes=[];
   for(let mask=0;mask<M;mask++)for(let a=0;a<M;a++)if((a&mask)===a){
     let good=true;for(let x=0;x<M;x++)if((x&mask)===a&&!val(x)){good=false;break;}
     if(good)cubes.push([mask,a]);
   }
   const pop=x=>{let c=0;while(x){x&=x-1;c++;}return c;};
   let L=0;
   for(let x=0;x<M;x++)if(val(x))L=Math.max(L,Math.min(...cubes.filter(([m,a])=>(x&m)===a).map(([m])=>pop(m))));
   const active=cubes.filter(([m])=>pop(m)<=L);
   let c=0;
   for(let x=0;x<M;x++)if(!val(x)){
      const memo=new Map();
      function bs(used){if(memo.has(used))return memo.get(used);let best=0;
        for(let b=1;b<M;b++)if(!(b&used)&&val(x^b))best=Math.max(best,1+bs(used|b));
        memo.set(used,best);return best;
      } c=Math.max(c,bs(0));
   }
   for(let x=0;x<M;x++){
      cases++;const seen=new Set();
      function game(known,r){
        const key=known+":"+r;if(seen.has(key))return;seen.add(key);states++;
        if(pop(known)>r*L)throw Error("probe bound");
        const cand=active.filter(([m,a])=>!((x^a)&m&known));
        if(!cand.length){if(val(x))throw Error("false rejection");return;}
        if(r===c){if(!val(x))throw Error("false acceptance at cap");return;}
        for(const [m,a] of cand){
          edges++;
          if(!((x^a)&m)){if(!val(x))throw Error("false witness");continue;}
          if((known|m)===known)throw Error("no progress");
          maxRounds=Math.max(maxRounds,r+1);game(known|m,r+1);
        }
      }game(0,0);
   }
 }
 for(let f=0;f<256;f++)one(3,f);
 let seed=123456789;
 for(let i=0;i<256;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;one(4,seed>>>16);}
 return {functions,cases,states,edges,maxRounds,discrepancies:0};
}
console.log(check());
