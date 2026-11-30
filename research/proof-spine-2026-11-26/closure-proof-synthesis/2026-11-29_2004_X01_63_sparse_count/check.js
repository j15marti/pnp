"use strict";
function check(){
const assert=(x)=>{if(!x)throw Error("check failed")},T=[[[1,1],[-2,1],[-6,1]],[[2,1],[-3,1],[-5,0]],[[3,1],[-1,1],[-4,0]],[[4,0],[-6,0],[-1,0]],[[5,0],[-4,0],[-3,1]],[[6,0],[-5,0],[-2,0]],[[1,1],[2,1],[3,1]],[[4,1],[5,1],[6,1]]],S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]],truth=(l,x)=>((x>>(Math.abs(l)-1))&1)===+(l>0),range=Array.from({length:64},(_,i)=>i);
function E(i,j,b=null){return T.filter((c,u)=>!c.some(([l,o],v)=>b!==null&&v===0&&(u===0||u===6)?b===+(l>0):truth(l,o?j:i))).length}
const R=range.map(i=>range.map(j=>E(i,j)===0)), reach=R.map((r,i)=>r.map((x,j)=>x||i===j));
for(const k of range)for(const i of range)for(const j of range)reach[i][j] ||= reach[i][k]&&reach[k][j];
assert(range.every(i=>range.every(j=>i===j||!(reach[i][j]&&reach[j][i]))));
const loops=range.filter(i=>R[i][i]);assert(loops.join()==="10,17,36,63");
let support=[[0,0],[0,0]];for(const i of range)for(const j of range)for(const b of [0,1])if(reach[j][i]&&!E(i,j,b))support[j&1][b]++;
assert(JSON.stringify(support)==="[[2,142],[0,2]]");
function core(sat){let f=[],h=3;for(const [l,y] of [[1,2],[-1,3]])for(const z of [y,-y]){f.push(...S([l,z,z],h+1,h+2,h+3));h+=3}if(sat){f[1][0]*=-1;f[6][0]*=-1}return f}
let H=[];for(const sat of [false,true]){let F=core(sat),C=[[0,0],[0,0]];for(let x=0;x<32768;x++)for(const a of [0,1])if(F.every((c,i)=>c.some((l,j)=>j===0&&(i===0||i===5)?a===+(l>0):truth(l,x))))C[a][x&1]++;H.push(C)}
assert(JSON.stringify(H)==="[[[0,0],[576,0]],[[192,0],[768,0]]]");
assert(E(36,17)===0&&E(17,63)===0&&E(63,10)===0&&E(10,36)===1);
function build(g,tag){let F=[],n=6*g;for(let t=0;t<g;t++)for(let i=0;i<8;i++)F.push(T[i].map(([l,o],j)=>Math.sign(l)*(tag>=0&&t===0&&j===0&&(i===0||i===6)?n+1:6*((t+o)%g)+Math.abs(l))));if(tag>=0){F.push(...core(!!tag).map((c,i)=>c.map((l,j)=>Math.sign(l)*(j===0&&(i===0||i===5)?7:n+Math.abs(l)))));n+=15}return{F,n}}
let tests=[];for(const g of [2,3,4,8,16,32,64,128,256])for(const tag of [-1,0,1]){let{F,n}=build(g,tag),c=Array.from({length:n+1},()=>[0,0]),p=Array.from({length:n+1},(_,i)=>i),root=i=>{while(p[i]!==i)i=p[i];return i},piv=new Map(),seen=new Set();for(const row of F){assert(new Set(row.map(Math.abs)).size===3);let s=row.slice().sort((a,b)=>a-b).join();assert(!seen.has(s));seen.add(s);let [a,b,d]=row.map(Math.abs);p[root(b)]=root(a);p[root(d)]=root(a);for(const l of row)c[Math.abs(l)][+(l>0)]++;let r=new Set(row.map(Math.abs));while(r.size){let k=Math.min(...r);if(!piv.has(k)){piv.set(k,r);break}for(const v of piv.get(k))r.has(v)?r.delete(v):r.add(v)}}assert(c.slice(1).every(a=>a[0]===2&&a[1]===2));assert(F.length*3===4*n&&new Set(p.slice(1).map(root)).size===1&&n-piv.size===(tag<0?2:3));tests.push([g,tag,n,F.length,n-piv.size])}
return{loops,edges:R.flat().filter(Boolean).length,support,H,tests}
}
console.log(JSON.stringify(check(), null, 2));
