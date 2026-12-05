// Node.js finite controls; no asymptotic proof or physical memory measurement.
console.log((function check(){
 const parity=x=>{let y=0;while(x){y^=1;x&=x-1}return y};
 const pop=x=>{let y=0;while(x){y++;x&=x-1}return y};
 const H=counts=>{let total=counts.reduce((a,b)=>a+b,0);return counts.reduce((a,b)=>b?a-b/total*Math.log2(b/total):a,0)};
 let rectangles=0,mono=0,caches=0,protocols=0,overlay=0;
 for(let d=1;d<=3;d++){let m=1<<d;for(let A=1;A<(1<<m);A++)for(let B=1;B<(1<<m);B++){let val=-1,ok=true;for(let x=0;x<m&&ok;x++)if(A>>x&1)for(let u=0;u<m;u++)if(B>>u&1){let p=parity(x&u);if(val<0)val=p;else if(val!==p){ok=false;break}}rectangles++;if(ok){mono++;if(pop(A)*pop(B)>m)throw Error("rectangle")}}}
 for(let C=0;C<65536;C++){let cnt=[0,0],row=[[[0,0,0,0],[0,0,0,0]],[[0,0,0,0],[0,0,0,0]]];for(let x=0;x<16;x++){let c=C>>x&1;cnt[c]++;for(let j=0;j<2;j++)row[c][j][x>>(2*j)&3]++}let h=0;for(let c=0;c<2;c++)for(let j=0;j<2;j++)h+=cnt[c]/16*H(row[c][j]);if(h+1e-9<4-H(cnt))throw Error("cache");caches++}
 let seed=0x9e3779b9;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 for(let t=0;t<1000;t++){const d=3,m=1<<d,sz=m*m,cf=Array.from({length:sz},()=>rnd(4));for(let j=0;j<2;j++)for(let c=0;c<4;c++){let xs=Array.from({length:sz},(_,i)=>i).filter(i=>cf[i]===c);if(!xs.length)continue;let us=Array.from({length:m},(_,i)=>i),leaves=[];const proj=x=>x>>(d*j)&(m-1);function rec(A,B){let p=parity(proj(A[0])&B[0]);if(A.every(x=>B.every(u=>parity(proj(x)&u)===p))){const size=new Set(A.map(proj)).size*B.length;if(size>m)throw Error("projected rectangle");leaves.push(A.length*B.length);return}let split=A.length>1&&(B.length===1||rnd(2)===0);let L=split?A:B;let k=1+rnd(L.length-1);if(split){rec(A.slice(0,k),B);rec(A.slice(k),B)}else{rec(A,B.slice(0,k));rec(A,B.slice(k))}}rec(xs,us);let counts=Array(m).fill(0);xs.forEach(x=>counts[proj(x)]++);if(H(leaves)+1e-9<H(counts))throw Error("transcript entropy");protocols++}}
 for(let R=0;R<16;R++)for(let x=0;x<16;x++){let old=false,newv=false;for(let a=0;a<2;a++){let v=true;for(let b=0;b<2;b++)v&&=!!(R>>(2*a+b)&1);old||=v;for(let j=0;j<2;j++)for(let u=0;u<4;u++){let z=true;for(let b=0;b<2;b++)for(let c=0;c<2;c++){let r=!!(R>>(2*a+b)&1)||c!==parity((x>>(2*j)&3)&u);z&&=r;if(!r&&(c!==parity((x>>(2*j)&3)&u)||(R>>(2*a+b)&1)))throw Error("false response")}newv||=z;overlay++}}if(old!==newv)throw Error("root")}
 return {rectangles,mono,caches,protocols,overlay,discrepancies:0}
})());
