function checker(){
  let checks=0; const assert=(b,m)=>{checks++;if(!b)throw Error(m)};
  const bit=x=>1<<x, par=x=>{let v=0;while(x){v^=1;x&=x-1}return v};
  function mul(a,b,m,poly){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<m))a^=poly}return r}
  const gf=(a,b)=>mul(a,b,2,7);
  function run(s,make,zeroOnly=false){
    const d=2*s,n=d+6,zmask=((1<<d)-1)<<4,co=4+d,cmask=7<<co,base=1<<(n+1);
    const i0=bit(1),i1=bit(2),t=bit(3),z=Array.from({length:d},(_,j)=>bit(4+j)),[c0,c1,c2]=[bit(co),bit(co+1),bit(co+2)];
    const gates=[],gate=(a,b)=>{gates.push([a,b]);return base<<(gates.length-1)};
    const corner=gate(c1,c2),u=1^c2,v=1^c0^c1^corner;
    const out=make({gate,i0,i1,t,z,c0,c1,c2}).concat([u,v]);
    const state={gs:gates,os:out,orig:Array.from({length:n},(_,j)=>bit(j+1)),cz:0,jz:0};
    const subst=(a,p,q)=>a&p?(a^p^q):a;
    function transform(S,p,q){
      return {...S,gs:S.gs.map(g=>g&&g.map(a=>subst(a,p,q))),os:S.os.map(a=>subst(a,p,q)),orig:S.orig.map(a=>subst(a,p,q))};
    }
    function remove(S,k,p,q,b,cornerMode){
      let T=transform(S,p,q);let gg=T.gs[k],other=gg[0]===b?gg[1]:gg[0];
      assert(gg.includes(b),"operand not fixed");
      T=transform(T,base<<k,b?other:0);T.gs[k]=null;
      if(cornerMode)T.cz++;else T.jz++;
      return T;
    }
    function evalS(S,x){
      let X=(x<<1)|1;
      for(let k=0;k<S.gs.length;k++){let g=S.gs[k];if(g&&par(g[0]&X)&&par(g[1]&X))X|=base<<k}
      return [S.os.map(a=>par(a&X)),S.orig.map(a=>par(a&X))];
    }
    function valid(o,x){
      const [f,v0,v1,a,u,v]=o,[ii,jj,t]=x,i=ii+2*jj;
      const c=x.slice(3+d,6+d);if((u*v^c[0]^c[1]*u^c[2]*v)!==1)return false;
      let lv=0;for(let j=s-1;j>=0;j--)lv=gf(lv,i)^(x[3+2*j]+2*x[4+2*j]);
      return t===0?!(f|v0|v1):f?lv===v0+2*v1:!v0&&!v1&&a===1;
    }
    let initial=0;
    for(let x=0;x<1<<n;x++){let [o,y]=evalS(state,x);if(!valid(o,y))initial++}
    const eps=initial/(1<<n);
    let avg=0,af=0,total=0,leaves=0;
    function leaf(S,active,weight){
      const free=[];for(let p=4;p<co;p++)if(active&bit(p))free.push(p);
      let E=0;
      for(let i=0;i<4;i++){
        let nonzero=false;
        for(let p of free){let val=0;for(let j=s-1;j>=0;j--){let coeff=((S.orig[3+2*j]&bit(p))?1:0)+((S.orig[4+2*j]&bit(p))?2:0);val=gf(val,i)^coeff}if(val)nonzero=true}
        if(!nonzero)E++;
      }
      if(S.jz<d)assert(E*2<=S.jz,"rank erasure");
      let err=0,werr=0;
      for(let a=0;a<1<<free.length;a++)for(let i=0;i<4;i++)for(let t=0;t<2;t++){
        let x=i|(t<<2);for(let h=0;h<free.length;h++)if(a>>h&1)x|=bit(free[h]-1);
        let [o,y]=evalS(S,x);if(!valid(o,y))err++;if(t&&o[3]!==1)werr++;
      }
      let eta=err/(8*(1<<free.length)),del=werr/(4*(1<<free.length));
      assert(del<=4*eta+E/4+1e-9,"leaf error transfer");
      avg+=weight*eta;af+=weight*del;total+=weight;leaves++;
    }
    function rec(S,active,weight,cornerMode){
      let mask=active&(cornerMode?cmask:zmask),k=S.gs.findIndex(g=>g&&((g[0]|g[1])&mask));
      if(k>=0){let f=S.gs[k].find(a=>a&mask),p=(f&mask)&-(f&mask);
        for(let b of (zeroOnly?[0]:[0,1]))rec(remove(S,k,p,f^p^b,b,cornerMode),active^p,weight/(zeroOnly?1:2),cornerMode);
      }else if(cornerMode){
        if(mask){let p=mask&-mask;for(let b of (zeroOnly?[0]:[0,1]))rec(transform(S,p,b),active^p,weight/(zeroOnly?1:2),true)}
        else rec(S,active,weight,false);
      }else leaf(S,active,weight);
    }
    rec(state,zmask|cmask,1,true);
    if(!zeroOnly){assert(Math.abs(avg-eps)<1e-9,"partition error");assert(total===1,"mass");assert(af<=4*eps+(gates.length-1)/(2*4)+1e-9,"average error");}
    return {eps,avg,af,leaves,g:gates.length};
  }
  const rare=({gate,t,z})=>{let a=1;for(let j=0;j<3;j++){let q=gate(t,z[j]);a=j===0?1^q:gate(a,1^q)}return [0,0,0,1^a]};
  const r=run(3,rare),bad=run(3,rare,true);
  assert(r.eps===1/16&&bad.af===1,"zero branch counterexample");
  let seed=17;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  let leaves=r.leaves+bad.leaves;
  for(let k=0;k<40;k++){
    let a=run(2,({gate,i0,i1,t,z,c0,c1,c2})=>{
      let pool=[1,i0,i1,t,...z,c0,c1,c2];const aff=()=>pool.reduce((s,b)=>s^((rng()>>>29)<3?b:0),0);
      for(let j=0;j<3;j++)pool.push(gate(aff(),aff()));
      return [aff(),aff(),aff(),aff()];
    });leaves+=a.leaves;
  }
  // Exhaustive affine corner selectors.
  let min=8;
  for(let a=0;a<16;a++)for(let b=0;b<16;b++){
    let errs=0;for(let c=0;c<8;c++){let [c0,c1,c2]=[c&1,c>>1&1,c>>2&1],u=par(a&((c<<1)|1)),v=par(b&((c<<1)|1));errs+=((u*v^c0^c1*u^c2*v)!==1)}
    min=Math.min(min,errs);assert(errs>=1,"affine corner");
  }
  // Local unique decoding control on GF(16) lines, affine H, up to 3 errors.
  const fmul=(a,b)=>mul(a,b,4,19);let lineChecks=0;
  for(let k=0;k<64;k++){
    let a=rng()%16,b=rng()%16,ys=Array.from({length:8},(_,j)=>a^fmul(b,j+1));
    for(let j=0;j<3;j++)ys[(j+k)%8]^=1+(rng()%15);
    let matches=[];for(let A=0;A<16;A++)for(let B=0;B<16;B++){
      let err=ys.reduce((s,y,j)=>s+(y!==(A^fmul(B,j+1))),0);if(err<=3)matches.push([A,B]);
    }assert(matches.length===1&&matches[0][0]===a&&matches[0][1]===b,"line decode");lineChecks++;
  }
  return {checks,leaves,randomCircuits:40,affineCornerMinErrors:min,rare:r,zeroOnly:bad,lineChecks};
}
console.log(JSON.stringify(checker(),null,2));
