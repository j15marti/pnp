function recursiveCheck() {
  const bit=i=>1n<<BigInt(i), hi=x=>x.toString(2).length-1;
  const bits=x=>{let a=[];while(x){let b=x&-x;a.push(hi(b));x^=b}return a};
  const parity=x=>bits(x).length%2;
  function aggregate(C,terms){let a=new Map();for(let [v,w] of terms){if(v===0n)C+=w;else a.set(v,(a.get(v)||0)+w)}return [C,[...a].filter(x=>x[1])]}
  function step(C,terms,n,lo,owner){
    let sign=owner==="E"?1:-1;C*=sign;terms=terms.map(([v,w])=>[v,w*sign]);
    let g=terms.length,b=new Map();
    for(let j=lo;j<n;j++){let v=0n;for(let i=0;i<g;i++)if(terms[i][0]&bit(j))v|=bit(i);while(v){let h=hi(v);if(b.has(h))v^=b.get(h);else{b.set(h,v);break}}}
    let piv=[...b.keys()].sort((a,b)=>b-a),free=Array.from({length:g},(_,i)=>i).filter(i=>!b.has(i)),H=[];
    for(let i=0;i<g;i++){let v=bit(i);for(let h of piv)if(v&bit(h))v^=b.get(h);let q=bits(v);if(q.length>1)return null;H.push(q.length?q[0]:-1)}
    let groups=new Map();H.forEach((h,i)=>{if(h>=0){if(!groups.has(h))groups.set(h,[]);groups.get(h).push(i)}});
    C-=terms.reduce((s,[,w])=>s+Math.abs(w),0);
    let out=[],mask=bit(lo)-1n;for(let ids of groups.values()){let a=0n,bias=0,w=Infinity;for(let i of ids){a^=terms[i][0]&mask;bias^=terms[i][1]>0?1:0;w=Math.min(w,Math.abs(terms[i][1]))}C+=w;out.push([a,bias?w:-w])}
    return aggregate(C*sign,out.map(([a,w])=>[a,w*sign]));
  }
  function energy(C,terms,x){return C+terms.reduce((s,[m,w])=>s+w*(parity(m&x)?-1:1),0)}
  function brute(C,terms,P){function f(i,x){if(i===P.length)return energy(C,terms,x);let a=f(i+1,x),b=f(i+1,x|bit(i));return P[i]==="E"?Math.min(a,b):Math.max(a,b)}return f(0,0n)}
  let seed=7873311;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
  let accepted=0,declined=0,steps=0,pointwise=0;
  function check(C,terms,P){let [co,ts]=aggregate(C,terms),n=P.length;while(n){let lo=n-1;while(lo&&P[lo-1]===P[n-1])lo--;let ret=step(co,ts,n,lo,P[n-1]);if(!ret){declined++;return null}let [c2,t2]=ret;
      if(n<=9){for(let x=0;x<2**lo;x++){let vals=[];for(let z=0;z<2**(n-lo);z++)vals.push(energy(co,ts,BigInt(x)|(BigInt(z)<<BigInt(lo))));let ref=P[n-1]==="E"?Math.min(...vals):Math.max(...vals);if(energy(c2,t2,BigInt(x))!==ref)throw Error("pointwise");pointwise++}}
      if(t2.length>ts.length||t2.reduce((s,[,w])=>s+Math.abs(w),0)>ts.reduce((s,[,w])=>s+Math.abs(w),0))throw Error("potential");steps++;co=c2;ts=t2;n=lo}
    if(P.length<=9&&brute(C,terms,P)!==co)throw Error("closed");accepted++;return co}
  for(let i=0;i<3000;i++){let n=1+rnd(8),g=1+rnd(10),terms=Array.from({length:g},()=>[BigInt(1+rnd(2**n-1)),(1+rnd(4))*(rnd(2)?1:-1)]),P=Array.from({length:n},()=>rnd(2)?"E":"A");check(30,terms,P)}
  let controls=[];
  for(let m of [2,4,8,16,32,64]){let terms=[],tri=(s,i)=>{let a=0n;for(let j=i;j<m;j++)a^=bit(s+j);return a};for(let i=0;i<m;i++){let u=tri(2*m,i),v=tri(3*m,i);terms.push([u,-1],[v,-1],[u^v^tri(0,i)^tri(m,i),-1])}let value=check(3*m,terms,Array(m).fill("A").concat(Array(3*m).fill("E")));let dual=check(3*m,terms,Array(m).fill("E").concat(Array(m).fill("A"),Array(2*m).fill("E")));if(value!==0||dual!==2*m)throw Error("control");controls.push({m,value,dual})}
  return {accepted,declined,steps,pointwise,controls}
}
console.log(JSON.stringify(recursiveCheck(),null,2));
