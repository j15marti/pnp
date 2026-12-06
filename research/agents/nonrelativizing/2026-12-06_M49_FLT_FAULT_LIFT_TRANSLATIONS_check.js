/* M49-FLT: finite checker, run with node. No asymptotic proof claim. */
const run = function(){
  const assert=(v,m)=>{if(!v)throw Error(m)};
  function parity(x){x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>> (x&15))&1}
  function basis(xs){let piv=new Map(),out=[];for(let x of xs){let y=x;while(y){let p=31-Math.clz32(y);if(piv.has(p))y^=piv.get(p);else{piv.set(p,y);out.push(x);break}}}return out}
  const rank=xs=>basis(xs).length;
  let seed=0x1234fedc;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  const stats={circuits:0,relaxedPoints:0,partialMasks:0,uniformEnvelopes:0,pairBlockers:0,fourBlockers:0,affineDerivativeChecks:0,translatedPoints:0,tripleOnlyControls:0,constantFalseControl:0};
  function test(n, gates, outputs, tag=""){
    const G=gates.length,K=outputs.length,rows=gates.flat().concat(outputs),R=rows.length;
    let A=Array.from({length:n},(_,i)=>rows.reduce((v,r,j)=>v|(((r[0]>>>i)&1)<<j),0));
    let C=Array.from({length:G},(_,i)=>rows.reduce((v,r,j)=>v|(((r[1]>>>i)&1)<<j),0));
    let c=rows.reduce((v,r,j)=>v|((r[2]&1)<<j),0);
    const r=rank(A),AB=basis(A),vb=AB.slice(),J=[];
    C.forEach((col,j)=>{if(rank(vb.concat(col))>vb.length){vb.push(col);J.push(j)}});
    const h=J.length,d=n-r,L=n+h;
    assert(rank(A.concat(C))===r+h,"h");
    for(let k=0;k<=h;k++){const ap=A.concat(J.slice(0,k).map(j=>C[j]));assert(rank(ap.concat(C))-rank(ap)===h-k,"partial masks");stats.partialMasks++}
    const rb=basis(rows.map(a=>a[0])),xi=[];for(let i=0;i<n;i++){if(rank(rb.concat(1<<i))>rb.length){rb.push(1<<i);xi.push(i)}}assert(xi.length===d,"kernel complement");
    const vmap=new Map();for(let p=0;p<(1<<vb.length);p++){let v=c;vb.forEach((a,j)=>{if(p>>>j&1)v^=a});vmap.set(v,p)}
    function ev(x,e){let z=0,v=0;const val=r=>parity(r[0]&x)^parity(r[1]&z)^r[2];for(let i=0;i<G;i++){let a=val(gates[i][0]),b=val(gates[i][1]);v|=a<<(2*i);v|=b<<(2*i+1);let f=J.indexOf(i),bit=(a&b)^(f<0?0:(e>>>f&1));z|=bit<<i}outputs.forEach((a,i)=>v|=val(a)<<(2*G+i));return v}
    let arr=Array(1<<L),groups=new Map(),tc=new Map();
    for(let x=0;x<(1<<n);x++)for(let e=0;e<(1<<h);e++){
      let v=ev(x,e),p=vmap.get(v);assert(p!==undefined,"affine envelope");xi.forEach((i,j)=>p|=((x>>>i)&1)<<(vb.length+j));assert(arr[p]===undefined,"bijection injectivity");
      let z=0;for(let i=0;i<G;i++)z|=((v>>>(2*i)&1)&(v>>>(2*i+1)&1))<<i;
      let lhs=v^c;C.forEach((a,i)=>{if(z>>>i&1)lhs^=a});let rhs=0;A.forEach((a,i)=>{if(x>>>i&1)rhs^=a});J.forEach((j,i)=>{if(e>>>i&1)rhs^=C[j]});assert(lhs===rhs,"fault equation");
      let t=v>>>(2*G);arr[p]={x,e,t};tc.set(t,(tc.get(t)||0)+1);
      if(!e){if(!groups.has(t))groups.set(t,[]);groups.get(t).push(p)}
    }
    assert(arr.every(a=>a!==undefined),"bijection surjectivity");
    assert([...tc.values()].every(a=>a=== (1<<L)/tc.size),"uniform output");
    stats.circuits++;stats.relaxedPoints+=arr.length;stats.uniformEnvelopes++;
    if(tag==="false"){assert([...groups.keys()].length===1&&groups.has(0)&&tc.size===2,"false positive mask");stats.constantFalseControl++}
    if(n%3)return;
    function word(x,j){let v=x>>>(3*j)&7;return v|((1^parity(v))<<3)}
    for(let j=0;j<n/3;j++){
      let best=null,err=0,anyPair=false;
      for(let ps of groups.values()){
        let words=ps.map(p=>word(arr[p].x,j)),inter=15;
        words.forEach(w=>inter&=w);
        err+=Math.min(...[0,1,2,3].map(i=>words.filter(w=>!(w>>>i&1)).length));
        if(inter)continue;
        let pair=null;for(let a=0;a<ps.length&&!pair;a++)for(let b=a+1;b<ps.length;b++)if(!(words[a]&words[b])){pair=[ps[a],ps[b]];break}
        if(pair){anyPair=true;best=pair}
        else if(!best){let four=[0,1,2,3].map(i=>ps[words.findIndex(w=>!(w>>>i&1))]);assert(new Set(four).size===4,"four distinct triple-only");best=four}
      }
      if(!best)continue;
      if(tag==="triple"){assert(!anyPair&&best.length===4,"triple-only");stats.tripleOnlyControls++}
      const b=best.length,sh=best.map(p=>p^best[0]),who=[0,1,2,3].map(i=>sh[best.findIndex(p=>!(word(arr[p].x,j)>>>i&1))]);
      if(b===2)stats.pairBlockers++;else stats.fourBlockers++;
      function affine(fn){let c=fn(0),a=0;for(let i=0;i<L;i++)a|=(fn(1<<i)^c)<<i;for(let p=0;p<arr.length;p++)assert(fn(p)===(c^parity(a&p)),"derivative affine");stats.affineDerivativeChecks++;return a}
      let eq=[];for(let z=1;z<b;z++)for(let i=0;i<h;i++)eq.push(affine(p=>((arr[p].e^arr[p^sh[z]].e)>>>i)&1));
      eq.push(affine(p=>who.reduce((v,e,i)=>v^(word(arr[p^e].x,j)>>>i&1),0)));
      const rho=rank(eq);assert(rho<=(b-1)*h+1,"rho");
      let count=0;
      for(let p=0;p<arr.length;p++){
        assert(sh.every(e=>arr[p^e].t===arr[p].t),"same transcript translation");
        if(sh.every(e=>arr[p^e].e===0)&&who.every((e,i)=>!(word(arr[p^e].x,j)>>>i&1)))count++;
      }
      assert(count>0,"nonzero event");assert(BigInt(count)*(1n<<BigInt(rho+2*h+6))>=BigInt(arr.length),"support bound");
      assert(b*err>=count,"shift charging");assert(BigInt(b*err)*(1n<<BigInt(rho+h+6))>=(1n<<BigInt(n)),"error bound");
      stats.translatedPoints+=arr.length;
    }
  }
  function row(n,g){return [rnd(1<<n),rnd(1<<g),rnd(2)]}
  for(let i=0;i<420;i++){let n=i%2?3:6,G=rnd(6),K=1+rnd(n+2),g=Array.from({length:G},(_,j)=>[row(n,j),row(n,j)]),o=Array.from({length:K},()=>row(n,G));test(n,g,o)}
  // All four triple words map to zero; each singleton has its own transcript.
  let g=[[[1,0,0],[2,0,0]],[[1,0,0],[4,0,0]],[[2,0,0],[4,0,0]]];
  for(let i=0;i<4;i++)g.push([[i<3?1<<i:7,0,i===3?1:0],[0,7,1]]);
  test(3,g,[0,1,2,3].map(i=>[0,1<<(3+i),0]),"triple");
  test(1,[[[1,0,0],[1,0,1]]],[[0,1,0]],"false");
  return stats;
};
console.log(JSON.stringify(run(),null,2));
