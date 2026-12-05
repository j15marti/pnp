// ABI-SOI-OMC: constructive low-AND counterstrategy checker.
function checkCounterstrategy(){
 let state=123456789>>>0;
 function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
 function parity(x){let z=0;while(x){z^=1;x&=x-1}return z}
 function ok(b,m){if(!b)throw Error(m)}
 function evalCircuit(k,gates,out,x){let vals=(x<<1)|1;for(let i=0;i<gates.length;i++){let [u,v]=gates[i];vals|=(parity(u&vals)&parity(v&vals))<<(k+1+i)}return parity(out&vals)}
 function witness(k,gates,out,a){
   const forms=[1,...Array.from({length:k},(_,j)=>1<<(j+1))],rows=[];
   function expand(mask){let z=0;for(let j=0;j<forms.length;j++)if(mask&(1<<j))z^=forms[j];return z}
   let packed=(a<<1)|1;
   for(let [u,v] of gates){let A=expand(u),B=expand(v),b=parity(A&packed);rows.push(A>>1);forms.push(b?B:0)}
   let F=expand(out);if(!parity(F&packed))return a;
   rows.push(F>>1);
   let piv=Array(k).fill(0);
   for(let r of rows){while(r){let j=31-Math.clz32(r);if(piv[j])r^=piv[j];else{piv[j]=r;break}}}
   let j=piv.findIndex(x=>!x);ok(j>=0,"no free coordinate");
   let h=1<<j;
   for(let i=0;i<k;i++)if(piv[i]&&parity(piv[i]&h))h^=1<<i;
   ok(h!==0&&rows.every(r=>!parity(r&h)),"nullspace");
   return a^h;
 }
 let tests=0,atTarget=0,away=0;
 for(let k=2;k<=12;k++)for(let run=0;run<600;run++){
   let g=rnd(k-1),a=rnd(1<<k),gates=[];
   for(let i=0;i<g;i++){let cap=1<<(k+1+i);gates.push([rnd(cap),rnd(cap)])}
   let out=rnd(1<<(k+1+g));
   let x=witness(k,gates,out,a);
   ok(evalCircuit(k,gates,out,x)!==+(x===a),"wrong mismatch");
   if(x===a)atTarget++;else away++;
   tests++;
 }
 return {tests,atTarget,away};
}
console.log(JSON.stringify(checkCounterstrategy(),null,2));
