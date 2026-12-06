'use strict';
function checker(){
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const counts={rootLists:0,traceSeparations:0,patchCases:0,patchValues:0,lineRepairs:0,partialControl:0};
  function field(m,mod){
    const q=1<<m;
    const mul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&q)a^=mod}return r};
    const pow=(a,n)=>{let r=1;while(n){if(n&1)r=mul(r,a);a=mul(a,a);n>>=1}return r};
    const inv=a=>{assert(a!==0,"inverse zero");return pow(a,q-2)};
    const trim=a=>{a=a.slice();while(a.length&&a[a.length-1]===0)a.pop();return a};
    const add=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]||0)^(b[i]||0)));
    const pmul=(a,b)=>{if(!a.length||!b.length)return [];let c=Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)c[i+j]^=mul(a[i],b[j]);return trim(c)};
    const rem=(a,b)=>{a=trim(a);assert(b.length,"zero polynomial");const v=inv(b[b.length-1]);while(a.length>=b.length){let k=a.length-b.length,r=mul(a[a.length-1],v);for(let i=0;i<b.length;i++)a[i+k]^=mul(r,b[i]);a=trim(a)}return a};
    const gcd=(a,b)=>{while(b.length){[a,b]=[b,rem(a,b)]}return a.length?a.map(x=>mul(x,inv(a[a.length-1]))):[]};
    const div=(a,b)=>{let c=Array(Math.max(0,a.length-b.length+1)).fill(0);a=trim(a);const v=inv(b[b.length-1]);while(a.length>=b.length){let k=a.length-b.length,r=mul(a[a.length-1],v);c[k]=r;for(let i=0;i<b.length;i++)a[i+k]^=mul(r,b[i]);a=trim(a)}assert(!a.length,"inexact division");return trim(c)};
    const evalp=(p,x)=>p.reduceRight((a,b)=>mul(a,x)^b,0);
    const trace=x=>{let r=0;for(let i=0;i<m;i++){r^=x;x=mul(x,x)}return r};
    function roots(p){
      p=trim(p);assert(p.length,"zero polynomial");if(p.length===1)return [];
      let x=rem([0,1],p),u=x;
      for(let i=0;i<m;i++)u=rem(pmul(u,u),p);
      let f=gcd(p,add(u,x));if(f.length<=1)return [];
      let parts=[f];
      for(let i=0;i<m;i++){
        let v=rem([0,1<<i],f),tr=[];
        for(let a=0;a<m;a++){tr=add(tr,v);v=rem(pmul(v,v),f)}
        let next=[];
        for(let p of parts){
          let g=gcd(p,tr);
          if(g.length>1&&g.length<p.length)next.push(g,div(p,g));else next.push(p)
        }
        parts=next;
      }
      return parts.map(p=>{assert(p.length===2,"trace did not split");return mul(p[0],inv(p[1]))}).sort((a,b)=>a-b)
    }
    return {m,q,mul,pow,inv,evalp,roots,trace};
  }
  let seed=7123;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  for(const [m,mod] of [[1,3],[2,7],[3,11],[4,19],[5,37]]){
    const F=field(m,mod);
    for(let x=0;x<F.q;x++)for(let y=x+1;y<F.q;y++){
      assert(Array.from({length:m},(_,i)=>F.trace(F.mul(1<<i,x^y))).some(v=>v===1),"trace separation");counts.traceSeparations++;
    }
    for(let n=1;n<=7;n++)for(let it=0;it<80;it++){
      let p=Array.from({length:n+1},()=>rand(F.q));p[n]=1+rand(F.q-1);
      let expected=Array.from({length:F.q},(_,x)=>x).filter(x=>F.evalp(p,x)===0);
      let actual=F.roots(p);assert(String(expected)===String(actual),"root mismatch");counts.rootLists++;
      // common zero set of polynomials, candidate roots only
      let p2=Array.from({length:n+1},()=>rand(F.q));
      let E=actual.filter(x=>F.evalp(p2,x)===0), j=m*E.length+rand(5);
      let table=Array.from({length:F.q},()=>rand(256));
      let target=table.slice();for(let x of E)target[x]^=1+rand(255);
      const deltas=E.map(x=>table[x]^target[x]);
      for(let x=0;x<F.q;x++){
        let v=table[x];for(let a=0;a<E.length;a++){let flag=1;for(let bit=0;bit<m;bit++)flag&=1^(((x^E[a])>>bit)&1);if(flag)v^=deltas[a]}
        assert(v===target[x],"patch");counts.patchValues++;
      }
      assert(E.length*(m-1)<=j-E.length,"budget");counts.patchCases++;
    }
  }
  // Degree-2 bivariate function over GF(16), line interpolation after adversarial erasures
  const F=field(4,19);const H=(x,y)=>F.mul(x,y)^F.mul(x,x)^F.mul(7,y)^3;
  for(let x=0;x<F.q;x++)for(let y=0;y<F.q;y++){
    let E=new Set([x,...Array.from({length:4},()=>rand(F.q))]);
    let nodes=[];for(let t=1;t<F.q&&nodes.length<3;t++){if(!E.has(x^t))nodes.push(t)}
    let result=0;
    for(const a of nodes){let c=1;for(const b of nodes)if(a!==b)c=F.mul(c,F.mul(b,F.inv(a^b)));result^=F.mul(c,H(x^a,y))}
    assert(result===H(x,y),"line interpolation");counts.lineRepairs++;
  }
  // G missing only index 0; selector uses delta(i=0), f=t*delta, two gates for f*z0, plus corner.
  const F2=field(2,7);
  for(let i=0;i<4;i++)for(let t=0;t<2;t++)for(let z0=0;z0<4;z0++)for(let z1=0;z1<4;z1++)for(let z2=0;z2<4;z2++){
    let f=t*(1^(i&1))*(1^((i>>1)&1)),v=f?z0:0;
    assert(!t?f===0&&v===0:f?v===(z0^F2.mul(i,z1)^F2.mul(F2.mul(i,i),z2)):i!==0&&v===0,"partial control");counts.partialControl++;
  }
  return counts;
}
console.log(JSON.stringify(checker()));
