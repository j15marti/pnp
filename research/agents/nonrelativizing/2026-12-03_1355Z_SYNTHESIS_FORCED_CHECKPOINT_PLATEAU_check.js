// FCP-1 finite semantic checker. Run node file.js.
function run(){
let seed=123456789;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const assert=(b,msg)=>{if(!b)throw Error(msg)};
const stats={games:0,root:0,plateau:0,schedules:0,banks:0,bankLocal:0,forced:0,corruptions:0};
const bit=(v,i,n)=>(v>>(n-i-1))&1;
function collapse(a,owner){return Array.from({length:a.length/2},(_,i)=>owner==="A"?a[2*i]&a[2*i+1]:a[2*i]|a[2*i+1]);}
function levels(q,terminal){const l=[];l[q.length]=terminal;for(let i=q.length-1;i>=0;i--)l[i]=collapse(l[i+1],q[i]);return l;}
function test(table,owners,g,horizon){
 // One universal input bit x, one answer bit b, g guard pairs and one dual pair per core bit.
 const r=owners.length, q=["A","E",...Array.from({length:g+r},()=>["A","E"]).flat()], K=q.length, end=2+2*g;
 const f=Array.from({length:2},(_,x)=>levels(owners,table.slice(x*(1<<r),(x+1)*(1<<r)))[0][0]);
 const terminal=Array.from({length:1<<K},(_,v)=>{
 const x=bit(v,0,K),b=bit(v,1,K);
 for(let i=0;i<g;i++)if(bit(v,2+2*i,K)!==bit(v,3+2*i,K))return 0;
 let y=0;for(let i=0;i<r;i++){const useA=(owners[i]==="A")===Boolean(b);y=2*y+bit(v,end+2*i+(useA?0:1),K);}
 return +(table[x*(1<<r)+y]===b);
 });
 const L=levels(q,terminal);stats.games++;assert(L[0][0]===1,"root");stats.root++;
 for(let j=2;j<=end;j++)for(let x=0;x<2;x++)for(let b=0;b<2;b++){const a=(2*x+b)<<(j-2);assert(L[j][a]===+(b===f[x]),"exact plateau");stats.plateau++;}
 // Enumerate all cut schedules, then construct a sparse bank from a random winning strategy.
 for(let mask=0;mask<(1<<(K-1));mask++){
 const cuts=[0];for(let j=1;j<K;j++)if(mask&(1<<(j-1)))cuts.push(j);cuts.push(K);
 if(cuts.some((v,i)=>i>0&&v-cuts[i-1]>horizon))continue;
 stats.schedules++;
 const inside=cuts.filter(j=>j>=2&&j<=end);assert(inside.length>0,"gap");
 // Random winning strategy subtree, with extra arbitrary winning positions added by union with another subtree.
 function strategy(){
 const sets=Array.from({length:K+1},(_,j)=>new Uint8Array(1<<j));
 sets[0][0]=1;
 for(let j=0;j<K;j++)for(let a=0;a<(1<<j);a++)if(sets[j][a]){
 if(q[j]==="A"){assert(L[j+1][2*a]&&L[j+1][2*a+1],"universal");sets[j+1][2*a]=sets[j+1][2*a+1]=1;}
 else{const ok=[0,1].filter(b=>L[j+1][2*a+b]);assert(ok.length>0,"existential");sets[j+1][2*a+ok[Math.floor(rnd()*ok.length)]]=1;}
 }return sets;
 }
 const A=strategy(),B=strategy(),bank=cuts.map(j=>Array.from(A[j],(v,i)=>v|B[j][i]));
 function verify(bank){if(!bank[0][0])return false;for(let i=0;i<cuts.length-1;i++){
 let a=bank[i+1];for(let j=cuts[i+1]-1;j>=cuts[i];j--)a=collapse(a,q[j]);
 for(let u=0;u<a.length;u++){stats.bankLocal++;if(bank[i][u]&&!a[u])return false;}
 }return bank.at(-1).every((v,i)=>!v||terminal[i]);}
 assert(verify(bank),"valid bank");stats.banks++;
 for(let j of inside)for(let x=0;x<2;x++)for(let b=0;b<2;b++){
 const a=(2*x+b)<<(j-2),i=cuts.indexOf(j);assert(bank[i][a]===+(b===f[x]),"forced projection");stats.forced++;
 }
 const bad=bank.map(a=>a.slice()),j=inside[0],a=(1-f[0])<<(j-2);bad[cuts.indexOf(j)][a]=1;assert(!verify(bad),"bad checkpoint accepted");stats.corruptions++;
 }
}
for(let t=0;t<16;t++)for(const owner of ["A","E"])for(let g=1;g<=2;g++)for(let d=1;d<=2*g;d++)test(Array.from({length:4},(_,i)=>(t>>i)&1),[owner],g,d);
for(let z=0;z<32;z++)test(Array.from({length:8},()=>+(rnd()<.5)),["A","E"],1,2);
return stats;
}
console.log(JSON.stringify(run()));
