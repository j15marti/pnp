const test = function test(){
 const A=(v,s)=>{if(!v)throw Error(s)}, stats={formulas:0,assignments:0,ballComparisons:0,coefficientChecks:0,connectedSupports:0,localSubsets:0,cutChecks:0,highTailChecks:0,growing:[],paired:[]};
 let seed=376145; const rnd=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 function shuffle(a){for(let i=a.length-1;i;i--){let j=rnd()%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const bit=i=>1n<<BigInt(i), has=(s,i)=>!!(s&bit(i)), pc=s=>{let k=0;while(s){s&=s-1n;k++}return k};
 function* subs(s){for(let t=s;;t=(t-1n)&s){yield t;if(!t)break}}
 function formula(n,pure){for(let tr=0;tr<20000;tr++){let F=[],a=[];if(pure){for(let sign of [1,1,-1,-1]){let v=shuffle(Array.from({length:n},(_,i)=>sign*(i+1)));for(let j=0;j<n;j+=3)F.push(v.slice(j,j+3))}}else{for(let i=1;i<=n;i++)a.push(i,i,-i,-i);shuffle(a);for(let j=0;j<a.length;j+=3)F.push(a.slice(j,j+3))}if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generator")}
 function graph(F,n){let adj=Array(n).fill(0n),edges=[],P=Array(n).fill(0),M=P.slice();for(let c of F){for(let l of c)(l>0?P:M)[Math.abs(l)-1]++;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let u=Math.abs(c[i])-1,v=Math.abs(c[j])-1;adj[u]|=bit(v);adj[v]|=bit(u);edges.push([u,v])}}A(P.every((p,i)=>p===2&&M[i]===2),"balance");return {adj,edges}}
 const E=(F,s)=>F.reduce((e,c)=>e+Number(c.every(l=>has(s,Math.abs(l)-1)!==(l>0))),0);
 function ball(F,n,g,a,L,allowed){let width=BigInt(n+1),mask=(1n<<width)-1n,baseE=E(F,a),Q=Array(L+1).fill(0n),cache=new Map(),level=new Set();
 function local(T){if(cache.has(T))return cache.get(T);let P=Array(L+1).fill(0n),D=P.slice();for(let S of subs(T)){let j=pc(S),exp=4*j+E(F,a^S)-baseE;A(exp>=0&&exp<=8*j,"weight");P[j]+=1n<<(width*BigInt(exp));stats.localSubsets++}for(let j=1;j<=L;j++){let v=BigInt(j)*P[j];for(let i=1;i<j;i++)v-=D[i]*P[j-i];D[j]=v}cache.set(T,D);return D}
 for(let i=0;i<n;i++)if(has(allowed,i))level.add(bit(i));
 for(let j=1;j<=L;j++){let next=new Set();for(let U of level){stats.connectedSupports++;for(let T of subs(U)){let s=(j-pc(T))%2?-1n:1n,D=local(T);for(let h=j;h<=L;h++)Q[h]+=s*D[h]}if(j<L){let B=0n;for(let i=0;i<n;i++)if(has(U,i))B|=g.adj[i];B&=allowed&~U;for(let i=0;i<n;i++)if(has(B,i))next.add(U|bit(i))}}level=next}
 let P=Array(L+1).fill(0n);P[0]=1n;for(let j=1;j<=L;j++){let v=0n;for(let i=1;i<=j;i++)v+=Q[i]*P[j-i];A(v%BigInt(j)===0n,"integer");P[j]=v/BigInt(j);A(P[j]>=0n,"nonnegative")}
 return P.map((v,j)=>Array.from({length:8*j+1},(_,h)=>(v>>(width*BigInt(h)))&mask))
 }
 function guardBall(F,n,g,a,L,guard){let allowed=(1n<<BigInt(n))-1n,required=0n;for(let [i,b] of guard){if(has(a,i)===b)allowed&=~bit(i);else required|=bit(i)}let out=Array.from({length:L+1},(_,j)=>Array(8*j+1).fill(0n));for(let T of subs(required)){let P=ball(F,n,g,a,L,allowed&~T),sign=pc(T)%2?-1n:1n;for(let j=0;j<=L;j++)for(let h=0;h<P[j].length;h++)out[j][h]+=sign*P[j][h]}return out}
 function check(F,n,g,a,L,guard,all=false){let P=guardBall(F,n,g,a,L,guard),ref=P.map(row=>row.map(()=>0n)),ea=E(F,a),allMask=(1n<<BigInt(n))-1n;
 function take(S){let x=a^S,j=pc(S);if(guard.every(([i,b])=>has(x,i)===b)){let h=4*j+E(F,x)-ea;ref[j][h]++}}
 function rec(i,S,j){take(S);if(j===L)return;for(let q=i;q<n;q++)rec(q+1,S|bit(q),j+1)}rec(0,0n,0);
 for(let j=0;j<=L;j++)for(let h=0;h<P[j].length;h++){A(P[j][h]===ref[j][h],"ball coefficient");stats.coefficientChecks++}stats.ballComparisons++;return P}
 function small(F,n,pure,paired=false){let g=graph(F,n),a=0n,max=-1,sat=0,full=(1n<<BigInt(n))-1n,hnum=1e9,hden=1;for(let s of subs(full)){let e=E(F,s);stats.assignments++;if(e>max){max=e;a=s}if(!e)sat++;let j=pc(s);if(j&&2*j<=n){let cut=g.edges.reduce((v,[i,k])=>v+Number(has(s,i)!==has(s,k)),0);if(cut*hden<hnum*j){hnum=cut;hden=j}stats.cutChecks++}}
 stats.formulas++;if(paired)stats.paired.push({n,sat,max,hnum,hden});
 let T=F.length/2-max;for(let e=max;e>=Math.max(0,max-2);e--){let t=F.length/2-e;if(!hnum)continue;let L=Math.floor(6*(T+t)*hden/hnum);for(let s of subs(full))if(E(F,s)>=e){A(Math.min(pc(s^a),n-pc(s^a))<=L,"localization");stats.highTailChecks++}}
 for(let anchor of [a,a^full])check(F,n,g,anchor,Math.min(3,Math.floor((n-1)/2)),[[0,false],[n-1,true]]);
 }
 for(let n of [6,9,12])for(let pure of [false,true])for(let j=0;j<3;j++)small(formula(n,pure),n,pure);
 for(let yes of [false,true]){let F=[],n=3;for(let [u,v,w] of [[1,2,2],[yes?-1:1,-2,-2],[yes?1:-1,3,3],[-1,-3,-3]]){let a=++n,b=++n,c=++n;F.push([u,-a,b],[v,-b,c],[w,a,-c],[a,b,c],[-a,-b,-c])}small(F,n,false,true)}
 for(let n of [24,48,96]){let F=formula(n,true),g=graph(F,n);A(E(F,0n)===F.length/2,"pure top");let P=check(F,n,g,0n,2,[]);stats.growing.push({n,m:F.length,top:E(F,0n),twoFlipWords:P[2].reduce((a,b)=>a+b,0n).toString(),note:"radius-two coefficient check, expansion not certified"})}
 return stats
};
console.log(JSON.stringify(test(),null,2));
