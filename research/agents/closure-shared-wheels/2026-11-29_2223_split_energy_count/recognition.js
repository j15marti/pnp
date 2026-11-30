function recognition(){
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const key=c=>c.slice().sort((x,y)=>x-y).join(",");
let seed=1937;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function recover(B,n){
 let ids=new Map(),inc=Array.from({length:n+1},()=>[]);for(let i=0;i<B.length;i++){let c=B[i],k=key(c);if(ids.has(k)||new Set(c.map(Math.abs)).size!==3)return null;ids.set(k,i);for(let l of c)inc[Math.abs(l)].push(i)}
 let blocks=[],own=Array(n+1).fill(-1),used=new Set();for(let i=0;i<B.length;i++){let j=ids.get(key(B[i].map(x=>-x)));if(j===undefined||j<i)continue;let p=B[i].map(Math.abs);if(p.some(v=>own[v]>=0))return null;for(let v of p)own[v]=blocks.length;blocks.push({p,i,j});used.add(i);used.add(j)}
 let F=[];for(let z=0;z<blocks.length;z++){let {p,i,j}=blocks[z];let rows=[...new Set(p.flatMap(v=>inc[v]))].filter(k=>k!==i&&k!==j);if(rows.length!==3||rows.some(k=>used.has(k)))return null;let l=rows.map(k=>B[k].filter(x=>own[Math.abs(x)]===-1));if(l.some(x=>x.length!==1)||new Set(l.map(x=>Math.abs(x[0]))).size!==3)return null;
 // Verify three directed edges in private coordinates relative to an orientation
 let good=false;for(let aa of p)for(let bb of p)if(aa!==bb){let cc=p.find(x=>x!==aa&&x!==bb);for(let f=0;f<8;f++){let a=aa*((f&1)?-1:1),b=bb*((f&2)?-1:1),c=cc*((f&4)?-1:1);let R=[[-a,b],[-b,c],[a,-c]];if(key([a,b,c])!==key(B[i])&&key([a,b,c])!==key(B[j]))continue;let idx=R.map(q=>rows.findIndex(k=>key(B[k].filter(x=>own[Math.abs(x)]===z))===key(q)));if(new Set(idx).size===3&&idx.every(x=>x>=0)){good=true;break}}if(good)break}if(!good)return null;rows.forEach(k=>used.add(k));F.push(l.map(x=>x[0]))}
 if(used.size!==B.length)return null;let old=[];for(let i=1;i<=n;i++)if(own[i]===-1)old.push(i);let deg=new Map(old.map(v=>[v,[0,0]]));for(let c of F)for(let l of c)deg.get(Math.abs(l))[+(l<0)]++;if([...deg.values()].some(x=>x[0]!==2||x[1]!==2))return null;return {F,old};
}
let results=[];for(let k of [1,4,16,64,256]){let F=[];for(let j=0;j<k;j++){let a=3*j+1,b=a+1,c=a+2;F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}let n=3*k,B=F.flatMap((l,i)=>S(l,n+3*i+1,n+3*i+2,n+3*i+3)),nn=n+3*F.length;
 let perm=[0,...shuffle(Array.from({length:nn},(_,i)=>i+1))];let flips=Array.from({length:nn+1},()=>rnd(2)?1:-1);const map=l=>Math.sign(l)*perm[Math.abs(l)]*flips[Math.abs(l)];let C=shuffle(B.map(c=>shuffle(c.map(map))));let R=recover(C,nn);if(!R||R.F.map(key).sort().join(";")!==F.map(c=>key(c.map(map))).sort().join(";"))throw Error("recognition");results.push({n,nn,clauses:C.length,recognized:true});}
return results;
}
console.log(JSON.stringify(recognition(),null,2));
