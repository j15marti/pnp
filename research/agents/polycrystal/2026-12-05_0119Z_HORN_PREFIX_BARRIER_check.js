function main(){
let checks=0,evals=0,proofRecords=0, minRat=Infinity, rows=[];
function assert(b){if(!b)throw Error("assertion failed")}
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function allColors(m,r){for(let i=0;i<r;i++)if(!(m&(3<<(2*i))))return false;return true}
function mul(P,fac,r){let Q=new Set();for(let a of P)for(let b of fac){let c=a|b;if(allColors(c,r))continue;if(Q.has(c))Q.delete(c);else Q.add(c)}return Q}
function proof(r){let C=[],steps=[];const canon=a=>[...new Set(a)].sort((a,b)=>a-b);function ax(a){C.push(canon(a));steps.push(null);return C.length-1}function res(i,j,p){assert(i<C.length&&j<C.length&&C[i].includes(p)&&C[j].includes(-p));let a=canon([...C[i].filter(x=>x!==p),...C[j].filter(x=>x!==-p)]);C.push(a);steps.push([i,j,p]);return C.length-1}
let units=[];for(let i=0;i<r;i++){let x=2*i+1,y=x+1,u=2*r+i+1;let A=ax([x,y]),B=ax([-x,u]),D=ax([-y,u]);units.push(res(res(A,B,x),D,y))}
let last=units[0],a=2*r+1;for(let i=1;i<r-1;i++){let u=2*r+i+1,t=3*r+i;let R=ax([-a,-u,t]);last=res(res(last,R,a),units[i],-u);a=t}
let goal=ax([-a,-3*r]);let empty=res(res(last,goal,a),units[r-1],-3*r);assert(C[empty].length===0);
for(let k=0;k<C.length;k++){let s=steps[k];if(!s)continue;let [i,j,p]=s;assert(i<k&&j<k&&C[i].includes(p)&&C[j].includes(-p));assert(JSON.stringify(C[k])===JSON.stringify(canon([...C[i].filter(x=>x!==p),...C[j].filter(x=>x!==-p)])))}return C.length}
for(let r=2;r<=7;r++){let min=Infinity,max=0;const full=(1<<r)-1;for(let v=1;v<=full;v++){let p=0;while(!(v&(1<<p)))p++;let basis=[];for(let j=0;j<r;j++)if(j!==p)basis.push((1<<j)|(((v>>j)&1)<<p));for(let rev=0;rev<2;rev++){let order=rev?[...basis].reverse():basis;let P=new Set([0]);for(let a of order){let fac=[];if(!parity(a))fac.push(0);for(let j=0;j<r;j++)if(a&(1<<j))fac.push(1<<(2*j),1<<(2*j+1));P=mul(P,fac,r)}
assert(P.size>=2**(r-1));min=Math.min(min,P.size);max=Math.max(max,P.size);checks++;if(r<=4){for(let m=0;m<(1<<(2*r));m++){if(allColors(m,r))continue;let t=0;for(let j=0;j<r;j++)t|=parity((m>>(2*j))&3)<<j;let val=0;for(let a of P)if((m&a)===a)val^=1;assert(val===Number(t===(full^v)));evals++}}
P=mul(P,[1<<(2*p),1<<(2*p+1)],r);assert(P.size===0);checks++}}let pr=proof(r);proofRecords+=pr;rows.push({r,min,max,proofRecords:pr});}
return {checks,evals,proofRecords,rows}
}
console.log(JSON.stringify(main(),null,2));
