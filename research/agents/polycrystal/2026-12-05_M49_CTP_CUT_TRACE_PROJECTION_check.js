function checker(){
let seed=20261205;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const mul=(a,b)=>{let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&4)a^=7;}return v};
const fld={zero:0,one:1,add:(a,b)=>a^b,mul};
const plus=(a,b)=>{let c=new Set(a);for(let x of b)c.has(x)?c.delete(x):c.add(x);return c};
const times=(a,b)=>{let c=new Set();for(let x of a)for(let y of b){let z=x+y;c.has(z)?c.delete(z):c.add(z)}return c};
const pol={zero:new Set(),one:new Set([0]),add:plus,mul:times};
const gate=(g,a,A)=>{let [o,i,j]=g;return o===0?A.mul(a[i],a[j]):o===1?A.add(a[i],a[j]):o===2?A.add(A.one,a[i]):a[i]};
function project(gs,cut,x,A){let out=A.zero;for(let z=0;z<(1<<cut.length);z++){let a=x.slice(),w=A.one;for(let j=0;j<gs.length;j++){let f=gate(gs[j],a,A),i=cut.indexOf(j);if(i>=0){let bit=(z>>i)&1?A.one:A.zero;w=A.mul(w,A.add(A.add(A.one,bit),f));a.push(bit)}else a.push(f)}out=A.add(out,A.mul(w,a.at(-1)))}return out}
function bound(gs,cut,n){let a=Array(n).fill(1),D=0;for(let j=0;j<gs.length;j++){let [o,i,k]=gs[j],d=o===0?a[i]+a[k]:o===1?Math.max(a[i],a[k]):a[i];if(cut.includes(j)){D+=d;a.push(0)}else a.push(d)}return D+a.at(-1)}
function degree(P){let d=-1;for(let v of P){let s=0;while(v){s+=v%256;v=Math.floor(v/256)}d=Math.max(d,s)}return d}
function peval(P,x){let a=0;for(let v of P){let b=1;for(let i=0;i<x.length;i++){let e=v%256;v=Math.floor(v/256);for(let j=0;j<e;j++)b=mul(b,x[i])}a^=b}return a}
const count={cuts:0,boolean:0,field:0,parity:0,row_distinct:0,identity:0,nonmonotone:0};function ck(b){if(!b)throw Error("assertion failed "+JSON.stringify(count))}
for(let t=0;t<40;t++){let n=3,gs=[];for(let j=0;j<6;j++)gs.push([rnd(4),rnd(n+j),rnd(n+j)]);for(let m=0;m<32;m++){let c=Array.from({length:5},(_,j)=>j).filter(j=>m>>j&1);let P=project(gs,c,[0,1,2].map(i=>new Set([256**i])),pol);ck(degree(P)<=bound(gs,c,n));count.cuts++;for(let a=0;a<8;a++){let x=[0,1,2].map(i=>a>>i&1);ck(project(gs,c,x,fld)===project(gs,[],x,fld));count.boolean++}for(let j=0;j<4;j++){let x=[rnd(4),rnd(4),rnd(4)];ck(project(gs,c,x,fld)===peval(P,x));count.field++}}}
let gs=[[3,0,0],[1,1,0],[0,2,2]];let before=project(gs,[],[new Set([1])],pol),after=project(gs,[0],[new Set([1])],pol);ck(before.size===0&&after.size===2&&after.has(1)&&after.has(2));count.nonmonotone++;
for(let n=1;n<=3;n++)for(let f=0;f<2**(2**n);f++){let val=0,par=0;for(let a=0;a<2**n;a++){let bit=f>>a&1;par^=bit;let weight=1;for(let i=0;i<n;i++){let z=a>>i&1;weight=mul(weight,mul(z?2:3,z?3:2))}if(bit)val^=weight}ck(val===par);count.parity++}
function digits(v,m,base){return Array.from({length:m},()=>{let a=v%base;v=Math.floor(v/base);return a})}
function eq(x,y){return x.reduce((p,v,i)=>mul(p,1^v^y[i]),1)}
for(let m=1;m<=4;m++){let rows=new Set();for(let a=0;a<4**m;a++){let x=digits(a,m,4),s="";for(let b=0;b<4**m;b++)s+=eq(x,digits(b,m,4));ck(!rows.has(s));rows.add(s);count.row_distinct++}for(let a=0;a<2**m;a++)for(let b=0;b<2**m;b++){ck(eq(digits(a,m,2),digits(b,m,2))===(a===b?1:0));count.identity++}}
return count
}
console.log(JSON.stringify(checker(),null,2));
