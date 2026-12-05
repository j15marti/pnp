// M49-RMC: finite checks; node M49_RMC_check.js
function main() {
 const count={codewords:0,rankOneTrace:0,jointIndependence:0,cauchy:0,posterior:0};
 function ok(x,key){if(!x)throw Error(key);count[key]++;}
 function mul(a,b,k,poly){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<k))a^=poly;}return r;}
 function pow(a,e,k,p){let r=1;while(e){if(e&1)r=mul(r,a,k,p);e>>=1;a=mul(a,a,k,p);}return r;}
 function rank(rows){let basis=[];for(let v of rows){while(v){const i=31-Math.clz32(v);if(basis[i])v^=basis[i];else{basis[i]=v;break;}}}return basis.filter(Boolean).length;}
 function matrank(rows,k){return rank(rows);}
 function basis(A,d,p){let out=[];for(let j=0;j<=d;j++)for(let l=0;l<A;l++){let rows=Array(A).fill(0);for(let b=0;b<A;b++){let v=mul(1<<l,pow(1<<b,1<<j,A,p),A,p);for(let a=0;a<A;a++)if((v>>a)&1)rows[a]|=1<<b;}out.push(rows);}return out;}
 function flat(rows,A){let x=0;for(let a=0;a<A;a++)x|=rows[a]<<(a*A);return x;}
 function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
 for(const [A,d,p] of [[2,0,7],[4,1,19],[4,2,19]]){
  const B=basis(A,d,p),m=B.length,delta=A-d;
  for(let c=1;c<(1<<m);c++){let rows=Array(A).fill(0);for(let i=0;i<m;i++)if((c>>i)&1)for(let a=0;a<A;a++)rows[a]^=B[i][a];ok(matrank(rows,A)>=delta,"codewords");}
  const vec=B.map(x=>flat(x,A));
  // Distinct low-rank coordinate probes cannot disclose any nonzero code combination.
  for(let j=0;j<A*A;j++)for(let l=0;l<A*A;l++){if(j===l||delta>2){let probes=[1<<j,1<<l];ok(rank([...vec,...probes])===m+rank(probes),"jointIndependence");}}
  if(A===2){for(let j=0;j<A*A;j++)for(let v=0;v<2;v++){let hist=Array(1<<m).fill(0);for(let u=0;u<(1<<(A*A));u++)if(((u>>j)&1)===v){let h=0;for(let i=0;i<m;i++)h|=parity(u&vec[i])<<i;hist[h]++;}ok(hist.every(x=>x===hist[0]),"posterior");}}
 }
 // All GF(4) points on a 4-bit Boolean address; flatten 2+2.
 const B=basis(4,1,19).map(x=>flat(x,4));
 for(let z=0;z<256;z++){let coords=Array.from({length:4},(_,i)=>(z>>(2*i))&3);let weights=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++){let v=1;let address=a|(b<<2);for(let j=0;j<4;j++)v=mul(v,(address>>j)&1?coords[j]:1^coords[j],2,7);weights.push(v);}
  let probes=[];
  for(let mask=1;mask<4;mask++){let rows=Array(4).fill(0);for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(parity(weights[4*a+b]&mask))rows[a]|=1<<b;ok(rank(rows)<=2,"rankOneTrace");if(mask===1||mask===2)probes.push(flat(rows,4));}
  ok(rank([...B,...probes])===B.length+rank(probes),"jointIndependence");
 }
 // Cauchy matrices obtained by splitting an additive-coset index in half.
 function frank(rows,k,p){rows=rows.map(a=>a.slice());let r=0;for(let j=0;j<rows[0].length&&r<rows.length;j++){let i=r;while(i<rows.length&&!rows[i][j])i++;if(i===rows.length)continue;[rows[i],rows[r]]=[rows[r],rows[i]];let inv=pow(rows[r][j],(1<<k)-2,k,p);for(let l=j;l<rows[0].length;l++)rows[r][l]=mul(rows[r][l],inv,k,p);for(let u=0;u<rows.length;u++)if(u!==r&&rows[u][j]){let v=rows[u][j];for(let l=j;l<rows[0].length;l++)rows[u][l]^=mul(v,rows[r][l],k,p);}r++;}return r;}
 for(const [A,k,p] of [[2,3,11],[4,5,37]])for(let x=A*A;x<2*A*A;x++){let M=Array.from({length:A},(_,a)=>Array.from({length:A},(_,b)=>pow(x^a^(b*A),(1<<k)-2,k,p)));ok(frank(M,k,p)===A,"cauchy");}
 return count;
}
const results=main(); if(typeof console!=="undefined")console.log(results);
