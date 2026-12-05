function check() {
  let count={rank:0,rectangles:0,graphCuts:0,restrictedRanks:0,walks:0,game:0}, seed=72311;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const pop=n=>{let r=0;while(n){r++;n&=n-1}return r};
  function rank(rows){let piv=new Map();for(let v of rows){while(v){let j=v.toString(2).length-1;if(piv.has(j))v^=piv.get(j);else{piv.set(j,v);break}}}return piv.size}
  function matrix(k){let N=1<<k, rows=[];for(let a=0;a<N;a++){let row=0n;for(let b=0;b<N;b++)if(pop(a&b)%3===0)row|=1n<<BigInt(b);rows.push(row)}return rows}
  for(let k=0;k<=9;k++){let N=1<<k,r=1;for(let a=1;a<N;a++)if(pop(a)%3!==0)r++;assert(rank(matrix(k))===r,"rank");count.rank++}
  const cos=[1,-.5,-.5],sin=[0,Math.sqrt(3)/2,-Math.sqrt(3)/2];
  for(let k=1;k<=6;k++){let N=1<<k,eta=Math.pow(Math.sqrt(3)/2,k);
    for(let trial=0;trial<120;trial++){let A=[],B=[];for(let x=0;x<N;x++){if(rand(7)<3)A.push(x);if(rand(7)<3)B.push(x)}
      let al=Array.from({length:k},()=>rand(3)),be=Array.from({length:k},()=>rand(3)),con=rand(3);
      let re=0,im=0,all0=true,all1=true;
      for(let a of A)for(let b of B){let z=con+pop(a&b);for(let i=0;i<k;i++)z+=al[i]*((a>>i)&1)+be[i]*((b>>i)&1);z%=3;re+=cos[z];im+=sin[z];all0&&=z!==0;all1&&=z===0}
      let pr=A.length*B.length/N/N;
      assert(Math.hypot(re,im)/N/N<=eta*Math.sqrt(pr)+1e-10,"rectangle discrepancy");
      if(all0||all1)assert(pr<=4*eta*eta+1e-10,"monochromatic bound");count.rectangles++}
  }
  for(let n of [6,8,10,12]){
    let E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(j-i===1||j-i===n-1||j-i===n/2)E.push([i,j]);
    let adj=Array.from({length:n},()=>new Set());for(let [i,j] of E){adj[i].add(j);adj[j].add(i)}
    let N=1<<n;
    for(let mask=0;mask<N;mask++){if(pop(mask)<n/3||pop(mask)>2*n/3)continue;
      let cross=E.filter(([i,j])=>((mask>>i)^(mask>>j))&1),M=[];
      while(cross.length){let [i,j]=cross[0];M.push([i,j]);let blocked=new Set([i,j,...adj[i],...adj[j]]);cross=cross.filter(([a,b])=>!blocked.has(a)&&!blocked.has(b))}
      let ends=M.flat();assert(new Set(ends).size===ends.length,"distinct");let induced=E.filter(([a,b])=>ends.includes(a)&&ends.includes(b));assert(induced.length===M.length,"induced");count.graphCuts++;
      let k=M.length,rows=[];for(let a=0;a<(1<<k);a++){let row=0n;for(let b=0;b<(1<<k);b++){let x=0;for(let i=0;i<k;i++){x|=((a>>i)&1)<<M[i][0];x|=((b>>i)&1)<<M[i][1]}let q=E.reduce((s,[u,v])=>s+(((x>>u)&1)*((x>>v)&1)),0)%3;if(!q)row|=1n<<BigInt(b)}rows.push(row)}
      assert(rank(rows)===rank(matrix(k)),"restriction rank");count.restrictedRanks++;
    }
  }
  for(let n of [8,16,32,64])for(let trial=0;trial<250;trial++){
    let intervals=Array.from({length:Math.floor(n/4)},(_,i)=>[i+1,i+1+Math.floor(n/2)]);
    let a=0,volume=0,weighted=0,seq=0,unit=true;
    for(let t=0;t<100;t++){let b=trial%2===0?Math.max(0,Math.min(n-1,a+(rand(2)?1:-1))):rand(n);let s=1+rand(50);
      let cross=intervals.filter(([l,r])=>(a>=l&&a<r)!==(b>=l&&b<r)).length;
      assert(cross<=Math.min(intervals.length,Math.abs(a-b)),"crossing charge");volume+=cross*s;weighted+=Math.min(intervals.length,Math.abs(a-b))*s;seq+=s;unit&&=Math.abs(a-b)<=1;a=b;
    }assert(volume<=weighted&&(!unit||volume<=seq),"no double charge");count.walks++;
  }
  for(let f of [0,1])for(let r of [0,1])for(let z of [0,1]){
    let R=(z!==f)||!!r;assert(r===1?R:(R===(z!==f)),"forced B");count.game++;
  }
  return count;
}
console.log(JSON.stringify(check()));
