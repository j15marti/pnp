// Run: node check.js benchmarks.json (pinned corpus e315349cd6c1fe3fa696504859f28312f6aab69a)
function check(corpus){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const parity=(a,b)=>pop(a&b)%2?-1:1;
 let cases=0, comparisons=0;
 // All multisets of up to four rank-two columns, positive/zero integer weights 0..3.
 for(let g=2;g<=4;g++)for(let code=0;code<12**g;code++){
  let q=code,H=[],w=[];for(let i=0;i<g;i++){let v=q%12;q=Math.floor(q/12);H.push(1+v%3);w.push(Math.floor(v/3))}
  if(new Set(H).size<2)continue;
  let D=Array(4).fill(Infinity);for(let e=0;e<2**g;e++){let s=0,c=0;for(let j=0;j<g;j++)if(e>>j&1){s^=H[j];c+=w[j]}D[s]=Math.min(D[s],c)}
  let F=Array.from({length:4},(_,a)=>D.reduce((v,d,s)=>v+d*parity(a,s),0));
  assert(F.slice(1).every(x=>x<=0),"sign");
  assert(-F.slice(1).reduce((a,b)=>a+b,0)<=2*w.reduce((a,b)=>a+b,0),"l1");
  assert(F.slice(1).filter(x=>x!==0).length<=new Set(H).size,"terms");
  for(let s=0;s<4;s++){assert(F.reduce((v,x,a)=>v+x*parity(a,s),0)===4*D[s],"inverse");comparisons++}
  cases++;
 }
 const D3=[0,1,1,2,1,2,2,1], F3=Array.from({length:8},(_,a)=>D3.reduce((v,d,s)=>v+d*parity(a,s),0)); 
 let d3=Array(8).fill(Infinity);d3[0]=0;for(let h of [1,2,4,7])d3=d3.map((v,s)=>Math.min(v,d3[s^h]+1));assert(String(d3)===String(D3),"rank3");
 // Return systematic parity check component dimensions from an explicit character bank.
 function profile(masks){
  let bas=new Map(), H=[];for(let i=0;i<masks.length;i++){
   let v=masks[i],c=1n<<BigInt(i);
   while(v){let k=v.toString(2).length-1;if(!bas.has(k)){bas.set(k,[v,c]);break}let [a,b]=bas.get(k);v^=a;c^=b}
   if(!v)H.push(c);
  }
  let parent=H.map((_,i)=>i);function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
  for(let j=0;j<masks.length;j++){let first=-1;for(let i=0;i<H.length;i++)if((H[i]>>BigInt(j))&1n){if(first<0)first=i;else parent[root(i)]=root(first)}}
  let sizes={};for(let i=0;i<H.length;i++){let r=root(i);sizes[r]=(sizes[r]||0)+1}
  return {terms:masks.length,rank:bas.size,deficiency:H.length,width:Math.max(0,...Object.values(sizes)),components:Object.keys(sizes).length}
 }
 const controls=[];for(let n of [4,6,8,10,12,24,48,96]){
  let bank=new Map();const add=(m,v)=>bank.set(m,(bank.get(m)||0)+v);
  for(let i=0;i<n;i++){let a=[0,1,2].map(j=>1n<<BigInt((i+j)%n));for(let v of a)add(v,-1);for(let j=0;j<3;j++)for(let k=j+1;k<3;k++)add(a[j]^a[k],1)}
  let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];while(x.length<n)x.push(1^x.at(-1)^x.at(-2));if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))count++}
  assert(count===(n%3===0?3:0),"exact one recurrence");
  if(n<=12){let brute=0;for(let x=0;x<2**n;x++)if(Array.from({length:n},(_,i)=>(x>>i&1)+(x>>((i+1)%n)&1)+(x>>((i+2)%n)&1)).every(v=>v===1))brute++;assert(brute===count,"exact one brute")}
  controls.push({n,count,...profile([...bank].filter(([m,v])=>m&&v).map(([m])=>m))})
 }
 let entry=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40"),str=entry.dimacs;let hash=2166136261;for(let ch of str)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
 assert(hash.toString(16).padStart(8,"0")===entry.checksum_fnv1a32,"source checksum");assert(str.length*8===entry.encoded_bits_ascii,"source length");
 let clauses=str.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let bank=new Map();const add=(m,v)=>bank.set(m,(bank.get(m)||0)+v);
 for(let cl of clauses)for(let s=0;s<8;s++){let m=0n,w=1;for(let j=0;j<3;j++)if(s>>j&1){m^=1n<<BigInt(Math.abs(cl[j])-1);w*=Math.sign(cl[j])}add(m,w)}
 let calls=0;function sat(cs){calls++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(x=>x!==-u[0]))}let x=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return sat([...cs,[x]])||sat([...cs,[-x]])}
 let decision=sat(clauses);assert(!decision,"random40 expected UNSAT");
 // Three shared boundary terms, signed parity identity with full chronological quantifier evaluation.
 let prefixChecks=0;for(let m of [1,2,3,4,8,16,32,64,128,256]){
   for(let y=0;y<4;y++){let s=0;for(let i=0;i<m;i++){let val=Math.min(...[0,1].map(z=>3-parity(z,1)-parity(z^(y&1),1)-parity(z^(y>>1),1)));s+=val}assert(2*s===m*(3-parity(y,1)-parity(y,2)-parity(y,3)),"dense group");prefixChecks++}
 }
 let quantTests=0;for(let signs=0;signs<16;signs++)for(let qs=0;qs<8;qs++){
  let f=(y,z)=>[0,1,2,3].reduce((a,i)=>a+((signs>>i&1)?1:-1)*parity(y^z,i===0?0:1),0); // simple direct prefixes on generated shared truth values below
  const E=(x,y,z)=>3-((signs&1)?-1:1)*parity(z,1)-((signs&2)?-1:1)*parity(z^x,1)-((signs&4)?-1:1)*parity(z^y,1);
  const op=(q,a,b)=>q?Math.max(a,b):Math.min(a,b);
  let D=Array.from({length:4},(_,s)=>op(qs&4,E(s&1,s>>1,0),E(s&1,s>>1,1)));
  let F=Array.from({length:4},(_,a)=>D.reduce((v,d,s)=>v+d*parity(a,s),0));
  let W=Array.from({length:4},(_,s)=>F.reduce((v,x,a)=>v+x*parity(a,s),0));
  let direct=op(qs&1,op(qs&2,D[0],D[2]),op(qs&2,D[1],D[3]));
  let proj=op(qs&1,op(qs&2,W[0],W[2]),op(qs&2,W[1],W[3]));assert(proj===4*direct,"prefix");quantTests++;
 }
 return {rank2Cases:cases,rank2PointChecks:comparisons,rank3FourierNumerators:F3,controls,random40:{bits:entry.encoded_bits_ascii,fnv:entry.checksum_fnv1a32,calls,decision,...profile([...bank].filter(([m,v])=>m&&v).map(([m])=>m))},growingChecks:prefixChecks,quantTests}
}
console.log(JSON.stringify(check(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
