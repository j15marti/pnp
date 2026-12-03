/* Reproducible finite checks. Run with node. */
function check() {
 let state=123456789;function rng(n){state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
 function pop(x){let n=0;while(x){x&=x-1;n++}return n}
 function degree(f,w){let a=f.slice();for(let i=0;i<w;i++)for(let x=0;x<a.length;x++)if(x&(1<<i))a[x]^=a[x^(1<<i)];let d=0;for(let x=0;x<a.length;x++)if(a[x])d=Math.max(d,pop(x));return d}
 function parity(x){return pop(x)&1}
 function assert(b){if(!b)throw Error("failed")}
 let cases=0,fibers=0,intersections=0,density=0,errors=0,conditioned=0;
 for(let w=1;w<=7;w++)for(let rep=0;rep<160;rep++){
   const L=1<<w, target=L-1, R=1+rng(7), B=1+rng(3),d=1+rng(3);
   let accept=[], Ds=[], Fs=[];
   for(let r=0;r<R;r++){
     let queries=Array.from({length:(1<<B)-1},()=>{let terms=[];for(let u=0;u<L;u++)if(pop(u)<=d && rng(3)===0)terms.push(u);return terms});
     let leaves=Array.from({length:1<<B},()=>rng(2));
     function run(x){let i=0;for(let j=0;j<B;j++){let b=0;for(let u of queries[i])b^=Number((x&u)===u);i=2*i+1+b}return i-((1<<B)-1)}
     let t=run(target);let f=Array.from({length:L},(_,x)=>Number(run(x)===t));
     let deg=degree(f,w), size=f.reduce((a,b)=>a+b,0);
     assert(deg<=B*d && size>=2**(w-deg));fibers++;density++;
     if(leaves[t]){Ds.push(deg);Fs.push(f)}
     accept.push(Array.from({length:L},(_,x)=>leaves[run(x)]))
   }
   let max=0, sum=0;for(let x=0;x<target;x++){let n=accept.reduce((a,b)=>a+b[x],0);max=Math.max(max,n);sum+=n}
   for(let sub=1;sub<(1<<Ds.length);sub++){let total=0;let z=0;for(let r=0;r<Ds.length;r++)if(sub&(1<<r))total+=Ds[r];for(let x=0;x<target;x++)if(Fs.every((f,r)=>!(sub&(1<<r))||f[x]))z++;if(total<w)assert(z>0 && max>=pop(sub));intersections++}
   assert(sum>=Ds.reduce((a,D)=>a+2**(w-D)-1,0));
   let sorted=Ds.slice().sort((a,b)=>a-b);let q=Math.min(Ds.length,max+1);if(Ds.length>max)assert(sorted.slice(0,q).reduce((a,b)=>a+b,0)>=w);errors++;cases++;
 }
 for(let w=1;w<=6;w++){let L=1<<w;for(let t=1;t<L;t++){let pivot=t&-t;for(let x=0;x<L;x++){let good=0;for(let v=0;v<L;v++){let u=v^((parity(v&t)^1)?pivot:0);assert(parity(u&t)===1);good+=parity(u&x);conditioned++}assert(good===(x===t?L:x===0?0:L/2))}}}
 return {cases,fibers,density,intersections,errors,conditioned};
}
console.log(JSON.stringify(check()));
