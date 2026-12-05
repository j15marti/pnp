function check() {
let cases=0,transitions=0,paths=0,checks=0,maxJ=0;
function ok(v){checks++;if(!v)throw Error("assertion "+checks)}
function test(K,fs){
const H=fs.length;let W=Array(K).fill(1),P=Array.from({length:K},(_,i)=>i),weights=[W],frames=[P];
for(const f of fs){
let winner=Array(K).fill(-1),nextW=Array(K).fill(1);
for(let x=0;x<K;x++){let y=f[x];nextW[y]+=W[x];if(winner[y]<0||W[x]>W[winner[y]])winner[y]=x;}
let nextP=winner.map(x=>x<0?-1:P[x]);let unused=P.filter(l=>!nextP.includes(l)).sort((a,b)=>a-b);
for(let y=0;y<K;y++)if(nextP[y]<0)nextP[y]=unused.shift();
ok(new Set(nextP).size===K);ok(nextW.reduce((a,b)=>a+b,0)===K*(frames.length+1));
let changes=0;
for(let x=0;x<K;x++){let moved=P[x]!==nextP[f[x]];changes+=+moved;ok(nextW[f[x]]>=W[x]*(moved?2:1));}
ok(changes===K-new Set(f).size);transitions++;
W=nextW;P=nextP;weights.push(W);frames.push(P);
}
for(let a=0;a<=H;a++)for(let s=0;s<K;s++){let x=s,J=0;for(let t=a;t<H;t++){let y=fs[t][x];J+=+(frames[t][x]!==frames[t+1][y]);x=y;}ok(2**J*weights[a][s]<=weights[H][x]);ok(J<=Math.floor(Math.log2(K*(H+1))));paths++;maxJ=Math.max(maxJ,J);}
cases++;
}
function decode(i,K){return Array.from({length:K},()=>{let v=i%K;i=Math.floor(i/K);return v;})}
for(const [K,H] of [[2,4],[3,2],[4,2]]){let M=K**K;for(let a=0;a<M**H;a++){let x=a,fs=[];for(let t=0;t<H;t++){fs.push(decode(x%M,K));x=Math.floor(x/M);}test(K,fs)}}
let seed=1432;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
for(let i=0;i<3000;i++){let K=2+rnd(15),H=1+rnd(30);test(K,Array.from({length:H},()=>Array.from({length:K},()=>rnd(K))))}
for(let d=1;d<=8;d++){let K=2**d;test(K,Array.from({length:d},(_,t)=>Array.from({length:K},(_,x)=>x&~(1<<t))))}
return {cases,transitions,paths,checks,maxJ};
}
console.log(JSON.stringify(check()));
