"use strict";
function check(){
  const P=16282,Q=59367,ALL=65535;
  const parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
  const wt=x=>{let p=0;while(x){x&=x-1;p++}return p};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const A=[];for(let u=0;u<16;u++)for(let c=0;c<2;c++){let t=0;for(let x=0;x<16;x++)t|=(parity(x&u)^c)<<x;A.push(t)}
  let hist={},min=16,local=0,dual=0,hyper=0;
  const D=[0,1,3,5,6,8,10].reduce((a,x)=>a|(1<<x),0);
  for(let x=0;x<16;x++){let a=x&1,b=x>>1&1,c=x>>2&1,d=x>>3&1;assert(((P>>x)&1)===(a^c^(b&c)^d^(a&d)^(c&d)),"P");assert(((Q>>x)&1)===(1^(a&b)^c^(a&c)^(b&c)),"Q");assert(((P|Q)>>x)&1,"total")}
  for(let f of A)for(let t of [P,Q]){assert(parity(D&f&t)===0,"dual");dual++}
  for(let a of A)for(let b of A){let e=wt(ALL^((a&P)^(b&Q)));hist[e]=(hist[e]||0)+1;min=Math.min(min,e);local++}
  assert(min===2&&hist[2]===6,"local affine");
  assert(wt(P)===10&&wt(Q)===12&&wt(P^Q)===10,"constant errors");
  for(let f of A.slice(2))for(let t of [P,P^Q]){assert((f&t)!==f,"no hyperplane");hyper++}
  assert((A[2*3]&Q)===A[2*3],"Q hyperplane");
  // Independent projection tests on random affine leaves, with global affine output.
  let seed=11223344;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>8};
  const span=b=>{let s=[0];for(let x of b)s=s.concat(s.map(y=>y^x));return s};
  let projections=0,robust=0,pointwise=0,tight=0;
  for(let J=1;J<=3;J++){
    let n=4*J,mask=(1<<n)-1;
    for(let k=0;k<250;k++){
      let basis=[],S=[0],target=rnd()%(n+1);
      while(basis.length<target){let v=rnd()&mask;if(!S.includes(v)){basis.push(v);S=span(basis)}}
      let o=rnd()&mask,F=S.map(v=>v^o),cod=n-target,def=0,full=0;
      let out=Array.from({length:2*J},()=>[rnd()&mask,rnd()&1]);
      let constant=Array.from({length:2*J},()=>rnd()&1);
      let wrong=0,cwrong=0,err=Array(J).fill(0);
      for(let j=0;j<J;j++){let proj=new Set(F.map(x=>(x>>(4*j))&15));let c=4-Math.log2(proj.size);def+=c;if(c===0)full++}
      assert(def<=cod,"projection rank");projections++;
      for(let x of F){let valid=true,cv=true;for(let j=0;j<J;j++){let y=x>>(4*j)&15,p=P>>y&1,q=Q>>y&1, a=parity(x&out[2*j][0])^out[2*j][1],b=parity(x&out[2*j+1][0])^out[2*j+1][1];if(((p&a)^(q&b))!==1){valid=false;err[j]++}if(((p&constant[2*j])^(q&constant[2*j+1]))!==1)cv=false}if(!valid)wrong++;if(!cv)cwrong++}
      if(cod<J){assert(wrong*8>=F.length,"robust affine");assert(cwrong*4>=F.length,"robust constant");robust++}
      assert(err.reduce((x,y)=>x+y,0)*8>=F.length*Math.max(0,J-cod),"expected wrong blocks");
      if(cwrong===0){for(let x of F){let zeros=0;for(let j=0;j<J;j++)zeros+=1-(Q>>(x>>(4*j)&15)&1);assert(cod>=J+zeros,"pointwise rank");pointwise++}}
    }
    // Construct exact J-1-gate upper bound for uniform error: final block affine (1+a+b,1).
    let fails=0,total=1<<(4*J);
    for(let x=0;x<total;x++){let ok=true;for(let j=0;j<J;j++){let y=x>>(4*j)&15,p=P>>y&1,q=Q>>y&1;let a=j===J-1?1^parity(y&3):1^q,b=j===J-1?1:q;ok=ok&&(((p&a)^(q&b))===1)}if(!ok)fails++}
    assert(fails*8===total,"tight J-1");tight+=total;
  }
  return {local_affine_pairs:local,error_histogram:hist,dual_checks:dual,hyperplane_checks:hyper,projection_checks:projections,robust_leaf_checks:robust,pointwise_checks:pointwise,tight_uniform_inputs:tight};
}
console.log(JSON.stringify(check(), null, 2));
