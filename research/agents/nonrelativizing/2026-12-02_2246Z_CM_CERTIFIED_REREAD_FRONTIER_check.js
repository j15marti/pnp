// CRF-1 finite controls. Run: node 2026-12-02_2246Z_CM_CERTIFIED_REREAD_FRONTIER_check.js
console.log(JSON.stringify((function check(){
 const assert=(p,m)=>{if(!p)throw Error(m)};
 const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const indices=(mask,n)=>Array.from({length:n},(_,i)=>i).filter(i=>(mask>>>i)&1);
 const mul=(a,b,w,poly)=>{let c=0;while(b){if(b&1)c^=a;b>>>=1;a<<=1;if(a&(1<<w))a^=poly}return c};
 const pow=(a,j,w,p)=>{let x=1;while(j--)x=mul(x,a,w,p);return x};
 const syn=(x,H)=>{let v=0;for(let i=0;i<H.length;i++)if((x>>>i)&1)v^=H[i];return v};
 const rank=(H,mask)=>{let p=[],r=0;for(let i=0;i<H.length;i++)if((mask>>>i)&1){let v=H[i];while(v){let j=31-Math.clz32(v);if(p[j])v^=p[j];else{p[j]=v;r++;break}}}return r};
 const kernels=H=>{let p=[],b=[];for(let i=0;i<H.length;i++){let v=H[i],z=1<<i;while(v){let j=31-Math.clz32(v);if(p[j]){v^=p[j][0];z^=p[j][1]}else{p[j]=[v,z];break}}if(!v)b.push(z)}let C=[0];for(let z of b)C=C.concat(C.map(x=>x^z));return C};
 const stats={fields:0,codewords:0,dualwords:0,conditional_rank_cases:0,conditional_syndrome_buckets:0,decision_controls:0,adaptive_accepting_traces:0,read_once_cut_states:0,hybrid_checks:0,state_mass_checks:0,short_cut_projection_checks:0,discrepancies:0};
 const detail=[];
 for(const [w,poly] of [[2,7],[3,11]]){
  const q=1<<w,r=q/2,n=q*w,all=(1<<n)-1,H=[];
  for(let a=0;a<q;a++)for(let b=0;b<w;b++){let v=0;for(let j=0;j<r;j++)v|=mul(pow(a,j,w,poly),1<<b,w,poly)<<(j*w);H.push(v)}
  const C=kernels(H);assert(C.length===2**(n/2),"kernel dimension");let d=n,dd=n;
  for(const x of C){assert(syn(x,H)===0,"kernel vector");if(x)d=Math.min(d,pc(x));stats.codewords++}
  for(let y=0;y<1<<(r*w);y++){let x=0;for(let i=0;i<n;i++)if(pc(H[i]&y)%2)x|=1<<i;if(y){assert(x!==0,"dual independence");dd=Math.min(dd,pc(x))}stats.dualwords++}
  assert(d>=r+1&&dd>=r+1,"distance floors");stats.fields++;detail.push({w,N:n,primal_distance:d,dual_distance:dd});
  let Us=w===2?Array.from({length:all+1},(_,i)=>i).filter(x=>pc(x)<=2):[0,1,2,4,8,16,32,64,128,256,1|(1<<12),1|(1<<23),(1<<4)|(1<<17)];
  for(const U of Us){
   let rem=all^U,u=pc(U),As=[];
   if(w===2){for(let A=rem;;A=(A-1)&rem){As.push(A);if(!A)break}}
   else {As=[0,rem];let ids=indices(rem,n);for(let t=1;t<=Math.min(6,ids.length);t++)for(let j=0;j<5;j++){let A=0;for(let i=0;i<t;i++)A|=1<<ids[(j*3+i*5)%ids.length];As.push(A)}}
   for(const A of As){let R=rem^A,ru=rank(H,A)+rank(H,R)-rank(H,rem),groups=new Map();
    for(const x of C){let b=x&U,z=syn(x&A,H);if(!groups.has(b))groups.set(b,new Map());let g=groups.get(b);g.set(z,(g.get(z)||0)+1)}
    for(const g of groups.values()){assert(g.size===2**ru,"conditional rank");assert(new Set(g.values()).size===1,"conditional uniformity");stats.conditional_syndrome_buckets++}
    if(pc(A)+u<dd&&pc(A)<d){assert(ru===pc(A),"distance corollary");stats.short_cut_projection_checks++}
    stats.conditional_rank_cases++;
   }
   for(let mode=0;mode<2;mode++){
    const groups=new Map(),trace=x=>{
     let P=0,s=0,b=x&U,t=0;const states=[];
     const list=indices(rem,n);
     if(mode===0){const shift=(b>>>0)%list.length;list.push(...list.splice(0,shift));if(pc(b)%2)list.reverse()}
     while(P!==rem){let p;
      if(mode===0)p=list[t];else{let avail=indices(rem^P,n);p=avail[(s^b^t) % avail.length]}
      assert(!(P&(1<<p)),"outside U reread");P|=1<<p;t++;if((x>>>p)&1)s^=H[p];
      // b is obtained by rereading U, and is deliberately absent from the persistent state.
      const state=mode===0?`${t}:${s}`:`${t}:${P}:${s}`;
      states.push({t,P,s,b,state});
     }
     return {accept:(s^syn(b,H))===0,states};
    };
    if(w===2)for(let x=0;x<=all;x++){let v=trace(x);assert(v.accept===(syn(x,H)===0),"decision soundness/completeness");stats.decision_controls++}
    for(const x of C){let v=trace(x);assert(v.accept,"accepting trace");stats.adaptive_accepting_traces++;
     for(const a of v.states){let key=a.state;if(!groups.has(key))groups.set(key,{total:0,minRank:Infinity,byB:new Map()});let g=groups.get(key);g.total++;
      let R=rem^a.P,ru=rank(H,a.P)+rank(H,R)-rank(H,rem);g.minRank=Math.min(g.minRank,ru);
      if(!g.byB.has(a.b))g.byB.set(a.b,{x,P:a.P,s:a.s,count:0});let old=g.byB.get(a.b);
      assert(old.P===a.P&&old.s===a.s,"same-state fixed-U merge");old.count++;
      let hybrid=(old.x&a.P)|(x&~a.P);assert(syn(hybrid,H)===0,"hybrid accepted");stats.hybrid_checks++;stats.read_once_cut_states++;
     }
    }
    for(const g of groups.values()){assert(g.total*(2**g.minRank)<=C.length,"state probability");stats.state_mass_checks++}
   }
  }
 }
 return {stats,detail};
})(),null,2));
