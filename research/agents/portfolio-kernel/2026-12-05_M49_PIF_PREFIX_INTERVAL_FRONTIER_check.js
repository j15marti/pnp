// CIRC-M49-PIF finite controls; Node.js, no dependencies.
const assert = require('node:assert/strict');
function run() {
 let counts={local:0,frontier:0,patch:0,splice:0,oracle:0};
 const check=(key,v)=>{assert.ok(v,key);counts[key]++};
 function costs(m,cap){
   const N=1<<m, mask=(1<<N)-1;
   const inputs=[0,mask,...Array.from({length:m},(_,j)=>Array.from({length:N},(_,x)=>((x>>j)&1)<<x).reduce((a,b)=>a|b,0))];
   let layer=[inputs.slice().sort((a,b)=>a-b)], cost=Array(1<<N).fill(Infinity);
   for(const x of inputs)cost[x]=0;
   for(let g=1;g<=cap;g++){
     const next=new Map();
     for(const s of layer){
       const out=new Set(s.map(x=>mask^x));
       for(let i=0;i<s.length;i++)for(let j=i;j<s.length;j++){out.add(s[i]&s[j]);out.add(s[i]|s[j]);out.add(s[i]^s[j]);}
       for(const z of out)if(!s.includes(z)){
         cost[z]=Math.min(cost[z],g);
         if(g<cap){const t=[...s,z].sort((a,b)=>a-b);next.set(t.join(','),t);}
       }
     }
     layer=[...next.values()];
   }
   return cost;
 }
 for(const m of [2,3]){
   const N=1<<m, M=1<<N, c=costs(m,m===2?4:3);
   for(let f=0;f<M;f++){
     const p=Array.from({length:N+1},(_,h)=>{let best=Infinity,mask=(1<<h)-1;for(let g=0;g<M;g++)if(((f^g)&mask)===0)best=Math.min(best,c[g]);return best;});
     for(let h=0;h<N;h++){
       check('frontier',p[h]<=p[h+1]);
       if(Number.isFinite(p[h])&&Number.isFinite(p[h+1]))check('patch',p[h+1]<=p[h]+2*m+3);
     }
     for(let w=0;w<3;w++)for(let H=w+1;H<=3;H++){
       const l=p.findIndex(v=>v>w)-1, r=p.findIndex(v=>v>H);
       if(l<0||r<0||!Number.isFinite(p[r]))continue;
       check('frontier',l<r&&p[l]<=w&&p[r]>H);
       const lm=(1<<l)-1, rm=(1<<r)-1, im=rm^lm;
       for(let a=0;a<M;a++)if(c[a]<=w&&((a^f)&lm)===0){
         check('patch',c[a]+2*m+3>w);
         for(let d=0;d<M;d++)if(Number.isFinite(c[d])&&((d^f)&im)===0){
           const z=(a&lm)|(d&~lm);
           check('splice',((z^f)&rm)===0&&c[a]+c[d]+4*m+6>H);
         }
       }
     }
   }
   for(let seed=0;seed<32;seed++){
     const rule=(u,v)=>u===0?(seed&1):((v>>((seed+u)%u))^(v>>((seed*3+u+1)%u))^(seed>>(u%5)))&1;
     let f=0;for(let u=0;u<N;u++)f|=rule(u,f)<<u;
     for(let d=0;d<M;d++)for(let h=0;h<=N;h++){
       let ok=true;for(let u=0;u<h;u++)if(((d>>u)&1)!==rule(u,d))ok=false;
       check('local',ok===(((d^f)&((1<<h)-1))===0));
     }
   }
   for(let a=0;a<M;a++)for(let shift=0;shift<N;shift++){
     let z=0;for(let x=0;x<N;x++)z|=((a>>(x^shift))&1)<<x;
     for(let x=0;x<N;x++)check('oracle',((z>>x)&1)===((a>>(x^shift))&1));
   }
 }
 return counts;
}
console.log(JSON.stringify(run()));
