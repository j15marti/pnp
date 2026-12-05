function checker(){
  const odd=d=>Array.from({length:2**d-1},(_,i)=>i+1).filter(x=>x.toString(2).replaceAll("0","").length%2);
  const product=(a,j)=>j===0?[[]]:product(a,j-1).flatMap(x=>a.map(y=>[...x,y]));
  const H=c=>{let n=c.reduce((a,b)=>a+b,0);return Math.log2(n)-c.reduce((a,b)=>a+(b?b*Math.log2(b):0),0)/n};
  const rate=d=>odd(d).reduce((s,x)=>s+Math.log2(d/x.toString(2).replaceAll("0","").length),0)/odd(d).length;
  function greedy(d,j){
    const R=product(odd(d),j),B=product(Array.from({length:d},(_,i)=>i),j);
    const valid=B.map(b=>R.map((r,i)=>r.every((x,k)=>x>>b[k]&1)?i:-1).filter(i=>i>=0));
    let live=new Set(R.map((_,i)=>i)), counts=[];
    while(live.size){let best=[];for(const a of valid){const v=a.filter(i=>live.has(i));if(v.length>best.length)best=v}if(!best.length)throw Error("uncovered");counts.push(best.length);best.forEach(i=>live.delete(i));}
    const entropy=H(counts),lower=j*rate(d);if(entropy+1e-10<lower)throw Error("rate");
    return {d,j,entropy,lower,independent:j*(2-2**(2-d)),n:R.length};
  }
  const R=product(odd(3),2),B=product([0,1,2],2),choices=R.map(r=>B.map((b,i)=>r.every((x,k)=>x>>b[k]&1)?i:-1).filter(i=>i>=0));
  let opt=Infinity, tested=0, bestCounts=[];
  function brute(i,c){if(i===R.length){tested++;const h=H(c);if(h<opt-1e-12){opt=h;bestCounts=c.slice()}return;}for(const v of choices[i]){c[v]++;brute(i+1,c);c[v]--}}
  brute(0,Array(9).fill(0));if(tested!==6561||Math.abs(opt-2.9056390622295662)>1e-10)throw Error("pair");
  const growth=[...Array.from({length:6},(_,i)=>greedy(3,i+1)),...Array.from({length:3},(_,i)=>greedy(4,i+1))];
  return {tested,opt,bestCounts,growth};
}
console.log(JSON.stringify(checker(),null,2));
