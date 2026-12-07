'use strict';
function checker(){
  const pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  let report=[];
  for(let n=1;n<=4;n++){
    let N=1<<n, Smax=1<<N, cap=n, all=Smax-1;
    let size=new Uint8Array(Smax);for(let S=1;S<Smax;S++)size[S]=size[S>>1]+(S&1);
    let bit=Array.from({length:n},(_,i)=>{let b=0;for(let x=0;x<N;x++)if(x>>i&1)b|=1<<x;return b});
    let worst=Array.from({length:cap+1},()=>new Uint8Array(Smax)),sum=Array.from({length:cap+1},()=>new Int32Array(Smax));
    for(let y=0;y<N;y++){
      let f=0;for(let x=0;x<N;x++)if(pc(x&y)%2)f|=1<<x;
      let prev=new Uint8Array(Smax);
      for(let S=1;S<Smax;S++)prev[S]=Math.min(size[S&f],size[S&(~f&all)]);
      for(let q=0;q<=cap;q++){
        for(let S=1;S<Smax;S++){worst[q][S]=Math.max(worst[q][S],prev[S]);sum[q][S]+=size[S]-2*prev[S]}
        if(q===cap)break;
        let next=new Uint8Array(prev);
        for(let S=1;S<Smax;S++)for(let i=0;i<n;i++)next[S]=Math.min(next[S],prev[S&bit[i]]+prev[S&(~bit[i]&all)]);
        prev=next;
      }
    }
    let data=[];
    for(let q=0;q<=cap;q++){
      let B=0;for(let i=0;i<N;i++)if(pc(i)<=q)B++;
      let mx=0;
      for(let S=1;S<Smax;S++){
        assert(sum[q][S]**2<=N*N*size[S]*B,`bias ${n},${q},${S}`);
        if(!worst[q][S]){assert(size[S]<=B,"rank");mx=Math.max(mx,size[S])}
      }
      if(q===1)assert(mx===2**Math.floor(Math.log2(n+1)),"one probe");
      data.push({q,B,maxFiber:mx,biasChecks:Smax-1});
    }
    report.push({n,data});
  }
  let simplexChecks=0;
  for(let n=1;n<=7;n++){
    const d=Math.floor(Math.log2(n+1)), N=1<<n;
    const enc=t=>{let x=0;for(let i=1;i<(1<<d);i++)x|=(pc(t&i)%2)<<(i-1);return x};
    for(let x=0;x<N;x++){
      let t=0;for(let j=0;j<d;j++)t|=((x>>((1<<j)-1))&1)<<j;
      let r=x^enc(t);
      for(let y=0;y<N;y++){
        let l=0;for(let j=0;j<d;j++)l|=(pc(y&enc(1<<j))%2)<<j;
        let z=(pc(y&r)%2)^(l?((x>>(l-1)&1)^(r>>(l-1)&1)):0);
        assert(z===pc(x&y)%2,"simplex");simplexChecks++;
      }
    }
  }
  let graphChecks=0,nativeAssignments=0;
  for(let n=1;n<=5;n++){
    let E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
    for(let G=0;G<(1<<E.length);G++){
      let count=0,nat=0;
      for(let x=0;x<(1<<n);x++){
        if(E.every(([i,j],k)=>!(G>>k&1)||!(x>>i&1)||!(x>>j&1)))count++;
        for(let a=0;a<16;a++){
          let [H,H2,L,L2]=[0,1,2,3].map(i=>1+(a>>i&1));
          let ok=(H>L||H>L2)&&(H2>L||H2>L2)&&(L<H||L<H2)&&(L2<H||L2<H2);
          for(let i=0;i<n;i++)ok=ok&&(H>1+(x>>i&1)||H>L);
          for(let k=0;k<E.length;k++)if(G>>k&1){let [i,j]=E[k];ok=ok&&(H>1+(x>>i&1)||H>1+(x>>j&1))}
          nat+=Number(ok);nativeAssignments++;
        }
      }
      assert(nat===count,"native graph");graphChecks++;
    }
  }
  return {report,simplexChecks,graphChecks,nativeAssignments};
}
console.log(JSON.stringify(checker(),null,2));

function nonlinearControl(){const p=x=>x.toString(2).replaceAll("0","").length%2;let k=0;for(let x=0;x<32;x++){const a=x&1,b=x>>1&1,c=x>>2&1,d=x>>3&1,e=x>>4&1;const C=c^a^b,D=d^(e&a);const r=(C<<2)|(D<<3)|(e<<4);for(let y=0;y<32;y++){const l=(y&1)^((y>>2)&1)^(e&(y>>3&1)),m=(y>>1&1)^(y>>2&1);const bit=l&&m?(c^C):l?a:m?b:0; if((p(y&r)^bit)!==p(x&y))throw Error("nonlinear optimum");k++}}return k}
console.log(JSON.stringify({nonlinearChecks:nonlinearControl()}));
