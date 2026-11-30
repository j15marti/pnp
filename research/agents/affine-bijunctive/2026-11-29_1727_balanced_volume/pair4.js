// node pair4.js
function paired(hash){
const assert=(b,m)=>{if(!b)throw Error(m)};
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
const bad=(F,x)=>F.reduce((s,c)=>s+Number(!c.some(l=>l>0?x[l]:!x[-l])),0);
let rows=[];
for(let k of [3,6,12,24,48])for(const sat of [false,true]){
 let n=0,F=[],x=[0],ports=[],blocks=[],force=[],pad=[];
 const fresh=v=>{x.push(v);return ++n};
 for(let g=0;g<k;g++){
  let a=fresh(1),b=fresh(0),ps=Array.from({length:4},()=>fresh(0));
  const c=[[a,b,ps[0]],[a,-b,ps[1]],[-a,b,ps[2]],[-a,-b,ps[3]]];
  if(sat){c[1][0]=-a;c[2][0]=a;}
  F.push(...c);blocks.push({a,b,ps,c});
  for(const p of ps){
   const z=fresh(0), cs=[];
   for(const l of [[-p,z,z],[-p,-z,-z]]){let A=fresh(1),B=fresh(0),C=fresh(0);const ss=S(l,A,B,C);F.push(...ss);cs.push({F:ss,vars:[A,B,C],l});}
   force.push({p,z,cs});ports.push(p);
  }
 }
 for(let i=0;i<ports.length;i+=3){let A=fresh(1),B=fresh(1),C=fresh(1);const l=ports.slice(i,i+3);const pp=P(l,A,B,C);F.push(...pp);pad.push({F:pp,vars:[A,B,C],l});}
 let d=Array.from({length:n+1},()=>[0,0]),seen=new Set();
 for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");const key=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key),"unique");seen.add(key);for(const l of c)d[Math.abs(l)][+(l<0)]++;}
 assert(d.slice(1).every(q=>q[0]===2&&q[1]===2)&&3*F.length===4*n,"balance");
 // Every 4-port block checks all 16 boundary valuations and 4 internal valuations.
 for(const g of blocks)for(let e=0;e<16;e++){let min=4;let t=[];g.ps.forEach((p,i)=>t[p]=(e>>i)&1);for(let j=0;j<4;j++){t[g.a]=j&1;t[g.b]=(j>>1)&1;min=Math.min(min,bad(g.c,t));}assert(min===Number(!sat&&e===0),"pair projection");}
 // All force and padding truth tables are checked over literal inputs independently.
 for(const g of [...force.flatMap(t=>t.cs),...pad])for(let e=0;e<8;e++){
  const abs=Math.abs,inside=new Set(g.vars),q=g.F.map(c=>c.map(l=>inside.has(abs(l))?l:0));
  let min=5;
  for(let j=0;j<8;j++){let t=[];g.vars.forEach((v,i)=>t[v]=(j>>i)&1);let z=0,energy=0;for(const c of q){let y=false;for(const l of c){if(l===0){if((e>>z)&1)y=true;z++;}else if(l>0?t[l]:!t[-l])y=true;}energy+=Number(!y);}min=Math.min(min,energy);}
  // Distinguish S from P by complementary anchor pair.
  const ss=g.F[3].every((l,i)=>g.F[4][i]===-l);assert(min===Number(ss&&e===0),"S/P truth");
 }
 // Need explicit witness: SAT pair blocks require a!=b; x is initialized a=1,b=0. Each S uses private assignment 100; P uses 111.
 const energy=bad(F,x);assert(energy===(sat?0:k),"full energy witness");
 // Lower bound k on NO: groups disjoint in their pair+force clauses, each requires at least 1 violation; padding is never used in lower bound.
 // Force proof: projected S clauses (-p OR z),(-p OR !z). If p=1 at least one violated, else pair OR all false.
 for(const g of force)for(let p=0;p<=1;p++)for(let z=0;z<=1;z++){
  let t=[];t[g.p]=p;t[g.z]=z;
  let e=0;
  for(const q of g.cs){let min=5;for(let j=0;j<8;j++){q.vars.forEach((v,i)=>t[v]=(j>>i)&1);min=Math.min(min,bad(q.F,t));}e+=min;}
  assert(e===p,"force exact");
 }
 const raw=`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
 rows.push({id:`BAL-VOL4-${k}-${sat?"SAT":"UNSAT"}`,N:raw.length*8,n,m:F.length,sha256:hash(raw),optimum:energy,witnessSha256:hash(x.slice(1).join("")),guard:"EMPTY",residual:"ROOT",proof:sat?"checked full witness":"k disjoint pair+force obstructions, exact energy witness"});
}
return rows;
}
console.log(JSON.stringify(paired(s=>require('crypto').createHash('sha256').update(s,'ascii').digest('hex')),null,2));
