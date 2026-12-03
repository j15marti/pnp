function checker(){
 let seed=17329;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const val=(f,x)=>f.k==="bit"?((x>>f.i)&1):f.k==="const"?f.v:f.k==="not"?1-val(f.a,x):f.k==="and"?Number(f.a.every(y=>val(y,x))):Number(f.a.some(y=>val(y,x)));
 const node=(k,a)=>({k,a});const neg=a=>({k:"not",a});
 const query=(d)=>d===0?{k:"bit",i:rand(8)}:{k:"decoder",branches:Array.from({length:1+rand(3)},()=>program(d-1,2))};
 function program(d,l){if(!l)return {k:"leaf",v:rand(2)};return {k:"ask",q:query(d),a:program(d,l-1),b:program(d,l-1)}}
 function evalq(q,x){return q.k==="bit"?((x>>q.i)&1):Number(q.branches.some(p=>run(p,x)))}
 function run(p,x){return p.k==="leaf"?p.v:run(evalq(p.q,x)?p.b:p.a,x)}
 function compileq(q){return q.k==="bit"?q:node("or",q.branches.map(compile))}
 function compile(p){let clauses=[];function walk(t,ls){if(t.k==="leaf"){if(t.v)clauses.push(node("and",ls));return}let f=compileq(t.q);walk(t.a,[...ls,neg(f)]);walk(t.b,[...ls,f])}walk(p,[]);return node("or",clauses)}
 let comparisons=0,crtChecks=0,midpointChecks=0;for(let j=0;j<80;j++){let p=program(j%3,2),f=compile(p);for(let x=0;x<256;x++){if(run(p,x)!==val(f,x))throw Error("transcript");comparisons++}}
 const mod=(a,q)=>((a%q)+q)%q;const pow=(a,n,q)=>{let r=1;while(n){if(n&1)r=r*a%q;a=a*a%q;n>>=1}return r};
 for(let n=1;n<=3;n++){let M=1<<n;for(let mask=0;mask<(1<<M);mask++){let count=0;for(let u=0;u<M;u++)count+=(mask>>u)&1;let residues=[];for(let q of [3,5,7]){let half=(q+1)/2,y=0;for(let u=0;u<M;u++){let weight=1;for(let i=0;i<n;i++)weight=mod(weight*((u>>i)&1?half:1-half),q);y=mod(y+weight*((mask>>u)&1),q)}let r=mod(y*pow(2,n,q),q);if(r!==count%q)throw Error("midpoint");residues.push(r);midpointChecks++}let reconstructed=Array.from({length:105},(_,i)=>i).find(i=>[3,5,7].every((q,j)=>i%q===residues[j]));if(reconstructed!==count)throw Error("CRT");crtChecks++}}
 return {comparisons,midpointChecks,crtChecks,failures:0}
}
console.log(checker());
