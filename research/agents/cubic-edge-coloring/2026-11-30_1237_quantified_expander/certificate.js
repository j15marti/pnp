// Standalone Node.js replay of base cuts, XOR truth table and echo identity minors.
function certificate(){
  function edges(q){const out=[];for(let x=0;x<q;x++)for(let y=0;y<q;y++){const u=x*q+y;for(const [a,b] of [[(x+2*y)%q,y],[(x+2*y+1)%q,y],[x,(y+2*x)%q],[x,(y+2*x+1)%q]])out.push([u,a*q+b]);}return out;}
  const baseCuts=[];let totalCuts=0,echoChecks=0,local=0;
  for(const q of [2,3,4]){const n=q*q,E=edges(q);let m=1e9,count=0;for(let s=1;s<(1<<n);s++){let w=0;for(let t=s;t;t&=t-1)w++;if(w>n/2)continue;let cut=0;for(const [a,b] of E)cut+=((s>>a)^(s>>b))&1;m=Math.min(m,cut/w);count++;}if(m<(8-5*Math.sqrt(2))/2)throw Error("expansion");baseCuts.push({q,count,min:m});totalCuts+=count;}
  function make(q){const n=2*q,t=Math.ceil(Math.sqrt(n)),b=t*t,E=edges(t),C=[];for(let i=0;i<q;i++){C.push([-(i+1),q+i+1],[i+1,-(q+i+1)]);}for(let i=n;i<b;i++)C.push([-(i+1)]);for(let j=0;j<E.length;j++){const [i,h]=E[j],u=i+1,v=h+1,z=b+j+1;if(u===v){C.push([u,-z],[-u,-z],[u,-z],[-u,-z]);}else for(let a=0;a<2;a++)for(let d=0;d<2;d++)C.push([a?-u:u,d?-v:v,(a^d)?z:-z]);}return{b,E,C};}
  function sat(C,v){return C.every(cl=>cl.some(l=>v[Math.abs(l)-1]===(l>0?1:0)));}
  const echo=[];
  for(let q=1;q<=5;q++){const {b,E,C}=make(q),words=1<<q,columns=[];for(let j=0;j<words;j++){const a=Array.from({length:q},(_,i)=>(j>>i)&1),v=a.concat(a,Array(b-2*q).fill(0));for(const [x,y] of E)v.push(v[x]^v[y]);columns.push(v.slice(q));}for(let i=0;i<words;i++)for(let j=0;j<words;j++){const v=Array.from({length:q},(_,t)=>(i>>t)&1).concat(columns[j]);if(sat(C,v)!==(i===j))throw Error("identity");echoChecks++;}echo.push({q,rank:words});}
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let z=0;z<2;z++){const C=[];for(let x=0;x<2;x++)for(let y=0;y<2;y++)C.push([x?-1:1,y?-2:2,(x^y)?3:-3]);if(sat(C,[a,b,z])!==(z===(a^b)))throw Error("xor");local++;}
  return {baseCuts,totalCuts,echo,echoChecks,local};
}
console.log(JSON.stringify(certificate(),null,2));
