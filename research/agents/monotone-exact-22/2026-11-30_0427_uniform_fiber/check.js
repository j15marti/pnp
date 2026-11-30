// Node.js; run to regenerate finite controls. No full target exhaustive search.
function run(){
const assert=(x,m)=>{if(!x)throw Error(m)};
let localWords=0, sourceWords=0, targetClauses=0;
const val=(l,x)=>Number(Boolean(x[Math.abs(l)])!==(l<0));
const sat=(cs,x)=>cs.every(c=>c.some(l=>val(l,x)));
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
function table(cs,priv,fixed){let k=0;for(let b=0;b<2**priv.length;b++){let x={...fixed};priv.forEach((v,i)=>x[v]=(b>>i)&1);localWords++;if(sat(cs,x))k++}return k}
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)assert(table(S([1,2,3],4,5,6),[4,5,6],{1:a,2:b,3:c})===2*(a+b+c),"S");
for(let a=0;a<2;a++)for(let b=0;b<2;b++)assert(table([...S([1,3,-3],4,5,6),...S([2,3,-3],7,8,9)],[3,4,5,6,7,8,9],{1:a,2:b})===8*(1+a)*(1+b),"filler");
for(let g=0;g<2;g++)assert(table([...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)],[2,3,4,5,6,7,8],{1:g})===24*g,"guard");
function make(F,v){
 let D=F.map(c=>c.slice());if(D.length%2)D.push(F[0].slice());
 let diff=Array(v+1).fill(0);for(const c of D)for(const l of c)diff[Math.abs(l)]+=Math.sign(l);
 let g=v+1,h=v+2,a=v+3,b=v+4,P=0;
 for(let i=1;i<=v;i++)for(let j=0;j<Math.abs(diff[i]);j++){D.push([-Math.sign(diff[i])*i,P%2?-g:g,P%2?h:-h]);P++}
 assert(P%2===0,"even pads");D.push([-g,h,a],[-g,h,-a],[g,-h,b],[g,-h,-b]);
 let tally=Array(v+5).fill(0);for(const c of D)for(const l of c)tally[Math.abs(l)]+=Math.sign(l);assert(tally.every(x=>x===0),"source balance");
 let n=0,C=[],copies=Array.from({length:v+5},()=>[]),ports=[];
 for(const c of D){C.push(c.map(l=>{const u=++n;copies[Math.abs(l)].push(u);ports.push(-Math.sign(l)*u);return Math.sign(l)*u}))}
 const L=n, filler=[], enforcer=[];const packet=l=>S(l,++n,++n,++n);
 for(let i=0;i<L;i+=2){let y=++n;let c=[...packet([ports[i],y,-y]),...packet([ports[i+1],y,-y])];filler.push(c);C.push(...c)}
 let arcs=[];for(const arr of copies)for(let j=0;j<arr.length;j++){assert(arr.length>=2,"cycle");arcs.push([arr[j],arr[(j+1)%arr.length]])}
 for(let i=0;i<L;i+=2){let guard=++n,z=++n;C.push([-arcs[i][0],arcs[i][1],-guard],[-arcs[i+1][0],arcs[i+1][1],-guard]);let c=[...packet([guard,z,z]),...packet([guard,-z,-z])];enforcer.push(c);C.push(...c)}
 let pc=Array(n+1).fill(0),nc=pc.slice(),seen=new Set;
 for(const c of C){assert(new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key),"duplicate");seen.add(key);for(let l of c)(l>0?pc:nc)[Math.abs(l)]++}
 assert(pc.slice(1).every(x=>x===2)&&nc.slice(1).every(x=>x===2),"target balance");
 assert(n===17*L/2&&C.length===34*D.length,"size");targetClauses+=C.length;
 const dimacs=`p cnf ${n} ${C.length}\n`+C.map(c=>c.join(" ")+" 0\n").join("");
 return {D,P,n,C,L,copies,ports,filler,enforcer,dimacs}
}
let cases=[];let seed=219;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
function verify(F,v){
 let t=make(F,v), ref=0n, ext=0n, weighted=0n;
 for(let mask=0;mask<2**(v+4);mask++){let x={};for(let i=1;i<=v+4;i++)x[i]=(mask>>(i-1))&1;sourceWords++;
 if(mask<2**v&&sat(F,x))ref++;
 if(!sat(t.D,x))continue;ext++;
 let tw={};for(let i=1;i<=v+4;i++)for(let u of t.copies[i])tw[u]=x[i];
 let w=1n;for(let i=0;i<t.L;i+=2)w*=BigInt(8*(1+val(t.ports[i],tw))*(1+val(t.ports[i+1],tw)));
 weighted+=w*24n**BigInt(t.L/2);
 }
 let factor=8n*384n**BigInt(t.L/2);assert(ext===8n*ref,"source padded");assert(weighted===factor*ref,"count");
 cases.push({v,m:F.length,pads:t.P,n:t.n,clauses:t.C.length,N:8*t.dimacs.length,sourceCount:String(ref),targetCountBits:weighted===0n?0:weighted.toString(2).length})
}
const cube=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>(i>>j)&1?-v:v));
verify([[1,2,3]],3);verify(cube,3);verify(cube.slice(1),3);
for(let z=0;z<30;z++){let v=3+z%5,F=[];for(let i=1;i<=v;i++)F.push([i,i%v+1,(i+1)%v+1].map(j=>rnd()&2?-j:j));for(let j=0;j<z%7;j++){let c=[];while(c.length<3){let u=1+rnd()%v;if(!c.some(l=>Math.abs(l)===u))c.push(rnd()&16?u:-u)}F.push(c)}verify(F,v)}
let growth=[];for(let k of [1,2,4,8,16,32,64,128,256]){let F=Array.from({length:k},(_,i)=>[3*i+1,3*i+2,3*i+3]);for(let no of [false,true]){let A=no?[...F,...cube]:F,t=make(A,3*k),q=no?0n:7n**BigInt(k),Z=q*8n*384n**BigInt(t.L/2);growth.push({k,no,n:t.n,m:t.C.length,N:8*t.dimacs.length,sourceBits:q? q.toString(2).length:0,targetBits:Z?Z.toString(2).length:0})}}
return {localWords,sourceWords,targetClauses,cases,growth};
}
console.log(JSON.stringify(run(),null,2));
