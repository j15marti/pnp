/* PQB-MRV49 finite controls, not formal proof or resource benchmarks. */
console.log(JSON.stringify((function check(){
  let seed=0x183249, counters={banks:0,path_bounds:0,majority_recovery:0,shared_sources:0,shared_path_tests:0,shift_sets:0};
  function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  function assert(x,msg){if(!x)throw Error(msg);}
  function parity(F,u){let a=0;for(let x=0;x<F.length;x++)if(x.toString(2).padStart(Math.log2(F.length),"0").startsWith(u))a^=F[x];return a;}
  function val(F,B,tapes,h=[],c=1^parity(F,"")){
    let u=h.map(x=>x[1]).join("");
    if(u.length===Math.log2(F.length))return tapes.length*Number(c!==F[parseInt(u,2)]);
    if(!tapes.length)return 0;
    let best=tapes.length;
    for(let p=0;p<2;p++){
      let branches=[[],[]];
      for(let t of tapes)branches[B(t,h,c,p)].push(t);
      let q=val(F,B,branches[0],h.concat([[p,0]]),p)+val(F,B,branches[1],h.concat([[p,1]]),p^c);
      best=Math.min(best,q);
    }return best;
  }
  function examine(F,B,tapes,shared=false){
    let m=Math.log2(F.length),root=1^parity(F,""),s=val(F,B,tapes),L=tapes.length;
    if(!shared)counters.banks++;
    for(let j=1;j<=m;j++)for(let x=0;x<2**j;x++){
      let u=x.toString(2).padStart(j,"0"),H=parity(F,u),max=[0,0];
      for(let a=0;a<2**j;a++){
        let h=[],c=root,live=tapes.slice(),allfalse=true;
        for(let i=0;i<j;i++){
          let b=Number(u[i]),p=(a>>i)&1;
          live=live.filter(t=>B(t,h,c,p)===b);
          c=b?p^c:p;h.push([p,b]);allfalse&&=(c!==parity(F,u.slice(0,i+1)));
        }
        let R=live.length;max[c]=Math.max(max[c],R);
        if(c===H)assert(R<=L-s,"true-path upper");
        if(allfalse)assert(R>=s,"false-path lower");
        counters[shared?"shared_path_tests":"path_bounds"]++;
      }
      assert(max[1^H]>=s&&max[H]<=L-s,"max bounds");
      if(2*s>L){assert(max[1^H]>L/2&&max[H]<L/2,"strict majority");counters.majority_recovery++;}
    }
    return s;
  }
  for(let m=1;m<=3;m++){
    let n=2**m, trials=m===3?150:300;
    for(let t=0;t<trials;t++){
      let F=Array.from({length:n},()=>rnd(2)),root=1^parity(F,""),L=1+rnd(8),tapes=Array.from({length:L},(_,i)=>i),maps=tapes.map(()=>new Map());
      let mix=rnd(L+1);
      function B(t,h,c,p){
        let u=h.map(x=>x[1]).join("");
        if(t<mix)return p!==parity(F,u+"0")?0:1;
        let key=JSON.stringify([h,c,p]),map=maps[t];
        if(!map.has(key))map.set(key,rnd(2));
        return map.get(key);
      }
      examine(F,B,tapes);
    }
  }
  for(let d=1;d<=3;d++){
    let m=d+1,k=2**d,tapes=Array.from({length:k},(_,i)=>i);
    function B(t,h,c,p){
      if(h.length<d)return (t>>(d-1-h.length))&1;
      let entry=1;
      for(let i=0;i<d;i++)entry=h[i][1]?(entry^h[i][0]):h[i][0];
      let suffix=h.slice(d).map(x=>x[1]).join("");
      let left=Number(entry===0 && !suffix.includes("1"));
      return p!==left?0:1;
    }
    for(let y=0;y<2**k;y++){
      let bits=Array.from({length:k},(_,i)=>(y>>i)&1);
      if(bits.reduce((a,b)=>a^b,0))continue;
      let F=Array.from({length:2**m},(_,i)=>i%2===0?bits[i>>1]:0);
      assert(examine(F,B,tapes,true)===1,"shared verifier exact value");counters.shared_sources++;
    }
  }
  for(let R=1;R<=4;R++){
    let N=2**R;
    for(let mask=0;mask<2**N;mask++){
      let A=Array.from({length:N},(_,i)=>i).filter(i=>(mask>>i)&1),k=R+1;
      if(A.length*k<N){assert(A.length*k<N,"small shifts cannot cover");counters.shift_sets++;}
      else if((N-A.length)*k<N){
        let U=new Set(Array.from({length:N},(_,i)=>i));
        for(let j=0;j<k&&U.size;j++){
          let best=[],v=-1;for(let t=0;t<N;t++){let C=A.map(x=>x^t).filter(x=>U.has(x));if(C.length>v){best=C;v=C.length;}}
          for(let x of best)U.delete(x);
        }
        assert(!U.size,"large shift cover");counters.shift_sets++;
      }
    }
  }
  return counters;
})(),null,2));
