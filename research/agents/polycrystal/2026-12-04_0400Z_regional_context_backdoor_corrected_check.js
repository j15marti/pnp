// Finite verification, not the theoretical FPT backend. Run with node.
function run(){
 let seed=14319; const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const bits=(a,i)=>(a>>i)&1, pop=a=>{let c=0;while(a){a&=a-1;c++}return c};
 let cases=0,orientationTests=0,sliceTests=0,searchNodes=0,footprintChecks=0,splitTests=0,nativeChecks=0;
 // region: ordered global variable indices and complete local table as integers
 function restrict(r,D,p){let keep=r.v.map((v,i)=>[v,i]).filter(([v])=>!bits(D,v));return {v:keep.map(z=>z[0]),a:r.a.filter(a=>r.v.every((v,i)=>!bits(D,v)||bits(a,i)===bits(p,v))).map(a=>keep.reduce((s,[v,i],j)=>s|(bits(a,i)<<j),0))};}
 function clauses(r){let map=new Map(),d=r.v.length, mask=(1<<d)-1;
  for(const a of r.a)for(const b of r.a){let same=mask^(a^b);
   for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)if(bits(a^b,i)&&bits(a^b,j)){
    let p=bits(a,i),q=bits(b,j);
    if(!r.a.some(c=>(c&same)===(a&same)&&bits(c,i)===p&&bits(c,j)===q)){
      let l=2*r.v[i]+(1-p), k=2*r.v[j]+(1-q);
      map.set([l,k].join(","),{l,k,r,a,b});
    }
   }
  }return [...map.values()];
 }
 function sat(n,C,D=0){for(let f=0;f<(1<<n);f++){if(C.every(({l,k})=>bits(D,l>>1)||bits(D,k>>1)||bits(f,l>>1)===(l&1)||bits(f,k>>1)===(k&1)))return f;}return -1;}
 function meet(r,f){let local=r.v.reduce((s,v,i)=>s|(bits(f,v)<<i),0);return r.a.every(a=>r.a.every(b=>r.a.includes(((a^local)&(b^local))^local)));}
 function witnessCore(n,C){let adj=Array.from({length:2*n},()=>[]);
  C.forEach((c,i)=>{adj[c.l^1].push([c.k,i]);adj[c.k^1].push([c.l,i]);});
  function path(s,t){let Q=[s],pr=new Map([[s,[-1,-1]]]);for(let i=0;i<Q.length;i++)for(const [v,e] of adj[Q[i]])if(!pr.has(v)){pr.set(v,[Q[i],e]);Q.push(v);}
   if(!pr.has(t))return null;let E=[];while(t!==s){let [u,e]=pr.get(t);E.push(e);t=u;}return E;
  }
  for(let i=0;i<n;i++){let a=path(2*i,2*i+1),b=path(2*i+1,2*i);if(a&&b)return [...new Set([...a,...b])].map(e=>C[e]);}return null;
 }
 function footprint(C){let zero=0,one=0;for(const {r,a,b} of C)for(const t of [a,b])r.v.forEach((v,i)=>{if(bits(t,i))one|=1<<v;else zero|=1<<v;});return zero&one;}
 function branch(n,R,D,p){let S=R.map(r=>restrict(r,D,p));if(S.some(r=>!r.a.length))return null;let C=S.flatMap(clauses);let core=witnessCore(n,C);return core&&core.concat(S.map(r=>({r,a:r.a[0],b:r.a[0]})));}
 function strong(n,R,D){for(let p=0;p<(1<<n);p++)if(!(p&~D)&&branch(n,R,D,p))return false;return true;}
 function find(n,R,D,k){searchNodes++;let core=null;for(let p=0;p<(1<<n);p++)if(!(p&~D)&&(core=branch(n,R,D,p)))break;
  if(!core)return D;if(!k)return -1;let H=footprint(core);assert(H!==0,"empty footprint");
  for(let i=0;i<n;i++)if(bits(H,i)){let z=find(n,R,D|(1<<i),k-1);if(z>=0)return z;}return -1;
 }
 for(let trial=0;trial<160;trial++){
  let n=3+Math.floor(rnd()*3),R=Array.from({length:2+Math.floor(rnd()*3)},()=>{let v=Array.from({length:n},(_,i)=>i).filter(()=>rnd()<.7);if(!v.length)v=[0];return {v,a:Array.from({length:1<<v.length},(_,i)=>i).filter(()=>rnd()<.55)};});
  let C=R.flatMap(clauses);for(let f=0;f<(1<<n);f++){assert(R.every(r=>meet(r,f))===C.every(({l,k})=>bits(f,l>>1)===(l&1)||bits(f,k>>1)===(k&1)),"orientation");orientationTests++;}
  let min=n;for(let D=0;D<(1<<n);D++){let is=strong(n,R,D);if(is)min=Math.min(min,pop(D));sliceTests++;
   if(sat(n,C,D)>=0)assert(is,"deletion not sufficient");
   // independent split semantics, exhaustive orientation of undeleted variables; deleted literal both true
   let ok=false;for(let f=0;f<(1<<n);f++){let good=C.every(({l,k})=>{let t=z=>bits(D,z>>1)||bits(f,z>>1)===(z&1);return t(l)||t(k)});if(good){ok=true;break}}
   assert(ok===(sat(n,C,D)>=0),"split");splitTests++;
  }
  let got=find(n,R,0,min);assert(got>=0&&pop(got)===min&&strong(n,R,got),"search");
  if(min)assert(find(n,R,0,min-1)===-1,"search negative");
  let core=branch(n,R,0,0);if(core){let H=footprint(core);for(let D=0;D<(1<<n);D++)if(!(D&H)){assert(!strong(n,R,D),"footprint");footprintChecks++;}}
  cases++;
 }
 for(let m=1;m<=5;m++){let n=2*m+1,R=Array.from({length:m},(_,i)=>({v:[0,2*i+1,2*i+2],a:[0,3,5,6]}));let C=R.flatMap(clauses),md=n;
  for(let D=0;D<(1<<n);D++)if(pop(D)<md&&sat(n,C,D)>=0)md=pop(D);
  assert(md===m+1&&strong(n,R,1)&&!strong(n,R,0),"xor gap");
 }
 // Verify pointwise height-three OR adapter from NRH. Truth rails 1 or 3, complement 4-Z.
 for(let X of [1,3])for(let Y of [1,3])for(let Z of [1,3]){
 let ok=false;for(let A=1;A<=3;A++)for(let B=1;B<=3;B++)for(let C=1;C<=3;C++){
  let b=(A>1||A>2)&&(B<3||B<2)&&(C<3||C<2)&&(1<B||1<X)&&(1<C||1<Y)&&(3>A||3>4-Z)&&(A>B||A>C);ok||=b;nativeChecks++;
 }assert(ok===(X===3||Y===3||Z===3),"native OR");
 }
 // Falsifier for footprint without support rows from all nonempty regions.
 {let n=5,R=[{v:[0,1,2],a:[0,3,5,6]},{v:[3,4],a:[0,3]},{v:[3,4],a:[1,2]}];let core=branch(n,R,0,0);assert(core&&strong(n,R,24)&& (footprint(core)&24),"support-row regression");}
 return {cases,orientationTests,sliceTests,searchNodes,footprintChecks,splitTests,nativeChecks,xorFamilies:5};
}
console.log(JSON.stringify(run()));
