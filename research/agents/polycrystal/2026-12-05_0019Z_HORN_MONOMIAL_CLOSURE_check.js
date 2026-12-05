"use strict";
function main(){
 let state=246813579; const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const pop=x=>{let z=0;for(;x;x&=x-1)z++;return z};
 const bits=x=>{let a=[];for(let i=0;x;i++,x>>>=1)if(x&1)a.push(1<<i);return a};
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const xor=(a,b)=>{let s=new Set(a);for(let x of b)s.has(x)?s.delete(x):s.add(x);return [...s].sort((a,b)=>a-b)};
 const mul=(a,b)=>{let z=[];for(let x of a)for(let y of b)z=xor(z,[x|y]);return z};
 const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 function close(F,S){let m=S,trace=[];for(;;){let change=false;for(let j=0;j<F.length;j++){let [a,h]=F[j];if((a&m)!==a)continue;if(h===0){trace.push(j);return {m:null,trace}}if(!(h&m)){trace.push(j);m|=h;change=true}}if(!change)return {m,trace}}}
 const valid=(F,m)=>F.every(([a,h])=>(m&a)!==a||(m&h)!==0);
 const synd=(A,m)=>A.reduce((z,a,i)=>z|(pop(a&m)%2<<i),0);
 const poly=(a,b)=>xor(bits(a),b?[0]:[]);
 function makeProof(F,A,b,n,bank){
   const lines=[];function put(p,op,u=-1,v=-1){lines.push({p,op,u,v});return lines.length-1}
   const at=i=>lines[i].p;
   const add=(i,j)=>put(xor(at(i),at(j)),"add",i,j);
   function timesMask(i,m){for(let v of bits(m))i=put(mul(at(i),[v]),"mul",i,v);return i}
   const zero=put([],"bool");
   function timesPoly(i,P){let s=zero;for(let m of P)s=add(s,timesMask(i,m));return s}
   const hs=F.map(([a,h],i)=>put(h?xor([a],[a|h]):[a],"horn",i));
   const ls=A.map((a,j)=>put(poly(a,(b>>j)&1),"linear",j));
   let P=[0],Q=zero;
   for(let j=0;j<A.length;j++){Q=add(Q,timesPoly(ls[j],P));P=mul(P,xor([0],at(ls[j])))}
   assert(eq(at(Q),xor(P,[0])),"telescoping");
   const cp=new Map();
   function cert(S){
     if(cp.has(S))return cp.get(S);
     let c=bank.get(S),D=new Map(bits(S).map(x=>[x,zero])),bad=-1,m=S;
     for(let j of c.trace){let [a,h]=F[j];assert((a&m)===a,"trace");let q=timesMask(hs[j],S),rest=a;
       for(let v of bits(a)){rest^=v;let delta=timesMask(D.get(v),rest);if(h)delta=add(delta,timesMask(delta,h));q=add(q,delta)}
       assert(eq(at(q),h?xor([S],[S|h]):[S]),"conditional derivation");
       if(!h){bad=q;break}D.set(h,q);m|=h;
     } assert(c.m===null?bad>=0:m===c.m,"closure proof");let result={D,bad};cp.set(S,result);return result
   }
   function cond(S,T){let D=cert(S).D,prefix=0,q=zero;for(let v of bits(T)){assert(D.has(v),"implication");q=add(q,timesMask(D.get(v),prefix));prefix|=v}assert(eq(at(q),xor([S],[S|T])),"monomial product");return q}
   let waiting=new Map(),Z=zero;
   for(let S of P){assert(bank.has(S),"bank cap");let c=bank.get(S);if(c.m===null){Z=add(Z,cert(S).bad);continue}
      if(waiting.has(c.m)){let T=waiting.get(c.m);waiting.delete(c.m);Z=add(Z,add(cond(S,T),cond(T,S)))}else waiting.set(c.m,S)}
   assert(waiting.size===0&&eq(at(Z),P),"vanishing classes");
   let end=add(Z,Q);assert(eq(at(end),[0]),"final one");
   // Independent replay of all proof records in the Boolean quotient ring.
   for(let j=0;j<lines.length;j++){let {p,op,u,v}=lines[j],expected;
    if(op==="bool")expected=[];
    else if(op==="horn"){let [a,h]=F[u];expected=h?xor([a],[a|h]):[a]}
    else if(op==="linear")expected=poly(A[u],(b>>u)&1);
    else if(op==="add"){assert(u<j&&v<j,"parent");expected=xor(at(u),at(v))}
    else if(op==="mul"){assert(u<j&&v>0&&(v&(v-1))===0,"multiply parent");expected=mul(at(u),[v])}
    else throw Error("bad op");
    assert(eq(p,expected),"proof replay");
   }
   return {records:lines.length,terms:lines.reduce((s,l)=>s+l.p.length,0),maxDegree:Math.max(...lines.flatMap(l=>l.p.map(pop)),0)}
 }
 let stats={formulas:0,dualControls:0,pins:0,syndromes:0,missing:0,proofs:0,records:0,terms:0,maxDegree:0,rank2:0,rank3:0,rank4:0};
 function test(F,A,n,dual=false){const r=A.length,bank=new Map(),actual=new Set(),seen=new Set();
   for(let m=0;m<2**n;m++){if(valid(F,m))actual.add(synd(A,m));if(pop(m)<=r){let c=close(F,m);bank.set(m,c);if(c.m!==null){assert(valid(F,c.m)&&(c.m&m)===m,"bad closure");seen.add(synd(A,c.m))}}}
   assert(actual.size===seen.size&&[...actual].every(x=>seen.has(x)),"exact image");
   stats.formulas++;stats.pins+=bank.size;stats["rank"+r]=(stats["rank"+r]||0)+1;
   let miss=[];
   for(let b=0;b<2**r;b++){stats.syndromes++;let P=[0];for(let j=0;j<r;j++)P=mul(P,xor([0],poly(A[j],b>>j&1)));let group=new Set();
    for(let S of P){let m=bank.get(S).m;if(m!==null)group.has(m)?group.delete(m):group.add(m)}
    assert((group.size>0)===actual.has(b),"identity grouping");
    if(!actual.has(b)){stats.missing++;miss.push(b)}
   }
   if(miss.length){let res=makeProof(F,A,miss[rnd(miss.length)],n,bank);stats.proofs++;stats.records+=res.records;stats.terms+=res.terms;stats.maxDegree=Math.max(stats.maxDegree,res.maxDegree)}
   if(dual){let all=(1<<n)-1,offset=synd(A,all),direct=new Set();for(let m=0;m<2**n;m++)if(valid(F,m^all))direct.add(synd(A,m));assert(direct.size===actual.size&&[...actual].every(x=>direct.has(x^offset)),"dual");stats.dualControls++}
 }
 // All non-tautological Horn clauses on two variables, including the empty clause.
 let C=[];for(let a=0;a<4;a++){C.push([a,0]);for(let h of [1,2])if(!(a&h))C.push([a,h])}
 for(let m=0;m<2**C.length;m++){let F=C.filter((_,i)=>m>>i&1);test(F,[1,2],2,true)}
 for(let k=0;k<600;k++){let n=3+rnd(6),r=rnd(Math.min(4,n)+1),F=[],A=[];for(let i=0;i<1+rnd(15);i++){let h=rnd(n+1),hb=h===n?0:1<<h;let a=(rnd(1<<n)&rnd(1<<n))&~hb;F.push([a,hb])}
   for(let j=0;j<r;j++)A.push(rnd(1<<n));test(F,A,n,k%2===0)}
 // Tightness of smaller pin cap: free Horn domain and identity projection.
 for(let r=1;r<=8;r++){let A=Array.from({length:r},(_,j)=>1<<j),target=(1<<r)-1;for(let m=0;m<target;m++)assert(synd(A,close([],m).m)!==target,"smaller cap");assert(synd(A,close([],target).m)===target,"full cap")}
 return stats;
}
console.log(JSON.stringify(main(),null,2));
