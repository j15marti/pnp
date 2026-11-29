
const parity=x=>{let t=0;while(x){x&=x-1n;t^=1}return t};
const rank=rows=>{let E=new Map();for(let x of rows)while(x){let b=x&-x;if(E.has(b))x^=E.get(b);else{E.set(b,x);break}}return E.size};
// M is an array of {mask,rhs} in fixed original coordinates; B is a list of independent generator columns.
// Return exact affine predicate for existence of h in H with M(x+h)=rhs.
function project(M,B){
 let E=new Map(),out=[],xors=0,products=0;
 for(let {mask:m,rhs:b} of M){let u=0n;for(let j=0;j<B.length;j++){products++;if(parity(m&B[j]))u|=1n<<BigInt(j)}
  while(u){let p=u&-u,q=E.get(p);if(!q){E.set(p,{u,m,b});break}u^=q.u;m^=q.m;b^=q.b;xors++}
  if(!u)out.push({mask:m,rhs:b});
 }
 for(let row of out)for(let h of B)if(parity(row.mask&h))throw Error("noninvariant projection");
 return {out,xors,products};
}
function holds(M,x){return M.every(q=>parity(q.mask&x)===q.rhs)}
function span(B){let S=[0n];for(let v of B)S=[...new Set([...S,...S.map(x=>x^v)])];return S}
function run(){
 let state=213917,random=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n},cases=0,points=0,orbitChecks=0,xors=0,products=0,maxr=0;
 for(let n=1;n<=7;n++)for(let i=0;i<64;i++){let W=2**n,B=[];for(let j=0;j<random(n+1);j++){let h=BigInt(random(W));if(rank([...B,h])>B.length)B.push(h)}let M=Array.from({length:1+random(2*n+2)},()=>({mask:BigInt(random(W)),rhs:random(2)}));let q=project(M,B),S=span(B);xors+=q.xors;products+=q.products;for(let x=0;x<W;x++){let z=BigInt(x),v=S.some(h=>{orbitChecks++;return holds(M,z^h)});if(v!==holds(q.out,z))throw Error("projection/oracle mismatch");points++}cases++;maxr=Math.max(maxr,B.length)}
 // For high-rank controls, independent brute over a small *image* of H under M, not H itself.
 let large=[];for(let n of [16,32,64,128,256,512]){let B=Array.from({length:n-2},(_,i)=>(1n<<BigInt(i))|(1n<<BigInt(n-2)));let M=[{mask:1n,rhs:1},{mask:2n,rhs:0},{mask:(1n<<BigInt(n-1)),rhs:1},{mask:(1n<<BigInt(n-1))|3n,rhs:0}];let q=project(M,B);let im=span(B.map(h=>M.reduce((m,r,i)=>m|(BigInt(parity(r.mask&h))<<BigInt(i)),0n)));let test=0;for(let i=0;i<256;i++){let x=0n;for(let j=0;j<n;j+=8)x|=BigInt(random(256))<<BigInt(j);let mismatch=M.reduce((m,r,i)=>m|(BigInt(parity(r.mask&x)^r.rhs)<<BigInt(i)),0n);if(im.includes(mismatch)!==holds(q.out,x))throw Error("large image check");test++}large.push({n,periodRank:B.length,imageWords:im.length,outRows:q.out.length,products:q.products,xors:q.xors,tests:test})}
 return {cases,points,orbitChecks,products,xors,maxr,large};
}
if(typeof module!=="undefined")module.exports={project,holds,run};

if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(run(),null,2));
