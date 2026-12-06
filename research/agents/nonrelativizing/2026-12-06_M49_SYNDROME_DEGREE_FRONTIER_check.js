// M49-SDCODE finite checker; node file.js
const assert = (b,msg)=>{if(!b)throw Error(msg);};
const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c;};
const dim=(r,t)=>Array.from({length:1<<r},(_,x)=>x).filter(x=>pop(x)<=t).length;
const syndrome=(z,r)=>{let s=0;for(let a=1;a<1<<r;a++)if(z&(1n<<BigInt(a-1)))s^=a;return s;};
const wt=z=>{let c=0;for(;z;z&=z-1n)c++;return c;};
const one=a=>a?1n<<BigInt(a-1):0n;
function deg(values,r){let a=values.slice();for(let i=0;i<r;i++)for(let x=0;x<1<<r;x++)if(x&(1<<i))a[x]^=a[x^(1<<i)];return Math.max(0,...a.map((v,x)=>v?pop(x):0));}
let counts={interpolation:0,affine:0,sampled:0,block:0,orientation:0,cover:0,x3c:0};
for(let r=1;r<=6;r++)for(let d=1;d<=r;d++){
 let vals=Array.from({length:1<<r},(_,x)=>{let z=0n;for(let a=x;;a=(a-1)&x){if(pop(a)<=d){for(let b=a;;b=(b-1)&a){z^=one(b);if(!b)break;}}if(!a)break;}return z;});
 assert(deg(vals,r)<=d,'degree');let c=0;
 for(let x=0;x<1<<r;x++){assert(syndrome(vals[x],r)===x,'interpolation feasible');if(vals[x]===one(x))c++;counts.interpolation++;}
 assert(c===dim(r,d),'sharp exact accuracy');
 for(let k=1;k<=r;k++){let c=vals.filter((z,x)=>x===0?z===0n:wt(z)<=k).length;assert(c<=dim(r,Math.min(r,k*d)),'coverage');}
}
for(let code=0;code<512;code++){
 let v=Array.from({length:4},(_,x)=>{let z=0n;for(let a=0;a<3;a++){let q=(code>>(3*a))&7;let bit=(q&1)^((q>>1&1)&(x&1))^((q>>2&1)&(x>>1&1));if(bit)z|=1n<<BigInt(a);}return z;});
 for(let k=1;k<=2;k++){let c=v.filter((z,x)=>syndrome(z,2)===x&&(x?wt(z)<=k:z===0n)).length;assert(c<=dim(2,k),'affine cap');counts.affine++;}
}
let seed=17;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
for(let r=2;r<=5;r++)for(let d=1;d<=r;d++)for(let rep=0;rep<100;rep++){
 let coeff=Array.from({length:1<<r},(_,x)=>{if(pop(x)>d)return 0n;let z=0n;for(let a=1;a<1<<r;a++)if((rnd()>>>20)&1)z^=one(a);return z;});
 let v=coeff.slice();for(let i=0;i<r;i++)for(let x=0;x<1<<r;x++)if(x&(1<<i))v[x]^=v[x^(1<<i)];
 for(let k=1;k<=r;k++){let c=v.filter((z,x)=>syndrome(z,r)===x&&(x?wt(z)<=k:z===0n)).length;assert(c<=dim(r,Math.min(r,k*d)),'sample cap');counts.sampled++;}
}
for(let r=1;r<=8;r++)for(let d=1;d<=r;d++){
 let k=Math.ceil(r/d), vals=Array.from({length:1<<r},(_,x)=>{let z=0n;for(let j=0;j<r;j+=d){let a=x&(((1<<Math.min(d,r-j))-1)<<j);z^=one(a);}return z;});
 assert(deg(vals,r)<=d,'block degree');for(let x=0;x<1<<r;x++){assert(syndrome(vals[x],r)===x&&wt(vals[x])<=k,'block coverage');counts.block++;}
}
for(let r=1;r<=3;r++)for(let Y=0;Y<1<<((1<<r)-1);Y++)for(let x=1;x<1<<r;x++){
 const label=(Y>>(x-1))&1;const col=i=>i===label?x:0;
 assert(col(label)===x&&col(1-label)===0&&(col(0)^col(1))===x,'orientation bypass');counts.orientation++;
}
for(let mask=0;mask<128;mask++)for(let k=1;k<=3;k++){
 let u=pop(mask), reach=new Set([0]);for(let sub=mask;sub;sub=(sub-1)&mask)if(pop(sub)<=k)reach.add(syndrome(BigInt(sub),3));
 assert(reach.size<=dim(u,Math.min(u,k)),'support count');counts.cover++;
}
const triples=Array.from({length:64},(_,x)=>x).filter(x=>pop(x)===3);
for(let trial=0;trial<256;trial++){let ts=triples.filter(()=>rnd()%5===0), cols=[...ts,...Array.from({length:6},(_,i)=>1<<i),0];
 let cover=ts.some((a,i)=>ts.some((b,j)=>i!==j&&(a&b)===0&&(a|b)===63));
 let feasible=cols.some(a=>a===63)||cols.some((a,i)=>cols.some((b,j)=>i!==j&&(a^b)===63));
 assert(cover===feasible,'X3C reduction');counts.x3c++;
}
console.log(JSON.stringify(counts));