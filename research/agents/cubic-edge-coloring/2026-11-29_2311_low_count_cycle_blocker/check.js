console.log(JSON.stringify((function experiment(){
 let seed=20261129,words=0,anchors=0,checks=0,steps=0,small=[],large=[];
 function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function assert(b){if(!b)throw Error("check failed")}
 function form(n,D,P){return [...D.map((a,i)=>[-(i+1),a[0]+1,a[1]+1]),...P.map(t=>t.map(i=>-i-1))]}
 function validate(n,F){let p=new Array(n).fill(0),m=p.slice();assert(F.length*3===4*n);for(let C of F){assert(new Set(C.map(Math.abs)).size===3);for(let l of C)(l>0?p:m)[Math.abs(l)-1]++}assert(p.every(x=>x===2)&&m.every(x=>x===2))}
 function energy(F,a){checks+=3*F.length;return F.reduce((z,C)=>z+Number(!C.some(l=>a[Math.abs(l)-1]===Number(l>0))),0)}
 function groups(n,F,a,pins,L){
 let t=Array(n).fill(0),D=Array.from({length:n},()=>[]),bad=new Set(pins),triple=Array(n).fill(null),e=0,c2=0,adj=Array.from({length:n},()=>new Set()),falseV=new Set();
 for(let C of F){let v=C.map(l=>Math.abs(l)-1),s=v.filter((i,j)=>a[i]===Number(C[j]>0));for(let i of v)for(let j of v)if(i!==j)adj[i].add(j);if(!s.length){e++;v.forEach(i=>{bad.add(i);falseV.add(i)})}else if(s.length===1){t[s[0]]++;D[s[0]]=v.filter(i=>i!==s[0])}else if(s.length===2){c2++;v.forEach(i=>bad.add(i))}else v.forEach(i=>triple[i]=v)}
 let t0=t.filter(x=>x===0).length,t2=t.filter(x=>x===2).length;assert(2*(t0-t2)===3*e+c2);t.forEach((x,i)=>{if(x!==1)bad.add(i)});
 assert(bad.size<=7*t0-6*e+pins.length);
 let singles=[],removed=new Set([...pins,...falseV]);for(let i=0;i<n;i++)if(t[i]===0&&!removed.has(i)){singles.push([i]);removed.add(i);for(let j of adj[i])removed.add(j)}assert(9*singles.length>=t0-3*e-pins.length);
 let origBad=bad.size,cycles=[];
 function find(){for(let i=0;i<n;i++){if(bad.has(i))continue;let p=[i],seen=new Set(p);function dfs(u){for(let v of D[u]){steps++;if(v===i&&p.length>=2){if(!p.some(w=>triple[w]&&triple[w].every(x=>seen.has(x))))return p.slice()}else if(!bad.has(v)&&!seen.has(v)&&p.length<L){p.push(v);seen.add(v);let a=dfs(v);if(a)return a;seen.delete(v);p.pop()}}return null}let z=dfs(i);if(z)return z}return null}
 let z;while((z=find())){cycles.push(z);for(let i of z){bad.add(i);if(triple[i])for(let j of triple[i])bad.add(j)}}
 assert(bad.size<=origBad+3*L*cycles.length);return {e,t0,c2,singles,cycles,blocker:bad.size}
 }
 function run(n,F,label,full){validate(n,F);let h=Array(4*n/3+1).fill(0),A=[];if(full){for(let b=0;b<2**n;b++){let a=Array.from({length:n},(_,i)=>(b>>i)&1);let e=energy(F,a);words++;h[e]++;if(b<24||rnd(32)===0)A.push(a)}}else A=[Array(n).fill(0)];
 let min=full?h.findIndex(x=>x>0):0,maxq=0,maxs=0;
 for(let a of A){let pins=full?[rnd(n),rnd(n)].filter((v,i,s)=>s.indexOf(v)===i):[],o=groups(n,F,a,pins,full?Math.min(6,n):8);anchors++;maxq=Math.max(maxq,o.cycles.length);maxs=Math.max(maxs,o.singles.length);for(let family of [o.singles,o.cycles]){let q=family.length;let masks=q<=8?Array.from({length:2**q},(_,i)=>i):[0,1,2,3,7,15,31,63,127,255];for(let b of masks){let z=a.slice();family.forEach((g,j)=>{if(j<8&&((b>>j)&1))for(let i of g)z[i]^=1});assert(energy(F,z)===o.e);assert(pins.every(i=>a[i]===z[i]))}}if(full){let count=0;for(let b=0;b<2**n;b++){if(!pins.every(i=>((b>>i)&1)===a[i]))continue;let z=Array.from({length:n},(_,i)=>(b>>i)&1);if(energy(F,z)===o.e)count++}assert(count>=2**o.singles.length&&count>=2**o.cycles.length)}}
 (full?small:large).push({label,n,min,models:full?h[0]:null,maxq,maxs,anchors:A.length})
 }
 for(let n of [6,9,12])for(let j=0;j<4;j++){let D=Array.from({length:n},(_,i)=>[(i+1)%n,(i+2)%n]),p=perm(n),P=[];for(let k=0;k<n;k+=3)P.push(p.slice(k,k+3));let F=form(n,D,P);if(j>=2){ // switch two signs of different variables via independent sign-preserving occurrence swap for each variable
 for(let i=0;i<n;i++){let plus=[],minus=[];F.forEach((C,k)=>C.forEach((l,s)=>{if(l===i+1)plus.push([k,s]);if(l===-i-1)minus.push([k,s])}));if(rnd(3)===0){let [k,s]=plus[rnd(2)],[l,t]=minus[rnd(2)];F[k][s]*=-1;F[l][t]*=-1}}
 }run(n,F,"ring-"+j,true)}
 function S(a,b,c,v){return [[a,-v,v+1],[b,-v-1,v+2],[c,v,-v-2],[v,v+1,v+2],[-v,-v-1,-v-2]]}
 let U=[...S(1,2,2,4),...S(1,-2,-2,7),...S(-1,3,3,10),...S(-1,-3,-3,13)]; // BKS contradiction
 // avoid many repeated full guarded enumeration at n15: independently verify both roots and representative anchors
 for(let flag of [0,1]){let F=U.map(c=>c.slice());if(flag){ // switch x polarity in one positive and one negative row, yields both enforcers mixed
 F[0][0]*=-1;F[10][0]*=-1
 }validate(15,F);let h=Array(21).fill(0),best=null;for(let b=0;b<32768;b++){let a=Array.from({length:15},(_,i)=>(b>>i)&1),e=energy(F,a);h[e]++;words++;if(best===null||e<best.e)best={a,e}}let o=groups(15,F,best.a,[],8);for(let family of [o.singles,o.cycles])for(let b=0;b<2**family.length;b++){let z=best.a.slice();family.forEach((g,j)=>{if((b>>j)&1)for(let i of g)z[i]^=1});assert(energy(F,z)===best.e)}anchors++;small.push({label:"BKS15-switch"+flag,n:15,min:best.e,models:h[0],maxq:o.cycles.length,maxs:o.singles.length,anchors:1})}
 for(let p of [3,5,7,11,31,101]){let n=6*p,D=Array.from({length:n},(_,i)=>[Math.floor(i/p)*p+(i+1)%p,(i+p)%n]),P=[]; // one directed p-cycle per block; triple across distinct blocks
 for(let i=0;i<p;i++){P.push([i,p+i,2*p+i],[3*p+i,4*p+i,5*p+i])}run(n,form(n,D,P),"nonreciprocal-prism-"+p,false)}
 return {words,anchors,checks,steps,small,large}
})(),null,2));
