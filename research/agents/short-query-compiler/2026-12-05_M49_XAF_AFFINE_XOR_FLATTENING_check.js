'use strict';
// M49-XAF exact finite controls. Run with node. Not an asymptotic proof.
function check(){
  const stats={exteriorCases:0,rankOneControls:0,affineCosets:0,productPartitionPoints:0,regionalParityCases:0,oneWayRows:0,anchoredRecoveryChecks:0,internalPairingChecks:0};
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  let seed=20261205;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const bin=(n,k)=>{let a=1;for(let j=1;j<=k;j++)a=a*(n-j+1)/j;return Math.round(a)};
  const rank=rows=>{let piv=new Map();for(let x of rows){x=BigInt(x);while(x){let i=x.toString(2).length-1;if(piv.has(i))x^=piv.get(i);else{piv.set(i,x);break}}}return piv.size};
  function wedge(A,B){let C=new Set();for(const a of A)for(const b of B)if(!(a&b)){let t=a|b;if(C.has(t))C.delete(t);else C.add(t)}return C}
  function flatRank(P,r){
    const cols=new Map(),rows=new Map();
    for(const m of P){for(let a=m;;a=(a-1)&m){if(pop(a)===r){let b=m^a;if(!cols.has(b))cols.set(b,cols.size);rows.set(a,(rows.get(a)||0n)^(1n<<BigInt(cols.get(b))))}if(a===0)break}}
    return rank(rows.values())
  }
  for(let h=1;h<=4;h++)for(let D=1;D<=3;D++){
    let P=new Set([0]),poly=[1];
    for(let j=0;j<D;j++){
      let Q=new Set();for(let i=0;i<h;i++)Q.add((1<<(2*h*j+i))|(1<<(2*h*j+h+i)));
      P=wedge(P,Q);let next=Array(poly.length+2).fill(0);
      for(let i=0;i<poly.length;i++){next[i]+=poly[i];next[i+1]+=2*h*poly[i];next[i+2]+=poly[i]}poly=next
    }
    for(let r=0;r<=2*D;r++){assert(flatRank(P,r)===poly[r],"product contraction rank");stats.exteriorCases++}
    assert(P.size===h**D,"monomial count");
  }
  for(let trial=0;trial<120;trial++){
    let n=4+rng()%7,c=1+rng()%Math.min(n,6),A=[];
    // use high bits of the generator to avoid low-bit periodicity
    while(A.length<c){let v=(rng()>>>12)&((1<<n)-1);if(rank([...A,v])>A.length)A.push(v)}
    let P=new Set([0]);for(const a of A){let Q=new Set();for(let i=0;i<n;i++)if(a>>i&1)Q.add(1<<i);P=wedge(P,Q)}
    for(let r=0;r<=c;r++){assert(flatRank(P,r)===bin(c,r),"decomposable contraction");stats.rankOneControls++}
  }
  const q=(h,x,y)=>pop(x&y)&1;
  for(let h=1;h<=3;h++){
    let n=2*h,M=1<<n,mask=(1<<h)-1,all=new Map([["0",[0]]]),layers=[[0]];
    for(let d=0;d<n;d++){
      let next=new Map();
      for(const L of layers){let set=new Set(L);for(let v=1;v<M;v++)if(!set.has(v)){
        let V=[...L,...L.map(a=>a^v)].sort((a,b)=>a-b),key=V.join(",");
        if(!next.has(key))next.set(key,V)
      }}
      layers=[...next.values()];for(const [k,v] of next)all.set(k,v);
    }
    let max=-1;
    for(const L of all.values()){
      let seen=new Set();
      for(let a=0;a<M;a++)if(!seen.has(a)){
        let coset=L.map(v=>v^a);for(const x of coset)seen.add(x);
        if(coset.every(v=>q(h,v&mask,v>>h)))max=Math.max(max,Math.log2(L.length));
        stats.affineCosets++
      }
    }
    assert(max===h-1,"maximum affine 1-flat");
  }
  function F(h,D,x,y){let mask=(1<<h)-1;for(let j=0;j<D;j++)if(!q(h,(x>>(j*h))&mask,(y>>(j*h))&mask))return 0;return 1}
  for(const [h,D] of [[1,3],[2,1],[2,2],[2,3],[3,1],[3,2]]){
    let M=1<<(h*D),mask=(1<<h)-1,counts=new Map(),rows=new Set();
    for(let x=0;x<M;x++){
      let row="";
      for(let y=0;y<M;y++){
        const a=F(h,D,x,y);row+=a;
        if(a){counts.set(x,(counts.get(x)||0)+1);
          if(h>=2){let u=x&mask,dir=0;for(let i=0;i<h;i++)if(!(u>>i&1)){dir=1<<i;break}if(!dir)dir=3;
            assert(dir!==0&&F(h,D,x,y^dir)===1,"internal pairing");stats.internalPairingChecks++}
        }stats.productPartitionPoints++
      }rows.add(row)
    }
    assert(counts.size===(2**h-1)**D,"partition count");
    for(const v of counts.values())assert(v===2**(D*(h-1)),"fiber size");
    assert(rows.size===1+(2**h-1)**D,"one way distinct rows");stats.oneWayRows+=rows.size;
  }
  for(let h=2;h<=4;h++)for(let D=1;D<=3;D++){
    for(let a=0;a<(1<<((h-1)*D));a++){
      let x=0,y0=0;for(let j=0;j<D;j++){x|=(1|(((a>>((h-1)*j))&((1<<(h-1))-1))<<1))<<(h*j);y0|=1<<(h*j)}
      for(let j=0;j<D;j++)for(let i=1;i<h;i++){
        let y=y0^(1<<(h*j))^(1<<(h*j+i));
        assert(F(h,D,x,y)===(x>>(h*j+i)&1),"anchored recovery");stats.anchoredRecoveryChecks++
      }
    }
  }
  const sat=(A,x)=>A.every(([a,b])=>((pop(a&x)&1)===b));
  function parityFlat(A,n){let r=rank(A.map(([a,b])=>a));let ra=rank(A.map(([a,b])=>a|(b<<n)));return r===ra&&r===n?1:0}
  for(let trial=0;trial<250;trial++){
    let n=1+rng()%8,M=1<<n,make=()=>Array.from({length:(rng()>>>16)%(n+3)},()=>[(rng()>>>10)&(M-1),(rng()>>>25)&1]);
    let U=make(),parts=Array.from({length:1+(rng()>>>16)%7},make),brute=0,alg=0;
    for(let x=0;x<M;x++)if(sat(U,x)){let v=0;for(const A of parts)v^=+sat(A,x);brute^=v}
    for(const A of parts)alg^=parityFlat([...U,...A],n);
    assert(brute===alg,"affine XOR regional parity");stats.regionalParityCases++
  }
  return stats;
}
console.log(JSON.stringify(check(),null,2));
