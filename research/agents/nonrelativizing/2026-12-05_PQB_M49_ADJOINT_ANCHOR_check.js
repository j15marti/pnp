function check(){
let seed=123456789, rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0},bit=()=>rng()&1;
const assert=(v,m)=>{if(!v)throw Error(m)},xor=(a,b)=>a.map((x,i)=>x^b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s^(x&b[i]),0);
let identity=0,anchor=0,dual=0,repair=0,pairs=0,hostile=0;
function evaldag(P,c){let y=[];for(let i=0;i<P.length;i++)y.push(P[i].reduce((s,j)=>s^y[j],c[i]));return y}
function run(P,c,z,w,U,r){
 let n=P.length, y=evaldag(P,c), f=z.map((v,i)=>v^P[i].reduce((s,j)=>s^z[j],c[i])),e=xor(y,z),suc=Array.from({length:n},()=>[]);P.forEach((p,i)=>p.forEach(j=>suc[j].push(i)));
 let g=w.map((v,i)=>v^(i===r?1:0)^suc[i].reduce((s,j)=>s^w[j],0));
 assert(y[r]===(z[r]^dot(w,f)^dot(g,e)),"identity");identity++;
 let ok=U.every((v,i)=>!v||(!f[i]&&P[i].every(j=>U[j])))&&g.every((v,i)=>!v||U[i]);
 if(ok){assert(y[r]===(z[r]^dot(w,f)),"anchor");anchor++}
 let ww=Array(n).fill(0);for(let i=n-1;i>=0;i--)ww[i]=(i===r?1:0)^suc[i].reduce((s,j)=>s^ww[j],0);
 assert(y[r]===(z[r]^dot(ww,f)),"dual");for(let j=0;j<n;j++){let impulse=Array(n).fill(0);impulse[j]=1;assert(evaldag(P,impulse)[r]===ww[j],"impulse");dual++}
 // Reverse topological repair of a supplied dual, initial g.
 let cur=w.slice(), pending=new Set(g.flatMap((v,i)=>v?[i]:[])),visited=0,changes=0;
 while(pending.size){let i=Math.max(...pending);pending.delete(i);visited++;let v=(i===r?1:0)^suc[i].reduce((s,j)=>s^cur[j],0);if(v!==cur[i]){cur[i]=v;changes++;for(let j of P[i])pending.add(j)}}
 assert(cur.every((v,i)=>v===ww[i]),"reverse repair");
 let D=ww.reduce((s,v,i)=>s+(v!==w[i]),0),fan=Math.max(...P.map(x=>x.length));
 assert(changes===D&&visited<=g.reduce((s,v)=>s+v,0)+fan*D,"repair budget");repair++;
}
for(let n=1;n<=3;n++){let E=[];for(let i=0;i<n;i++)for(let j=0;j<i;j++)E.push([j,i]);for(let m=0;m<1<<E.length;m++){let P=Array.from({length:n},()=>[]);E.forEach(([j,i],k)=>{if(m>>k&1)P[i].push(j)});let bits=m=>Array.from({length:n},(_,i)=>m>>i&1);for(let c=0;c<1<<n;c++)for(let z=0;z<1<<n;z++)for(let w=0;w<1<<n;w++)for(let u=0;u<1<<n;u++)run(P,bits(c),bits(z),bits(w),bits(u),n-1)}}
for(let t=0;t<2000;t++){let n=4+rng()%13,P=Array.from({length:n},(_,i)=>Array.from({length:i},(_,j)=>j).filter(()=>rng()%3===0)),bits=()=>Array.from({length:n},bit);run(P,bits(),bits(),bits(),bits(),rng()%n)}
// Finite clocked deterministic transition systems, with two opposing single-fault traces.
for(let t=0;t<1000;t++){let m=2+rng()%9,L=1+rng()%8,step=Array.from({length:m},()=>rng()%m),accept=Array.from({length:m},bit),start=rng()%m;
let P=[[],[],[0,1]],c=[1,0,0],layers=[];for(let j=0;j<=L;j++){let row=[];for(let x=0;x<m;x++){row.push(P.length);P.push(j===0?(accept[x]?[2]:[]):[layers[j-1][step[x]]]);c.push(0)}layers.push(row)}let r=P.length;P.push([layers[L][start],1]);c.push(0);
let y=evaldag(P,c),x=start;for(let j=0;j<L;j++)x=step[x];assert(y[r]===accept[x],"simulation");
for(let b=0;b<2;b++){let z=Array(P.length).fill(0);z[0]=z[1]=z[r]=b;let faults=z.flatMap((v,i)=>v!==P[i].reduce((s,j)=>s^z[j],c[i])?[i]:[]);assert(faults.length===1&&faults[0]===b&&z[r]===b,"opposing fault");pairs++}
}
// Nonclosed local correctness does not certify true value; cancellation defeats path-only necessity.
{let P=[[],[0]],c=[1,0],z=[0,0],y=evaldag(P,c);assert(y[1]===1&&z[1]===z[0],"local hostile");hostile++}
{let P=[[],[0],[0],[1,2]],c=[1,0,0,0],y=evaldag(P,c);assert(y[3]===0&&y[1]===1&&y[2]===1,"diamond cancellation");hostile++}
return {identity,anchor,dual,repair,pairs,hostile};
}
console.log(check());
