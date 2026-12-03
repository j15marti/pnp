// Independent exhaustive matching test; run node this_file.js
function check(){
 let seed=162026;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function rank(v){let B=[];for(let z of v){for(let i=30;i>=0&&z;i--)if(z&(1<<i)){if(B[i])z^=B[i];else{B[i]=z;break}}}return B.filter(Boolean)}
 function pc(x){let n=0;while(x){x&=x-1;n++}return n}
 function syn(x,H){return H.reduce((a,h,i)=>a|((pc(x&h)&1)<<i),0)}
 let graphs=0,hulls=0,zero=0,weighted=0,rank01=0;
 for(let z=0;z<300;z++){let n=2+rand(7),E=Array.from({length:n},()=>[]),mandatory=0,term=[];
 for(let i=0;i<n;i++){if(rand(4)==0)mandatory|=1<<i;else if(rand(5)!=0)term.push(i);for(let j=0;j<i;j++)if(rand(100)<46){let w=rand(9)-4;E[i].push([j,w]);E[j].push([i,w])}}
 let costs=new Map();function rec(U,M,c){if(!U){if((M&mandatory)!=mandatory)return;let x=term.reduce((a,v,i)=>a|(((M>>v)&1)<<i),0);costs.set(x,Math.min(costs.get(x)??Infinity,c));return}
 let i=31-Math.clz32(U&-U),V=U^(1<<i);rec(V,M,c);for(let [j,w] of E[i])if(V&(1<<j))rec(V^(1<<j),M|(1<<i)|(1<<j),c+w)}
 rec((1<<n)-1,0,0);if(!costs.size)continue;graphs++;
 let opt=Math.min(...costs.values()),S=[...costs].filter(([x,c])=>c==opt).map(([x])=>x),a=S[0],b=term.length,B=rank(S.filter(x=>pc(x^a)<=2).map(x=>x^a)),L=rank(S.map(x=>x^a));
 if(B.length!=L.length)throw Error("hull");hulls++;
 for(let j=0;j<20;j++){let H=Array.from({length:1+rand(4)},()=>rand(1<<b)),h=rand(1<<H.length),t=rank(B.map(x=>syn(x,H))).length,r=rank(H).length;
 let F=S.filter(x=>syn(x,H)==h),near=F.filter(x=>pc(x^a)<=2*t);if(!!F.length!=!!near.length)throw Error("zero radius");zero++;
 if(t<=1){let U=rank([...B.map(x=>syn(x,H)),h^syn(a,H)]);if(!!F.length!=(U.length==t))throw Error("rank one");rank01++}
 let W=[...costs].filter(([x])=>syn(x,H)==h),Q=W.filter(([x])=>pc(x^a)<=2*r);
 if(Math.min(...W.map(x=>x[1]))!=Math.min(...Q.map(x=>x[1])))throw Error("weighted radius");weighted++}
 }
 // Exact-one-of-three is a rank-two affine-hull false positive.
 let S=[1,2,4],H=[3,5],h=0,a=1; if(S.some(x=>syn(x,H)==h)||rank(S.map(x=>syn(x^a,H)).concat([h^syn(a,H)])).length!=2)throw Error("rank-two control");
 // Sharp radius for disjoint paired terminals: target forces both endpoints of each edge.
 for(let r=1;r<=7;r++){let t=(1<<(2*r))-1;let R=Array.from({length:r},(_,i)=>3<<(2*i));let X=[0];for(let m of R)X=X.concat(X.map(x=>x^m));let H=R.map(m=>m&-m);let feasible=X.filter(x=>syn(x,H)==(1<<r)-1);if(feasible.length!=1||feasible[0]!=t||pc(t)!=2*r)throw Error("sharp")}
 return {graphs,hulls,zero,weighted,rank01,rank_two_counterexamples:1,sharp_radius_controls:7};
}
console.log(JSON.stringify(check()));
