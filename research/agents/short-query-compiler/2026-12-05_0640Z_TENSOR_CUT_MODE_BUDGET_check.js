let seed=20261204;
const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
const basis=xs=>{const b=[];for(let x of xs){for(const y of b)x=Math.min(x,x^y);if(x){b.push(x);b.sort((a,b)=>b-a)}}return b};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
let trees=0,spanChecks=0,counts=0,triChecks=0,tightChecks=0;
for(let j=0;j<1500;j++){
 const d=1+rand(4),e=1+rand(4);
 const A=Array.from({length:rand(5)},()=>rand(1<<d)),B=Array.from({length:rand(5)},()=>rand(1<<e));
 const T=Array.from({length:rand(5)},()=>Array.from({length:d},()=>rand(1<<e)));
 const ev=(a,b,t)=>{let v=0;for(let i=0;i<d;i++)if((a>>i)&1)v^=t[i];return parity(v&b)};
 if(A.some(a=>B.some(b=>T.some(t=>ev(a,b,t))))!==basis(A).some(a=>basis(B).some(b=>T.some(t=>ev(a,b,t)))))throw Error("tree");
 trees++;
 for(const xs of [A,B]){let W=[],calls=0,succ=0;for(let i=0;i<xs.length;i+=2){const block=xs.slice(i,i+2);while(true){calls++;const x=block.find(x=>basis([...W,x]).length>W.length);if(x===undefined)break;W=basis([...W,x]);succ++}}if(W.length!==basis(xs).length||calls>Math.ceil(xs.length/2)+succ)throw Error("rank");spanChecks++;counts+=calls}
}
for(let m=1;m<=6;m++){const N=1<<m;for(let k=0;k<=m;k++){const z=1<<k,mask=(1<<(m-k))-1;for(let a=0;a<N;a++)for(let b=0;b<N;b++){const mode=a>>(m-k);const valid=mode<z&&((mode<<(m-k))&b)===0&&((a&mask)&(b&mask))===0;if(valid!==((a&b)===0))throw Error("tight");tightChecks++}}
 for(let j=0;j<80;j++){let rows=[];let diag=0;for(let a=0;a<N;a++){let r=0n;for(let b=0;b<N;b++)if((a&b)===a&&rand(7)<3){r|=1n<<BigInt(b);if(a===b)diag++}rows.push(r)}let piv=[];for(let r of rows){for(const s of piv)if((r^s)<r)r^=s;if(r){piv.push(r);piv.sort((a,b)=>a>b?-1:1)}}if(piv.length<diag)throw Error("triangle");triChecks++}}
console.log({trees,spanChecks,counts,triChecks,tightChecks,failures:0});
