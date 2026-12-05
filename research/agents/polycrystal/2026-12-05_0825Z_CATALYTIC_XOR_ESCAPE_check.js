function test(){
 let seed=0x3d915d77;
 function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
 let cases=0,restores=0,outputChecks=0;
 for(let tr=0;tr<180;tr++){
   const n=2+rand(7),g=2+rand(20),p=[];
   for(let j=0;j<g;j++)p.push([rand(n+j),rand(n+j)]);
   const x=Array.from({length:n},()=>rand(2)),u=Array.from({length:g},()=>rand(2));
   const ordinary=x.slice();for(const [a,b] of p)ordinary.push(ordinary[a]^ordinary[b]);
   const state=u.slice();
   function pass(input){
     function value(i){return i<n?input[i]:state[i-n];}
     function toggle(j){const [a,b]=p[j];state[j]^=value(a)^value(b);}
     for(let j=0;j<g;j++)toggle(j);
     const out=state.slice();
     for(let j=g-1;j>=0;j--)toggle(j);
     if(state.some((v,j)=>v!==u[j]))throw Error("restoration");restores++;
     return out;
   }
   const a=pass(x),b=pass(Array(n).fill(0));
   for(let j=0;j<g;j++){if((a[j]^b[j])!==ordinary[n+j])throw Error("output");outputChecks++;}
   cases++;
 }
 return {cases,restores,outputChecks,failures:0};
}
console.log(JSON.stringify(test()));
