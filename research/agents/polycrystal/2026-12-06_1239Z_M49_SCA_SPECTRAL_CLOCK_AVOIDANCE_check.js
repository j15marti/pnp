// M49-SCA finite controls; run with node. No asymptotic claim inferred.
function checker(){
  const counts={spectral:0,walsh:0,gram:0,shifts:0,lex:0,rail:0,overflow:0};
  function check(ok,k){if(!ok)throw Error("failed "+k+" "+JSON.stringify(counts));counts[k]++}
  function pop(x){let c=0;while(x){x&=x-1;c++}return c}
  function mul(a,b,m,poly){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<m))a^=poly}return r}
  const D=4,m=5,Q=1<<m,poly=37,N=Q*Q,delta=(D-1)/Q;
  const phases=Array.from({length:1<<D},()=>new Int8Array(N));
  for(let v=0;v<Q;v++)for(let u=0;u<Q;u++){
    let mask=0,p=1;for(let i=0;i<D;i++){mask|=(mul(u,p,m,poly)&1)<<i;p=mul(p,v,m,poly)}
    for(let y=0;y<1<<D;y++)phases[y][v*Q+u]=1-2*(pop(mask&y)&1);
  }
  for(let y=0;y<1<<D;y++)for(let w=0;w<1<<D;w++){
    let c=0;for(let j=0;j<N;j++)c+=phases[y][j]*phases[w][j];
    check(y===w?c===N:Math.abs(c)<=delta*N,"spectral")
  }
  for(let i=0;i<1<<D;i++)for(let j=i;j<1<<D;j++)for(let k=j;k<1<<D;k++){
    let K=0;
    for(let y=0;y<1<<D;y++){let c=0;for(let v=0;v<N;v++)c+=(phases[i][v]+phases[j][v]+phases[k][v])*phases[y][v];if(c>=1.5*N)K++}
    check(K*(.25-delta)<=1-delta+1e-12,"gram")
  }
  for(let n=0;n<3**8;n++){let q=n,f=[];for(let i=0;i<8;i++){f.push(q%3-1);q=Math.floor(q/3)}
    let ss=0,K=0;for(let y=0;y<8;y++){let c=0;for(let z=0;z<8;z++)c+=f[z]*(1-2*(pop(y&z)&1));ss+=c*c;if(c>=4)K++}
    check(ss===8*f.reduce((a,b)=>a+b*b,0),"walsh");check(K<=4,"walsh")
  }
  function shift(set,s){let out=0;for(let x=0;x<8;x++)if(set>>x&1)out|=1<<(x^s);return out}
  for(let set=0;set<256;set++){let max=0;for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++)max=Math.max(max,pop(shift(set,a)|shift(set,b)|shift(set,c)));
    if(pop(set)<=1)check(max<=3,"shifts");if(pop(set)>=7)check(max===8,"shifts")
  }
  for(let s=0;s<8;s++)check((shift(255^(1<<s),0)|shift(255^(1<<s),1))===255,"shifts");
  for(let S=1;S<256;S++){let min=0;while(!(S>>min&1))min++;for(let z=0;z<8;z++){let win=[];for(let a=0;a<8;a++){let all=true;for(let b=0;b<8;b++){let R=!!(S>>a&1)&&!!(pop(z&a)&1)&&(b>=a||!(S>>b&1));all=all&&R;}if(all)win.push(a)}
    check((pop(z&min)&1)?win.length===1&&win[0]===min:win.length===0,"lex")
  }}
  const U=(a,b,c)=>a>b||a>c,Dn=(a,b,c)=>a<b||a<c;
  function rail(a,p,b,l1,l0,h1,h0){return Dn(l1,b,a)&&Dn(l0,b,a)&&U(h1,a,b)&&U(h0,a,b)&&U(p,l1,l0)&&Dn(a,l1,l0)&&U(b,h1,h0)&&Dn(p,h1,h0)&&Dn(l1,h1,a)&&Dn(l0,h0,a)}
  let actual=[];for(let l1=1;l1<=3;l1++)for(let l0=1;l0<=3;l0++)for(let h1=1;h1<=3;h1++)for(let h0=1;h0<=3;h0++)if(rail(1,2,3,l1,l0,h1,h0))actual.push([l1,l0,h1,h0].join(","));
  check(JSON.stringify(actual)===JSON.stringify(["1,2,2,3","2,1,3,2"]),"rail");
  for(let t=0;t<8;t++)for(let signs=0;signs<8;signs++){
    let x=t^signs,l=[x&1,(x>>1)&1,(x>>2)&1];check(Dn(2-l[0],2+l[1],2+l[2])===!!x,"rail");
    check(Dn(2-l[0],3,3),"rail")
  }
  for(let t=0;t<2;t++)check(rail(1,2,4,1+t,2-t,3,3),"rail");
  for(let n=1;n<=24;n++)for(let o=0;o<=n;o++)for(let c=0;c<=n-o;c++)for(let d=0;d<=o;d++){
    if(3*(c+d)>=2*n&&12*(2*c+o)<=14*n)check(6*o>=n,"overflow"); // cap success (c+o/2)/n<=7/12
  }
  return counts;
}
console.log(checker());
