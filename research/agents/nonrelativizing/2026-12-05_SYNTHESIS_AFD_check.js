function check(){
 let seed=123456789; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 const cnt={fiber:0,points:0,design:0,lower:0,span:0,recovery:0};
 function ok(b){if(!b)throw Error("assertion failed")}
 function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
 function rank(vs){const b=[];for(let v of vs){while(v){let i=31-Math.clz32(v);if(b[i])v^=b[i];else{b[i]=v;break}}}return b.filter(Boolean).length}
 function rb(vs){const b=[];for(let v of vs){while(v){let i=v.toString(2).length-1;if(b[i])v^=b[i];else{b[i]=v;break}}}return b.filter(Boolean).length}
 function aff(mask,vals){return parity(mask&vals)}
 function evalC(n,gates,out,x){let vals=1|(x<<1);for(let i=0;i<gates.length;i++){let [a,b]=gates[i];vals|=(aff(a,vals)&aff(b,vals))<<(n+1+i)}return out.map(a=>aff(a,vals)).join("")}
 for(let tr=0;tr<250;tr++){
  let n=6,g=rnd(5),t=1+rnd(3),gates=Array.from({length:g},(_,i)=>[rnd(2**(n+1+i)),rnd(2**(n+1+i))]),out=Array.from({length:t},()=>rnd(2**(n+1+g)));
  for(let x=0;x<2**n;x++){
   let forms=Array.from({length:n+1},(_,i)=>1<<i),eqs=[],v=1|(x<<1);
   function subst(mask){let z=0;for(let i=0;i<forms.length;i++)if(mask>>i&1)z^=forms[i];return z}
   for(let [a,b] of gates){let u=subst(a),w=subst(b),bit=aff(u,v);eqs.push(u^bit);forms.push(bit?w:0)}
   for(let a of out){let u=subst(a);eqs.push(u^aff(u,v))}
   let size=0;for(let y=0;y<2**n;y++)if(eqs.every(e=>aff(e,1|(y<<1))===0)){size++;ok(evalC(n,gates,out,y)===evalC(n,gates,out,x));cnt.points++}
   ok(size>=2**Math.max(0,n-g-t));cnt.fiber++
  }
  // All gate truth functions mod affine, and restriction to first 3 bits.
  let all=Array.from({length:g},(_,i)=>{let v=0n;for(let x=0;x<64;x++)if(evalC(n,gates,[1<<(n+1+i)],x)==="1")v|=1n<<BigInt(x);return v});
  function affineBank(k){let a=[(1n<<BigInt(2**k))-1n];for(let i=0;i<k;i++){let v=0n;for(let x=0;x<2**k;x++)if(x>>i&1)v|=1n<<BigInt(x);a.push(v)}return a}
  let A=affineBank(n),B=affineBank(3),restricted=all.map(v=>v&255n);
  ok(rb([...B,...restricted])-B.length<=rb([...A,...all])-A.length);cnt.span++;
 }
 function spaces(N,c){let sets=new Map([["0",[0]]]);for(let i=0;i<c;i++){let next=new Map;for(let vs of sets.values())for(let a=1;a<2**N;a++)if(!vs.includes(a)){let w=[...vs,...vs.map(v=>v^a)].sort((a,b)=>a-b);next.set(w.join(","),w)}sets=next}return [...sets.values()]}
 for(let [N,m,c] of [[3,1,2],[4,2,2],[5,2,2],[6,2,2],[6,3,1]]){
  let Ws=spaces(N,c),L=N===m+c?3*(c*N+1):Math.floor(c*N/(N-m-c))+1;
  let good=false;for(let trial=0;trial<100&&!good;trial++){
   let maps=Array.from({length:L},()=>Array.from({length:m},()=>rnd(2**N)));
   let span=maps.map(rows=>Array.from({length:2**m-1},(_,i)=>rows.reduce((a,r,j)=>a^(((i+1)>>j&1)?r:0),0)));
   good=Ws.every(w=>{cnt.design++;return span.some(vs=>vs.every(v=>!w.includes(v)))});
  }ok(good);
  for(let tr=0;tr<30;tr++){let rows=Array.from({length:c},()=>1+rnd(2**N-1));let r=rank(rows);ok(r<=c);let W=[0];for(let a of rows)if(!W.includes(a))W=[...W,...W.map(v=>v^a)];ok(rows.every(a=>W.includes(a)));cnt.lower++}
 }
 for(let k=2;k<=10;k++){let counts=new Map;for(let x=0;x<2**k;x++){let a=[];for(let i=0;i<k;i++)for(let j=i+1;j<k;j++)a.push((x>>i&1)&(x>>j&1));let y=a.join("");counts.set(y,(counts.get(y)||0)+1);cnt.recovery++}ok(counts.size===2**k-k);ok(Math.max(...counts.values())===k+1);ok([...counts.values()].reduce((s,v)=>s+v*v,0)===2**k+k*(k+1))}
 return cnt
}
console.log(JSON.stringify(check()));
