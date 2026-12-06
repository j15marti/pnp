// M49-BHE finite checks; no asymptotic or halting proof by testing.
const assert=require('node:assert/strict');
let checks=0;
function ss(a,k){for(let z=0;z<2**a.length;z++){let s=0;for(let i=0;i<a.length;i++)if(z>>i&1)s+=a[i];if(s===k)return true;}return false;}
function witness(a,k,z){let s=0;for(let i=0;i<a.length;i++)if(z>>i&1)s+=a[i];return s===k;}
function R(a,k,out,w,b){return out===2 || (out===0&&witness(a,k,w)) || (out===1&&!witness(a,k,b));}
for(let x=1;x<=4;x++)for(let y=1;y<=4;y++)for(let z=1;z<=4;z++)for(let k=0;k<=13;k++)for(let out=0;out<=2;out++){
 const a=[x,y,z];let g=false;for(let w=0;w<8;w++){let ok=true;for(let b=0;b<8;b++)ok&&=R(a,k,out,w,b);g||=ok;}
 assert.equal(g,out===2||Boolean(out)!==ss(a,k));checks++;
}
for(let delay=0;delay<=80;delay++)for(let h=0;h<=80;h++){
 let hit=false;let first=Infinity;for(let t=0;t<=h;t++){const a=1n<<BigInt(t);const truth=a===a;const out=t>=delay?!truth:truth;if(out!==truth){hit=true;first=Math.min(first,t);}}
 assert.equal(hit,delay<=h);assert.equal(first,delay<=h?delay:Infinity);checks+=2;
}
for(let delay=0;delay<=80;delay++){let bad=false;for(let t=0;t<=80;t++){const out=true;bad||=!out;}assert.equal(bad,false);checks++;}
console.log(checks+' finite assertions, zero failures');