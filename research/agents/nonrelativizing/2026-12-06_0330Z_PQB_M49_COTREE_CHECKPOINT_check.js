function checkpointCheck(){
const assert=x=>{if(!x)throw Error("assertion failed")};
let checks=0,terminal=0;
const parity=(y,l,w)=>{let p=0;for(let j=0;j<w;j++)p^=(y>>>(l+j))&1;return p};
function cap(y,m,c0,mask){function rec(d,l,w,c){if(d===m)return c!==parity(y,l,w)?1:0;if(d>0&&((mask>>>d)&1)&&c===parity(y,l,w))return 0;let h=w/2;return Math.max(rec(d+1,l,h,0)+rec(d+1,l+h,h,c),rec(d+1,l,h,1)+rec(d+1,l+h,h,1^c))}return rec(0,0,2**m,c0)}
for(let m=1;m<=4;m++){let k=2**m;for(let y=0;y<2**k;y++){let H=parity(y,0,k);assert(cap(y,m,H^1,0)===k-1);assert(cap(y,m,H,0)===k);terminal+=2;
for(let s=0;s<2**(m-1);s++){let mask=s<<1,last=0,prod=1;for(let d=1;d<=m;d++)if(d===m||((mask>>>d)&1)){prod*=2**(d-last)-1;last=d}assert(cap(y,m,H^1,mask)===prod);checks++}
}}
return {terminal,checkpoints:checks}
}
console.log(JSON.stringify(checkpointCheck(),null,2));
