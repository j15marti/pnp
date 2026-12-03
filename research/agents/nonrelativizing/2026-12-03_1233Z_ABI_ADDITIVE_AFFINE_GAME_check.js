// Run with node. Deterministic finite regression; not a complexity benchmark.
function check(){
  let seed=0x73be951f;function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  const range=n=>Array.from({length:n},(_,i)=>i);
  const uniq=a=>[...new Set(a)].sort((x,y)=>x-y);
  const eq=(a,b)=>JSON.stringify(uniq(a))===JSON.stringify(uniq(b));
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  function gadget(u,v,w,t){return u+2*v+4*(1^(u&w)^(v&t))}
  const image=uniq(range(16).map(a=>gadget(a&1,(a>>1)&1,(a>>2)&1,(a>>3)&1)));
  assert(eq(image,range(8).slice(1)),"gadget");
  function hull(A){if(!A.length)return [];let a=A[0],S=[0];for(const x of A){const v=x^a;if(!S.includes(v))S=S.concat(S.map(s=>s^v));}return uniq(S.map(s=>s^a));}
  let layerChecks=0,affineAccepted=0,nonAffine=0,games=2000,clauseChecks=0,fullTerminalChecks=0;
  for(let trial=0;trial<games;trial++){
    const d=1+rng(5),U=range(1<<d),k=1+rng(6),A=range(k).map(()=>uniq(range(1+rng(8)).map(()=>rng(1<<d)))),Q=range(k).map(()=>rng(2)),target=rng(1<<d);
    let W=[target],B=[target],accepted=true;
    for(let i=k-1;i>=0;i--){
      const project=(W,A,q)=>U.filter(x=>q?A.every(a=>W.includes(x^a)):A.some(a=>W.includes(x^a)));
      W=project(W,A[i],Q[i]);
      if(accepted){
        if(!B.length) B=[];
        else if(Q[i]){B=project(B,hull(A[i]),1);}
        else {const C=project(B,A[i],0),H=hull(C);if(!eq(C,H)){accepted=false;nonAffine++;}else B=H;}
        if(accepted){assert(eq(B,W),"affine recurrence");layerChecks++;}
      }
    }
    if(accepted)affineAccepted++;
  }
  function game(n,Q,leaf,p=0,a=0){if(p===n)return leaf(a);const x=game(n,Q,leaf,p+1,a),y=game(n,Q,leaf,p+1,a|(1<<p));return Q[p]?x&&y:x||y}
  function tuple(C,a){return C.reduce((v,[j,neg],i)=>v+((((a>>j)&1)^neg)<<i),0)}
  for(let trial=0;trial<1000;trial++){
    const n=3+rng(4),m=1+rng(5),Q=range(n).map(()=>rng(2));
    const clauses=range(m).map(()=>{let vars=range(n);let C=[];for(let i=0;i<3;i++){const j=vars.splice(rng(vars.length),1)[0];C.push([j,rng(2)]);}return C;});
    const orig=a=>clauses.every(C=>C.some(([j,neg])=>(((a>>j)&1)^neg)===1));
    const red=a=>clauses.every(C=>image.includes(tuple(C,a)));
    for(let a=0;a<(1<<n);a++){assert(orig(a)===red(a),"reduction leaf");clauseChecks++;}
    assert(game(n,Q,orig)===game(n,Q,red),"QBF reduction");
    if(m<=2)for(let a=0;a<(1<<n);a++){
      const brute=range(1<<(4*m)).some(y=>clauses.every((C,j)=>{const b=(y>>(4*j))&15;return tuple(C,a)===gadget(b&1,(b>>1)&1,(b>>2)&1,(b>>3)&1)}));
      assert(brute===orig(a),"terminal enumeration");fullTerminalChecks++;
    }
  }
  const flats=[];
  for(let m=1;m<=2;m++){
    const U=range(1<<(3*m)),good=U.filter(x=>range(m).every(j=>((x>>(3*j))&7)!==0)),GS=new Set(good);
    let spaces=[[0]],seen=new Set(["0"]),max=0,count=0;
    for(let i=0;i<spaces.length;i++){
      const S=spaces[i];
      for(const x of U)if(!S.includes(x)){const T=uniq(S.concat(S.map(s=>s^x))),key=T.join(",");if(!seen.has(key)){seen.add(key);spaces.push(T)}}
      let cosets=new Set();
      for(const a of U){const C=uniq(S.map(s=>s^a)),key=C.join(",");if(cosets.has(key))continue;cosets.add(key);count++;if(C.every(x=>GS.has(x)))max=Math.max(max,C.length);}
    }
    assert(max===4**m,"cover max");
    flats.push({m,subspaces:spaces.length,affineFlats:count,max});
  }
  return {image,games,layerChecks,affineAccepted,nonAffine,randomQBF:1000,clauseChecks,fullTerminalChecks,flats,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
