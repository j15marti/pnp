const audit = function audit(){
 let seed=20261130;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};const bits=n=>{let x=0n;for(let j=0;j<n;j++)if((rng()>>>27)&1)x|=1n<<BigInt(j);return x};const wt=x=>{let n=0;while(x){x&=x-1n;n++}return n};const rank=xs=>{let B=new Map();for(let x of xs){while(x){let j=x.toString(2).length-1;if(B.has(j))x^=B.get(j);else{B.set(j,x);break}}}return B.size};let cases=0,checks=0;
 for(let b of [8,16,32,64,128])for(let g of [1,2,4,8])if(g<b)for(let trial=0;trial<12;trial++){
  let ones=(1n<<BigInt(b))-1n,U=[ones,...Array.from({length:g-1},()=>bits(b))],R=[],sum=0n;
  for(let j=0;j<b-1;j++){let x=0n;for(let u of U)if((rng()>>>29)&1)x^=u;R.push(x);sum^=x}R.push(sum^ones);
  let C=[],prev=bits(b),last=prev;for(let j=0;j<b;j++){prev^=R[j]^(1n<<BigInt(j));C.push(prev)}if(prev!==last)throw Error("cycle");
  const r=rank(R),nnz=C.reduce((a,x)=>a+wt(x),0);for(let h=1;h<=Math.floor(b/(r+1));h++){let k=Math.floor(b/h);if(2*nnz<h*h*(k-r))throw Error("floor");for(let a=0;a<h;a++){let total=0;for(let j=0;j<k;j++)total+=wt(C[(a+j*h+b-1)%b]^C[(a+(j+1)*h+b-1)%b]);if(total<h*(k-r))throw Error("slice");checks++}}cases++;
 }return {cases,checks};
};
console.log(JSON.stringify(audit()));
