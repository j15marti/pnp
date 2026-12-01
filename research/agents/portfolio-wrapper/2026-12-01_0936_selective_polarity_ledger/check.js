/* SPL-1 finite semantics checker. Toy pinned traffic counts explicit key ASCII bytes, not measured bit-runtime. */
const benchmark={"id":"RANDOM-3CNF-40","level":"primary","nvars":40,"nclauses":184,"encoded_bits_ascii":17480,"checksum_fnv1a32":"ccc3bf0c","source":{"generator":"32-bit LCG, initial state 0x9e3779b9 XOR n; high-bit sampling; exact stored clauses authoritative","trial":0,"clause_density":"ceil(4.6*n)/n"},"reference_proof":"Complete binary branching tree. At every node run deterministic ordered unit propagation to fixed point; each leaf records first contradictory original clause ID. Replay verified.","dimacs":"p cnf 40 184\n-11 -30 -38 0\n27 29 -36 0\n16 20 31 0\n16 19 -31 0\n6 -9 40 0\n-7 33 -38 0\n-2 21 36 0\n-12 33 37 0\n-20 22 -27 0\n7 -14 33 0\n20 -24 27 0\n-16 -27 -31 0\n-6 -14 -19 0\n10 22 23 0\n8 -13 28 0\n-24 -26 27 0\n-5 14 -27 0\n17 -27 -30 0\n-14 21 25 0\n-2 -21 -27 0\n1 -13 25 0\n-9 -33 39 0\n-10 -24 32 0\n22 37 -39 0\n-25 -26 40 0\n1 -5 -21 0\n5 -28 35 0\n6 23 32 0\n24 26 32 0\n-7 -20 -21 0\n-16 -20 21 0\n18 -23 -35 0\n1 27 33 0\n8 -21 -34 0\n-13 26 33 0\n-8 26 -27 0\n-11 -12 18 0\n-5 -12 -25 0\n12 -19 -20 0\n-3 -9 -37 0\n5 20 -40 0\n-3 25 -30 0\n23 -27 35 0\n-1 -28 37 0\n1 5 34 0\n2 4 -32 0\n-3 -16 -34 0\n-12 -27 -32 0\n6 17 -32 0\n-4 -25 -27 0\n13 21 25 0\n3 -5 -28 0\n-20 -28 37 0\n-31 36 -37 0\n-16 -23 -33 0\n6 10 -32 0\n-19 22 24 0\n-6 -18 23 0\n-3 22 26 0\n8 18 -40 0\n34 36 -38 0\n1 2 -34 0\n4 -20 -23 0\n-14 28 32 0\n4 -15 -23 0\n20 32 -38 0\n-9 -27 -30 0\n-18 20 24 0\n-2 -28 31 0\n8 18 27 0\n-7 -25 27 0\n-25 28 37 0\n2 17 -36 0\n12 15 -16 0\n14 20 26 0\n-9 10 12 0\n14 22 -23 0\n1 8 -23 0\n-19 -22 33 0\n7 -30 38 0\n1 5 -8 0\n22 38 39 0\n21 22 -25 0\n-16 28 30 0\n-8 -28 31 0\n-5 14 -33 0\n-18 -38 -39 0\n3 -13 28 0\n3 5 -20 0\n9 17 -28 0\n7 8 30 0\n-4 14 38 0\n27 30 -38 0\n8 -14 -21 0\n10 21 -32 0\n-5 21 -28 0\n-32 33 37 0\n-5 -7 -16 0\n-4 -12 -35 0\n-7 24 26 0\n-3 7 -16 0\n-1 9 -31 0\n-11 -33 39 0\n15 26 35 0\n-21 25 32 0\n-17 21 29 0\n5 12 36 0\n-7 -13 -14 0\n-20 22 29 0\n-1 7 17 0\n12 37 39 0\n19 31 -32 0\n-4 9 28 0\n2 -9 34 0\n5 -7 9 0\n22 -25 -36 0\n-3 -13 -24 0\n-24 31 -37 0\n12 -19 -39 0\n-8 26 -37 0\n-12 -15 22 0\n-3 18 -40 0\n-2 26 -37 0\n-19 -28 40 0\n-6 14 34 0\n-11 20 34 0\n20 -29 -30 0\n-2 9 -38 0\n-4 -6 -11 0\n-9 -10 -39 0\n-7 16 26 0\n-6 21 35 0\n-4 16 -37 0\n1 24 -27 0\n-15 -16 -20 0\n5 -19 -22 0\n5 24 -26 0\n-26 -31 -39 0\n-6 14 -31 0\n-18 29 33 0\n22 25 33 0\n-31 32 35 0\n-6 -17 31 0\n4 22 -37 0\n8 17 18 0\n-16 -25 -28 0\n-1 -28 -30 0\n12 30 32 0\n-8 -26 -29 0\n-15 27 -39 0\n-5 -30 -32 0\n11 18 -33 0\n-15 17 20 0\n-18 -20 -28 0\n4 6 29 0\n3 23 -32 0\n-14 18 30 0\n3 -10 18 0\n-4 6 -29 0\n5 15 -30 0\n-24 32 38 0\n1 9 39 0\n-4 24 -25 0\n7 25 38 0\n3 -10 39 0\n-16 -17 -32 0\n27 35 -40 0\n-24 29 30 0\n1 -34 -38 0\n-7 16 35 0\n-4 9 -24 0\n13 15 -30 0\n29 -30 -39 0\n-3 14 -19 0\n18 25 32 0\n-6 -16 -40 0\n-8 13 24 0\n-24 -34 39 0\n26 36 39 0\n-7 -31 -38 0\n23 26 27 0\n9 -18 -39 0\n-6 -11 -21 0\n9 -17 -18 0\n","reference_tree":{"split":27,"positive":{"split":32,"positive":{"split":5,"positive":{"split":16,"positive":{"conflict":96},"negative":{"split":9,"positive":{"conflict":97},"negative":{"conflict":112}}},"negative":{"split":20,"positive":{"conflict":12},"negative":{"split":9,"positive":{"conflict":97},"negative":{"split":25,"positive":{"conflict":106},"negative":{"conflict":4}}}}},"negative":{"split":20,"positive":{"split":28,"positive":{"split":5,"positive":{"conflict":94},"negative":{"conflict":118}},"negative":{"split":9,"positive":{"conflict":29},"negative":{"conflict":36}}},"negative":{"conflict":148}}},"negative":{"split":32,"positive":{"split":5,"positive":{"split":16,"positive":{"conflict":164},"negative":{"split":18,"positive":{"split":26,"positive":{"split":6,"positive":{"conflict":30},"negative":{"conflict":97}},"negative":{"conflict":4}},"negative":{"conflict":112}}},"negative":{"split":20,"positive":{"split":7,"positive":{"conflict":16},"negative":{"split":39,"positive":{"split":37,"positive":{"conflict":137},"negative":{"conflict":72}},"negative":{"split":4,"positive":{"conflict":22},"negative":{"conflict":137}}}},"negative":{"conflict":80}}},"negative":{"split":20,"positive":{"split":28,"positive":{"conflict":54},"negative":{"split":39,"positive":{"split":7,"positive":{"conflict":149},"negative":{"split":18,"positive":{"conflict":38},"negative":{"conflict":38}}},"negative":{"split":7,"positive":{"conflict":149},"negative":{"split":22,"positive":{"split":6,"positive":{"conflict":33},"negative":{"conflict":32}},"negative":{"conflict":149}}}}},"negative":{"conflict":148}}}},"reference_execution":{"search_nodes":63,"clause_scans":21194,"verified_nodes":63}};
function run(benchmark){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 let seed=20261201;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const every2=f=>f(0)&&f(1), some2=f=>f(0)||f(1);
 function truth(c){let f=(...xs)=>!!((c.table>>xs.reduce((s,x)=>2*s+x,0))&1);
   return c.kind===0?every2(x=>f(x)):c.kind===1?some2(x=>every2(y=>f(x,y))):every2(x=>some2(y=>every2(z=>f(x,y,z))))}
 function claim(c,ans,w){let f=(...xs)=>!!((c.table>>xs.reduce((s,x)=>2*s+x,0))&1);
   return every2(u=>some2(v=>every2(t=>{
    if(c.kind===0)return ans?f(u):!f(v);
    if(c.kind===1)return ans?f(v,t):!f(u,v);
    return ans?f(u,v,t):!f(w,u,v);
   })))}
 let claimChecks=0;
 for(let kind=0;kind<3;kind++){for(let table=0;table<2**(2**(kind+1));table++){let c={kind,table};for(let a of [false,true]){
   let good=kind===2&&!a?some2(w=>claim(c,a,w)):claim(c,a,0);
   assert(good===(truth(c)===a),"polarity");claimChecks++;
 }}}
 const key=c=>c.kind+":"+c.table;
 function replay(cards,states,guesses){let cache=new Map(),misses=[],idx=0,s=0;
  for(let i=0;i<5;i++){let rec=states[i][s],c=cards[rec.card],k=key(c);let ans;
    if(cache.has(k))ans=cache.get(k);else{ans=guesses===null?truth(c):!!((guesses>>idx++)&1);cache.set(k,ans);misses.push({c,ans})}
    s=ans?rec.yes:rec.no;
  }return {s,misses}}
 function hybrid(ms){let hard=ms.filter(m=>m.c.kind===2&&!m.ans);for(let word=0;word<2**hard.length;word++){
  let h=0,ok=true;for(let m of ms){let w=m.c.kind===2&&!m.ans?(word>>h++)&1:0;if(!claim(m.c,m.ans,w)){ok=false;break}}
  if(ok)return true
 }return false}
 let games=1200,transcripts=0,endpointChecks=0,accepted=0,cacheHits=0,hardMisses=0;
 for(let n=0;n<games;n++){let cards=Array.from({length:6},(_,i)=>({kind:i%3,table:rnd(2**(2**(i%3+1)))}));
 let states=Array.from({length:5},()=>Array.from({length:4},()=>({card:rnd(6),yes:rnd(4),no:rnd(4)})));
 let actual=replay(cards,states,null),okEq=Array(4).fill(false),okNe=Array(4).fill(false);
 for(let guess=0;guess<32;guess++){let r=replay(cards,states,guess),ok=hybrid(r.misses);let correct=r.misses.every(m=>truth(m.c)===m.ans);assert(ok===correct,"transcript");
 transcripts++;cacheHits+=5-r.misses.length;hardMisses+=r.misses.filter(m=>m.c.kind===2&&!m.ans).length;
 if(ok){accepted++;assert(r.s===actual.s,"endpoint");for(let j=0;j<4;j++){okEq[j] ||= r.s===j;okNe[j] ||= r.s!==j}}
 }
 for(let j=0;j<4;j++){assert(okEq[j]===(actual.s===j),"eq");assert(okNe[j]===(actual.s!==j),"ne");endpointChecks+=2}
 }
 // Exact monotonicity characterization across arbitrary six independent oracle bits.
 let closureTests=0,nonmonotone=0,monotone=0;
 for(let n=0;n<400;n++){
  let states=Array.from({length:5},()=>Array.from({length:4},()=>({card:rnd(6),yes:rnd(4),no:rnd(4)})));
  let vals=Array.from({length:64},(_,o)=>{let s=0;for(let i=0;i<5;i++){let r=states[i][s];s=(o>>r.card)&1?r.yes:r.no}return s===1});
  let mono=true,exact=true;
  for(let o=0;o<64;o++){let up=false;for(let sub=o;;sub=(sub-1)&o){up ||= vals[sub];if(vals[sub]&&!vals[o])mono=false;if(sub===0)break}if(up!==vals[o])exact=false;closureTests++}
  assert(mono===exact,"closure");if(mono)monotone++;else nonmonotone++;
 }
 // Certified prism family; exact pinned SAT truth by clause evaluation.
 function prism(sizes,join){let cs=[],offset=0,offs=[];for(let n of sizes){offs.push(offset);for(let j=0;j<n;j++)cs.push([offset+1+(j+n-1)%n,offset+1+j,offset+1+(j+1)%n]);offset+=n}
 if(join)for(let i=0;i<sizes.length-1;i++){let a=offs[i],b=offs[i+1],x=cs[a+1],y=cs[b+sizes[i+1]-1];x[x.indexOf(a+1)]=b+1;y[y.indexOf(b+1)]=a+1}return [offset,cs]}
 function pinned(n,cs,assignments,exactOne){let count=0,all=0,negative=0,hits=0,cache=new Map();
  let body=JSON.stringify(cs);
  for(let bits of assignments){let sat=cs.every(c=>{let s=c.reduce((a,l)=>a+Number((bits[Math.abs(l)-1]==="1")!==(l<0)),0);return exactOne?s===1:s>0});count+=Number(sat);
   for(let kind=0;kind<3;kind++){let key=kind+":"+body+":"+bits,ans=kind===1?sat:!sat;for(let rep=0;rep<2;rep++){if(cache.has(key)){assert(cache.get(key)===ans,"pinned cache");hits++}else{cache.set(key,ans);all+=key.length+1;if(kind===2&&!ans)negative+=key.length+1}}}
  }return {n,assignments:assignments.length,count,hits,all,negative}
 }
 let prisms=[];for(let sizes of [[4],[6],[6,4],[6,6]]){let [n,cs]=prism(sizes,true);let a=Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,"0"));let res=pinned(n,cs,a,true);assert(res.count===({4:0,6:3,10:0,12:5})[n],"prism count");prisms.push(res)}
 let cnf=benchmark.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
 let hash=2166136261;for(let c of benchmark.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 assert(hash.toString(16)===benchmark.checksum_fnv1a32&&8*benchmark.dimacs.length===benchmark.encoded_bits_ascii,"R40 source hash");
 let visits=0;function dpll(cs){visits++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]))}let freq=new Map();for(let c of cs)for(let l of c)freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1);let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dpll(cs.concat([[v]]))||dpll(cs.concat([[-v]]))}
 assert(!dpll(cnf),"R40 dpll");let r40=pinned(40,cnf,Array.from({length:512},(_,i)=>(i^(i>>1)).toString(2).padStart(40,"0")),false);assert(r40.count===0,"R40 pinned");
 // Requested red-team falsifiers
 assert(!Array.from({length:8},(_,i)=>[i&1,i>>1&1,i>>2&1]).some(([x,y,z])=>x!==y&&y!==z&&z!==x),"odd ring");
 assert(every2(x=>some2(y=>x===y))&&!some2(y=>every2(x=>x===y)),"private response");
 return {claimChecks,games,transcripts,endpointChecks,accepted,cacheHits,hardMisses,closureTests,monotone,nonmonotone,prisms,r40:{...r40,visits,fnv:hash.toString(16),originalBits:benchmark.encoded_bits_ascii}};
}
console.log(JSON.stringify(run(benchmark),null,2));
