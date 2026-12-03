// RHC-1 exact finite verification; no dependencies.
function pc(x){let n=0;while(x){n^=1;x&=x-1;}return n;}
function check(rows,r){
 const target=1<<r, n=rows.length;
 let brute=false;for(let y=0;y<target;y++)if(rows.every(z=>pc((z&(target-1))&y)===(z>>r)))brute=true;
 const basis=Array(r+1).fill(0);
 for(let z of rows){for(let j=r;j>=0;j--)if(z&(1<<j)){if(basis[j])z^=basis[j];else{basis[j]=z;break;}}}
 let residual=target;for(let j=r;j>=0;j--)if((residual&(1<<j))&&basis[j])residual^=basis[j];
 let small=false;
 for(let mask=1;mask<(1<<n);mask++){let count=0,z=0;for(let i=0;i<n;i++)if(mask&(1<<i)){count++;z^=rows[i];}if(count<=r+1&&z===target)small=true;}
 if(brute==small || small!==(residual===0))throw Error(JSON.stringify({rows,r,brute,small,residual}));
 return small;
}
let systems=0,unsafe=0,tight=0;
for(let r=0;r<=3;r++){const alphabet=1<<(r+1);for(let n=1;n<=4;n++){for(let k=0;k<alphabet**n;k++){let a=k,rows=[];for(let i=0;i<n;i++){rows.push(a%alphabet);a=Math.floor(a/alphabet);}unsafe+=+check(rows,r);systems++;}}}
for(let r=1;r<=10;r++){let rows=Array.from({length:r},(_,i)=>1<<i);rows.push((1<<(r+1))-1);if(!check(rows,r))throw Error("tight");for(let i=0;i<=r;i++)if(check(rows.filter((_,j)=>i!==j),r))throw Error("not minimal");tight++;}
console.log(JSON.stringify({systems,unsafe,tight,discrepancies:0}));