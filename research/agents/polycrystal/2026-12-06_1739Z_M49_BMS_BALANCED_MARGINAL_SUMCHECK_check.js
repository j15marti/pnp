"use strict";
function runChecks(){
  let checks=0, pairs=0, cubePoints=0, marginals=0, blocks=0;
  function ck(x){checks++;if(!x)throw Error("assertion "+checks);}
  const bit=(x,i)=>(x>>>i)&1;
  function parity(x){let p=0;while(x){p^=x&1;x>>>=1;}return p;}
  function setup(n){
    let k=1;while(2**k<n+3*k+2)k++;
    const h=3*k,v=n+h+2,all=(1<<v)-1,tag=(1<<h)-1;
    const specs=Array.from({length:v},(_,i)=>{
      let center=0;for(let q=0;q<k;q++)if(bit(i,q))center|=7<<(3*q);
      let free=[];for(let q=h;q<v;q++)if(q!==i)free.push(q);
      const payload=free.slice(0,n),j=free[n];
      let mask=0;for(const q of payload)mask|=1<<q;
      const fixed=all&~(mask|(1<<i)|(1<<j));
      return {i,center,payload,j,fixed};
    });
    function endpoints(i,y){const s=specs[i];let x=s.center&~(1<<i);for(let q=0;q<n;q++)x|=bit(y,q)<<s.payload[q];x|=parity(x)<<s.j;return [x,x|(1<<i)];}
    function active(x,fs){for(const s of specs){if((x&s.fixed)!==(s.center&s.fixed))continue;if(parity(x&~(1<<s.i)))continue;let y=0;for(let q=0;q<n;q++)y|=bit(x,s.payload[q])<<q;if(fs[s.i](y))return s.i;}return -1;}
    return {n,k,h,v,tag,specs,endpoints,active};
  }
  for(let n=1;n<=8;n++){
    let S=setup(n), seen=new Set();
    for(let i=0;i<S.v;i++)for(let y=0;y<2**n;y++){
      const [x0,x1]=S.endpoints(i,y);pairs++;
      ck(x0!==x1&&(x0^x1)===(1<<i));ck(parity(x0)===0&&parity(x1)===1);
      for(const x of [x0,x1]){ck(!seen.has(x));seen.add(x);ck(S.active(x,Array(S.v).fill(()=>true))===i);}
    }
    ck(seen.size===2*S.v*2**n);
  }
  for(let n=1;n<=2;n++){
    const S=setup(n), M=2**S.v, base=M/4;
    for(let trial=0;trial<4;trial++){
      const Z=Array.from({length:S.v},(_,i)=>trial===0?0:trial===1?2**n:trial===2?(i+1)%(2**n+1):1);
      const fs=Z.map(z=>y=>y<z);
      let total=0,zero=Array(S.v).fill(0),one=Array(S.v).fill(0);
      const block=[[0,1],[0,S.v-1],[S.h,S.h+1]], tables=block.map(()=>[0,0,0,0]);
      for(let x=0;x<M;x++){
        const a=S.active(x,fs),px=a<0?x:x^(1<<a),f=parity(x)^Number(a>=0);
        const b=S.active(px,fs),pp=b<0?px:px^(1<<b);
        ck(pp===x);ck(f===parity(px));cubePoints++;
        if(f){total++;for(let i=0;i<S.v;i++)(bit(x,i)?one:zero)[i]++;for(let q=0;q<block.length;q++){const [i,j]=block[q];tables[q][bit(x,i)+2*bit(x,j)]++;}}
      }
      ck(total===M/2);
      for(let i=0;i<S.v;i++){ck(zero[i]===base+Z[i]);ck(one[i]===base-Z[i]);marginals+=2;}
      for(let q=0;q<block.length;q++){const [i,j]=block[q], t=tables[q];ck(t[0]+t[2]===zero[i]);ck(t[1]+t[3]===one[i]);ck(t[0]+t[1]===zero[j]);ck(t[2]+t[3]===one[j]);blocks+=4;}
    }
  }
  return {checks,pairs,cubePoints,marginals,blocks};
}
console.log(JSON.stringify(runChecks()));
