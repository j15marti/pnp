
function choose(n,k){if(n<k)return 0n;let a=1n;for(let i=1;i<=k;i++)a=a*BigInt(n-i+1)/BigInt(i);return a}
function find(F,w){
 const S=F.map((l,i)=>({l,i})).filter(o=>o.l.length===w),adj=Array.from({length:S.length},()=>[]);let tests=0;
 for(let i=0;i<S.length;i++)for(let j=0;j<i;j++){tests++;if(S[i].l.filter(x=>S[j].l.some(y=>Math.abs(y)===Math.abs(x))).length>=2){adj[i].push(j);adj[j].push(i)}}
 const used=new Set(),certs=[];let components=0,coherent=0;
 for(let i=0;i<S.length;i++)if(!used.has(i)){components++;let Q=[i];used.add(i);for(let k=0;k<Q.length;k++)for(let j of adj[Q[k]])if(!used.has(j)){used.add(j);Q.push(j)}
 // Every coherent component can be switched to unsigned NAE by signed incidence graph.
 const A=new Map(),g=new Map();function arc(a,b,t){if(!A.has(a))A.set(a,[]);A.get(a).push([b,t])}
 for(let j of Q)for(let l of S[j].l){let a="v"+Math.abs(l),b="f"+j,t=Number(l<0);arc(a,b,t);arc(b,a,t)}
 let ok=true;for(let a of A.keys())if(!g.has(a)){g.set(a,0);let q=[a];for(let k=0;k<q.length;k++)for(let [b,t] of A.get(q[k])){let z=g.get(q[k])^t;if(!g.has(b)){g.set(b,z);q.push(b)}else if(g.get(b)!==z)ok=false}}
 if(!ok)continue;coherent++;let V=[...g.keys()].filter(a=>a[0]==="v").map(a=>Number(a.slice(1))).sort((a,b)=>a-b),n=V.length,M=new Map();for(let j of Q){let key=S[j].l.map(Math.abs).sort((a,b)=>a-b).join(",");M.set(key,S[j].i)}
 let missing=choose(n,w)-BigInt(M.size),lower=choose(Math.floor(n/2),w)+choose(Math.ceil(n/2),w)-missing;
 if(lower>0n)certs.push({w,V,signs:V.map(v=>g.get("v"+v)),ids:[...M.values()],lower:String(lower)})
 }return {tests,components,coherent,certs}
}
// Replay using only original factor IDs, signs, and integer counting. No component finder.
function verify(F,c){let V=new Map(c.V.map((v,i)=>[v,c.signs[i]])),S=new Set();if(V.size!==c.V.length)return false;
 for(let i of c.ids){let l=F[i];if(!l||l.length!==c.w||l.some(x=>!V.has(Math.abs(x)))||new Set(l.map(Math.abs)).size!==c.w)return false;let a=l.map(x=>V.get(Math.abs(x))^Number(x<0));if(!a.every(x=>x===a[0]))return false;S.add(l.map(Math.abs).sort((a,b)=>a-b).join(","))}
 let n=V.size,k=c.w,lower=choose(Math.floor(n/2),k)+choose(Math.ceil(n/2),k)-(choose(n,k)-BigInt(S.size));return lower>0n&&String(lower)===c.lower
}
module.exports={find,verify};
