'use strict';
function checkRFG() {
  let seed=123456789, counts={affineMaps:0,randomCircuits:0,sharpControls:0,lineSampler:0,pairwise:0,rankDesign:0,witnessFibers:0};
  function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  function ok(p,msg){if(!p)throw Error(msg)}
  function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
  function pairs(k){let a=[];for(let i=0;i<k;i++)for(let j=i+1;j<k;j++)a.push([i,j]);return a}
  function quad(k,x){return pairs(k).map(([i,j])=>((x>>i)&1)*((x>>j)&1))}
  function aff(k,a,x){return parity(a&x)^((a>>k)&1)}
  for(let k=2;k<=3;k++){
    const d=pairs(k).length, n=1<<k, cap=1<<(k+1), total=cap**d;let best=0;
    for(let z=0;z<total;z++){let a=z, coeff=[];for(let j=0;j<d;j++){coeff.push(a%cap);a=Math.floor(a/cap)}let good=0;for(let x=0;x<n;x++)if(quad(k,x).every((v,j)=>v===aff(k,coeff[j],x)))good++;
      ok(good<=k+1,"affine approximation");best=Math.max(best,good);counts.affineMaps++}
    ok(best===k+1,"affine sharpness");
  }
  function randomCircuit(k,g,t){
    const n=1<<k, basis=[Array(n).fill(1),...Array.from({length:k},(_,i)=>Array.from({length:n},(_,x)=>(x>>i)&1))];
    function linear(){const out=Array(n).fill(0);for(const b of basis)if(rand(2))for(let x=0;x<n;x++)out[x]^=b[x];return out}
    for(let i=0;i<g;i++){let a=linear(),b=linear();basis.push(a.map((v,x)=>v&b[x]))}
    return Array.from({length:t},linear)
  }
  for(let k=2;k<=7;k++){
    const d=pairs(k).length,n=1<<k;
    for(let g=0;g<=Math.min(d-1,7);g++)for(let trial=0;trial<100;trial++){
      const out=randomCircuit(k,g,d);let good=0;
      for(let x=0;x<n;x++)if(quad(k,x).every((v,j)=>v===out[j][x]))good++;
      let bound=.75;if(g<=k)bound=Math.min(bound,(k-g+1)*2**(g-k));
      ok(good/n<=bound+1e-12,"random circuit agreement");counts.randomCircuits++
    }
    let good=0;for(let x=0;x<n;x++)if(quad(k,x)[0]===0)good++;
    ok(good/n===.75,"one omitted product");counts.sharpControls++
  }
  function mul(a,b,e,poly){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<e))a^=poly}return z}
  for(const [e,poly] of [[2,7],[3,11]]){
    const q=1<<e;
    for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let seen=new Set();for(let x=0;x<q;x++)for(let y=0;y<q;y++)seen.add((x^mul(i,y,e,poly))*q+(x^mul(j,y,e,poly)));ok(seen.size===q*q,"pairwise independence");counts.pairwise++}
    for(let mask=1;mask<(1<<q);mask++){
      const b=Array.from({length:q},(_,i)=>(mask>>i)&1).reduce((a,v)=>a+v,0);
      for(let L=1;L<=q;L++){let zero=0;for(let x=0;x<q;x++)for(let y=0;y<q;y++){let pass=true;for(let i=0;i<L;i++)if((mask>>(x^mul(i,y,e,poly)))&1){pass=false;break}if(pass)zero++}
        ok(zero*(q-b+L*b)<=q*q*(q-b),"pairwise miss bound");counts.lineSampler++}
    }
  }
  // c=1, field F8, h=3, binary output width 4. Rows are coefficients
  // of scalar multiples of (X-alpha) and X(X-alpha).
  const rowSpans=[];
  for(let alpha=1;alpha<8;alpha++){
    let rows=[];for(let j=0;j<2;j++)for(let b=1;b<8;b<<=1)rows.push((mul(alpha,b,3,11)<<(3*j))^(b<<(3*(j+1))));
    rows=rows.slice(0,4);const set=new Set([0]);for(const r of rows)for(const v of [...set])set.add(v^r);
    ok(set.size===16,"row independence");rowSpans.push(set)
  }
  for(let v=1;v<512;v++){ok(rowSpans.filter(S=>S.has(v)).length<=2,"folded rank control");counts.rankDesign++}
  // F(y,z)=1 iff y != z. Each false witness misses half of z values.
  const L=6,ell=1;
  for(let g=0;g<=3;g++)for(let t=0;t<300;t++){
    const out=randomCircuit(L,g,2);let witness=0,good=0;
    for(let w=0;w<(1<<L);w++){if(out[0][w]===0){witness++;if(Array.from({length:L},(_,i)=>(w>>i)&1).every(z=>z!==out[1][w]))good++}}
    const c=g+ell+1;ok(good*2**(L-c)<=witness,"fiber amplification");counts.witnessFibers++
  }
  return counts
}
console.log(JSON.stringify(checkRFG(), null, 2));
