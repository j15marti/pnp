// CIRC-M49-APM finite controls; no asymptotic or SAT benchmark.
function check(){
  let counts={moments:0,cosets:0,restrictedRows:0,balls:0,xagCells:0,products:0}; 
  function ok(x,msg){if(!x)throw Error(msg)}
  function pc(x){let n=0;for(;x;x&=x-1)n++;return n}
  function rank(rows){let p=new Map();for(let r of rows){while(r){let l=r&(-r);if(p.has(l))r^=p.get(l);else{p.set(l,r);break}}}return p.size}
  function mask(xs){let b=0n;for(let x of xs)b|=1n<<BigInt(x);return b}
  function affine(F){if(!F.length || (F.length&(F.length-1)))return false;let set=new Set(F.map(x=>x^F[0]));for(let a of set)for(let b of set)if(!set.has(a^b))return false;return true}
  let seed=92431;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function testA(D,A,allF){let N=1<<D, aset=new Set(A),S=Array.from({length:N},(_,i)=>i).sort((a,b)=>pc(a)-pc(b)).find(s=>A.reduce((v,x)=>v^Number((x&s)===s),0));let d=pc(S);
    const rows=Array.from({length:N},(_,x)=>mask(Array.from({length:N},(_,z)=>z).filter(z=>aset.has(x^z))));
    ok(rank(rows)>=2**(D-d),"global rank");if(A.length%2)ok(rank(rows)===N,"odd rank");counts.moments++;
    let buckets=new Map();for(let x=0;x<N;x++){let key=x&S;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(rows[x])}
    for(let b of buckets.values()){ok(rank(b)===b.length,"coset independence");counts.cosets++}
    if(allF)for(let f=1;f<(1<<N);f++){let F=Array.from({length:N},(_,x)=>x).filter(x=>(f>>x)&1);
      let col=Array.from({length:N},(_,z)=>mask(F.filter(x=>aset.has(x^z))));
      for(let t=0;t<=D;t++){let mons=Array.from({length:N},(_,s)=>s).filter(s=>pc(s)<=t).map(s=>mask(F.filter(x=>(x&s)===s)));let rr=rank(mons);
        if(rank([...mons,...col])===rr)ok(F.length<=2**d*mons.length,"fast fiber");
        counts.restrictedRows++;
      }
    }
  }
  for(let D=1;D<=3;D++){let N=1<<D;for(let a=1;a<(1<<N);a++)testA(D,Array.from({length:N},(_,x)=>x).filter(x=>(a>>x)&1),true)}
  for(let j=0;j<128;j++){let A=Array.from({length:16},(_,x)=>x).filter(()=>rng(17)<8);if(A.length)testA(4,A,false)}
  for(let D of [1,2,4,8])for(let r=0;r<D;r++){let A=Array.from({length:1<<D},(_,x)=>x).filter(x=>pc(x)<=r);ok(A.length%2===1,"ball odd");testA(D,A,false);counts.balls++}
  for(let j=0;j<400;j++){let D=2+rng(5), gates=[],g=0;for(let i=0;i<8;i++){let and=rng(7)<3;g+=Number(and);gates.push([rng(D+2+i),rng(D+2+i),and])}let c=1+rng(3),outs=Array.from({length:c},()=>rng(D+2+gates.length)),cells=new Map();
    for(let x=0;x<(1<<D);x++){let v=[...Array.from({length:D},(_,i)=>(x>>i)&1),0,1],sig=[];for(let [a,b,and]of gates){if(and)sig.push(v[a]);v.push(and?v[a]&v[b]:v[a]^v[b])}sig.push(...outs.map(i=>v[i]));let k=sig.join("");if(!cells.has(k))cells.set(k,[]);cells.get(k).push(x)}
    for(let F of cells.values()){ok(affine(F),"XAG cell not affine");ok(Math.log2(F.length)>=D-g-c,"cell codimension");counts.xagCells++}
  }
  for(let k of [1,2]){let A=Array.from({length:1<<(3*k)},(_,x)=>x).filter(x=>Array.from({length:k},(_,j)=>((x>>(3*j+2))&1)===(((x>>(3*j))&1)&((x>>(3*j+1))&1))).every(Boolean));let max=0;for(let s=1;s<(1<<A.length);s++){let F=A.filter((_,i)=>(s>>i)&1);if(affine(F))max=Math.max(max,Math.log2(F.length));counts.products++}ok(max===k,"product dimension")}
  return counts;
}
console.log(JSON.stringify(check()));
