function check(){
  let seed=0x5d5e2026, counts={fixtures:0,cap:0,tail:0,nontrivialTail:0,orthogonal:0,game:0,zeroState:0};
  function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  function wt(x){let k=0;for(;x;x&=x-1)k++;return k}
  function parity(x){return wt(x)&1}
  function tree(n,depth){if(!depth||rnd(4)===0)return {a:rnd(1<<n),g:rnd(2)};return {i:rnd(n),l:tree(n,depth-1),r:tree(n,depth-1)}}
  function run(t,x){let q=0;while(t.i!==undefined){q++;t=(x>>t.i&1)?t.r:t.l}return {a:t.a,g:t.g,q}}
  function assert(b,msg){if(!b)throw Error(msg)}
  // Integer numerator checks; denominators specified in comments.
  for(let trial=0;trial<480;trial++){
    const n=1+rnd(5),N=1<<n,c=rnd(3),C=1<<c,s=rnd(3),S=1<<s,Z=C*S,R=8;
    const promise=Array.from({length:N},(_,x)=>x).filter(()=>trial%4===0||rnd(4)!==0);
    if(!promise.length)promise.push(0);
    const P=promise.length, den=P*C*R;
    const map=Array.from({length:N},()=>Array.from({length:C},()=>rnd(Z)));
    const modes=trial%4;
    // For exact or nearly exact cases, preserve U at boundary and at termination.
    if(modes!==0)for(let x=0;x<N;x++)for(let u=0;u<C;u++)map[x][u]=u*S+(x%S);
    const trees=Array.from({length:Z},()=>Array.from({length:R},()=>tree(n,n+1)));
    const res=Array.from({length:Z},(_,z)=>Array.from({length:N},(_,x)=>Array.from({length:R},(_,j)=>{
      let out;
      if(modes===0)out=run(trees[z][j],x);
      else if(modes===1){const a=(j*3+z)%N;out={a,g:parity(a&x),q:wt(a&~(S-1))};}
      else if(modes===2){let a=(j*3+z)%N;let q=wt(a);if(parity(a&x)){let pivot=x&-x;a^=pivot;q+=n;}out={a,g:0,q};}
      else {const a=((j*3+z)%N)^((x&1)?(N-1):0);out={a,g:parity(a&x)^(j===0?1:0),q:1+wt(a)};}
      return {...out,fin:modes===0?rnd(C):Math.floor(z/S)};
    })));
    // In mode 1 cached low bits x mod S can answer without reads; in mode 2
    // q includes a full pivot search on odd parity (conservative counted rereads).
    // Mode 3 charges a source bit for the mask selection then selected support.
    let w=Array.from({length:Z},()=>Array(N).fill(0)),bad=0,fail=0;
    for(const x of promise)for(let u=0;u<C;u++){let z=map[x][u];for(const o of res[z][x]){
      if(o.fin===u)w[z][x]++;else fail++;
      if(o.g!==parity(o.a&x))bad++;
    }}
    const D=Array.from({length:n+1},(_,q)=>Array.from({length:N},(_,a)=>wt(a)<=q?1:0).reduce((a,b)=>a+b,0));
    let W=[], J=[];
    for(let z=0;z<Z;z++){
      const Wz=w[z].reduce((a,b)=>a+b,0); W[z]=Wz;
      // J/(Wz R^2) = weighted collision probability.
      let Jz=0;
      for(const x of promise){const hist=Array(N).fill(0);for(const o of res[z][x])hist[o.a]++;Jz+=w[z][x]*hist.reduce((a,b)=>a+b*b,0);}
      J[z]=Jz;
      if(!Wz)continue;
      for(let q=0;q<=n;q++){
        // M = numerator of weighted signed short-event mass / (den*R).
        let M=0;
        for(const x of promise)for(const o of res[z][x])if(q===n||o.q<=q)M+=w[z][x]*(o.g===parity(o.a&x)?1:-1);
        // M^2 <= N D_q J, with restoration radius 0 and raw full parity family.
        // Derivation: (M/(den R))^2 <= (Wz/den) D_q [J/(Wz R^2)] N/(P C).
        // den=P C R, giving RHS numerator D_q J N R? recompute below.
        // (den R)^2 RHS = D_q J N * den/(P C) = D_q J N R.
        assert(M*M<=D[q]*Jz*N*R,"weighted cap");counts.cap++;
      }
    }
    assert(W.reduce((a,b)=>a+b,0)===den-fail,"soft mass");
    for(let lam=0;lam<=n+2;lam++){
      let short=0;
      for(const x of promise)for(let u=0;u<C;u++){const z=map[x][u];for(const o of res[z][x]){
        const dQ=D[Math.min(n,o.q)];
        // 2^s D_Q 2^n C_z <= 2^n pi / 2^lambda.
        if(!W[z]||S*dQ*N*J[z]*N*2**lam<=N*P*W[z]*R*R)short++;
      }}
      const v=short-fail-2*bad;
      if(v>0){assert(v*v*2**lam<=den*(den-fail),"tail");counts.nontrivialTail++}
      counts.tail++;
    }
    counts.fixtures++;
  }
  for(let n=1;n<=7;n++){
    const N=1<<n;
    for(let x=1;x<N;x++){
      const pivot=x&-x; let hist=Array(N).fill(0);
      for(let a=0;a<N;a++){const b=a^(parity(a&x)?pivot:0);assert(parity(b&x)===0,"orthogonal");hist[b]++;counts.orthogonal++;}
      for(let b=0;b<N;b++)assert(hist[b]===(parity(b&x)?0:2),"uniform hyperplane");
    }
    for(let i=0;i<n;i++)for(let x=0;x<N;x++){
      let win=false;
      for(let a=0;a<N;a++)if(!(a>>i&1)){
        const b0=a,b1=a|(1<<i);
        const cnt=Number(!parity(b0&x))+Number(!parity(b1&x));
        if(cnt===0)win=true;
        if(x>>i&1){assert(cnt===1,"unique counterstrategy");counts.game++;}
      }
      assert(win===(!(x>>i&1)&&x!==0),"root identity");counts.game++;
    }
    // Raw-bit cylinder: if a requested parity uses an unread coordinate,
    // flipping it leaves the same read transcript but changes the parity.
    for(let a=0;a<N;a++)for(let read=0;read<N;read++){
      let constParity=true;
      for(let i=0;i<n;i++)if(!(read>>i&1)&&parity(a&(1<<i)))constParity=false;
      assert(constParity===((a&~read)===0),"cylinder");counts.zeroState++;
    }
  }
  return counts;
}
console.log(check());
