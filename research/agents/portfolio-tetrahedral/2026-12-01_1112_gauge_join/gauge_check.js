function gaugeTests(){
 let cases=0,failedIndependent=0;
 const Q=(n,q,S,pin=null)=>{function f(i,x){if(i===n)return S.has(x);if(i===0&&pin!==null)return f(1,pin);const a=f(i+1,x),b=f(i+1,x|(1<<i));return ((q>>i)&1)?a&&b:a||b}return f(0,0)};
 for(let n=1;n<=4;n++){const all=(1<<n)-1;for(let r=0;r<2**(2**(n-1));r++){const S=new Set();for(let i=0;i<2**(n-1);i++)if((r>>i)&1){S.add(i);S.add(i^all)}for(let q=0;q<2**n;q++){const x=Q(n,q,S);if(x!==Q(n,q,S,0)||x!==Q(n,q,S,1))throw Error("gauge");cases++}}}
 // Explicit hidden observation mismatch: no-peek existential must use one common bit.
 const equal=(x,y)=>x===y;
 const observed=[0,1].every(x=>[0,1].some(y=>equal(x,y)));
 const hidden=[0,1].some(y=>[0,1].every(x=>equal(x,y)));
 const bothPins=equal(0,0);
 if(!observed||hidden||!bothPins)throw Error("hidden mismatch");
 // Three independent factors each excludes a pair of equal bits in the odd cycle.
 const triple=[(x,y,z)=>x!==y,(x,y,z)=>y!==z,(x,y,z)=>z!==x];
 const deals=Array.from({length:8},(_,w)=>[w&1,(w>>1)&1,(w>>2)&1]);
 const joint=deals.some(a=>triple.every(f=>f(...a)));
 const pairs=[0,1,2].every(i=>deals.some(a=>triple.every((f,j)=>i===j||f(...a))));
 if(joint||!pairs)throw Error("cycle");
 return {cases,observed,hidden,bothPins,joint,pairs};
}
console.log(JSON.stringify(gaugeTests()));
