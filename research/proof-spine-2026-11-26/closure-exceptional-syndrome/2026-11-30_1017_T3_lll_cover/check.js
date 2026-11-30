function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)}, pow=(a,b)=>BigInt(a)**BigInt(b);
 assert(27*2197>=38416,"LLL condition"); // x(1-x)^3 =2197/38416
 assert(pow(8,24)*pow(13,16)<=pow(2,3)*pow(7,24)*pow(14,16),"delta <= 1/4");
 assert(pow(3,6)*pow(13,4)>=pow(2,9)*pow(14,4),"P2");
 let fib=[0n,1n];for(let j=2;j<=260;j++)fib.push(fib[j-1]+fib[j-2]);
 let componentChecks=0;for(let l=1;l<=250;l++){let path=fib[l+2],num=2*l-(l-1)+Math.floor(l/2);
 if(l===2)assert(pow(3,24)*pow(13,16)>=pow(2,9*num)*pow(14,16),"path2");
 else assert(pow(path,24)*pow(7,48)*pow(14,32)>=pow(2,9*num)*pow(8,48)*pow(13,32),"path "+l);
 componentChecks++;if(l>=3){let cyc=fib[l-1]+fib[l+1],n= l+Math.ceil(l/2);assert(pow(cyc,8)>=pow(2,3*n),"cycle "+l);componentChecks++}}
 let state=4419;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
 function randomF(n){for(let k=0;k<100000;k++){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let j=a.length-1;j>0;j--){let i=rnd(j+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let j=0;j<a.length;j+=3)F.push(a.slice(j,j+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generation")}
 const S=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]];
 const U=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].flatMap((p,i)=>S(p,4+3*i,5+3*i,6+3*i));
 let V=U.map(c=>c.slice()); V[0][0]=-1;V[10][0]=1;
 function rank(rows,n){let B=Array(n).fill(0),d=n;for(let a of rows){while(a){let k=31-Math.clz32(a);if(B[k])a^=B[k];else{B[k]=a;d--;break}}}return d}
 const bit=l=>1<<(Math.abs(l)-1),truth=(l,x)=>!!(x&bit(l))===(l>0);
 let formulae=[];for(let n of [6,9,12])for(let i=0;i<6;i++)formulae.push([n,randomF(n)]);formulae.push([15,U],[15,V]);
 let assignments=0,bins=0,certs=0,goodTripleCerts=0,goodTriples=0,controls=[];
 for(let [n,F] of formulae){let N=2**n,rows=F.map(c=>c.reduce((a,l)=>a|bit(l),0)),E=new Uint8Array(N),all=0;for(let x=0;x<N;x++){E[x]=F.reduce((a,c)=>a+ +!c.some(l=>truth(l,x)),0);if(!E[x])all++;}assignments+=N;
 for(let r=0;r<=2;r++){let dg=rank(rows.concat(Array.from({length:r},(_,i)=>1<<i)),n),G=Array.from({length:1<<r},()=>Array(F.length+1).fill(0));for(let x=0;x<N;x++)G[x&((1<<r)-1)][E[x]]++;
 for(let hist of G){let c=0;for(let e=0;e<hist.length;e++){let z=hist[e];c+=z;if(z){assert(pow(z,11)>=pow(2,Math.max(0,3*(dg-2*r-5*e))),"exact bin");assert(pow(c,11)>=pow(2,Math.max(0,3*(dg-2*r+3*e))),"cum bin");bins+=2}}}
 for(let x=0;x<N;x+=(n<=9?1:17)){let T=F.map(c=>c.filter(l=>truth(l,x)).map(bit)),e=E[x];for(let exact of [true,false]){let own=Array(n).fill(0),p0=(1<<r)-1,viol=0;for(let i=0;i<F.length;i++){if(T[i].length===1){p0|=T[i][0];own[31-Math.clz32(T[i][0])]++}if(!T[i].length)viol|=rows[i]}let nu=0;for(let v=0;v<n;v++)if((viol&~p0)&(1<<v))nu++;let a2=own.filter(o=>o===2).length, hist=G[x&((1<<r)-1)],em=hist.findIndex(z=>z>0),Z=exact?hist[e]:hist.slice(0,e+1).reduce((a,b)=>a+b,0);assert(nu<=Math.min(3*e,9*(e-em)),"nu");let ex=exact?dg-2*r-2*nu+e+2*a2:dg-2*r+3*e+2*a2;assert(pow(Z,11)>=pow(2,Math.max(0,3*ex)),"refined bin");let protectedMask=exact?p0|viol:p0;let free=((1<<n)-1)^protectedMask;let edges=new Set(),trip=[];for(let t of T){if(t.length<2||t.some(b=>!(free&b)))continue;let s=t.reduce((a,b)=>a|b,0);if(t.length===2)edges.add(s);else trip.push(s)}
 let adj=Array(n).fill(0);for(let edge of edges)for(let i=0;i<n;i++)if(edge&(1<<i))adj[i]|=edge^(1<<i);let P2=0,rem=free;while(rem){let z=rem&-rem,front=z,comp=z;while(front){let b=front&-front;front^=b;let add=adj[31-Math.clz32(b)]&~comp;comp|=add;front|=add}rem&=~comp;if((comp&(comp-1))!==0&&(comp&(comp-1)&((comp&(comp-1))-1))===0)P2|=comp}
 let good=trip.filter(s=>(s&~P2)===0),bad=trip.filter(s=>(s&~P2)!==0),I=0,J=0,M=0;for(let s=free;;s=(s-1)&free){if([...edges].every(q=>(s&q)!==q)){I++;if(good.every(q=>(s&q)!==q)){J++;if(bad.every(q=>(s&q)!==q))M++}}if(!s)break}
 assert(pow(J,1)*pow(14,good.length)>=pow(I,1)*pow(13,good.length),"LLL good");assert(pow(M,1)*pow(8,bad.length)>=pow(J,1)*pow(7,bad.length),"bad injection");certs++;if(good.length){goodTripleCerts++;goodTriples+=good.length}
 } }
 } controls.push({n,sat:all,min:E.reduce((a,b)=>Math.min(a,b),255)});
 }
 // Synthetic 3 independent K2 components and two disjoint triples using their opposite endpoints.
 let goodSynthetic=0;for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)if(!(a===1&&b===1&&c===1)&&!(a===2&&b===2&&c===2))goodSynthetic++;
 assert(goodSynthetic===25,"synthetic");
 return {componentChecks,formulae:formulae.length,assignments,bins,certs,goodTripleCerts,goodTriples,goodSynthetic,controls}
}
console.log(JSON.stringify(check(),null,2));
