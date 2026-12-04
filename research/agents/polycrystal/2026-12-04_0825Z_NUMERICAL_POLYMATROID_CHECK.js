console.log(// Run: node this_file.js. Independent finite checks; not a proof of asymptotic claims.
(function(){
const ok=(v)=>{if(!v)throw Error("assertion failed")};const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};let seed=9481;const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>8)%n};
let exchanges=0,liftPairs=0,rankChecks=0,coreChecks=0,railChecks=0;
for(let j=0;j<60;j++){
 const b=2+rnd(3),d=1+rnd(2),D=b*d,grp=Array.from({length:b},()=>rnd(2)),cap=[rnd(D+1),rnd(D+1)];
 const feasible=m=>{let q=[0,0];for(let i=0;i<D;i++)if(m>>i&1)q[grp[Math.floor(i/d)]]++;return q.every((x,i)=>x<=cap[i])};
 let I=[];for(let m=0;m<2**D;m++)if(feasible(m))I.push(m);
 for(let A of I)for(let B of I)if(pc(A)<pc(B)){let z=B&~A;let found=false;for(;z;z&=z-1)if(feasible(A|(z&-z))){found=true;break}ok(found);liftPairs++}
}
for(let b of [4,6,8]){
 const k=b/2,U=1<<(b-2),V=1<<(b-1),H=[];
 for(let h=0;h<U;h++)if(pc(h)===k-1)H.push(h);
 for(let h of H){let A=h|U,B=h|V,J=(h&(h-1))|U|V;ok(pc(J)===k&&J!==A&&J!==B);exchanges++}
 for(let Q=0;Q<2**b;Q++){
   let R=Math.min(pc(Q),k),wit=Q;while(pc(wit)>R)wit&=wit-1;
   let core=Q;while(pc(core)>k+1)core&=core-1;
   let dr=0,dc=0;
   for(let h of H){
     let A=h|U,B=h|V,r=0;
     for(let S=Q;;S=(S-1)&Q){if(pc(S)<=k&&S!==A&&S!==B)r=Math.max(r,pc(S));if(S===0)break}
     ok(r===R-Number(Q===A||Q===B));dr+=Number(r!==R||wit===A||wit===B);rankChecks++;
     if(pc(Q)>k){dc+=Number((A&core)===A||(B&core)===B);coreChecks++}
   }
   ok(dr<=1&&dc<=k+1);
 }
}
for(let j=0;j<80;j++){
 const n=3+rnd(2),F=Array.from({length:1+rnd(14)},()=>Array.from({length:3},()=>[rnd(n),rnd(2)]));
 let sat=false;for(let a=0;a<2**n;a++)sat||=F.every(C=>C.some(([i,s])=>((a>>i)&1)===s));
 let accepted=0;
 for(let S=0;S<2**(2*n);S++){
   let both=Array.from({length:n},(_,i)=>((S>>(2*i))&3)===3).some(Boolean);
   let falseClause=F.some(C=>C.every(([i,s])=>S>>(2*i+1-s)&1));
   let bad=pc(S)>=n+1||(pc(S)>=n&&(both||falseClause));
   if(pc(S)===n&&!bad)accepted++;
   ok(pc(S)>=n||!bad);railChecks++;
 }
 ok(Boolean(accepted)===sat);
}
return {liftPairs,exchanges,rankChecks,coreChecks,railChecks,discrepancies:0};
})());
