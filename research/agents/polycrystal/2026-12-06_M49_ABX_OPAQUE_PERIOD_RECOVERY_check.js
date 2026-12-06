function main(){
 let seed=8675309;const rnd=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%m};
 function weight(x){let w=0;while(x){w++;x&=x-1}return w}
 function xorExpr(mask,v){let s=0;for(let j=0;j<v.length;j++)if(mask&(1<<j))s^=v[j];return s}
 function evaluate(n,gates,outs,x){let v=[1,...Array.from({length:n},(_,i)=>(x>>i)&1)];for(const [a,b] of gates)v.push(xorExpr(a,v)&xorExpr(b,v));return outs.reduce((y,o)=>2*y+xorExpr(o,v),0)}
 function insert(b,x){for(let j=b.length-1;j>=0;j--)if(x&(1<<j)){if(b[j])x^=b[j];else{b[j]=x;return true}}return false}
 function span(b){let t=[0];for(const x of b)if(x)t=t.concat(t.map(a=>a^x));return t}
 function maxCoset(b,y){for(let j=b.length-1;j>=0;j--)if((y^b[j])>y)y^=b[j];return y}
 const ok=(v,m)=>{if(!v)throw Error(m)};
 let stats={circuits:0,opaqueCalls:0,distinctOpaqueQueries:0,periodMembershipChecks:0,cosetChecks:0,exactMaxChecks:0,strictRankControls:0,bankSizes:[]};
 for(let n=2;n<=8;n++)for(let g=0;g<=Math.min(3,n);g++){
  let c=Math.min(n,2*g+1),H=Array.from({length:1<<n},(_,x)=>x).filter(x=>weight(x)<=c);
  stats.bankSizes.push({n,g,size:H.length});
  for(let j=0;j<24;j++){
   let gates=Array.from({length:g},(_,i)=>[rnd(1<<(n+i+1)),rnd(1<<(n+i+1))]),outs=Array.from({length:1+rnd(5)},()=>rnd(1<<(n+g+1)));
   let known=new Map();const B=x=>{stats.opaqueCalls++;if(!known.has(x))known.set(x,evaluate(n,gates,outs,x));return known.get(x)};
   let b0=B(0),P=Array(n).fill(0);
   for(const u of H){let d=B(u)^b0;if(H.every(x=>(B(x^u)^B(x))===d))insert(P,u)}
   let actual=Array.from({length:1<<n},(_,x)=>evaluate(n,gates,outs,x));
   let pspan=new Set(span(P)),r=P.filter(Boolean).length;
   ok(n-r<=2*g,"period codim");
   for(let u=0;u<(1<<n);u++){let p=actual.every((v,x)=>(v^actual[x^u])===(actual[u]^actual[0]));ok(p===pspan.has(u),"exact period");stats.periodMembershipChecks++}
   let aug=P.slice(),C=[];for(let i=0;i<n;i++)if(insert(aug,1<<i))C.push(1<<i);
   let D=Array(outs.length).fill(0);for(const u of P)if(u)insert(D,B(u)^b0);
   let maximum=0;
   for(const x of span(C)){let val=maxCoset(D,B(x));let exact=Math.max(...[...pspan].map(u=>actual[x^u]));ok(val===exact,"coset max");maximum=Math.max(maximum,val);stats.cosetChecks++}
   ok(maximum===Math.max(...actual),"global max");stats.exactMaxChecks++;stats.circuits++;stats.distinctOpaqueQueries+=known.size;
  }
 }
 for(let g=1;g<=4;g++){let n=2*g,gate=Array.from({length:g},(_,i)=>[1<<(2*i+1),1<<(2*i+2)]),out=Array.from({length:g},(_,i)=>1<<(n+i+1));
 let vals=Array.from({length:1<<n},(_,x)=>evaluate(n,gate,out,x));
 for(let u=1;u<(1<<n);u++){ok(!vals.every((v,x)=>(v^vals[x^u])===(vals[u]^vals[0])),"tight period codim");stats.strictRankControls++}}
 return stats;
}
console.log(JSON.stringify(main(), null, 2));
