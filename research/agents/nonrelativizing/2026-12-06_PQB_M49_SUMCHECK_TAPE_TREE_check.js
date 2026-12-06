function check() {
  // GF(4), primitive polynomial x^2+x+1; arithmetic in polynomial basis.
  const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&4)a^=7;}return c};
  const pow=(a,n)=>{let v=1;while(n--)v=mul(v,a);return v};
  const inv=a=>pow(a,2);
  const rank=rows=>{let a=rows.map(r=>r.slice()),r=0;if(!a.length)return 0;for(let j=0;j<a[0].length&&r<a.length;j++){let i=r;while(i<a.length&&!a[i][j])i++;if(i===a.length)continue;[a[i],a[r]]=[a[r],a[i]];let z=inv(a[r][j]);a[r]=a[r].map(x=>mul(x,z));for(i=0;i<a.length;i++)if(i!==r&&a[i][j]){let c=a[i][j];a[i]=a[i].map((x,k)=>x^mul(c,a[r][k]));}r++;}return r};
  const eq=(v,msg)=>{if(!v)throw Error(msg)};
  let cnt={banks:0,rank:0,cheat:0,weighted:0,booleanTables:0,recovery:0,forcedPath:0};
  const polys=d=>Array.from({length:4**(d+1)},(_,i)=>{let a=Array.from({length:d+1},(_,j)=>(i>>(2*j))&3),ev=Array.from({length:4},(_,x)=>a.reduce((v,c,j)=>v^mul(c,pow(x,j)),0));return {ev,s:ev[0]^ev[1]}});
  const ps=[null,polys(1),polys(2)];
  function tree(tapes,m,P,d) {
    function rec(ts,p) {
      if(p.length===m)return {mask:1<<P(p),ch:[],p,choice:[],cost:Array.from({length:4},(_,v)=>+(v!==P(p))),truth:P(p)};
      const ch=[];for(let x=0;x<4;x++){let sub=ts.filter(t=>t[p.length]===x);if(sub.length)ch.push([x,rec(sub,p.concat(x))]);}
      let choice=Array(4).fill(null),cost=Array(4).fill(Infinity);
      for(const q of ps[d]){
        if(ch.every(([x,c])=>c.mask&(1<<q.ev[x])))choice[q.s]=q;
        cost[q.s]=Math.min(cost[q.s],ch.reduce((s,[x,c])=>s+c.cost[q.ev[x]],0));
      }
      let mask=choice.reduce((v,q,i)=>v|(q?1<<i:0),0);
      let force=ch.filter(([x,c])=>[1,2,4,8].includes(c.mask)).map(([x])=>Array.from({length:d+1},(_,j)=>pow(x,j)));
      let sig=Array.from({length:d+1},(_,j)=>j?1:0);
      eq((rank(force)===rank(force.concat([sig])))===[1,2,4,8].includes(mask),"local rank");
      eq(mask===15||[1,2,4,8].includes(mask),"affine set");
      cnt.rank++;
      // True suffix sum, computed only by finite checker.
      let truth=0;for(let i=0;i<2**(m-p.length);i++)truth^=P(p.concat(Array.from({length:m-p.length},(_,j)=>(i>>j)&1)));
      eq(mask&(1<<truth),"honest feasible");
      if(d===1){let wrong=ch.map(([x,c])=>c.cost[c.truth^1]);let expected=wrong.reduce((a,b)=>a+b,0)-Math.max(0,...wrong);for(let v=0;v<4;v++)eq(cost[v]===(v===truth?0:expected),"rejection recurrence");cnt.weighted++;}
      return {mask,ch,p,choice,cost,truth};
    }
    let r=rec(tapes,[]);cnt.banks++;
    if(tapes.length<2**m)eq(r.mask===15,"small support");
    if(r.mask===15){
      function replay(n,v){if(n.p.length===m){eq(v===P(n.p),"terminal");return;}let q=n.choice[v];eq(q&&q.s===v,"sumcheck");for(const [x,c] of n.ch)replay(c,q.ev[x]);}
      for(let v=0;v<4;v++)if(v!==r.truth){replay(r,v);cnt.cheat++;}
    }
    return r;
  }
  const points=m=>Array.from({length:4**m},(_,i)=>Array.from({length:m},(_,j)=>(i>>(2*j))&3));
  const P1=p=>p.reduce((v,x,i)=>mul(v,x^((i+1)&3)),1)^1;
  const P2=p=>p.reduce((v,x,i)=>mul(v,mul(x,x)^x^((i+1)&3)),1)^1;
  for(let d of [1,2])for(let mask=1;mask<16;mask++)tree(points(1).filter((_,i)=>(mask>>i)&1),1,d===1?P1:P2,d);
  let pp=points(2);
  for(let mask=1;mask<65536;mask++)tree(pp.filter((_,i)=>(mask>>i)&1),2,P1,1);
  let seed=0x12345678;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
  for(let i=0;i<4096;i++){let mask=1+(rnd()%65535);tree(pp.filter((_,j)=>(mask>>j)&1),2,P2,2);}
  for(let m=3;m<=5;m++)for(let j=0;j<150;j++){let p=points(m),L=1+rnd()%(2**m-1),s=new Set();while(s.size<L)s.add(rnd()%p.length);tree([...s].map(i=>p[i]),m,j%2?P1:P2,j%2?1:2);}
  for(let m=1;m<=5;m++)for(let d of [1,2]){let r=tree(points(m).filter(p=>p.every(x=>x<=1)),m,d===1?P1:P2,d);eq(r.mask===(1<<r.truth),"boolean full bank");if(d===1)eq(r.cost[r.truth^1]===1,"binary one rejection");}
  // Boolean adaptive verifier: forced wrong child for every reachable false history.
  for(let m=1;m<=4;m++){
    const n=2**m;
    for(let tab=0;tab<2**n;tab++){
      const h=u=>{let val=0;for(let j=0;j<n;j++)if(j.toString(2).padStart(m,"0").startsWith(u))val^=(tab>>j)&1;return val;};
      const B=(u,c,l,r)=>{eq((l^r)===c&&c!==h(u),"reachable false claim");return l!==h(u+"0")?0:1;};
      function recover(u,c){if(u.length===m){eq((c^1)===h(u),"leaf recovery");return;}let b=B(u,c,0,c);let left=b===0?1:0,right=h(u)^left;eq(left===h(u+"0")&&right===h(u+"1"),"target children");cnt.recovery++;for(let x=0;x<2;x++){let l=left^(x===0?1:0),r=right^(x===1?1:0);eq(B(u,c,l,r)===x,"force chosen path");cnt.forcedPath++;recover(u+x,x===0?l:r);}}
      recover("",h("")^1);cnt.booleanTables++;
    }
  }
  return cnt;
}
console.log(JSON.stringify(check(),null,2));
