// ASC-M49-QTC finite checker. Node.js, no dependencies.
function check() {
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
  const rank=rows=>{let basis=new Map(); for(let a of rows){while(a){let i=31-Math.clz32(a);if(basis.has(i))a^=basis.get(i);else{basis.set(i,a);break;}}}return basis.size;};
  const pc=x=>{let n=0;while(x){n++;x&=x-1;}return n;};
  const spans=n=>{let arr=[{set:[0],basis:[]}], seen=new Set(["0"]);for(let i=0;i<arr.length;i++){let {set,basis}=arr[i];for(let x=1;x<1<<n;x++){if(set.includes(x))continue;let t=set.concat(set.map(y=>y^x)).sort((a,b)=>a-b),key=t.join(",");if(!seen.has(key)){seen.add(key);arr.push({set:t,basis:basis.concat([x])});}}}return arr;};
  let counts={cell:0,cover:0,moment:0,decoder:0};
  const assert=(cond,key)=>{if(!cond)throw Error(key);counts[key]++;};
  for(let m=1;m<=2;m++){
    let n=2*m+1,D=1<<n, mask=(1<<m)-1, spaces=spans(n);
    for(let T=0;T<1<<(m*m);T++){
      let rows=Array.from({length:m},(_,i)=>(T>>(i*m))&mask),k=rank(rows);
      let g=(x,y)=>rows.reduce((p,row,i)=>p^(((x>>i)&1)*parity(row&y)),0);
      let f=b=>1^((b>>(2*m))&1)^g(b&mask,(b>>m)&mask);
      let vals=Array.from({length:D},(_,i)=>f(i));
      let best=Array(k+1).fill(0);
      for(let {set,basis} of spaces){
        let polar=basis.map(v=>basis.reduce((r,w,j)=>r|((f(v)^f(w)^f(v^w)^f(0))<<j),0));
        let p=rank(polar);if(p%2)throw Error("odd polar rank");
        for(let a=0;a<D;a++){if(set.some(v=>(v^a)<a))continue;
          let wt=set.reduce((s,v)=>s+f(v^a),0);
          assert(wt<=2**(2*m-k+p/2),"cell");
          best[p/2]=Math.max(best[p/2],wt);
        }
      }
      for(let r=0;r<=k;r++){
        assert(Math.max(...best.slice(0,r+1))===2**(2*m-k+r),"cover");
      }
      for(let h=0;h<D;h++){
        let q=vals.reduce((p,v,b)=>p^(v*Number((b&h)===h)),0);
        if(pc(h)<n-2)assert(q===0,"moment");
        for(let i=0;i<m;i++)for(let j=0;j<m;j++)if(h===((D-1)^ (1<<i) ^ (1<<(m+j))))assert(q===((rows[i]>>j)&1),"decoder");
      }
    }
  }
  return counts;
}
console.log(check());
