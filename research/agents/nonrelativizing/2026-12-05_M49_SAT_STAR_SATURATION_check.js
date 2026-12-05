// M49-SAT finite checks (not a mechanized general proof)
function check() {
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const even=x=>x|(par(x)<<3), odd=x=>x|((1^par(x))<<3);
  const pc=x=>{let c=0;while(x){c++;x&=x-1}return c};
  const all3=[7,11,13,14];
  let local=0,local4=0,cache=0,rankcases=0,upper=0;
  function localOK(mask){
    for(let x=0;x<8;x++)if(mask>>x&1)
      for(const T of all3){
        let ok=false;
        for(let u=0;u<8;u++)if(mask>>u&1){
          const v=even(x^u);if(pc(v)===2&&(v&T)===v)ok=true;
        }
        if(!ok)return false;
      }
    return true;
  }
  const hypers=new Set();
  for(let a=1;a<8;a++)for(let b=0;b<2;b++){let mask=0;for(let x=0;x<8;x++)if(par(a&x)===b)mask|=1<<x;hypers.add(mask)}
  for(let A=1;A<256;A++){const ok=localOK(A);if(ok){assert(pc(A)>=4,"small fiber");if(pc(A)===4){local4++;assert(hypers.has(A),"non-affine 4-fiber")}} if(hypers.has(A))assert(ok,"hyperplane fails");local++}
  assert(local4===14,"hyperplane count");
  const stars=[0,1,2,4];
  for(let A=0;A<256;A++){
    let balanced=true;
    for(let y=0;y<8;y++){let cnt=stars.reduce((v,u)=>v+((A>>(y^u))&1),0);if(cnt!==2)balanced=false}
    const valid=balanced&&localOK(A)&&localOK(255^A);
    if(valid)assert(hypers.has(A),"one block nonaffine saturated cache");
    cache+=+valid;
  }
  assert(cache===6,"balanced pair hyperplanes");
  function spaces(n){
    const N=1<<n, zero={v:[0],key:1n,b:[]}, arr=[zero], seen=new Set([1n]);
    for(let i=0;i<arr.length;i++){
      const d=arr[i];
      for(let w=1;w<N;w++)if(!(d.key&(1n<<BigInt(w)))){
        let key=d.key;const v=d.v.slice();for(const a of d.v){let z=a^w;key|=1n<<BigInt(z);v.push(z)}
        if(!seen.has(key)){seen.add(key);arr.push({v,key,b:[...d.b,w]})}
      }
    }return arr;
  }
  const m=2, n=6,N=1<<n, Dlist=spaces(n);
  const starvec=stars.flatMap(a=>stars.map(b=>a|(b<<3)));
  function compatible(d,u){
    return [0,1].every(j=>{let a=(d>>(3*j))&7,b=(u>>(3*j))&7;return (odd(a)&odd(b))!==0})
  }
  const options=Array.from({length:N},(_,d)=>starvec.filter(u=>compatible(d,u)));
  const label=(b,d)=>b.reduce((a,v,i)=>a|(par(v&d)<<i),0);
  const bad=Dlist.map(D=>Array.from({length:N},(_,d)=>d).filter(d=>!options[d].some(u=>label(D.b,d)===label(D.b,u))));
  const Mlist=Dlist.filter(M=>M.b.length<=m && (()=>{const counts=Array(1<<M.b.length).fill(0);for(const u of starvec)counts[label(M.b,u)]++;return counts.every(c=>c===starvec.length/counts.length)})() && bad[Dlist.indexOf(M)].length===0);
  for(const M of Mlist){
    const s=M.b.length;
    let f=0;
    for(let j=0;j<m;j++){let mask=7<<(3*j);const proj=new Set(M.v.map(v=>v&mask));assert(proj.size<=2,"block rank");if(M.v.some(v=>v!==0&&(v&mask)===v))f++}
    for(let i=0;i<Dlist.length;i++){
      const D=Dlist[i];if((M.key&D.key)!==M.key)continue;
      const badlabels=new Set(bad[i].map(d=>label(M.b,d)));
      for(let sigma=0;sigma<(1<<s);sigma++){
        if(!badlabels.has(sigma))assert(D.b.length-s<=m-s+f,"affine quotient rank");
        rankcases++;
      }
    }
  }
  // All pair-parity cache row spaces for m<=4, all odd vectors:
  for(let m=1;m<=4;m++){
    for(const M of spaces(m)){
      let s=M.b.length,f=0;for(let j=0;j<m;j++)if(M.key&(1n<<BigInt(1<<j)))f++;
      let basis=M.b.slice(), key=M.key, vs=M.v.slice(),extra=[];
      for(let j=0;j<m;j++){let e=1<<j;if(!(key&(1n<<BigInt(e)))){extra.push(e);for(const v of vs.slice()){vs.push(v^e);key|=1n<<BigInt(v^e)}basis.push(e)}}
      assert(extra.length===m-s,"rank complement");
      for(let x=0;x<(1<<(3*m));x++){
        let p=0,q=0;
        for(let j=0;j<m;j++){
          let d=odd(x>>(3*j)&7),a=d&1,b=d>>1&1,c=d>>2&1;
          const pp=a^b,qq=c^(pp&(a^c));p|=pp<<j;q|=qq<<j;
          const i=pp?(qq?0:1):(qq?2:3);assert(d>>i&1,"bad locator");
        }
        const v=label(basis,p);let decoded=-1;
        for(let z=0;z<(1<<m);z++)if(label(basis,z)===v){assert(decoded===-1,"nonunique p");decoded=z}
        assert(decoded===p&&extra.length+m===2*m-s,"reply length");
        assert(m-f>=0,"gate count");upper++;
      }
    }
  }
  // Genuine nonlinear multiaffine balanced cache on three blocks.
  let nonlinear=0;
  const M=x=>par(x&3)^ (par((x>>3)&3)&par((x>>6)&3));
  for(let y=0;y<512;y++){
    let counts=[0,0];
    for(let a of stars)for(let b of stars)for(let c of stars)counts[M(y^a^(b<<3)^(c<<6))]++;
    assert(counts[0]===32&&counts[1]===32,"nonlinear balance");
    nonlinear++;
  }
  return {localSubsets:local,maximumSmallFibers:local4,validOneBitOneBlockCaches:cache,spaces6:Dlist.length,admissibleAffineCaches2:Mlist.length,affineQuotientCases:rankcases,pairCacheConstructionCases:upper,nonlinearBalanceCases:nonlinear}
}
console.log(check());
