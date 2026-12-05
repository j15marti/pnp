function checker(){
  let seed=20261205;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}, bit=(x,i)=>(x>>>i)&1, pc=x=>{let s=0;while(x){x&=x-1;s++}return s}, par=x=>pc(x)&1;
  const n=7,m=4,Umax=1<<n,Ymax=1<<m;
  const cols=[1,2,3,4,5,6,7], code=[];for(let u=0;u<Umax;u++){let h=0;for(let i=0;i<n;i++)if(bit(u,i))h^=cols[i];if(h===0)code.push(u)}
  let span=[0], basis=[];for(const c of code)if(!span.includes(c)){basis.push(c);span=span.concat(span.map(x=>x^c))}
  if(basis.length!==m||span.slice(1).some(x=>pc(x)<3))throw Error("code");
  const H=Array.from({length:Umax},(_,u)=>basis.reduce((v,c,i)=>v|(par(u&c)<<i),0));
  let moments=0,caps=0,nonempty=0,routeCases=0,incidence=0,escape=0,weighted=0;
  const len=[1,2,3,3];
  for(let rep=0;rep<48;rep++){
    // Arbitrary source-only partition (nonlinear when table chosen).
    const route=Array.from({length:Umax},()=>rnd(4)), pi=Array.from({length:4},()=>rnd(m)), pj=Array.from({length:4},()=>rnd(m));
    const ptab=Array.from({length:4*2*2},()=>rnd(4)), wtab=Array.from({length:4*2*2*2},()=>rnd(4)), sf=Array.from({length:4},()=>rnd(m+1));
    function prefix(u,y){let h=route[u],i=pi[h];return [ptab[4*h+2*bit(u,2)+bit(y,i)],1<<i]}
    function window(z,u,y){let i=(z+rep)%m,b=bit(y,i),raw=bit(u,(3*z+b+rep)%n),j=(pj[z]+raw)%m;return [wtab[8*z+4*b+2*raw+bit(y,j)],(1<<i)|(1<<j)]}
    function suffix(w,u,y){let i=sf[w];return [par(u&(17+w*11))^(i<m?bit(y,i):0),i<m?1<<i:0]}
    const P=Array.from({length:4},()=>Array(4).fill(0)),F=Array.from({length:4},()=>Array(4).fill(0));
    const runs=[];
    for(let u=0;u<Umax;u++)for(let y=0;y<Ymax;y++){let h=route[u],[z,p]=prefix(u,y),[w,rm]=window(z,u,y),[out,f]=suffix(w,u,y);P[h][z]|=p;F[h][w]|=f;runs.push({u,y,h,z,w,rm,sign:out===par(H[u]&y)?1:-1})}
    const J=(h,z,w)=>(Ymax-1)&~(P[h][z]|F[h][w]);
    // Exact moment test with pair-dependent J and transcript filter k>=k0.
    for(let h=0;h<4;h++)for(let z=0;z<4;z++)for(let w=0;w<4;w++){
      let mask=J(h,z,w);if(mask===0)continue;nonempty++;
      for(let o=0;o<Ymax;o++)if((o&mask)===0)for(let k0=1;k0<=pc(mask);k0++){
        let aa=0,pp=0;
        for(let u=0;u<Umax;u++){let a=0,p=0;for(let v=mask;;v=(v-1)&mask){let [ww,rm]=window(z,u,o|v);if(ww===w&&pc(rm&mask)>=k0){p++;a+=par(H[u]&v)?-1:1}if(v===0)break}aa+=a*a;pp+=p}
        if(aa!==pp)throw Error("moment");moments++;
      }
    }
    for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++)for(let h0=1;h0<=m;h0++){
      let score=0;for(const r of runs)if(len[r.z]<=a&&len[r.w]<=b&&len[r.h]<=c&&pc(r.rm&J(r.h,r.z,r.w))>=h0)score+=r.sign;
      if(Math.abs(score/(Umax*Ymax))>2**((a+b+c-h0)/2)+1e-10)throw Error("caps");caps++;
    }
    // Analytic eligibility/weight arithmetic, including signed bad runs.
    let sum=0,byThreshold=0;for(const r of runs){let k=pc(r.rm&J(r.h,r.z,r.w));sum+=r.sign*k;for(let h0=1;h0<=k;h0++)byThreshold+=r.sign}if(sum!==byThreshold)throw Error("layercake");weighted++;
    // Route-specific fixed order: 4 shifts, each class reads every challenge once.
    for(let u=0;u<Umax;u++)for(let y=0;y<Ymax;y++){let h=route[u],order=Array.from({length:m},(_,i)=>(i+h)%m),past=1<<order[0],future=1<<order[3],win=(1<<order[1])|(1<<order[2]);if(pc(win&~(past|future))!==2)throw Error("route");routeCases++}
  }
  for(let t=0;t<2000;t++){let T=8+rnd(40),L=1+rnd(Math.floor(T/2)),K=1+rnd(8),read=Array.from({length:T},()=>rnd(3)===0?1:0),left=K;read=read.map(v=>{if(v&&left){left--;return 1}return 0});let c=0;for(let s=0;s<=T-L;s++)for(let i=s;i<s+L;i++)c+=read[i];let target=L*(K-left);if(c>target||target-c>L*(L-1))throw Error("incidence");incidence++}
  // Semantic read-once but not syntactic: forget route and reread source.
  const P=[0,0],F=[0,0];for(let u=0;u<2;u++)for(let y=0;y<4;y++){let z=bit(y,u),i=1-u;P[z]|=1<<u;F[z]|=1<<i;if((z^bit(y,i))!==par(y)||u===i)throw Error("escape");escape++}if(P.some(x=>x!==3)||F.some(x=>x!==3))throw Error("firewall");
  return {moments,caps,nonempty,routeCases,incidence,escape,weighted,failures:0}
}
console.log(checker());
