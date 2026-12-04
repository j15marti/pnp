// Independent finite checks of local message and backdoor identities.
const assert=require('node:assert/strict');
function words(a,n){if(n===0)return [[]];return words(a,n-1).flatMap(w=>a.map(v=>[...w,v]));}
function minimalForbidden(R,d){const out=[];for(const p of words([-1,0,1],d).sort((a,b)=>a.filter(x=>x).length-b.filter(x=>x).length)){
 if(R.some(t=>p.every((v,i)=>v===0||v===t[i])))continue;
 if(!out.some(q=>q.every((v,i)=>v===0||v===p[i])))out.push(p);
}return out;}
function accepts(F,p){return !F.some(q=>q.every((v,i)=>v===0||v===p[i]));}
function deletion(F,d){const long=F.map(p=>p.map((v,i)=>v?i:-1).filter(i=>i>=0));
 function test(B){return long.every(c=>c.filter(i=>!B.has(i)).length<=2);}
 function search(B,k){if(test(B))return B;if(!k)return null;
  const c=long.find(c=>c.filter(i=>!B.has(i)).length>2).filter(i=>!B.has(i)).slice(0,3);
  for(const i of c){const b=search(new Set([...B,i]),k-1);if(b)return b;}return null;}
 const all=words([0,1],d).map(w=>new Set(w.map((v,i)=>v?i:-1).filter(i=>i>=0)));const opt=Math.min(...all.filter(test).map(s=>s.size));
 let k=0;while(!search(new Set(),k))k++;assert.equal(k,opt);return k;}
let booleanChecks=0,requestChecks=0,backdoors=0,grainChecks=0;
const B=words([-1,1],3);for(let mask=0;mask<256;mask++){
 const R=B.filter((_,i)=>(mask>>i)&1),F=minimalForbidden(R,3);
 for(const t of B){assert.equal(accepts(F,t),R.some(u=>String(u)===String(t)));booleanChecks++;}
 deletion(F,3);backdoors++;
}
const S=words([-1,0,1],2);for(let mask=0;mask<512;mask++){
 const R=S.filter((_,i)=>(mask>>i)&1),F=minimalForbidden(R,2);
 for(const p of S){assert.equal(accepts(F,p),R.some(t=>p.every((v,i)=>!v||v===t[i])));requestChecks++;}
 assert(F.every(p=>p.filter(x=>x).length<=2));
}
for(let x=1;x<=8;x++)for(const bad of [false,true]){
 const D=Array.from({length:x},(_,i)=>i+1);let sat=false;
 function pair(p,u,up,flip){return D.some(d=>D.some(e=>{
  const s=up?1:-1;return (s*(p-u)>0||s*(p-d)>0)&&(s*(p-u)>0||s*(p-e)>0)&&((flip?s:-s)*(p-d)>0||(flip?s:-s)*(p-e)>0);
 }));}
 for(const p of D)for(const a of D)for(const b of D)for(const c of D){
  if((a>b||a>c)&&pair(p,a,true,!bad)&&pair(p,b,false,false)&&pair(p,c,false,false))sat=true;
 }
 assert.equal(sat,!bad&&x>=4);grainChecks++;
}
console.log(JSON.stringify({booleanChecks,requestChecks,backdoors,grainChecks}));
