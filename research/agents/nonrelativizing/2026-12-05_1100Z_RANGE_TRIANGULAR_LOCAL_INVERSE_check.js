console.log(JSON.stringify((function check() {
  let state=20261205>>>0;
  function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
  function f(g,v){switch(g[0]){case 0:return g[1];case 1:return v[g[1]]^1;case 2:return v[g[1]]&v[g[2]];case 3:return v[g[1]]^v[g[2]];case 4:return v[g[1]]|v[g[2]];case 5:return v[g[1]]}}
  function val(gates){let a=[];for(let g of gates)a.push(f(g,a));return a}
  function G(gates,o,z){let t=z[gates.length];return [...gates.map((g,i)=>1^z[i]^f(g,z)),t,t&z[o]]}
  function inv(gates,r){let v=[];for(let i=0;i<gates.length;i++)v.push(1^r[i]^f(gates[i],v));v.push(r[gates.length]);return v}
  function bits(n,k){return Array.from({length:k},(_,i)=>(n>>>i)&1)}
  function key(a){return a.join("")}
  function ok(v){if(!v)throw Error("assertion failure")}
  let ctr={circuits:0,seed_roundtrips:0,output_membership:0,known_missing:0,padding_tests:0,affine_predictor_tests:0,copy_error_implications:0};
  for(let trial=0;trial<250;trial++){
    const n=1+rnd(8), gates=[[0,rnd(2)]];
    for(let i=1;i<n;i++){let t=rnd(6);gates.push(t===0?[0,rnd(2)]:[t,rnd(i),rnd(i)])}
    const o=rnd(n), S=new Set();
    for(let j=0;j<2**(n+1);j++){let z=bits(j,n+1),y=G(gates,o,z);ok(!S.has(key(y)));S.add(key(y));ok(key(inv(gates,y))===key(z));ctr.seed_roundtrips++}
    for(let j=0;j<2**(n+2);j++){let y=bits(j,n+2),z=inv(gates,y);ok(S.has(key(y))===(key(G(gates,o,z))===key(y)));ctr.output_membership++}
    ok(S.has("1".repeat(n+2))===Boolean(val(gates)[o]));
    ok(!S.has("0".repeat(n+1)+"1"));ctr.known_missing++;ctr.circuits++;
  }
  // Every 3-variable truth table: identify those at distance >1 from all affine predictors.
  for(let y=0;y<256;y++){
    const tt=bits(y,8);let dist=8;
    for(let a=0;a<16;a++){let d=0;for(let i=0;i<8;i++){let b=(a>>>3)&1;for(let j=0;j<3;j++)b^=((a>>>j)&1)&((i>>>j)&1);d+=b^tt[i]}dist=Math.min(dist,d);ctr.affine_predictor_tests++}
    if(dist<=1)continue;
    let base=tt.map(b=>[0,b]);base.push([0,1]);while(base.length<16)base.push([0,0]);
    for(let mult of [2,4,8,16,32]){
      let gates=base.slice();for(let i=0;i<(mult-1)*16;i++)gates.push([5,i%8]);
      let actual=val(gates);actual.push(1);
      ok(G(gates,8,actual).every(b=>b===1));
      let zeros=Array(gates.length+1).fill(0);
      ok(G(gates,8,zeros).filter(b=>!b).length<=base.length+2);
      // Random error patterns: if global error <=1/8, some complete copy has <=1/4 errors.
      for(let rep=0;rep<6;rep++){let e=Array.from({length:actual.length},()=>0);for(let q=0;q<Math.floor(e.length/8);q++)e[rnd(e.length)]=1;
        let total=e.reduce((a,b)=>a+b,0);ok(total*8<=e.length);
        let best=8;for(let off=16;off<gates.length;off+=8)best=Math.min(best,e.slice(off,off+8).reduce((a,b)=>a+b,0));
        ok(best<=2);ctr.copy_error_implications++}
      ctr.padding_tests++;
    }
  }
  return ctr;
})(), null, 2));
