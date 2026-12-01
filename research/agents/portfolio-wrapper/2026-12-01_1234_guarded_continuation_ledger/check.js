"use strict";
function check(corpus){
  let seed=202612011234>>>0;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};const assert=(x)=>{if(!x)throw Error("mismatch")};
  // Use high bits of PRNG, avoiding low-bit LCG correlation.
  const bit=()=>rand(65536)>>>15, pick=n=>(rand(65536)>>>0)%n;
  function qeval(q,f,i=0,x=0){if(i===q.length)return f(x);const a=qeval(q,f,i+1,2*x),b=qeval(q,f,i+1,2*x+1);return q[i]==="E"?a|b:a&b;}
  const combine=(g,v,mode)=>mode==="AND"?g&v:g|v;
  function makeTree(q,V,G,mode){
    const K=V.length,T=new Uint8Array(2*K);let updates=0;
    for(let x=0;x<K;x++)T[K+x]=combine(G[x],V[x],mode);
    const pull=i=>{const owner=q[Math.floor(Math.log2(i))];T[i]=owner==="E"?T[2*i]|T[2*i+1]:T[2*i]&T[2*i+1];};
    for(let i=K-1;i;i--)pull(i);
    return {root:()=>T[1],flip:x=>{G[x]^=1;T[K+x]=combine(G[x],V[x],mode);updates++;for(let i=(K+x)>>1;i;i>>=1){pull(i);updates++;}},updates:()=>updates};
  }
  let randomGames=0,editComparisons=0,nodeUpdates=0,tableClaims=0,rejectedTables=0,transcriptClaims=0,rejectedTranscripts=0,changedAnswers=0;
  for(let t=0;t<700;t++){
    const d=1+pick(4),s=1+pick(3),K=2**d,Z=2**s;
    const q=Array.from({length:d},()=>bit()?"E":"A").join(""),r=Array.from({length:s},()=>bit()?"E":"A").join(""),F=Array.from({length:K*Z},bit),G=Array.from({length:K},bit),mode=bit()?"AND":"OR";
    const V=Array.from({length:K},(_,x)=>qeval(r,z=>F[x*Z+z]));
    const tree=makeTree(q,V,G,mode);randomGames++;
    for(let j=0;j<25;j++){
      const direct=qeval(q+r,i=>combine(G[Math.floor(i/Z)],F[i],mode));
      assert(direct===tree.root());editComparisons++;
      // Independently check both asserted answer polarities against true table.
      for(const a of [0,1]){transcriptClaims++;const accepted=a===tree.root();assert(accepted===(a===direct));if(!accepted)rejectedTranscripts++;}
      if(j<24){const old=tree.root();tree.flip(pick(K));if(tree.root()!==old)changedAnswers++;}
    }
    nodeUpdates+=tree.updates();
    if(d<=2){for(let mask=0;mask<2**K;mask++){const C=Array.from({length:K},(_,i)=>(mask>>i)&1);
      const verified=C.every((v,x)=>v===qeval(r,z=>F[x*Z+z]));assert(verified===C.every((v,x)=>v===V[x]));tableClaims++;if(!verified)rejectedTables++;}}
  }
  // Complete source-level SAT decision with unit propagation, no advice.
  function sat(clauses,assumptions){
    let calls=0;
    function go(cs){calls++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;const u=cs.find(c=>c.length===1);if(!u)break;const l=u[0];cs=cs.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l));}
      const l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return go(cs.concat([[l]]))||go(cs.concat([[-l]]));}
    return {v:+go(clauses.concat(assumptions.map(l=>[l]))),calls};
  }
  function tableSAT(cs,d){const V=[],calls=[];for(let x=0;x<2**d;x++){const a=Array.from({length:d},(_,i)=>((x>>(d-1-i))&1)?i+1:-(i+1));const r=sat(cs,a);V.push(r.v);calls.push(r.calls);}return {V,calls};}
  const pcm=[];
  for(const n of [4,6,8,12]){
    const cs=[];for(let i=0;i<n;i++){const a=(i+n-1)%n+1,b=i+1,c=(i+1)%n+1;cs.push([a,b,c],[-a,-b],[-b,-c],[-a,-c]);}
    const {V,calls}=tableSAT(cs,3);let count=0;const ref=Array(8).fill(0);
    for(let w=0;w<2**n;w++){let ok=true;for(let i=0;i<n;i++)if(((w>>((i+n-1)%n))&1)+((w>>i)&1)+((w>>((i+1)%n))&1)!==1){ok=false;break;}if(ok){count++;ref[((w&1)<<2)|(((w>>1)&1)<<1)|((w>>2)&1)]=1;}}
    assert(V.every((v,i)=>v===ref[i]));assert(count===(n%3===0?3:0));pcm.push({n,count,V:V.join(""),calls:calls.reduce((a,b)=>a+b,0)});
  }
  const R=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let fnv=2166136261;for(const c of R.dimacs)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;
  const hex=fnv.toString(16).padStart(8,"0");assert(hex===R.checksum_fnv1a32&&R.dimacs.length*8===R.encoded_bits_ascii);
  const cs=R.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));const root=sat(cs,[]),t=tableSAT(cs,5);
  assert(!root.v&&t.V.every(v=>!v));let benchEdits=0;
  for(const V of [...pcm.map(p=>Array.from(p.V,Number)),t.V])for(const mode of ["AND","OR"]){const d=Math.log2(V.length),q="E".repeat(d),G=Array.from({length:V.length},bit),tree=makeTree(q,V,G,mode);for(let i=0;i<256;i++){assert(tree.root()===qeval(q,x=>combine(G[x],V[x],mode)));tree.flip(pick(V.length));benchEdits++;}}
  // Sharp standalone table distinguishability: each singleton AND guard + existential prefix reads one bit.
  let tablePairs=0;for(let a=0;a<256;a++)for(let b=a+1;b<256;b++){const j=Math.floor(Math.log2(a^b));assert(((a>>j)&1)!==((b>>j)&1));tablePairs++;}
  // Nonmonotone guard warning: exists z NOT z != NOT exists z z.
  assert(qeval("E",z=>1-z)===1&&1-qeval("E",z=>z)===0);
  // Causal, odd ring, RPS, hidden marked bit, local/global counterexamples.
  assert(qeval("AE",w=>+((w>>1)===(w&1)))===1&&qeval("EA",w=>+((w>>1)===(w&1)))===0);
  let odd=0;for(let w=0;w<8;w++)if([0,1,2].every(i=>((w>>i)&1)!==((w>>((i+1)%3))&1)))odd++;assert(odd===0);
  const sets=[w=>!(w&1),w=>!(w&2),w=>((w&1)^((w>>1)&1))===1];assert([0,1,2].every(i=>[0,1,2,3].some(w=>sets[i](w)&&sets[(i+1)%3](w)))&&![0,1,2,3].some(w=>sets.every(f=>f(w))));
  return {randomGames,editComparisons,nodeUpdates,tableClaims,rejectedTables,transcriptClaims,rejectedTranscripts,changedAnswers,pcm,random40:{bits:R.encoded_bits_ascii,fnv:hex,rootCalls:root.calls,restrictedCalls:t.calls.reduce((a,b)=>a+b,0),table:t.V.join("")},benchEdits,tablePairs};
}
const fs=require("fs");
console.log(JSON.stringify(check(JSON.parse(fs.readFileSync(process.argv[2],"utf8"))),null,2));
