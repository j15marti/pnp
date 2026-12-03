// SCA-SSC-1: exact star-quadratic clock compiler checks. Node.js, no dependencies.
"use strict";
function assert(x,msg){if(!x)throw Error(msg)}
// Input registers 0..n-1, rail n=1, gate registers n+1+j.
function compile(n,gates,outputs){
  const r=n+1+gates.length, L=2*gates.length+1, W=1+r*L;
  const at=(lane,i)=>1+lane*r+i;
  const lin=Array.from({length:W},()=>[]),quad=Array.from({length:W},()=>[]);
  for(let j=0;j<gates.length;j++){
    const [op,a,c]=gates[j],read=2*j,exec=read+1,dest=n+1+j;
    for(let i=0;i<r;i++)lin[at(exec,i)].push(at(read,i));
    if(op==="and")lin[0].push(at(read,a));
    for(let i=0;i<r;i++)if(i!==dest)lin[at(exec+1,i)].push(at(exec,i));
    const row=at(exec+1,dest);
    if(op==="and")quad[row].push(at(exec,c));
    else if(op==="xor")lin[row].push(at(exec,a),at(exec,c));
    else if(op==="not")lin[row].push(at(exec,a),at(exec,n));
    else throw Error("bad gate");
  }
  for(let i=0;i<n;i++)lin[at(0,i)].push(at(L-1,outputs[i]));
  lin[at(0,n)].push(at(L-1,n));
  function init(x){const z=new Uint8Array(W);for(let i=0;i<n;i++)z[at(0,i)]=(x>>i)&1;z[at(0,n)]=1;return z}
  function step(z){return Uint8Array.from(lin.map((row,i)=>row.reduce((v,j)=>v^z[j],0)^quad[i].reduce((v,j)=>v^(z[0]&z[j]),0)))}
  function decode(z){let x=0;for(let i=0;i<n;i++)x|=z[at(0,i)]<<i;return x}
  return {r,L,W,at,lin,quad,init,step,decode};
}
function direct(n,gates,outputs,x){let v=Array.from({length:n},(_,i)=>(x>>i)&1);v.push(1);for(const [op,a,b] of gates)v.push(op==="and"?v[a]&v[b]:op==="xor"?v[a]^v[b]:v[a]^1);return outputs.reduce((s,j,i)=>s|(v[j]<<i),0)}
function tableCircuit(table){
  const n=2,gates=[],out=[];
  function add(op,a,b){gates.push([op,a,b]);return n+gates.length}
  const zero=add("xor",0,0),xy=add("and",0,1),terms=[n,0,1,xy];
  for(let bit=0;bit<n;bit++){
    const f=Array.from({length:4},(_,x)=>(table[x]>>bit)&1);
    const c=[f[0],f[0]^f[1],f[0]^f[2],f[0]^f[1]^f[2]^f[3]];
    let a=zero;for(let i=0;i<4;i++)if(c[i])a=add("xor",a,terms[i]);out.push(a);
  }return {n,gates,out};
}
let rng=0x43534331;function rand(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n}
function orbit(init,step,key,H){let x=init,seen=new Map(),a=[];while(!seen.has(key(x))){if(BigInt(a.length)===H)return x;seen.set(key(x),a.length);a.push(x);x=step(x)}const k=seen.get(key(x)),b=a.length-k;return a[k+Number((H-BigInt(k))%BigInt(b))]}
let systems=0,macro=0,micro=0,huge=0;
function test(n,gates,out,starts,large){
  const C=compile(n,gates,out);systems++;
  for(const x0 of starts){
    let x=x0,z=C.init(x);
    for(let h=0;h<5;h++){
      for(let j=0;j<C.L;j++){
        for(let k=0;k<C.L;k++){assert(z[C.at(k,n)]===+(k===j),"phase rail");if(k!==j)for(let i=0;i<C.r;i++)assert(z[C.at(k,i)]===0,"inactive lane")}
        const op=j%2===1&&j<C.L-1?gates[(j-1)/2]:null;
        if(op&&op[0]==="and")assert(z[0]===z[C.at(j,op[1])],"selector");else assert(z[0]===0,"selector idle");
        let active=0;for(const row of C.quad)for(const k of row)active+=z[0]&z[k];assert(active<=1,"nonlinear count");
        z=C.step(z);micro++;
      }
      x=direct(n,gates,out,x);assert(C.decode(z)===x,"macro result");assert(z.join(",")===C.init(x).join(","),"canonical return");macro++;
    }
    if(large){const H=(1n<<100n)+BigInt(rand(1000));
      const expected=orbit(x0,x=>direct(n,gates,out,x),String,H);
      const actual=orbit(C.init(x0),C.step,z=>z.join(""),H*BigInt(C.L));
      assert(actual.join(",")===C.init(expected).join(","),"long horizon");huge++;
    }
  }
}
for(let v=0;v<256;v++){const t=Array.from({length:4},(_,i)=>(v>>(2*i))&3),c=tableCircuit(t);for(let x=0;x<4;x++)assert(direct(c.n,c.gates,c.out,x)===t[x],"table build");test(c.n,c.gates,c.out,[0,1,2,3],v%8===0)}
for(let t=0;t<100;t++){const n=1+rand(5),g=1+rand(10),gates=[];for(let j=0;j<g;j++)gates.push([["and","xor","not"][rand(3)],rand(n+1+j),rand(n+1+j)]);const out=Array.from({length:n},()=>rand(n+1+g));test(n,gates,out,[0,rand(1<<n),(1<<n)-1],t%5===0)}
test(2,[],[1,0],[0,1,2,3],true);
console.log(JSON.stringify({systems,macro,micro,huge,discrepancies:0}));
