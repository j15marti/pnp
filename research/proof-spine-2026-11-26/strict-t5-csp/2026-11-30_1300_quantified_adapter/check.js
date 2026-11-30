"use strict";
function audit(){
 const D=[0,1,2,3,4],bits=[0,1],C=(a,b,c)=>new Set([a,b,c]).size===3&&D.some(i=>[a,b,c].every(x=>[i,(i+1)%5,(i+2)%5].includes(x))),beats=(a,b)=>[1,3].includes((b-a+5)%5),R=(a,b,c)=>new Set([a,b,c]).size===3&&beats(a,b)!==beats(a,c),assert=(p)=>{if(!p)throw Error("audit failed")};
 function* words(n,d){if(!n){yield [];return}for(const p of words(n-1,d))for(const v of d)yield [...p,v]}
 let triples=0,frames=[],pairChecks=0,bridgeChecks=0,naeChecks=0,clauseChecks=0,gameChecks=0,trueGames=0,falseGames=0,naiveFailures=0,virtualRecordChecks=0;
 for(const [a,b,c] of words(3,D)){assert(C(a,b,c)===(R(a,b,c)&&R(b,a,c)));triples++}
 for(const f of words(5,D))if(D.every(i=>C(f[i],f[(i+1)%5],f[(i+2)%5])))frames.push(f);assert(frames.length===10);
 function clausePacket(lits,base){let next=base,rows=[],a=i=>i,alloc=()=>next++,add=(x,y,z)=>rows.push([x,y,z]),dom=x=>add(a(1),a(2),x),neq=(x,y)=>add(x,y,alloc()),neg=x=>{let v=alloc();dom(v);neq(x,v);return v};const ls=lits.map(([x,s])=>{let v=neg(x);return s?x:v});let z=alloc();dom(z);let nz=neg(z);function nae(xs){let vs=[alloc(),alloc(),alloc()];for(let v of vs){neq(v,a(2));neq(v,a(4))}for(let i=0;i<3;i++){neq(vs[i],vs[(i+1)%3]);neq(vs[i],xs[i])}}nae([ls[0],ls[1],z]);nae([nz,ls[2],a(0)]);assert(rows.length===33&&next-base===39);return rows}
 function satPacket(rows,pin){let doms=new Map();for(let r of rows)for(let v of r)if(!doms.has(v))doms.set(v,pin.has(v)?[pin.get(v)]:D.slice());function rec(ds){let change=true;while(change){change=false;for(const r of rows){for(let j=0;j<3;j++){let v=r[j],d=ds.get(v),d2=d.filter(x=>ds.get(r[(j+1)%3]).some(y=>ds.get(r[(j+2)%3]).some(z=>C(x,y,z))));if(!d2.length)return false;if(d2.length<d.length){ds.set(v,d2);change=true}}}}let v=[...ds.keys()].filter(x=>ds.get(x).length>1).sort((x,y)=>ds.get(x).length-ds.get(y).length)[0];if(v===undefined)return true;return ds.get(v).some(x=>{let t=new Map(ds);t.set(v,[x]);return rec(t)})}return rec(doms)}
 for(const f of frames){for(const a of D)for(const b of D){assert(D.some(z=>C(a,b,z))===(a!==b));pairChecks++}
 let B=[f[0],f[3]],P=[f[0],f[1],f[3]];assert(D.filter(x=>C(f[1],f[2],x)).join()==D.filter(x=>B.includes(x)).join());for(const u of D){let allowed=B.filter(b=>D.some(w=>C(u,b,w)));assert(allowed.length===(B.includes(u)?1:2));bridgeChecks++}
 for(const xs of words(3,B)){let ok=[...words(3,P)].some(v=>new Set(v).size===3&&v.every((z,i)=>z!==xs[i]));assert(ok===(new Set(xs).size>1));naeChecks++}
 for(const bs of words(3,bits))for(const signs of words(3,bits)){const pin=new Map(f.map((v,i)=>[i,v]));bs.forEach((b,i)=>pin.set(5+i,B[b]));let packet=clausePacket(signs.map((s,i)=>[5+i,s]),8);assert(packet.every(t=>new Set(t).size===3));assert(satPacket(packet,pin)===bs.some((b,i)=>b===signs[i]));clauseChecks++}}
 let seed=20261130;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function evalF(F,x){return F.every(c=>c.some(([i,s])=>x[i]===s))}
 function source(F,k,i=0,x=[]){if(i===k)return evalF(F,x);let v=bits.map(b=>source(F,k,i+1,[...x,b]));return i%2?v.every(Boolean):v.some(Boolean)}
 function target(F,k,i=0,x=[]){if(i===k)return evalF(F,x);if(i%2===0)return bits.some(b=>target(F,k,i+1,[...x,b]));return D.every(u=>bits.some(b=>[0,3][b]!==u&&target(F,k,i+1,[...x,b])))}
 for(const k of [3,5,7])for(let j=0;j<60;j++){let F=Array.from({length:1+rnd(8)},()=>Array.from({length:3},()=>[rnd(k),rnd(2)]));let x=source(F,k),y=target(F,k);assert(x===y);gameChecks++;if(x)trueGames++;else falseGames++;if(x)naiveFailures++;}
 // Physical packet records: independently index each clause by constant packet arithmetic.
 for(const n of [3,12,48,192,768]){let m=n,rows=D.map(i=>[i,(i+1)%5,(i+2)%5]);function vpacket(i){let raw=5+3*i,b=raw+1,w=raw+2;return [[1,2,b],i%2?[raw,b,w]:[0,1,w]]}function cpacket(j){return clausePacket([[6+3*(j%n),1],[6+3*((j+1)%n),0],[6+3*((j+2)%n),1]],5+3*n+39*j)}for(let i=0;i<n;i++)rows.push(...vpacket(i));for(let j=0;j<m;j++)rows.push(...cpacket(j));assert(rows.length===5+2*n+33*m);for(let p=0;p<rows.length;p++){let out=p<5?[p,(p+1)%5,(p+2)%5]:p<5+2*n?vpacket(Math.floor((p-5)/2))[(p-5)%2]:cpacket(Math.floor((p-5-2*n)/33))[(p-5-2*n)%33];assert(out.join()===rows[p].join());virtualRecordChecks++}}
 return {triples,frames:frames.length,pairChecks,bridgeChecks,naeChecks,clauseChecks,gameChecks,trueGames,falseGames,naiveFailures,virtualRecordChecks}
}
console.log(JSON.stringify(audit(),null,2));
