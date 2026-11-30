function checks(){
let capChecks=0,partitions=0,dpEdges=0,profiles=0,lip=0;
const assert=(x)=>{if(!x)throw Error("failed")};
function brute(e,h){const T=e.length+1, memo=new Map();function f(i,j,k){const key=[i,j,k].join();if(memo.has(key))return memo.get(key);let best=j-i;if(k){for(let mask=1;mask<2**(j-i-1);mask++){let prev=i,sum=0,mx=0;for(let p=i+1;p<j;p++)if(mask&(1<<(p-i-1))){sum+=e[p-1];mx=Math.max(mx,f(prev,p,k-1));prev=p;}mx=Math.max(mx,f(prev,j,k-1));best=Math.min(best,sum+mx);partitions++;}}memo.set(key,best);return best;}return f(0,T,h);}
function dp(e,h){let T=e.length+1;let d=Array.from({length:T+1},(_,i)=>Array.from({length:T+1},(_,j)=>Math.max(0,j-i)));for(let k=1;k<=h;k++){let r=d.map(a=>a.slice());for(let i=0;i<T;i++)for(let j=i+1;j<=T;j++){let bs=new Set();for(let u=i;u<j;u++)for(let v=u+1;v<=j;v++)bs.add(d[u][v]);for(let b of bs){let dist=Array(j+1).fill(Infinity);dist[i]=0;for(let v=i+1;v<=j;v++)for(let u=i;u<v;u++){dpEdges++;if(d[u][v]<=b)dist[v]=Math.min(dist[v],dist[u]+(v===j?0:e[v-1]));}r[i][j]=Math.min(r[i][j],b+dist[j]);}}d=r;}return d[0][T];}
function capacity(B,s,h){let a=Array.from({length:B+1},(_,i)=>i);for(let k=1;k<=h;k++){let r=a.slice();for(let b=0;b<=B;b++)for(let q=1;s*(q-1)<=b;q++){capChecks++;r[b]=Math.max(r[b],q*a[b-s*(q-1)]);}a=r;}return a[B];}
for(let T=1;T<=7;T++)for(let word=0;word<3**(T-1);word++){let e=Array.from({length:T-1},(_,i)=>1+Math.floor(word/3**i)%3);for(let h=0;h<=2;h++){let k=dp(e,h);assert(k===brute(e,h));profiles++;if(e.length){let p=e.slice();p[0]++;let v=dp(p,h);assert(k<=v&&v<=k+1);lip++;}if(e.every(x=>x===e[0])&&e.length){let s=e[0];assert(capacity(k,s,h)>=T&&capacity(k-1,s,h)<T);assert(T*(h+1)**(h+1)*s**h<=(k+h*s)**(h+1));}}}
let table=[];for(let T of [64,256,1024,4096,16384]){let s=4, row={T,s};for(let h of [0,1,2,3]){let lo=0,hi=T;while(hi-lo>1){let b=Math.floor((lo+hi)/2);if(capacity(b,s,h)>=T)hi=b;else lo=b;}row["h"+h]=hi;}table.push(row);}
let pulses=[];for(let p of [4,8,16,32,64,128]){let T=p*p;let sum=0;for(let t=1;t<T;t++)sum+=1+Math.min(t%p,p-t%p);pulses.push({p,T,profileSum:sum,oneLayerUpper:2*p-1});}
return {profiles,partitions,dpEdges,lip,capChecks,table,pulses};
}
console.log(JSON.stringify(checks(),null,2));
