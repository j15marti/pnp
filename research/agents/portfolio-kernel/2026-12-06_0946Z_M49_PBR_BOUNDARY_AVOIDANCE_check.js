function checkAvoid(){
 let seed=19;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 function pop(x){let c=0;while(x){x&=x-1;c++}return c}
 function avoid(n,bank){let mask=0,x=0;function mass(m,v){let s=0n;for(let [b,t] of bank){if(((v^t)&b&m)!==0)continue;s+=1n<<BigInt(n-pop(b&~m))}return s}
 if(mass(0,0)>=(1n<<BigInt(n)))throw Error("bad promise");
 for(let i=0;i<n;i++){let m=mask|(1<<i);let z=mass(m,x),o=mass(m,x|(1<<i));if(o<z)x|=1<<i;mask=m}
 if(bank.some(([b,t])=>((x^t)&b)===0))throw Error("not avoided");return x}
 let trials=0;
 for(let n=3;n<=16;n++){let k=Math.ceil(n/2);for(let j=0;j<300;j++){let bank=[],r=1+rnd()%Math.min(150,(1<<k)-1);for(let i=0;i<r;i++){let b=0;while(pop(b)<k)b|=1<<(rnd()%n);let t=rnd()&b;bank.push([b,t])}avoid(n,bank);trials++}}
 return {trials}
}
console.log(JSON.stringify(checkAvoid()));
