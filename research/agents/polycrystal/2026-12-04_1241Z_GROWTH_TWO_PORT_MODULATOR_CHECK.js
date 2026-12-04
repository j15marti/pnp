// Independent finite checker. Run: node file.js
function check(){
  let seed=124113,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},rel=0,compressed=0,graphs=0,layer=0;
  const assert=(x)=>{if(!x)throw Error("mismatch")},sgn=x=>Math.sign(x),patterns=[-1,0,1].flatMap(a=>[-1,0,1].map(b=>[a,b]));
  for(let m=0;m<512;m++){
    let R=patterns.filter((_,i)=>(m>>i)&1),ok=p=>R.some(a=>p.every((v,i)=>v===0||a[i]===v));
    for(const p of patterns){
      let actual=ok(p),compiled=patterns.filter(a=>!ok(a)).every(a=>!a.every((v,i)=>v===0||p[i]===v));
      assert(actual===compiled);rel++;
    }
  }
  for(let t=0;t<1000;t++){
    let k=rand(5),q=1+rand(5),g=1+rand(5),a=Array.from({length:k},()=>rand(20)),A=[...new Set(a)].sort((x,y)=>x-y),u=a.map(x=>(A.indexOf(x)+1)*(q+1));
    for(let i=0;i<k;i++)for(let j=0;j<k;j++){assert(sgn(a[i]-a[j])===sgn(u[i]-u[j]));compressed++;}
    for(let h=0;h<g;h++){
      let v=Array.from({length:1+rand(q)},()=>rand(20)),w=v.map(x=>{
        if(A.includes(x))return (A.indexOf(x)+1)*(q+1);
        let j=A.filter(y=>y<x).length,vals=[...new Set(v.filter(y=>!A.includes(y)&&A.filter(z=>z<y).length===j))].sort((a,b)=>a-b);
        return j*(q+1)+1+vals.indexOf(x);
      });
      for(let i=0;i<v.length;i++){
        assert(w[i]>=1&&w[i]<=k+(k+1)*q);
        for(let j=0;j<v.length;j++){assert(sgn(v[i]-v[j])===sgn(w[i]-w[j]));compressed++;}
        for(let j=0;j<k;j++){assert(sgn(v[i]-a[j])===sgn(w[i]-u[j]));compressed++;}
      }
    }
  }
  for(let t=0;t<500;t++){
    let n=3+rand(6),q=1+rand(4),k=rand(4),adj=Array.from({length:n},()=>[]);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(5)<2){adj[i].push(j);adj[j].push(i);}
    let pop=m=>{let s=0;while(m){s+=m&1;m>>=1;}return s};
    function violation(S){
      let seen=new Set();
      for(let i=0;i<n;i++)if(!(S>>i&1)&&!seen.has(i)){
        let A=[i];seen.add(i);
        for(let j=0;j<A.length;j++)for(let v of adj[A[j]])if(!(S>>v&1)&&!seen.has(v)){seen.add(v);A.push(v);}
        if(A.length>q)return A.slice(0,q+1);
        if(A.reduce((s,v)=>s+adj[v].filter(u=>S>>u&1).length,0)>2)return A;
      }
      return null;
    }
    function branch(S){let W=violation(S);if(!W)return true;if(pop(S)>=k)return false;return W.some(v=>branch(S|(1<<v)));}
    let b=false;for(let S=0;S<1<<n;S++)if(pop(S)<=k&&!violation(S)){b=true;break;}
    assert(b===branch(0));graphs++;
  }
  // Independent local DP vs direct enumeration, with 2 pinned anchors and strict requests.
  for(let t=0;t<350;t++){
    let q=1+rand(5),x=1+rand(4),pin=[1+rand(x),1+rand(x)],C=[],P=[];
    for(let i=0;i<2;i++)P.push([rand(q),i,[-1,0,1][rand(3)]]);
    for(let i=0;i<1+rand(12);i++){
      let a=rand(q),b=rand(q+2),c=rand(q+2);if(a===b||a===c||b===c)continue;C.push([rand(2)?1:-1,a,b,c]);
    }
    let check=v=>P.every(([a,b,d])=>!d||d*(v[a]-pin[b])>0)&&C.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
    function brute(v){if(v.length===q)return check(v.concat(pin));for(let j=1;j<=x;j++)if(brute(v.concat(j)))return true;return false;}
    let full=(1<<q)-1,S=new Set([0]);
    for(let j=1;j<=x;j++){
      let N=new Set();
      for(let L of S)for(let B=0;B<=full;B++)if(!(L&B)){
        let R=full^(L|B);
        const side=(v,d)=>v>=q?d*(j-pin[v-q])>0:!!((d===1?L:R)>>v&1);
        if(P.some(([v,i,d])=>(B>>v&1)&&d&&d*(j-pin[i])<=0))continue;
        if(C.some(([d,a,b,c])=>(B>>a&1)&&!side(b,d)&&!side(c,d)))continue;
        N.add(L|B);
      }
      S=N;
    }
    assert(S.has(full)===brute([]));layer++;
  }
  return {two_port_membership:rel,comparison_preservation:compressed,discovery_comparisons:graphs,local_layer_comparisons:layer,discrepancies:0,seed_initial:124113};
}
console.log(JSON.stringify(check()));
