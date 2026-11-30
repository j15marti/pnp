"use strict";
const run=function run(){
let seed=0x51ca7e,stats={general_cases:0,balanced_sector_cases:0,comparisons:0,reference_leaves:0,table_updates:0,pivot_steps:0,universal_pivot_zero:0,stream_rank_cases:0,stream_rank_checks:0,parity_tensor_cells:0,connected_controls:[],discrepancies:0};
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const cap=(x,K)=>K===null?x:x>K?K:x;
const join=(a,b,q,K)=>cap(q==="E"?a+b:a*b,K);
const assert=(a,b,label)=>{stats.comparisons++;if(a!==b)throw Error(label+": "+a+" != "+b)};
function brute(n,prefix,terminal,K){function f(j,x){if(j===n){stats.reference_leaves++;return terminal(x)?1n:0n}return join(f(j+1,x),f(j+1,x|(1<<j)),prefix[j],K)}return f(0,0)}
function quotient(n,prefix,A,B,F,K){
 A=A.map(r=>r.slice());B=B.map(r=>r.slice());F=F.map(BigInt);
 for(let j=n-1;j>=0;j--){
  const bit=1<<j, i=A.findIndex(r=>r[0]&bit);
  if(i>=0){if(prefix[j]==="U"){stats.universal_pivot_zero++;return 0n}
    const [a,c]=A[i];A.splice(i,1);stats.pivot_steps++;
    A=A.map(([r,s])=>r&bit?[r^a,s^c]:[r,s]);B=B.map(([r,s])=>r&bit?[r^a,s^c]:[r,s]);
  }else{
    let shift=0;for(let i=0;i<B.length;i++)if(B[i][0]&bit)shift|=1<<i;
    F=F.map((v,i)=>{stats.table_updates++;return join(v,F[i^shift],prefix[j],K)});
    B=B.map(([r,s])=>[r&~bit,s]);
  }
 }
 if(A.some(([r,s])=>r===0&&s))return 0n;
 let z=0;B.forEach(([r,s],i)=>{if(s)z|=1<<i});return cap(F[z],K);
}
function reduced(mask,rows){for(const [p,r] of rows)if(mask&(1<<p))mask^=r;return mask}
function basis(rows,n){let R=[];for(let r of rows){r=reduced(r,R);if(r){let p=31-Math.clz32(r);R.push([p,r]);R.sort((a,b)=>b[0]-a[0])}}return R}
function obs(x,B){let z=0;B.forEach(([r,s],i)=>{if(parity(r&x)^s)z|=1<<i});return z}
for(let it=0;it<480;it++){
 const n=1+rnd(9),d=rnd(Math.min(n,5)+1),A=Array.from({length:rnd(n+2)},()=>[rnd(1<<n),rnd(2)]),B=Array.from({length:d},()=>[rnd(1<<n),rnd(2)]),F=Array.from({length:1<<d},()=>rnd(2)),P=Array.from({length:n},()=>rnd(2)?"E":"U");
 const term=x=>A.every(([r,s])=>parity(r&x)===s)&&F[obs(x,B)]===1;
 const exact=brute(n,P,term,null);
 for(let K of [1n,2n,17n,null])assert(quotient(n,P,A,B,F,K),cap(exact,K),"general quotient");
 stats.general_cases++;
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function balanced(n){for(let tries=0;tries<1000;tries++){let C=[];for(let j=0;j<4;j++){let a=shuffle(Array.from({length:n},(_,i)=>i+1));for(let k=0;k<n;k+=3)C.push(a.slice(k,k+3).map(x=>j<2?x:-x))}let keys=C.map(c=>c.slice().sort((a,b)=>a-b).join(","));if(new Set(keys).size===C.length)return C}throw Error("generation")}
function checkBalanced(C,n){let p=Array(n).fill(0),m=p.slice();let keys=new Set;for(let c of C){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error("bad clause");let key=c.slice().sort((a,b)=>a-b).join(",");if(keys.has(key))throw Error("duplicate");keys.add(key);for(let v of c)(v>0?p:m)[Math.abs(v)-1]++}if(!p.every(v=>v===2)||!m.every(v=>v===2))throw Error("not balanced")}
function lit(x,v){return ((x>>(Math.abs(v)-1))&1)^(v<0?1:0)}
function row(c){return c.reduce((a,v)=>a^(1<<(Math.abs(v)-1)),0)}
function sector(n,C,sig){
 let A=C.map((c,i)=>[row(c),sig[i]^(c.filter(v=>v<0).length%2)]);
 // Keep literal observation coordinates only for even clauses. Reduce the
 // observation rank modulo the homogeneous equation row space.
 let forms=[...new Set(C.flatMap((c,i)=>sig[i]===0?c.map(v=>1<<(Math.abs(v)-1)):[]))];
 let R=basis(A.map(r=>r[0]),n),all=R.slice(),B=[];
 for(let r of forms){if(reduced(r,all)){B.push([r,0]);all=basis([...all.map(x=>x[1]),r],n)}}
 // Build exact terminal table by full enumeration solely in this tiny test;
 // the report gives the paid polynomial-per-cell Gaussian construction.
 let F=Array(1<<B.length).fill(0),seen=new Map;
 for(let x=0;x<1<<n;x++)if(A.every(([r,s])=>parity(r&x)===s)){let z=obs(x,B),v=Number(C.every(c=>c.some(l=>lit(x,l))));if(seen.has(z))assert(seen.get(z),v,"fiber");seen.set(z,v);F[z]=v}
 return {A,B,F}
}
for(let it=0;it<120;it++){
 let n=it%2?6:9,C=balanced(n);checkBalanced(C,n);let x=rnd(1<<n),sig=C.map(c=>it%4===0?rnd(2):c.reduce((s,v)=>s^lit(x,v),0)),P=Array.from({length:n},()=>rnd(2)?"E":"U"),{A,B,F}=sector(n,C,sig);
 let term=x=>C.every((c,i)=>c.some(v=>lit(x,v))&&c.reduce((s,v)=>s^lit(x,v),0)===sig[i]);let exact=brute(n,P,term,null);
 for(let K of [1n,17n,null])assert(quotient(n,P,A,B,F,K),cap(exact,K),"balanced sector");
 stats.balanced_sector_cases++;
}
// Read-only row ID + pivot-column rank discovery. Small harness solves
// coefficients by brute force (analytic implementation uses dxd elimination).
function streamBasis(rows,n){let ids=[],cols=[];
 for(let i=0;i<rows.length;i++){
  let a=0,found=false;for(;a<1<<ids.length;a++){let v=0;ids.forEach((id,j)=>{if(a>>j&1)v^=rows[id]});if(cols.every(c=>((v^rows[i])>>c&1)===0)){found=true;break}}
  if(!found)throw Error("singular pivot set");
  let r=rows[i];ids.forEach((id,j)=>{if(a>>j&1)r^=rows[id]});
  if(r){ids.push(i);cols.push(31-Math.clz32(r))}
 }
 return {ids,cols}
}
for(let i=0;i<200;i++){
 let n=4+rnd(7),rows=Array.from({length:1+rnd(15)},()=>rnd(1<<n)),{ids,cols}=streamBasis(rows,n);
 assert(ids.length,basis(rows,n).length,"stream rank");let seen=new Set;
 for(let a=0;a<1<<cols.length;a++){let x=0;cols.forEach((c,j)=>{if(a>>j&1)x|=1<<c});seen.add(obs(x,ids.map(id=>[rows[id],0])));stats.stream_rank_checks++}
 assert(seen.size,1<<ids.length,"stream right inverse");stats.stream_rank_cases++;
}
// Same all guards of order <=r, opposite QBF truth, unrestricted affine input.
for(let r=1;r<=5;r++){let n=r+2,A=(1<<(r+1))-1,B=(A^1)|(1<<(n-1)),P=Array(n-1).fill("U").concat("E");
 const a=x=>parity(A&x)===0,b=x=>parity(B&x)===0;
 for(let guard=0;guard<1<<n;guard++)if(guard.toString(2).replace(/0/g,"").length<=r){for(let v=guard;;v=(v-1)&guard){let ca=0,cb=0;for(let x=0;x<1<<n;x++)if((x&guard)===v){ca+=a(x);cb+=b(x)}assert(ca,cb,"tensor collision");stats.parity_tensor_cells++;if(v===0)break}}
 assert(brute(n,P,a,1n),0n,"parity false");assert(brute(n,P,b,1n),1n,"parity true");
}
// Connected cycle-matching family, strict balance, original QBF no guard.
for(let b=2;b<=5;b++){let n=3*b,C=[]; // z variables first, then cycle variables
 for(let i=0;i<2*b;i++){let x=b+i+1,prev=b+(i+2*b-1)%(2*b)+1,z=Math.floor(i/2)+1;C.push([-prev,x,z],[-prev,x,-z])}
 checkBalanced(C,n);let term=x=>C.every(c=>c.some(v=>lit(x,v)));
 let exact=brute(n,Array(b).fill("U").concat(Array(2*b).fill("E")),term,null),count=brute(n,Array(n).fill("E"),term,null);
 assert(exact,1n<<(1n<<BigInt(b)),"strategy count");assert(count,1n<<BigInt(b+1),"SAT count");
 let bad=x=>{ // swap labels of first two quantified variables with two cycle vars
  let perm=[...Array(n).keys()];[perm[0],perm[b]]=[perm[b],perm[0]];[perm[1],perm[b+1]]=[perm[b+1],perm[1]];
  let y=0;for(let i=0;i<n;i++)if(x>>i&1)y|=1<<perm[i];return term(y)};
 assert(brute(n,Array(b).fill("U").concat(Array(2*b).fill("E")),bad,1n),0n,"false game");
 stats.connected_controls.push({b,n,m:C.length,sat_count:String(count),winning_strategy_bits:exact.toString(2).length,positive:true,negative:false});
}
return stats;
};
console.log(JSON.stringify(run(),null,2));
