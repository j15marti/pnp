'use strict';
function run(){
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const bit=(x,i)=>(x>>>i)&1;
 let seed=0x18d0729a;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 let dualChecks=0,leafChecks=0,searchNodes=0,cases=0,rankChecks=0,gapChecks=0;
 function basis(rows){
  const b=new Map();let bad=null;
  for(let i=0;i<rows.length;i++){
   let [v,t]=rows[i],d=1n<<BigInt(i);
   while(v){let k=31-Math.clz32(v);if(!b.has(k)){b.set(k,[v,t,d]);break}let [w,s,c]=b.get(k);v^=w;t^=s;d^=c}
   if(!v&&t&&bad===null)bad=d;
  }
  function reduce(v,t=0){let d=0n;for(let k=31;k>=0;k--)if(bit(v,k)&&b.has(k)){let [w,s,c]=b.get(k);v^=w;t^=s;d^=c}return [v,t,d]}
  return {reduce,bad};
 }
 function checkDual(rows,d,v,t){let a=0,b=0;for(let i=0;i<rows.length;i++)if((d>>BigInt(i))&1n){a^=rows[i][0];b^=rows[i][1]}if(a!==v||b!==t)throw Error("dual");dualChecks++}
 function cover(n,rows,clauses,cap){
  const q=basis(rows),vs=Array.from({length:n},(_,i)=>q.reduce(1<<i)[0]);
  function rec(chosen,span){searchNodes++;const e=clauses.find(([i,,j])=>span.reduce(vs[i])[0]&&span.reduce(vs[j])[0]);if(!e)return chosen;if(chosen.length===cap)return null;for(const i of [e[0],e[2]]){const z=[...chosen,i],r=rec(z,basis(z.map(k=>[vs[k],0])));if(r!==null)return r}return null}
  return rec([],basis([]))
 }
 function bruteRank(n,rows,clauses){const q=basis(rows),v=Array.from({length:n},(_,i)=>q.reduce(1<<i)[0]);let best=n;for(let m=0;m<(1<<n);m++){const inds=v.flatMap((x,i)=>bit(m,i)?[x]:[]);if(inds.length>=best)continue;const s=basis(inds.map(x=>[x,0]));if(clauses.every(([i,,j])=>!s.reduce(v[i])[0]||!s.reduce(v[j])[0]))best=inds.length}return best}
 function solve(n,rows,clauses,chosen){
  for(let b=0;b<(1<<chosen.length);b++){
   const r=rows.concat(chosen.map((v,i)=>[1<<v,bit(b,i)])),a=basis(r);leafChecks++;
   if(a.bad!==null){checkDual(r,a.bad,0,1);continue}
   const units=[];
   for(const [i,si,j,sj] of clauses){
    const [ri,ti,di]=a.reduce(1<<i),[rj,tj,dj]=a.reduce(1<<j);
    if(ri&&rj)throw Error("uncovered");
    if(!ri){if(ti!==si){checkDual(r,di,1<<i,ti);units.push([1<<j,sj])}}
    else if(tj!==sj){checkDual(r,dj,1<<j,tj);units.push([1<<i,si])}
   }
   const all=r.concat(units),c=basis(all);if(c.bad===null)return true;checkDual(all,c.bad,0,1)
  }return false
 }
 function brute(n,rows,clauses){for(let x=0;x<(1<<n);x++)if(rows.every(([v,t])=>parity(v&x)===t)&&clauses.every(([i,s,j,t])=>bit(x,i)===s||bit(x,j)===t))return true;return false}
 function test(n,rows,cs){cases++;const a=basis(rows);if(a.bad!==null){checkDual(rows,a.bad,0,1);if(brute(n,rows,cs))throw Error("bad base");return}let chosen=null,k=0;for(;k<=n;k++){chosen=cover(n,rows,cs,k);if(chosen!==null)break}if(k!==bruteRank(n,rows,cs))throw Error("rank");rankChecks++;if(solve(n,rows,cs,chosen)!==brute(n,rows,cs))throw Error("decision")}
 const lits=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)for(let s=0;s<2;s++)for(let t=0;t<2;t++)lits.push([i,s,j,t]);
 for(let v=0;v<8;v++)for(let b=0;b<2;b++)for(const x of lits)for(const y of lits)test(3,[[v,b]],[x,y]);
 for(let z=0;z<1500;z++){let n=3+rand(5),rows=Array.from({length:rand(9)},()=>[rand(1<<n),rand(2)]),cs=Array.from({length:rand(12)},()=>{let i=rand(n),j=rand(n-1);if(j>=i)j++;return [i,rand(2),j,rand(2)]});test(n,rows,cs)}
 for(let m=1;m<=12;m++){let n=2*m,rows=Array.from({length:m-1},(_,i)=>[(1<<0)|(1<<(i+1)),0]),cs=Array.from({length:m},(_,i)=>[i,1,m+i,1]);let h=cover(n,rows,cs,1);if(h===null||h.length!==1||cover(n,rows,cs,0)!==null||!solve(n,rows,cs,h))throw Error("gap");gapChecks++}
 return {cases,rankChecks,searchNodes,leafChecks,dualChecks,gapChecks,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
