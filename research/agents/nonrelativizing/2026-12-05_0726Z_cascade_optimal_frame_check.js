function checkRanks(){
let cases=0,frames=0,checks=0;
function ok(v){checks++;if(!v)throw Error("check "+checks)}
function perms(a){if(a.length===0)return [[]];return a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));}
function decode(i,K){return Array.from({length:K},()=>{let v=i%K;i=Math.floor(i/K);return v;})}
function test(K,fs,ps){
let R=Array(K).fill(0),P=Array.from({length:K},(_,i)=>i),Rs=[R];
for(const f of fs){
let bins=Array.from({length:K},()=>[]);
for(let x=0;x<K;x++)bins[f[x]].push(x);
let nextP=Array(K).fill(-1),nextR=Array(K).fill(0);
for(let y=0;y<K;y++){let a=bins[y].sort((x,z)=>R[z]-R[x]||x-z);if(a.length){nextP[y]=P[a[0]];nextR[y]=Math.max(R[a[0]],a.length>1?R[a[1]]+1:0);}}
let unused=P.filter(l=>!nextP.includes(l));for(let y=0;y<K;y++)if(nextP[y]<0)nextP[y]=unused.shift();
let computed=Array(K).fill(0);for(let x=0;x<K;x++)computed[f[x]]=Math.max(computed[f[x]],R[x]+ +(P[x]!==nextP[f[x]]));ok(computed.every((v,j)=>v===nextR[j]));R=nextR;P=nextP;Rs.push(R);
}
let optimum=Math.max(...Rs.flat()),best=Infinity;
function brute(t,P,R,m){if(t===fs.length){best=Math.min(best,m);frames++;return;}
for(const Q of ps){let nr=Array(K).fill(0);for(let x=0;x<K;x++){let y=fs[t][x];nr[y]=Math.max(nr[y],R[x]+ +(P[x]!==Q[y]));}ok(nr.every((v,j)=>v>=Rs[t+1][j]));brute(t+1,Q,nr,Math.max(m,...nr));}}
brute(0,Array.from({length:K},(_,i)=>i),Array(K).fill(0),0);
ok(best===optimum);cases++;
}
for(const [K,H] of [[2,4],[3,2]]){let M=K**K,ps=perms(Array.from({length:K},(_,i)=>i));for(let a=0;a<M**H;a++){let x=a,fs=[];for(let t=0;t<H;t++){fs.push(decode(x%M,K));x=Math.floor(x/M);}test(K,fs,ps);}}
return {cases,frames,checks};
}
console.log(JSON.stringify(checkRanks()));
