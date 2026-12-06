"use strict";
function check(){
  function ok(x,msg){if(!x)throw Error(msg);}
  function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
  function Q(z,m){return parity((z&((1<<m)-1)) & ((z>>m)&((1<<m)-1)));}
  let seed=170318;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  let slices=0, circuits=0, sharp=0, ranks=0, correlations=0;
  for(const [m,N] of [[2,4],[2,5],[3,6],[3,7]]){
    const size=1<<N,E=1<<(N-m-1);let spaces=[[0]];
    for(let d=0;d<=m;d++){
      for(const W of spaces){
        let counts=new Map();
        for(let z=0;z<size;z++){
          let key=0;for(let j=1;j<W.length;j++)key|=parity(z&W[j])<<(j-1);
          let a=counts.get(key)||[0,0];a[0]++;a[1]+=Q(z,m)===0;counts.set(key,a);
        }
        for(const [len,c] of counts.values()){ok(len===size/(1<<d),"slice size");ok(2*c-len>=-E,"negative slice bias");slices++;}
      }
      if(d===m)break;
      const next=new Map();
      for(const W of spaces)for(let v=1;v<size;v++)if(!W.includes(v)){
        const U=[...W,...W.map(w=>w^v)].sort((a,b)=>a-b);next.set(U.join(","),U);
      }
      spaces=[...next.values()];
    }
  }
  for(let m=3;m<=6;m++)for(const pad of [0,1]){
    const N=2*m+pad,size=1<<N,E=1<<(N-m-1),mask=(1<<m)-1;
    for(let g=0;g<=m;g++)for(let trial=0;trial<150;trial++){
      const gates=[];for(let j=0;j<g;j++)gates.push([rnd(1<<(N+j+1)),rnd(1<<(N+j+1))]);
      const out=rnd(1<<(N+g+1));let count=0,corr=0;
      for(let z=0;z<size;z++){
        let s=z|size;for(let j=0;j<g;j++)s|=(parity(s&gates[j][0])&parity(s&gates[j][1]))<<(N+1+j);
        const h=parity(s&out),q=Q(z,m);count+=h&(q^1);corr+=(q===h?1:-1);
      }
      if(g<=m-3)ok(Math.abs(count-E)>=E,"low budget split");
      if(g===m-2)ok(Math.abs(count-E)>=E/2,"middle budget split");
      ok(Math.abs(corr)<=Math.min(size,1<<(N+g-m)),"correlation bound");circuits++;correlations++;
    }
    let counts=[0,0,0];const used=new Set();
    for(let z=0;z<size;z++)if(Q(z,m)===0){
      const x=z&mask,y=(z>>m)&mask,u=z>>(2*m);
      const middle=(x&1)&&(y&1)&&((x&((1<<(m-2))-2))===0);
      counts[1]+=!!middle;counts[2]+=x===1;
      let r=y;
      if(x!==0){let j=0;while(((x>>j)&1)===0)j++;const v=(y&((1<<j)-1))|((y>>(j+1))<<j);r=(x+1)*(1<<(m-1))+v;}
      r=(r<<pad)|u;
      ok(r>=0&&r<size/2+E&&!used.has(r),"rank map");used.add(r);ranks++;
    }
    ok(counts[1]===3*E/2&&counts[2]===E,"sharp split controls");ok(used.size===size/2+E,"rank coverage");sharp+=3;
  }
  return {slices,circuits,correlations,sharp,ranks};
}
console.log(check());
