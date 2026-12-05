function check(){
 const wt=v=>{let n=0;for(;v;v&=v-1)n++;return n};
 const evaluate=(p,v)=>p.reduce((a,m)=>a^+((v&m)===m),0);
 let assertions=0, cases=0, seed=4121;
 const next=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 for(let t=0;t<6000;t++){
  const M=6, h=next()&63;
  const polynomials=[];
  for(let j=0;j<1+((next()>>>8)%3);j++){
   const d=1+((next()>>>12)%3);
   const p=Array.from({length:64},(_,i)=>i).filter(i=>wt(i)<=d&&((next()>>>22)&1));
   polynomials.push(p);
  }
  const ds=polynomials.map(p=>Math.max(0,...p.map(wt)));
  const bound=ds.reduce((a,b)=>a+b,0);
  let witness=-1;
  for(let v=0;v<64;v++)if(wt(v)<=bound&&polynomials.every(p=>evaluate(p,v)===evaluate(p,h))){witness=v;break}
  assertions++;if(witness<0)throw Error("no sparse solution");
  for(const p of polynomials){assertions++;if(evaluate(p,witness)!==evaluate(p,h))throw Error("reply mismatch")}
  cases++;
 }
 return {cases,assertions}
}
console.log(check());
