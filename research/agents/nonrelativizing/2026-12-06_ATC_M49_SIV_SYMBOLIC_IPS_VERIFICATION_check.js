"use strict";
function check(){
  const P0=()=>new Set(), P1=()=>new Set([""]), V=v=>new Set([v]);
  function add(...ps){const r=P0();for(const p of ps)for(const m of p)r.has(m)?r.delete(m):r.add(m);return r}
  function mul(p,q){const r=P0();for(const a of p)for(const b of q){const m=(a+b).split("").sort().join("");r.has(m)?r.delete(m):r.add(m)}return r}
  function eq(a,b){return a.size===b.size&&[...a].every(x=>b.has(x))}
  let counts={circuits:0,formalResiduals:0,placeholderChecks:0,terminalIdentities:0,clauseIdentities:0,partialDecoderCases:0,chainControls:0,countingControls:0};
  function assert(x,k){if(!x)throw Error("failed "+k);counts[k]++}
  function op(t,a,b){return t==="and"?mul(a,b):t==="or"?add(a,b,mul(a,b)):t==="not"?add(P1(),a):t==="one"?P1():P0()}
  function test(gs){
    counts.circuits++;
    const x=gs.map((_,j)=>V(String.fromCharCode(65+j))), y=gs.map((_,j)=>V(String.fromCharCode(97+j)));
    const val=[],e=[],f=[],z=[];
    for(let j=0;j<gs.length;j++){
      const [t,u,w]=gs[j], a=x[u], b=x[w];
      val[j]=op(t,val[u],val[w]); const g=add(x[j],op(t,a,b));
      const make=(v,E)=>t==="and"?add(v,mul(E[u],b),mul(val[u],E[w])):t==="or"?add(v,E[u],E[w],mul(E[u],b),mul(val[u],E[w])):t==="not"?add(v,E[u]):v;
      e[j]=make(y[j],e);f[j]=make(g,f);z[j]=make(P0(),z);
      assert(eq(f[j],add(x[j],val[j])),"formalResiduals");
      assert(z[j].size===0&&[...e[j]].every(m=>[...m].filter(c=>c>="a"&&c<="z").length===1),"placeholderChecks");
    }
    for(const b of [0,1]){
      const terminal=add(x.at(-1),b?P1():P0());
      assert(eq(add(f.at(-1),terminal),add(val.at(-1),b?P1():P0())),"terminalIdentities");
    }
  }
  function rec(gs,n){if(gs.length===n){test(gs);return}const j=gs.length;let options=[["zero"],["one"]];for(let u=0;u<j;u++){options.push(["not",u]);for(let w=0;w<j;w++)options.push(["and",u,w],["or",u,w])}for(const g of options)rec([...gs,g],n)}
  for(let n=1;n<=4;n++)rec([],n);
  // Exact sum of clause falsity indicators equals a local gate residual for distinct variables.
  for(const t of ["zero","one","not","and","or"]){
    const k=t==="zero"||t==="one"?0:t==="not"?1:2;
    const vars=Array.from({length:k+1},(_,j)=>V(String.fromCharCode(65+j)));
    let sum=P0();
    for(let mask=0;mask<1<<(k+1);mask++){
      const bits=vars.map((_,j)=>(mask>>j)&1);
      const expect=t==="zero"?0:t==="one"?1:t==="not"?1-bits[1]:t==="and"?bits[1]&bits[2]:bits[1]|bits[2];
      if(bits[0]!==expect){let term=P1();for(let j=0;j<bits.length;j++)term=mul(term,bits[j]?vars[j]:add(P1(),vars[j]));sum=add(sum,term)}
    }
    assert(eq(sum,add(vars[0],op(t,vars[1],vars[2]))),"clauseIdentities");
  }
  for(let truth=0;truth<16;truth++)for(let code=0;code<81;code++){
    let x=code,c=0,e=0,a0=0,a1=0;
    for(let j=0;j<4;j++){const t=(truth>>j)&1,b=x%3;x=Math.floor(x/3);if(b<2){c++;e+=+(b!==t)}a0+=+((b===2?0:b)===t);a1+=+((b===2?1:b)===t)}
    assert(a0+a1===4+c-2*e,"partialDecoderCases");
  }
  for(let n=2;n<=256;n++){const claimed=Array(n).fill(1);let defects=+(claimed[0]!==0);for(let j=1;j<n;j++)defects+=+(claimed[j]!==claimed[j-1]);assert(defects===1&&claimed.at(-1)===1,"chainControls")}
  for(let n=16;n<=256;n++){const a=1n<<BigInt(n-2*Math.floor(n/8)), w=a/4n;assert(2n*a-w-1n>BigInt(n+1),"countingControls")}
  return counts;
}
console.log(JSON.stringify(check(),null,2));
