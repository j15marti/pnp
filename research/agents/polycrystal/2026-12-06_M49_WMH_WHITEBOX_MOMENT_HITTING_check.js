'use strict';
function check(){
let seed=0x91ab53cd;
function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
function parity(x){let r=0;while(x){r^=1;x&=x-1;}return r;}
function rank(rows,N){let a=rows.slice(),r=0;for(let i=0;i<N;i++){let t=a.findIndex((x,k)=>k>=r&&(x>>i&1));if(t<0)continue;[a[t],a[r]]=[a[r],a[t]];for(let k=0;k<a.length;k++)if(k!==r&&(a[k]>>i&1))a[k]^=a[r];r++;}return r;}
function nullBasis(rows,N){let a=rows.slice(),r=0,p=[];for(let i=0;i<N;i++){let t=a.findIndex((x,k)=>k>=r&&(x>>i&1));if(t<0)continue;[a[t],a[r]]=[a[r],a[t]];for(let k=0;k<a.length;k++)if(k!==r&&(a[k]>>i&1))a[k]^=a[r];p.push(i);r++;}let out=[];for(let i=0;i<N;i++)if(!p.includes(i)){let v=1<<i;for(let k=0;k<r;k++)if(a[k]>>i&1)v|=1<<p[k];out.push(v);}return out;}
function val(f,x,N){return parity(f&x)^((f>>N)&1);}
function pop(x){let k=0;while(x){k++;x&=x-1;}return k;}
function moment(gates,O,n,j,mask){const g=gates.length,N=n+g,low=(1<<N)-1,k=pop(mask);let ans=k===n?1:0;for(let J=0;J<(1<<g);J++){if(pop(J)>j||pop(J)>k-(n-g))continue;let rows=[];for(let i=0;i<g;i++){if(J>>i&1)rows.push(1<<(n+i));else for(const f of gates[i])rows.push((f&low)|(((f>>N&1)^1)<<N));}for(let i=0;i<n;i++)if(mask>>i&1){let f=O[i];rows.push((f&low)|(((f>>N&1)^1)<<N));}if(rank(rows.map(x=>x&low),N)===N&&rank(rows,N+1)===N)ans^=1;}return ans;}
function truth(gates,O,n){let g=gates.length,N=n+g,c=Array(1<<n).fill(0);for(let x=0;x<(1<<n);x++){let v=x;for(let i=0;i<g;i++)if(val(gates[i][0],v,N)&val(gates[i][1],v,N))v|=1<<(n+i);let y=0;for(let i=0;i<n;i++)y|=val(O[i],v,N)<<i;c[y]++;}return c;}
function transform(gates,O,n){let g=gates.length,N=n+g,low=(1<<N)-1,A=gates.flat().map(x=>x&low),K=nullBasis(A,N),W=[];for(const x of K){let y=0;for(let i=0;i<n;i++)y|=parity(O[i]&x)<<i;if(rank([...W,y],n)>W.length)W.push(y);}let l=W.length,h=K.length-l,vertical=nullBasis(W,n),horizontal=[];for(let i=0;i<n;i++)if(rank([...vertical,...horizontal,1<<i],n)>vertical.length+horizontal.length)horizontal.push(1<<i);
let out=[...horizontal,...vertical].map(v=>O.reduce((a,f,i)=>a^((v>>i&1)?f:0),0));return {out,l,h};}
let circuits=0, comparisons=0, promises=0, rankCases=0, omitted=0,certificates=0;
function test(n,gates,O){let g=gates.length,m=n-g,N=n+g,{out,l,h}=transform(gates,O,n),c=truth(gates,out,n),d=c.filter(x=>x===0).length;circuits++;for(let j=0;j<=Math.min(3,g+1);j++){let k0=Math.min(n,m+j),actual=false,alg=false;for(let mask=0;mask<(1<<n);mask++){if(pop(mask)>k0)continue;let target=0;for(let y=0;y<c.length;y++)if((y&mask)===mask)target^=1^(c[y]&1);let computed=moment(gates,out,n,j,mask);if(target!==computed)throw Error("moment mismatch");comparisons++;actual ||= !!target;
if(h>j){if(target!==(mask===(1<<n)-1?1:0))throw Error("hidden kernel");rankCases++;}else if(pop(mask&((1<<l)-1))<l-j){if(target)throw Error("omitted moment");omitted++;}else alg ||= !!computed;
}if(h>j)alg=k0===n;if(alg!==actual)throw Error("decision mismatch");if(alg){certificates++;if(!d)throw Error("false positive");}if(d===0||2*d<2**(m+j+1)){promises++;if(alg!==(d>0))throw Error("promise mismatch");}}}
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let x=0;x<16;x++)for(let y=0;y<16;y++){let f=v=>(v&3)|((v&4)<<1);test(2,[[f(a),f(b)]],[x,y]);}
for(let n=1;n<=8;n++)for(let g=0;g<n;g++)for(let t=0;t<25;t++){let N=n+g;let f=k=>(rnd()&((1<<k)-1))|((rnd()&1)<<N);let gates=Array.from({length:g},(_,i)=>[f(n+i),f(n+i)]);let out=Array.from({length:n},()=>f(N));test(n,gates,out);}
return {circuits,comparisons,promises,rankCases,omitted,certificates};
}
console.log(check());
