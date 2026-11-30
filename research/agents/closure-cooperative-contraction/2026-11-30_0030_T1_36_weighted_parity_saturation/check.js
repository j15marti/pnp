// Independent scalar replay of grouped baseline and fixed template. Run with node check.js.
function run(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pop=(x)=>{let n=0;while(x){x&=x-1;n++}return n};
 const valid=(F,n)=>{let c=Array.from({length:n+1},()=>[0,0]),seen=new Set();for(const a of F){assert(a.length===3&&new Set(a.map(Math.abs)).size===3,"proper");let k=a.slice().sort((x,y)=>x-y).join(",");assert(!seen.has(k),"unique");seen.add(k);for(const l of a)c[Math.abs(l)][+(l<0)]++}assert(3*F.length===4*n&&c.slice(1).every(x=>x[0]===2&&x[1]===2),"balance")};
 const group=(F)=>{let G=new Map();for(const a of F){let k=a.map(Math.abs).sort((x,y)=>x-y).join(","),b=1^(a.filter(x=>x<0).length%2);if(!G.has(k))G.set(k,[0,0]);G.get(k)[b]++}return [...G.values()].reduce((s,c)=>s+Math.min(...c),0)};
 const rank=(F,n)=>{let a=F.map(C=>Array.from({length:n},(_,i)=>+C.some(l=>Math.abs(l)===i+1))),r=0;for(let j=0;j<n;j++){let i=a.findIndex((v,i)=>i>=r&&v[j]);if(i<0)continue;[a[r],a[i]]=[a[i],a[r]];for(let i=r+1;i<a.length;i++)if(a[i][j])for(let k=j;k<n;k++)a[i][k]^=a[r][k];r++}return r};
 function gen(extra,sat){
  let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>k>>i&1?-v:v));if(sat)F[7]=F[0].slice();
  let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}
  let s=++n,p=++n,q=++n,G=[];for(let [a,b,c] of F)for(let j=0;j<2;j++){let t=++n;G.push([s,a,t],[-t,b,c])}
  for(let u of [p,-p])for(let v of [q,-q])G.push([-s,u,v]);
  let h=0,B=[],ports=[],groups=Array.from({length:n+1},()=>[]),fresh=()=>++h;
  const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
  const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
  for(let C of G){let t=[];for(let l of C){let a=fresh();groups[Math.abs(l)].push(a);t.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(t)}
  for(let g of groups)for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh(),z=fresh();B.push([-u,v,-a]);ports.push(-a);for(let l of [[a,z,z],[a,-z,-z]])B.push(...S(l,fresh(),fresh(),fresh()))}
  for(let j=0;j<ports.length;j+=3)B.push(...P(ports.slice(j,j+3),fresh(),fresh(),fresh()));
  return [B,h];
 }
 let common=[];
 for(let [i,extra] of [0,4,16,64,256].entries())for(let sat of [false,true]){
  let [F,n]=gen(extra,sat);valid(F,n);let beta=group(F);assert(beta===[216,312,600,1752,6360][i],"base");let K=n*n,cutoff=Math.floor((beta-6-3*Math.ceil(Math.log2(K)))/4);
  common.push({extra,sat,n,m:F.length,beta,cutoff});
 }
 const A=[[12,-1,3],[2,-4,-11],[-8,5,10],[9,7,-6],[-7,12,-3],[6,9,-5],[4,-10,8],[-2,1,11],[-4,-8,-9],[-2,-12,6],[10,-7,-5],[-11,-3,1],[-10,7,5],[-12,8,4],[-6,-9,11],[2,3,-1]];
 valid(A,12);assert(rank(A.slice(1),12)===12,"rank");assert(group(A.slice(1))===1,"preserved pair");
 let M=[[0,0],[0,0]];
 for(let x=0;x<4096;x++)for(let b=0;b<2;b++){let a=x>>11&1;let sat=A.every((C,j)=>C.some((l,k)=>(j===0&&k===0?b:x>>(Math.abs(l)-1)&1)==+(l>0)));if(sat)M[a][b]++}
 assert(JSON.stringify(M)==="[[141,210],[129,153]]","transfer");
 let g=256,B=[];for(let i=0;i<g;i++)for(let [j,C] of A.entries())B.push(C.map((l,k)=>Math.sign(l)*(((j===0&&k===0?(i+1)%g:i)*12)+Math.abs(l))));
 valid(B,12*g);assert(group(B)===g&&B.every(C=>C.some(l=>l<0)),"growth");
 return {common,template_rank:12,local_assignments:8192,M,growing_base:group(B)};
}
console.log(JSON.stringify(run(),null,2));
