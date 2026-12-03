function check(){
  let seed=130242;const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const bit=(m,i)=>(m>>>i)&1;
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const evalCut=(m,h,e,C=0)=>C+h.reduce((s,v,i)=>s+v*bit(m,i),0)+e.reduce((s,[i,j,w])=>s+w*(bit(m,i)^bit(m,j)),0);
  const gap=(m,h,e,cols)=>evalCut(m,h,e)-cols.reduce((s,col)=>s+Math.abs(col.reduce((a,[i,w])=>a+w*bit(m,i),0)),0);
  function compile(h,e,cols){
    h=h.slice(); const edges=new Map(),key=(i,j)=>i<j?`${i},${j}`:`${j},${i}`,add=(i,j,w)=>{let k=key(i,j);edges.set(k,(edges.get(k)||0)+w)};
    for(const [i,j,w] of e)add(i,j,w);
    for(let col of cols){
      let pos=col.filter(x=>x[1]>0),neg=col.filter(x=>x[1]<0);
      if(!pos.length||!neg.length){for(const [i,w] of col)h[i]-=Math.abs(w);continue}
      if(pos.length===1)[pos,neg]=[neg.map(([i,w])=>[i,-w]),pos.map(([i,w])=>[i,-w])];
      assert(neg.length===1,"not a singleton-side column");
      let [j,w]=neg[0],b=-w,L=0,ms=[];
      for(const [i,a] of pos){let m=Math.min(a,b);L+=m;ms.push([i,m]);add(i,j,-m);h[i]-=a}
      h[j]-=b;
      if(L<=b){for(const [i,m] of ms)h[i]+=m;h[j]+=L}
      else{let q=h.length;h.push(2*b);for(const [i,m] of ms)add(q,i,m);add(q,j,L)}
    }
    return {h,e:[...edges].filter(x=>x[1]).map(([k,w])=>[...k.split(",").map(Number),w])};
  }
  function switchCut(h,e){
    let n=h.length,adj=Array.from({length:n},()=>[]),f=Array(n).fill(-1);
    for(const [i,j,w] of e){adj[i].push([j,+(w<0)]);adj[j].push([i,+(w<0)])}
    for(let i=0;i<n;i++)if(f[i]<0){f[i]=0;let queue=[i];for(let u=0;u<queue.length;u++)for(const [j,p] of adj[queue[u]]){let r=f[queue[u]]^p;if(f[j]<0){f[j]=r;queue.push(j)}else if(f[j]!==r)return null}}
    let C=h.reduce((s,w,i)=>s+w*f[i],0);
    for(const [i,j,w] of e)if(f[i]^f[j])C+=w;
    return {C,h:h.map((w,i)=>f[i]?-w:w),e:e.map(([i,j,w])=>[i,j,Math.abs(w)]),f};
  }
  function flowMin({C=0,h,e}){
    let n=h.length,s=n,t=n+1,A=Array.from({length:n+2},()=>Array(n+2).fill(0));
    for(const [i,j,w] of e){assert(w>=0,"negative capacity");A[i][j]+=w;A[j][i]+=w}
    for(let i=0;i<n;i++){if(h[i]>=0)A[s][i]+=h[i];else{C+=h[i];A[i][t]-=h[i]}}
    let flow=0;
    while(true){let p=Array(n+2).fill(-1);p[s]=s;let Q=[s];for(let a=0;a<Q.length&&p[t]<0;a++)for(let j=0;j<n+2;j++)if(p[j]<0&&A[Q[a]][j]>0){p[j]=Q[a];Q.push(j)}if(p[t]<0)break;let w=Infinity;for(let j=t;j!==s;j=p[j])w=Math.min(w,A[p[j]][j]);for(let j=t;j!==s;j=p[j]){A[p[j]][j]-=w;A[j][p[j]]+=w}flow+=w}
    return C+flow;
  }
  let fixtures=0,pointwise=0,flows=0,gauged=0,aux=0,hardChecks=0,hardGraphs=0,faithful=0;
  for(let trial=0;trial<450;trial++){
    let n=2+rand(6),h=Array.from({length:n},()=>rand(15)-5),cols=[],e=[],B=Array.from({length:n},()=>Array(n).fill(0));
    for(let w=0;w<1+rand(5);w++){let j=rand(n),col=[[j,-(1+rand(7))]];for(let i=0;i<n;i++)if(i!==j&&rand(3)!==0)col.push([i,1+rand(7)]);if(rand(2))col=col.map(([i,a])=>[i,-a]);cols.push(col);for(let [i,a] of col)for(let [j,b] of col)if(i<j&&a*b<0)B[i][j]+=Math.min(Math.abs(a),Math.abs(b))}
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let w=B[i][j]+(trial%3===0?rand(5)-2:rand(3));if(w)e.push([i,j,w])}
    let q=compile(h,e,cols),k=q.h.length-n;aux+=k;
    let best=Infinity;
    for(let m=0;m<1<<n;m++){let a=Infinity;for(let v=0;v<1<<k;v++)a=Math.min(a,evalCut(m|(v<<n),q.h,q.e));let b=gap(m,h,e,cols);assert(a===b,"pointwise compiler");pointwise++;best=Math.min(best,b)}
    let sw=switchCut(q.h,q.e);if(sw){assert(flowMin(sw)===best,"gauge mincut");flows++;if(sw.f.some(x=>x))gauged++}
    fixtures++;
  }
  // Large matching-deficit hardness construction: minimize all leaf deviations explicitly
  // for every original assignment; each leaf pair costs min over its four assignments.
  for(let n=2;n<=5;n++){
    let all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j]);
    for(let mask=0;mask<1<<all.length;mask++){
      let H=all.filter((_,i)=>bit(mask,i));let W=n+1,mc=0,bestOn=Infinity,bestOff=Infinity;
      for(let m=0;m<1<<n;m++){
        let cut=H.reduce((s,[i,j])=>s+(bit(m,i)^bit(m,j)),0);mc=Math.max(mc,cut);
        let leaf=0;for(const [i,j] of H){let l=Infinity;for(let a=0;a<2;a++)for(let b=0;b<2;b++)l=Math.min(l,2*(a^bit(m,i))+2*(b^bit(m,j))-(a^b));leaf+=l}
        assert(leaf===-cut,"copy penalty");
        let count=0;for(let i=0;i<n;i++)count+=bit(m,i);
        bestOff=Math.min(bestOff,2*W*count+leaf);bestOn=Math.min(bestOn,W*n+leaf);
      }
      for(let K=0;K<=H.length;K++){assert(Math.min(bestOff,bestOn-(W*n-K))===Math.min(0,K-mc),"threshold");hardChecks++}hardGraphs++;
    }
  }
  // High-deficit switchable examples K_{k,k}: all pairwise deficits, no positive free-free cut edges.
  for(let k=1;k<=40;k++){
    let h=Array(2*k).fill(k),cols=[];for(let i=0;i<k;i++)for(let j=k;j<2*k;j++)cols.push([[i,1],[j,-1]]);
    let q=compile(h,[],cols),sw=switchCut(q.h,q.e);assert(sw&&flowMin(sw)===0,"bipartite gauge");flows++;gauged++;
  }
  // Faithful unit-coupling adapter: for each literal assignment, each padding bit and each sign,
  // sum two NAE-encoded padded clauses for each of the two complementary binary clauses.
  const nae=(a,b,c)=>+(a===b&&b===c);
  const v3=(a,b,c)=>Math.min(nae(a,b,0)+nae(1,c,0),nae(a,b,1)+nae(0,c,0));
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let p=0;p<2;p++)for(let q=0;q<2;q++)for(let sign of [-1,1]){
    let l=sign===1?b:1-b;
    let v=v3(a,l,p)+v3(a,l,1-p)+v3(1-a,1-l,q)+v3(1-a,1-l,1-q);
    assert(2*v-1===sign*(2*a-1)*(2*b-1),"faithful adapter");faithful++;
  }
  return {fixtures,pointwise,flows,gauged,aux,hardGraphs,hardChecks,faithful};
}
console.log(JSON.stringify(check()));
