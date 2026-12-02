const run = function run(){
let seed=9731;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function gen(n){for(;;){let a=[];for(let i=0;i<n;i++)for(let s=0;s<2;s++)for(let j=0;j<2;j++)a.push([i,s]);for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}let c=[];for(let i=0;i<a.length;i+=3)c.push(a.slice(i,i+3));if(c.every(r=>new Set(r.map(t=>t[0])).size===3))return c;}}
function normalize(c,n,x){let m=c.length,adj=Array.from({length:n},()=>[]),owner=c.map((r,j)=>{for(let [i,s] of r)adj[i].push(j);return r.find(([i,s])=>((x>>i)&1)===s)?.[0]??-1}),old=owner.map(i=>i>=0),augment=0;
for(;;){let cnt=Array(n).fill(0);for(let i of owner)if(i>=0)cnt[i]++;let root=cnt.indexOf(0);if(root<0)break;
let queue=[root],prev=Array(n).fill(-1),via=Array(n).fill(-1);prev[root]=root;let end=null;
for(let k=0;k<queue.length&&!end;k++){let v=queue[k];for(let j of adj[v]){let u=owner[j];if(u<0||cnt[u]===2){end=[v,j];break}if(prev[u]<0){prev[u]=v;via[u]=j;queue.push(u)}}}
if(!end)throw Error("Hall failure");
let [v,j]=end;for(;;){owner[j]=v;if(v===root)break;j=via[v];v=prev[v]}augment++;}
let signs=Array(n).fill(-1),cnt=Array(n).fill(0);for(let j=0;j<m;j++)if(owner[j]>=0){let i=owner[j],s=c[j].find(([v])=>v===i)[1];if(signs[i]>=0&&signs[i]!==s)throw Error("sign failure");signs[i]=s;cnt[i]++}if(cnt.some(v=>v<1||v>2))throw Error("use failure");
let cover=c.map(r=>r.some(([i,s])=>signs[i]===s));if(old.some((v,j)=>v&&!cover[j]))throw Error("lost clause");
let par=Array.from({length:m},(_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i])),edges=[];for(let i=0;i<n;i++){let a=adj[i].filter(j=>c[j].some(([v,s])=>v===i&&s===signs[i]));if(a.length!==2)throw Error("edge failure");edges.push(a);par[find(a[0])]=find(a[1]);}
let vc=Array(m).fill(0),ec=Array(m).fill(0);for(let j=0;j<m;j++)vc[find(j)]++;for(let [j] of edges)ec[find(j)]++;if(ec.some((v,j)=>v>vc[j]))throw Error("not pseudoforest");let trees=vc.filter((v,j)=>v>0&&ec[j]===v-1).length;if(trees!==m-n)throw Error("tree count");if(old.every(Boolean)&&cnt.filter(v=>v===2).length!==m-n)throw Error("double count");return {augment,sat:old.every(Boolean)};}
let formulas=0,assignments=0,sat=0,augmentations=0;for(let n of [3,6,9])for(let k=0;k<40;k++){let c=gen(n);formulas++;for(let x=0;x<2**n;x++){let a=normalize(c,n,x);assignments++;sat+=a.sat;augmentations+=a.augment}}
let allowed=new Set([17,18,20,24,3,12]),A=3,B=12,e=4;for(let f of [1,2,8])if(allowed.has(A^e^f))throw Error("exchange unexpectedly holds");
return {formulas,assignments,sat,augmentations,exchange_options:3,discrepancies:0};
};
console.log(JSON.stringify(run(), null, 2));
