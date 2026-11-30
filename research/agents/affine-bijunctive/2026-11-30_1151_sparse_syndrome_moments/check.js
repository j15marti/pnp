function run(){
const A=(v,m)=>{if(!v)throw Error(m)};
const C=(n,k)=>{if(k<0||k>n)return 0n;let p=1n;for(let i=1;i<=k;i++)p=p*BigInt(n-i+1)/BigInt(i);return p};
let stats={ge:0,subsets:0,left:0,right:0,momentChecks:0,intervalChecks:0,exactChecks:0,referenceWords:0};
function choose(a,k,fn){function rec(i,s){if(s.length===k){fn(s);return}for(let z=i;z<=a.length-k+s.length;z++){s.push(a[z]);rec(z+1,s);s.pop()}}rec(0,[])}
function raw(F,n,guard,forced,t){
 const m=F.length,pins=new Map(guard);
 for(const i of forced)for(const l of F[i]){let a=Math.abs(l),b=+(l<0);if(pins.has(a)&&pins.get(a)!==b)return 0n;pins.set(a,b)}
 if(t<forced.length||t>m)return 0n;
 let basis=new Map(),deps=[],offset=0n;
 for(let i=0;i<m;i++){
 let v=0n,b=1,p=1n<<BigInt(i);
 for(const l of F[i]){const a=Math.abs(l);b^=+(l<0);if(pins.has(a))b^=pins.get(a);else v^=1n<<BigInt(a-1)}
 if(b)offset|=p;
 while(v){let k=v.toString(2).length-1;if(!basis.has(k)){basis.set(k,[v,p]);break}const [w,q]=basis.get(k);v^=w;p^=q}if(!v)deps.push(p);
 }
 stats.ge++;
 let col=Array(m).fill(0n),target=0n;
 for(let i=0;i<deps.length;i++){const d=deps[i],z=1n<<BigInt(i);let parity=0;for(let j=0;j<m;j++)if((d>>BigInt(j))&1n){col[j]|=z;parity^=Number((offset>>BigInt(j))&1n)}if(parity)target|=z}
 const blocked=new Set(forced);for(const i of forced)target^=col[i];
 const avail=Array.from({length:m},(_,i)=>i).filter(i=>!blocked.has(i)), k=t-forced.length, a=Math.floor(k/2),b=k-a;
 let buckets=new Map(),count=0n;
 choose(avail,a,s=>{let z=0n;for(let i of s)z^=col[i];let l=buckets.get(z);if(!l){l=[];buckets.set(z,l)}l.push(s.length?s[s.length-1]:-1);stats.left++});
 for(let l of buckets.values())l.sort((a,b)=>a-b);
 choose(avail,b,s=>{let z=target;for(let i of s)z^=col[i];let l=buckets.get(z);stats.right++;if(!l)return;let first=s.length?s[0]:m,lo=0,hi=l.length;while(lo<hi){let mid=(lo+hi)>>1;if(l[mid]<first)lo=mid+1;else hi=mid}count+=BigInt(lo)});
 return count*(1n<<BigInt(n-pins.size-basis.size));
}
function moment(F,n,g,t,j){let v=0n;choose(F.map((_,i)=>i),j,s=>{stats.subsets++;v+=raw(F,n,g,s,t)});return v}
function hist(F,n,g){let H=Array.from({length:F.length+1},()=>Array(F.length+1).fill(0n));for(let x=0;x<2**n;x++){if(g.some(([i,b])=>((x>>(i-1))&1)!==b))continue;stats.referenceWords++;let e=0,t=0;for(let c of F){let k=c.reduce((s,l)=>s+(((x>>(Math.abs(l)-1))&1) ^ +(l<0)),0);e+=+(k===0);t+=+(k%2===0)}H[t][e]++}return H}
function valid(F,n){let d=Array.from({length:n+1},()=>[0,0]),s=new Set();for(let c of F){A(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join();A(!s.has(k),"unique");s.add(k);for(let l of c)d[Math.abs(l)][+(l<0)]++}A(d.slice(1).every(a=>a[0]===2&&a[1]===2),"balance")}
let seed=213413;function rand(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k}
function random(n){for(;;){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let j=a.length-1;j>0;j--){let k=rand(j+1);[a[j],a[k]]=[a[k],a[j]]}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));try{valid(F,n);return F}catch{}}}
function twin(yes){let F=[],n=3;let ports=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]];ports.forEach(([p,q,r],j)=>{let a=++n,b=++n,c=++n;F.push(...(j<3?[[p,-a,b],[q,-b,c],[r,a,-c],[a,b,c],[-a,-b,-c]]:yes?[[p,a,-b],[q,-b,-c],[r,a,c],[-a,b,c],[-a,b,-c]]:[[p,-a,b],[q,-b,-c],[r,a,c],[a,b,-c],[-a,-b,c]]))});valid(F,n);return F}
function ring(n){let F=[];for(let i=0;i<n;i++)F.push([-(i+1),(i+1)%n+1,(i+2)%n+1]);for(let i=0;i<n;i+=9)for(let j=0;j<3;j++)F.push([-(i+j+1),-(i+j+4),-(i+j+7)]);valid(F,n);return F}
let rows=[];function check(F,n,name,g,ts,J){let H=hist(F,n,g);let row={name,n,m:F.length,N:8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length,guard:g,sat:H.reduce((s,h)=>s+h[0],0n).toString(),cells:[]};for(let t of ts){let Ms=[],S=0n;for(let j=0;j<=Math.min(J,t);j++){let M=moment(F,n,g,t,j),R=H[t].reduce((s,z,e)=>s+z*C(e,j),0n);A(M===R,"moment "+name+" "+t+" "+j);stats.momentChecks++;Ms.push(M);S+=(j%2?-M:M);A(j%2?S<=H[t][0]:S>=H[t][0],"Bonferroni");stats.intervalChecks++}
 if(Ms.length===t+1)for(let e=0;e<=t;e++){let v=0n;for(let j=e;j<=t;j++)v+=((j-e)%2?-1n:1n)*C(j,e)*Ms[j];A(v===H[t][e],"inverse");stats.exactChecks++}
 row.cells.push({t,Ms:Ms.map(String),sat:String(H[t][0]),last:String(S)})}rows.push(row)}
for(let n of [6,9,12])for(let i=0;i<3;i++){let F=random(n);for(let g of [[],[[1,0],[2,1]]])check(F,n,"random"+n+"-"+i,g,n===6?[0,2,4,6,8]:[0,2,4],n===6?8:2)}
for(let yes of [false,true])check(twin(yes),15,"twin-"+yes,[],[0,2,4,6],1);
for(let n of [9,18])check(ring(n),n,"ring"+n,[],[0,2,4],1);
let growth=[];for(let n of [9,18,36,72,144,288]){let F=ring(n),a=stats.left,b=stats.right;let z=moment(F,n,[],4,0);growth.push({n,m:F.length,N:8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length,t:4,rawCount:String(z),left:stats.left-a,right:stats.right-b,directSupports:String(C(F.length,4))})}
return {stats,rows,growth};
}
console.log(JSON.stringify(run(),null,2));
