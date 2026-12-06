'use strict';
function checker(){
  let seed=0x531b8a11;
  function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
  function parity(x){let s=0;while(x){s^=1;x&=x-1;}return s;}
  function Q(u,v,m,n){let z=0;for(let i=0;i<n;i++)z|=parity(u&(v>>>i))<<i;return z;}
  let stats={flats:0,bias:0,tv:0,surjective:0,good_u:0,sharp_controls:0,robust_leaves:0,robust_points:0};
  function checkFlat(F,m,n){
    let D=2*m+n-1,c=D-Math.log2(F.length),N=1<<n,mask=(1<<m)-1;
    let counts=Array(N).fill(0), um=new Map();
    for(let x of F){let u=x&mask,z=Q(u,x>>>m,m,n);counts[z]++;um.set(u,(um.get(u)||0)|(1<<z));}
    stats.flats++;
    if(c<=m){
      let bound=2**(c-m);
      for(let a=1;a<N;a++){let sum=counts.reduce((s,f,z)=>s+(parity(a&z)?-f:f),0);if(Math.abs(sum)>F.length*bound+1e-9)throw Error("bias");stats.bias++;}
      let tv=counts.reduce((s,f)=>s+Math.abs(f/F.length-1/N),0)/2;
      if(tv>Math.sqrt(N-1)*bound/2+1e-9)throw Error("TV");
      stats.tv++;
    }
    if(m>=n+c){
      if(counts.some(x=>x===0))throw Error("missing output");
      stats.surjective++;
      let good=[...um.values()].filter(x=>x===((1<<N)-1)).length;
      if(1-good/um.size>(N-1)*2**(c-m)+1e-9)throw Error("good u bound");
      if(!good)throw Error("no good u");
      stats.good_u++;
    }
  }
  function allFlats(m,n){
    let D=2*m+n-1,N=1<<D,root=Array.from({length:N},(_,i)=>i),todo=[root],seen=new Set([root.join(",")]);
    for(let i=0;i<todo.length;i++){
      let F=todo[i];checkFlat(F,m,n);
      if(F.length===1)continue;
      for(let a=1;a<N;a++){let parts=[[],[]];for(let x of F)parts[parity(a&x)].push(x);
        if(!parts[0].length||!parts[1].length)continue;
        for(let p of parts){let key=p.join(",");if(!seen.has(key)){seen.add(key);todo.push(p);}}
      }
    }
  }
  function randomFlat(D,c){
    let F=Array.from({length:1<<D},(_,i)=>i);
    for(let k=0;k<c;k++){let p;do{let a=rnd()&((1<<D)-1),b=rnd()&1;p=F.filter(x=>parity(a&x)===b);}while(p.length*2!==F.length);F=p;}
    return F;
  }
  allFlats(1,1);allFlats(2,1);allFlats(2,2);
  for(let [m,n] of [[3,2],[4,2],[4,3],[5,2]])for(let t=0;t<120;t++)checkFlat(randomFlat(2*m+n-1,rnd()%(m+2)),m,n);
  for(let m=1;m<=5;m++){let n=1,F=Array.from({length:1<<m},(_,i)=>i<<m);if(F.some(x=>Q(x&((1<<m)-1),x>>>m,m,n)!==0))throw Error("sharp");stats.sharp_controls++;}
  // J=1, w=1, n=2, m=5; source challenge U plus y1,y2,u0,v0.
  // Each fixed witness accepts exactly one of four z; check random affine leaves and affine responses.
  let J=1,m=5,n=2,w=1,U=2*m+n-1,D=U+4,mask=(1<<m)-1;
  for(let t=0;t<100;t++){
    let F=randomFlat(D,t%2);
    let coeff=Array.from({length:4},()=>rnd()&((1<<D)-1)),offset=rnd()&15;
    let bad=0;
    for(let x of F){
      let [s,c,b,d]=coeff.map((a,i)=>parity(a&x)^((offset>>>i)&1));
      let z=Q(x&mask,(x>>>m)&((1<<(m+n-1))-1),m,n);
      let y=(x>>>U)&3,uv=(x>>>(U+2))&3;
      if(d!==+(uv===3)||(s===0?z!==c:b!==+(y===3)))bad++;
    }
    if(4*bad<F.length)throw Error("robust leaf");
    stats.robust_leaves++;stats.robust_points+=F.length;
  }
  return stats;
}
console.log(JSON.stringify(checker(),null,2));
