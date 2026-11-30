// Standalone Node/V8 independent counter and private weight enumerator replay.
function certificate(){
 const assert=(a,m)=>{if(!a)throw Error(m)};
 const rows=[[2,4],[0,3],[1,3],[0,2],[1,2,4],[1,3,4],[0,2,4],[0,1,3]];
 const pc=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 const W=[1,0,4,0,22,0,4,0,1];
 for(const e of [0,15]){let h=Array(9).fill(0);for(let p=0;p<32;p++){let d=0;for(let j=0;j<8;j++)d+=(rows[j].reduce((a,i)=>a^((p>>i)&1),0)^(j<4?(e>>j)&1:0));h[d]++}assert(h.join()==W.join(),"wire enumerator")}
 const ring=n=>Array.from({length:n},(_,i)=>[-(i+1),(i+1)%n+1,(i+2)%n+1]).concat(Array.from({length:n/3},(_,i)=>[-(3*i+1),-(3*i+2),-(3*i+3)]));
 const bks=sat=>{let F=[],h=3;for(const l of [[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]]){let a=h+1,b=h+2,c=h+3;h+=3;F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c])}if(sat)for(const i of [0,10])F[i][0]*=-1;return F};
 function add(A,B){let C=[],c=0;for(let i=0;i<Math.max(A.length,B.length);i++){let a=A[i]||0,b=B[i]||0,s=a^b;C.push(s^c);c=(a&b)|(s&c)}C.push(c);return C}
 let scans=0,prefix=0,results=[];
 for(const [name,F,n] of [["R6",ring(6),6],["R9",ring(9),9],["R12",ring(12),12],["R15",ring(15),15],["BKS-NO",bks(false),15],["BKS-YES",bks(true),15]]){
 let hist=Array(F.length+1).fill(0),width=0;
 for(let x=0;x<(1<<n);x++){const lit=l=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);let E=0,layer=[];
 for(const r of F){let z=(1-lit(r[0]))&(1-lit(r[1]))&(1-lit(r[2]));E+=z;layer.push([z])}
 while(layer.length>1){let next=[];for(let i=0;i<layer.length;i+=2)next.push(i+1<layer.length?add(layer[i],layer[i+1]):layer[i]);layer=next}
 let got=layer[0].reduce((s,b,j)=>s+b*2**j,0);assert(got===E,"counter");width=layer[0].length;hist[E]++;scans++}
 for(let h=0;h<=F.length;h++){const hs=h.toString(2).padStart(width,"0");const prefixes=[...hs].flatMap((b,i)=>b==="1"?[hs.slice(0,i)+"0"]:[]).concat(hs);for(let x=0;x<2**width;x++){let s=x.toString(2).padStart(width,"0");assert(prefixes.filter(p=>s.startsWith(p)).length===+(x<=h),"prefix");prefix++}}
 results.push({name,n,width,hist});
 }
 return {wire:64,scans,prefix,results};
}
console.log(JSON.stringify(certificate(),null,2));
