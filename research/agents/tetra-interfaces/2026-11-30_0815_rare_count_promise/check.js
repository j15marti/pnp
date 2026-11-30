"use strict";
function main(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let rng=72341;function rand(n){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng%n;}
 const tr=(x,l)=>((x>>(Math.abs(l)-1))&1)^+(l<0);
 const energy=(F,x)=>F.reduce((s,r)=>s+ +r.every(l=>!tr(x,l)),0);
 function strict(F,n){let c=Array.from({length:n},()=>[0,0]),seen=new Set();for(let r of F){assert(new Set(r.map(Math.abs)).size===3,"distinct");let k=r.slice().sort((a,b)=>a-b).join();assert(!seen.has(k),"duplicate");seen.add(k);for(let l of r)c[Math.abs(l)-1][+(l<0)]++;}assert(c.every(x=>x[0]===2&&x[1]===2)&&3*F.length===4*n,"balance")}
 function randomF(n){for(let t=0;t<10000;t++){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));try{strict(F,n);return F}catch{}}throw Error("sampling")}
 let stats={roots:0,guardedCells:0,words:0,occupancyChecks:0,cumulativeRarityChecks:0,minimumChecks:0,singleFlipChecks:0,sparseHistComparisons:0,affineSystems:0,affineRowVisits:0,rarePromiseCells:0,uniquePromiseCells:0,offPromiseFalseNegatives:0};
 function affine(n,rows){stats.affineSystems++;const piv=new Map();for(let [a,b] of rows){stats.affineRowVisits++;while(a){let v=a&(-a),q=piv.get(v);if(!q){piv.set(v,[a,b]);break}a^=q[0];b^=q[1];}if(!a&&b)return 0n;}return 1n<<BigInt(n-piv.size)}
 const bit=i=>1n<<BigInt(i);
 function sparse(F,n,pins,L){const out=Array(F.length+1).fill(0n),m=F.length;
 let masks=F.map(r=>r.reduce((s,l)=>s|bit(Math.abs(l)-1),0n)),rhs=F.map(r=>1^r.reduce((s,l)=>s^+(l<0),0));
 let D=[];
 function visit(){let set=new Set(D),base=[];for(let j=0;j<m;j++)if(!set.has(j))base.push([masks[j],rhs[j]]);for(let [i,b] of pins)base.push([bit(i),b]);
 function patterns(k,e,rows){if(k===D.length){out[e]+=affine(n,rows);return;}let r=F[D[k]];for(let p of [0,3,5,6]){let more=r.map((l,i)=>[bit(Math.abs(l)-1),((p>>i)&1)^+(l<0)]);patterns(k+1,e+ +(p===0),rows.concat(more));}}
 patterns(0,0,base);}
 function go(i){visit();if(D.length===L)return;for(let j=i;j<m;j++){D.push(j);go(j+1);D.pop();}}
 go(0);return out;}
 function audit(F,n,pins,L){strict(F,n);stats.guardedCells++;let words=[],hist=Array(F.length+1).fill(0),low=hist.slice();const r=pins.length;
 for(let x=0;x<2**n;x++)if(pins.every(([i,b])=>((x>>i)&1)===b)){let c=[0,0,0,0],own=Array(n).fill(0);for(let row of F){let a=row.filter(l=>tr(x,l));c[a.length]++;if(a.length===1)own[Math.abs(a[0])-1]++;}
 let e=c[0],t=e+c[2];assert(3*e+2*c[1]+c[2]===2*n,"conservation");stats.occupancyChecks++;hist[e]++;if(t<=L)low[e]++;words.push({x,c,own,e,t});}
 stats.words+=words.length;let pref=hist.map((_,i)=>hist.slice(0,i+1).reduce((a,b)=>a+b,0));let min=hist.findIndex(v=>v);
 for(let a of words){let {x,c,own,e,t}=a;const n0=own.filter(v=>v===0).length,n2=own.filter(v=>v===2).length;assert(2*(n0-n2)===3*e+c[2],"owners");assert(3*e+c[2]+2*n2<=3*Math.log2(pref[e])+2*r+1e-9,"cumulative owner bound");stats.cumulativeRarityChecks++;
 if(e===min){let q=0,d=0,sum=0;for(let i=0;i<n;i++){let delta=energy(F,x^(1<<i))-e;stats.singleFlipChecks++;sum+=delta;if(!pins.some(([j])=>j===i)){assert(delta>=0,"minimum");q+=+(delta===0);d+=+(delta>0);}}
 assert(sum===c[1]-3*e,"flip sum");assert(2*q>=9*e+c[2]-6*r,"neutral bound");assert(hist[e]>=q+1,"singleton count");assert(hist[e]>=2**Math.ceil(q/9),"independent flips");stats.minimumChecks++;}
 }
 let z=sparse(F,n,pins,L);assert(z.every((v,i)=>v===BigInt(low[i])),"sparse affine comparison");stats.sparseHistComparisons+=z.length;
 if(hist[0]<=1){stats.uniquePromiseCells++;if(r===0){let odd=sparse(F,n,pins,0)[0];assert(odd===BigInt(hist[0]),"unique root");}}
 for(let e=0;e<hist.length;e++)if(pref[e]>0&&Math.floor(3*Math.log2(pref[e])+2*r)<=L){assert(pref[e]===low.slice(0,e+1).reduce((s,v)=>s+v,0),"rare promise");stats.rarePromiseCells++;}
 if(hist[0]>0&&z[0]===0n)stats.offPromiseFalseNegatives++;
 return {n,r,min,minCount:hist[min],sat:hist[0],oddOrSparseSat:String(z[0]),L};
 }
 let small=[];for(let n of [6,9,12])for(let i=0;i<12;i++){let F=randomF(n);stats.roots++;small.push(audit(F,n,[],2));let pins=[];for(let j=0;j<3;j++)pins.push([j,rand(2)]);small.push(audit(F,n,pins,2));}
 const S=(l,i)=>[[l[0],-i,i+1],[l[1],-(i+1),i+2],[l[2],i,-(i+2)],[i,i+1,i+2],[-i,-(i+1),-(i+2)]];
 const no=[...S([1,2,2],4),...S([1,-2,-2],7),...S([-1,3,3],10),...S([-1,-3,-3],13)];
 let yes=null;outer:for(let i=0;i<no.length;i++)for(let j=i+1;j<no.length;j++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(no[i][a]===-no[j][b]){let F=no.map(r=>r.slice());F[i][a]*=-1;F[j][b]*=-1;for(let x=0;x<32768;x++)if(!energy(F,x)){yes=F;break outer}}
 assert(yes,"yes twin");stats.roots+=2;let bks=[audit(no,15,[],2),audit(yes,15,[],2)];
 function ring(g){let F=[];for(let j=0;j<g;j++){let a=6*j+1,b=a+1,c=a+2,d=a+3,e=a+4,f=a+5,prev=6*((j+g-1)%g)+1,next=6*((j+1)%g)+1;F.push([a,-b,-f],[b,-c,-(prev+4)],[c,-a,-(prev+3)],[d,-f,-a],[e,-d,-(next+2)],[f,-e,-b],[a,b,c],[d,e,f]);}return F}
 // Independently certify all SAT ring words through 64-state transfer. Use actual two-block assignment and rows owned by each endpoint, with one directional seam at a time.
 const internal=[[1,-2,-6],[4,-6,-1],[6,-5,-2],[1,2,3],[4,5,6]],valid=(u)=>energy(internal,u)===0;
 let edges=Array.from({length:64},()=>[]),edgeChecks=0;
 for(let u=0;u<64;u++)for(let v=0;v<64;v++){edgeChecks++;let x=u|(v<<6);if(valid(u)&&valid(v)&&energy([[5,-4,-9],[8,-9,-5],[9,-7,-4]],x)===0)edges[u].push(v);}
 let loops=edges.flatMap((a,i)=>a.includes(i)?[i]:[]),indeg=Array(64).fill(0);for(let i=0;i<64;i++)for(let j of edges[i])if(j!==i)indeg[j]++;
 let queue=indeg.flatMap((d,i)=>d===0?[i]:[]),visited=0;for(let i=0;i<queue.length;i++){let u=queue[i];visited++;for(let v of edges[u])if(v!==u&&--indeg[v]===0)queue.push(v);}
 assert(visited===64&&loops.length===4,"ring transfer");
 let growth=[];for(let g of [2,4,8,16,32,64,128]){let F=ring(g),n=6*g;strict(F,n);let z=sparse(F,n,[],0)[0];assert(z===4n,"odd count ring");for(let v of loops){let x=Array.from({length:n},(_,i)=>(v>>(i%6))&1);assert(F.every(row=>row.some(l=>x[Math.abs(l)-1]^+(l<0))),"ring witness");}growth.push({n,m:F.length,N:8*(`p cnf ${n} ${F.length}\n`+F.map(r=>r.join(" ")+" 0\n").join("")).length,satExact:4,allOdd:String(z)});}
 // Guarded unique and zero-count cyclic roots, certified via implication cascade; no full sparse scan needed.
 let unique=[];for(let n of [12,24,48,96,192,384,768]){let F=Array.from({length:n},(_,i)=>[i+1,-((i+1)%n+1),-((i+2)%n+1)]);for(let i=1;i<=n;i+=3)F.push([i,i+1,i+2]);strict(F,n);let force=new Set([0,1]);for(let i=n-1;i>=2;i--){assert(force.has((i+1)%n)&&force.has((i+2)%n),"cascade");force.add(i);}
 assert(force.size===n,"all fixed");let yes=sparse(F,n,[[0,1],[1,1],[3,1]],0)[0],no=sparse(F,n,[[0,1],[1,1],[3,0]],0)[0];assert(yes===1n&&no===0n,"guarded affine count");unique.push({n,yes:String(yes),no:String(no),forced:force.size});}
 return {stats,bks,growth,unique,ring:{edgeChecks,edges:edges.reduce((a,b)=>a+b.length,0),loops,visited},small};
}
console.log(JSON.stringify(main(),null,2));
