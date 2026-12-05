/* ATC-M49-JHC finite checker: synthetic decoder banks, shift cover, rank decoding. */
console.log(JSON.stringify((function checker(){
  let seed=0x20261205; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function assert(x,msg){if(!x)throw Error(msg)}
  function parity(x){let p=0;while(x){x&=x-1;p^=1}return p}
  let counts={finite_decoder_banks:0,selected_hard_pairs:0,cover_cases:0,cover_points:0,rank_replays:0,adaptive_equations:0,mask_only_controls:0}
  // Artificial finite decoder images; counts intentionally saturate allowed code budgets.
  for(let trial=0;trial<80;trial++){
    const m=8,k=2,d=6,N=1<<m; const bad=Array.from({length:N},()=>new Set()),stand=new Set()
    for(let i=0;i<(1<<(m-d))-1;i++)stand.add(rand(N))
    for(let x=0;x<N;x++)for(let j=0;j<(1<<(m-d))-1;j++)bad[rand(N)].add(x)
    for(let i=0;i<(1<<(2*m-d))-1;i++)bad[rand(N)].add(rand(N))
    const total=bad.reduce((s,b)=>s+b.size,0)
    assert(total<2*N*N/(1<<d),"joint/conditional count")
    const ys=bad.map((b,y)=>y).filter(y=>!stand.has(y)&&4*k*bad[y].size<=N)
    assert(ys.length>0,"existence");counts.finite_decoder_banks++;counts.selected_hard_pairs+=ys.length
  }
  function cover(good,m,k){
    const n=1<<m,D=m*k,N=1<<D,mask=n-1
    let U=[];for(let x=0;x<N;x++){let ok=true;for(let j=0;j<k;j++)if(!good.has((x>>(m*j))&mask))ok=false;if(!ok)U.push(x)}
    let H=[0], r=Math.ceil(Math.log2(D+1))
    for(let i=0;i<r&&U.length;i++){
      const set=new Set(U);let v=-1,next=[]
      for(let z=0;z<N;z++){const a=U.filter(x=>set.has(x^z));if(a.length*N<=U.length*U.length){v=z;next=a;break}}
      assert(v>=0,"averaging");U=next;H=H.concat(H.map(x=>x^v))
    }
    assert(U.length===0,"cover")
    for(let x=0;x<N;x++){assert(H.some(h=>{for(let j=0;j<k;j++)if(!good.has(((x^h)>>(m*j))&mask))return false;return true}),"point coverage");counts.cover_points++}
    assert(H.length*good.size**k>=n**k,"converse density");counts.cover_cases++
  }
  for(let m=3;m<=5;m++)for(let k=2;k<=3;k++){if(m*k>12)continue;for(let trial=0;trial<12;trial++){
    const N=1<<m,good=new Set(Array.from({length:N},(_,i)=>i))
    for(let j=0;j<Math.floor(N/(4*k));j++)good.delete(rand(N))
    cover(good,m,k)
  }}
  function insert(basis,row,rhs,n){for(let i=n-1;i>=0;i--)if((row>>>i)&1){if(basis[i]){row^=basis[i][0];rhs^=basis[i][1]}else{basis[i]=[row,rhs];return true}}assert(rhs===0,"inconsistent");return false}
  for(let trial=0;trial<3000;trial++){
    const m=2+rand(8),n=2*m,N=1<<n,v=rand(N), basis=Array(n).fill(null);let rank=0,prev=0
    const k=rand(3*n+1)
    for(let j=0;j<k;j++){const row=(rand(N)^(prev?(N-1):0))&(N-1),rhs=parity(row&v);prev=rhs;if(insert(basis,row,rhs,n))rank++;counts.adaptive_equations++}
    let complement=0;for(let j=0;j<n;j++)if(insert(basis,1<<j,(v>>>j)&1,n))complement++
    assert(complement===n-rank,"complement size");let got=0
    for(let j=0;j<n;j++){const [row,rhs]=basis[j];if(rhs^parity(row&got))got|=1<<j}
    assert(got===v,"joint decode");counts.rank_replays++
  }
  for(let m=1;m<=6;m++){const N=1<<m;for(let x=0;x<N;x++)for(let y=0;y<N;y++){const z=x^y;assert((z^x)===y,"mask control");counts.mask_only_controls++}}
  return counts
})(),null,2));
