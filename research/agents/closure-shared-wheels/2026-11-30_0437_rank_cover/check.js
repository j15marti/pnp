function audit(){
 const pop=x=>{let z=0;while(x){x&=x-1;z++}return z};
 function subspaces(n){let sets=[[0]],seen=new Set(["0"]);for(let j=0;j<sets.length;j++){let S=sets[j];for(let x=1;x<2**n;x++){if(S.includes(x))continue;let T=[...S,...S.map(y=>y^x)].sort((a,b)=>a-b),key=T.join(",");if(!seen.has(key)){seen.add(key);sets.push(T)}}}return sets}
 let graphRows=[],graphChecks=0;
 for(let n=2;n<=5;n++){let pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);let spaces=subspaces(n);for(let mask=0;mask<2**pairs.length;mask++){let es=pairs.filter((_,j)=>mask>>j&1),ok=Array.from({length:2**n},(_,x)=>es.every(([i,j])=>!(x>>i&1)||!(x>>j&1))),alpha=Math.max(...ok.map((a,x)=>a?pop(x):0)),best=0;for(let S of spaces){graphChecks++;if(S.every(x=>ok[x]))best=Math.max(best,Math.log2(S.length))}if(best!==alpha)throw Error("alpha")}graphRows.push({n,graphs:2**pairs.length,subspaces:spaces.length})}
 let seed=12751;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function shuffled(n){let a=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function truth(l,x){return ((x>>(Math.abs(l)-1))&1)^(l<0?1:0)}
 function rankBig(rows){let base=new Map();for(let x of rows){while(x){let b=x.toString(2).length-1;if(base.has(b))x^=base.get(b);else{base.set(b,x);break}}}return base.size}
 function matching(edges){let adj=edges.map((a,i)=>edges.map((b,j)=>i!==j&&a.some(x=>b.includes(x))?j:-1).filter(j=>j>=0));let memo=new Map();function rec(mask){if(!mask)return 0;if(memo.has(mask))return memo.get(mask);let i=31-Math.clz32(mask&-mask),rest=mask^(1<<i),z=rec(rest);for(let j of adj[i])if(rest>>j&1)z=Math.max(z,1+rec(rest^(1<<j)));memo.set(mask,z);return z}return rec((1<<edges.length)-1)}
 let roots=0,anchorChecks=0,flatChecks=0,rankCoverChecks=0,strictWords=0,strictSAT=0,strictUNSAT=0,matchingGain=0;
 for(let n of [6,9])for(let rep=0;rep<20;rep++){
  let F=[];for(let p=0;p<4;p++){let a=shuffled(n);for(let j=0;j<n;j+=3)F.push(a.slice(j,j+3).map(x=>p<2?x:-x))}
  if(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)continue;
  roots++;let occ=Array.from({length:2**n},(_,x)=>F.map(c=>c.reduce((a,l)=>a+truth(l,x),0)));strictWords+=occ.length;let en=occ.map(a=>a.filter(z=>z===0).length);if(en.includes(0))strictSAT++;else strictUNSAT++;
  for(let trial=0;trial<24;trial++){
    let x=rand(2**n),pin=trial%3===0?1<<rand(n):0,base=occ[x],e=en[x],H=[];for(let y=0;y<2**n;y++)if(!(y&pin)&&occ[x^y].every((v,i)=>(v&1)===(base[i]&1)))H.push(y);
    let D=Math.log2(H.length),edges=F.flatMap((c,i)=>base[i]===2?[c.filter(l=>truth(l,x)).map(l=>Math.abs(l)-1)]:[]),mu=matching(edges),exact=H.filter(y=>en[x^y]===e).length,cum=H.filter(y=>en[x^y]<=e).length;
    if(exact<2**Math.max(0,D-edges.length-2*e+mu)||cum<2**Math.max(0,D-edges.length+mu))throw Error("matching floor");
    if(mu>0)matchingGain++;anchorChecks++;
    if(e===0&&D<=5){
      let basis=[],span=new Set([0]);for(let h of H)if(!span.has(h)){basis.push(h);for(let y of [...span])span.add(y^h)}let map=Array.from({length:2**D},(_,z)=>basis.reduce((a,h,i)=>a^((z>>i&1)?h:0),0));
      let best=0;for(let S of subspaces(D)){flatChecks++;if(S.every(z=>en[x^map[z]]===0))best=Math.max(best,Math.log2(S.length))}
      let rho=D;for(let c=0;c<2**n;c++)if(edges.every(([i,j])=>(c>>i&1)||(c>>j&1))){rankCoverChecks++;rho=Math.min(rho,D-Math.log2(H.filter(y=>!(y&c)).length))}
      if(best!==D-rho)throw Error("rank cover");
    }
  }
 }
 function wheel(v,es){
  let triples=es.map(([a,b],i)=>[a,b,v+i]),q=v+es.length,deg=Array(q).fill(0);triples.forEach(c=>c.forEach(i=>deg[i]++));if(deg.includes(0))throw Error("isolates");let F=[],sigma=[],ports=[],ring=[],n=0;
  for(let i=0;i<q;i++){let g=3*deg[i],a=Array.from({length:3*g},()=>++n);ring.push(a);ports.push(a.filter((_,j)=>j%3!==2));for(let j=0;j<a.length;j++){F.push([-a[j],a[(j+1)%a.length],a[(j+2)%a.length]]);sigma.push(1)}let cp=a.filter((_,j)=>j%3===2);for(let j=0;j<cp.length;j+=3){F.push(cp.slice(j,j+3).map(x=>-x));sigma.push(1)}}
  for(let c of triples)for(let j=0;j<6;j++){F.push(c.map(i=>-ports[i].pop()));sigma.push(0)}if(ports.some(a=>a.length))throw Error("port");let degs=Array.from({length:n+1},()=>[0,0]);for(let c of F){if(new Set(c.map(Math.abs)).size!==3)throw Error("proper");for(let l of c)degs[Math.abs(l)][l<0?1:0]++}if(degs.slice(1).some(a=>a[0]!==2||a[1]!==2)||new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)throw Error("balance");
  let rank=rankBig(F.map(c=>c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n)));if(n-rank!==v)throw Error("nullity");
  let count=0,alpha=0;for(let x=0;x<2**v;x++){let bits=Array.from({length:v},(_,i)=>x>>i&1);for(let [a,b] of es)bits.push(1^bits[a]^bits[b]);let y=Array(n+1).fill(0);ring.forEach((a,i)=>a.forEach((id,j)=>y[id]=j%3===2?0:bits[i]));let e=0;for(let j=0;j<F.length;j++){let u=F[j].reduce((s,l)=>s+(y[Math.abs(l)]^(l<0?1:0)),0);if((u&1)!==sigma[j])throw Error("sigma");if(!u)e++}let expect=6*es.filter(([a,b])=>bits[a]&&bits[b]).length;if(e!==expect)throw Error("energy");if(!e){count++;alpha=Math.max(alpha,pop(x))}}
  return {v,edges:es.length,n,m:F.length,rank,count,alpha,rawChoiceEdges:6*es.length,minRank:v-alpha}
 }
 let wheels=[];for(let v=2;v<=8;v++){let path=Array.from({length:v-1},(_,i)=>[i,i+1]);wheels.push(wheel(v,path));if(v>=3){let clique=[];for(let a=0;a<v;a++)for(let b=a+1;b<v;b++)clique.push([a,b]);wheels.push(wheel(v,clique))}}
 return {graphRows,graphChecks,roots,strictWords,strictSAT,strictUNSAT,anchorChecks,flatChecks,rankCoverChecks,matchingGain,wheels,discrepancies:0}
}
console.log(JSON.stringify(audit(),null,2));
