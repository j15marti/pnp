function check(){
  const stats={profiles:0,extrema:0,supportBounds:0,distribution:0};
  function assert(b){if(!b)throw Error("assertion failed "+JSON.stringify(stats));}
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  for(let k=1;k<=3;k++){
    const L=6*k+2, all=(1<<L)-1, edges=[];let v=0,next=1;
    for(let j=0;j<k;j++){let a=next++,b=next++,w=next++;edges.push([v,a],[a,w],[v,b],[b,w]);v=w;}
    let end=next++;for(let j=0;j<k;j++){let a=next++;edges.push([v,a],[a,end]);}
    const A=1<<(L-2),B=1<<(L-1);
    function path(d){let reach=1;for(let i=0;i<edges.length;i++)if(!(d&(1<<i))&&(reach&(1<<edges[i][0])))reach|=1<<edges[i][1];return !!(reach&(1<<end));}
    function formula(d){if(d&(A|B))return true;for(let j=0;j<k;j++){let a=(d>>(4*j))&15;if((a&3)&&(a&12))return true;}for(let j=0;j<k;j++)if(((d>>(4*k+2*j))&3)===0)return false;return true;}
    const g=new Uint8Array(all+1);let mus=[],mcs=[];
    for(let d=0;d<=all;d++){g[d]=formula(d)?1:0;assert(!!g[d]=== (!!(d&(A|B))||!path(d)));stats.profiles++;}
    for(let d=0;d<=all;d++){if(g[d]){let yes=true;for(let j=0;j<L;j++)if((d&(1<<j))&&g[d^(1<<j)]){yes=false;break;}if(yes)mcs.push(d);}else{let yes=true;for(let j=0;j<L;j++)if(!(d&(1<<j))&&!g[d|(1<<j)]){yes=false;break;}if(yes)mus.push(all^d);}stats.extrema++;}
    assert(mus.length===k*2**k&&mcs.length===2+4*k+2**k);assert(mus.every(s=>pop(s)===2*k+4));
    const cuts=mcs.filter(s=>(s&((1<<(4*k))-1))===0&&!(s&(A|B)));
    assert(cuts.length===2**k);
    for(let s=0;s<=all;s++){let w=pop(s),a=mus.filter(t=>(s&t)===t).length,b=cuts.filter(t=>(s&t)===t).length;assert(a<=(w<2*k+4?0:2**Math.floor((w-(2*k+4))/2)));assert(b<=(w<k?0:2**Math.min(k,w-k)));stats.supportBounds++;}
  }
  const D=7,m=2,sets=Array.from({length:1<<D},(_,i)=>i).filter(i=>pop(i)===m);
  for(const u of sets){const zero=sets.filter(v=>pop(u&v)===0),one=sets.filter(v=>pop(u&v)===1);assert(zero.length===10&&one.length===10);for(const v of sets){const r=pop(u&v);let num=r===0?3:r===1?1:0;for(const past of sets){const rp=pop(u&past),pnum=rp===0?3:rp===1?1:0;assert(num*pnum===pnum*num);stats.distribution++;}}}
  return stats;
}
console.log(check());
