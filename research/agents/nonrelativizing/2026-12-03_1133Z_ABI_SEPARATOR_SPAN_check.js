function check(){
let seed=20261203;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function add(B,v){B=B.slice();for(let j=B.length-1;j>=0;j--)if(B[j]&&((v>>>j)&1))v^=B[j];if(!v)return B;let p=31-Math.clz32(v);for(let j=0;j<B.length;j++)if((B[j]>>>p)&1)B[j]^=v;B[p]=v;return B}
let games=0,states=0,merges=0,leafChecks=0,allInterleaved=0;
for(let trial=0;trial<2500;trial++){
 let s=1+rnd(3),g=1+rnd(3),n=s,priv=[],factors=[];
 for(let j=0;j<g;j++){let w=rnd(3),p=0;for(let i=0;i<w;i++)p|=1<<n++;priv.push(p)}
 let sm=(1<<s)-1,D=1<<s;
 for(let j=0;j<g;j++){let allowed=sm|priv[j],f=[];for(let m=allowed;;m=(m-1)&allowed){if(rnd(5)==0)f.push(m);if(!m)break}factors.push(f)}
 let order=shuffle(Array.from({length:n},(_,i)=>i)),ex=order.map(()=>rnd(2)),last=priv.map(p=>order.reduce((a,v,i)=>(p>>v)&1?i:a,-1));
 if(order.some((v,i)=>v<s&&i>0&&i<n-1))allInterleaved++;
 function row(j,bits){let r=0;for(let m of factors[j])if(((m&~sm)&bits)==(m&~sm))r^=1<<(m&sm);return r}
 function finish(B,bits){let feat=0;for(let m=0;m<D;m++)if((m&bits)==m)feat|=1<<m;return B.every(v=>!parity(v&feat))}
 function raw(bits){return factors.every(f=>!f.reduce((a,m)=>a^Number((m&bits)==m),0))}
 function combine(i,a,b){return ex[i]?a||b:a&&b}
 function brute(i,bits){if(i==n)return raw(bits);let a=brute(i+1,bits),b=brute(i+1,bits|(1<<order[i]));return combine(i,a,b)}
 let memo=Array.from({length:n+1},()=>new Map()),B=Array(D).fill(0);
 for(let j=0;j<g;j++)if(last[j]<0)B=add(B,row(j,0));
 function dp(i,bits,B){let key=bits+":"+B.join(",");if(memo[i].has(key)){merges++;return memo[i].get(key)}states++;let val;
 if(i==n){val=finish(B,bits);leafChecks++}else{
 let results=[];for(let v=0;v<2;v++){let next=bits|(v<<order[i]),R=B;for(let j=0;j<g;j++)if(last[j]==i){R=add(R,row(j,next));next&=~priv[j]}results.push(dp(i+1,next,R))}val=combine(i,...results)
 }memo[i].set(key,val);return val}
 if(dp(0,0,B)!==brute(0,0))throw Error("game "+trial);games++;
}
let graphs=[];for(let b=1;b<=3;b++){let supports=new Set;for(let X=0;X<2**(b*b);X++){let pts=[];for(let y=0;y<2**b;y++){let z=0;for(let i=0;i<b;i++)z|=parity((X>>(i*b))&y)<<i;pts.push(y+(z<<b))}supports.add(pts.join(","))}if(supports.size!==2**(b*b))throw Error("graph");graphs.push([b,supports.size])}
return {games,states,merges,leafChecks,allInterleaved,graphs,discrepancies:0}
}
console.log(JSON.stringify(check(),null,2));
