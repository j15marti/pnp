function testWeighted(){
 let trials=0,tailChecks=0,volumeChecks=0,seed=3711;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
 function V(n,q){let c=1,s=1;for(let j=1;j<=Math.min(n,q);j++){c=c*(n-j+1)/j;s+=c}return s}
 function tree(n,depth){if(depth===0||rnd(4)===0)return {out:rnd(2)};return {i:rnd(n),zero:tree(n,depth-1),one:tree(n,depth-1)}}
 function run(t,x){let q=0;while(t.out===undefined){t=(x>>t.i)&1?t.one:t.zero;q++}return [t.out,q]}
 for(let n=1;n<=6;n++)for(let i=0;i<150;i++){
  let M=1<<n,e=1+rnd(4),R=1<<e,weights=Array.from({length:M},()=>1+rnd(15)),sum=weights.reduce((a,b)=>a+b,0),Y=Array.from({length:M},()=>rnd(R)),C=Array.from({length:M},()=>rnd(3)),L=[1,2,2],mass=Array(R).fill(0);
  for(let x=0;x<M;x++)mass[Y[x]]+=weights[x]/sum;
  let h=-Math.log2(Math.max(...mass)),err=0,EL=0,records=[];
  const trees=Array.from({length:3},()=>Array.from({length:R},()=>tree(n,n+1)));
  for(let x=0;x<M;x++)for(let a=0;a<R;a++){let [out,q]=run(trees[C[x]][a],x),p=weights[x]/(sum*R),l=L[C[x]]+Math.log2(V(n,q)),wrong=out!==(pc(Y[x]&a)%2);err+=p*wrong;EL+=p*l;records.push([l,p])}
  if(EL+1e-9 < (1-2*err)*h-2/Math.log(2))throw Error("expected volume");volumeChecks++;
  for(let j=0;j<=16;j++){let lam=j/2,prob=records.reduce((s,[l,p])=>s+(l<=h-lam+1e-12?p:0),0);if(prob>2*err+Math.pow(2,-lam/2)+1e-9)throw Error("tail");tailChecks++}trials++;
 }
 return {trials,tailChecks,volumeChecks}
}
console.log(JSON.stringify(testWeighted()));
