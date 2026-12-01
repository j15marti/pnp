'use strict';
function dualTest(){
 let seed=0x7be9133a;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
 function assert(x,s){if(!x)throw Error(s);}
 function reach(n,E,s){let A=Array.from({length:n},()=>[]);for(let [u,v] of E)A[u].push(v);let R=new Uint8Array(n),Q=[s];R[s]=1;for(let i=0;i<Q.length;i++)for(let v of A[Q[i]])if(!R[v]){R[v]=1;Q.push(v);}return R;}
 function val(G,x){return !!reach(G.n,G.E.filter(e=>!e[2]||!!x[Math.abs(e[2])-1]===(e[2]>0)),0)[G.n-1];}
 function terminal(G,p,d,owner,a){let v=owner==="A";for(let b=0;b<2**(d-p);b++){let x=Array.from({length:d},(_,i)=>i<p?(a>>i)&1:(b>>(i-p))&1);let f=val(G,x);v=owner==="A"?v&&f:v||f;}return v;}
 function reduce(G,p,d,owner){let F=G.E.filter(e=>!e[2]),H=owner==="A"?F:G.E,R=Array.from({length:G.n},(_,i)=>reach(G.n,H,i)),P=new Set();
 for(let i=p+1;i<=d;i++){let L=G.E.filter(e=>Math.abs(e[2])===i);if(L.length!==2||L[0][2]!==-L[1][2])continue;let [a,b]=L;
 if(owner==="E"){if(!R[a[1]][b[0]]&&!R[b[1]][a[0]])P.add(i);}
 else{let inside=[0,a[0],b[0]],outside=[G.n-1,a[1],b[1]];if(inside.some(u=>outside.some(v=>R[u][v])))P.add(i);}
 }
 return {G:{n:G.n,E:G.E.filter(e=>owner==="E"||!P.has(Math.abs(e[2]))).map(e=>owner==="E"&&P.has(Math.abs(e[2]))?[e[0],e[1],0]:e)},P};}
 let stats={games:0,publicComparisons:0,removed:{E:0,A:0},strict:{E:0,A:0},cutCriterionChecks:0,counterexamples:{}};
 for(let it=0;it<4000;it++){let n=3+rnd(5),d=1+rnd(4),p=rnd(d),owner=it%2?"E":"A",E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(4)===0)E.push([i,j,0]);for(let l=1;l<=d;l++)for(let s of [1,-1]){let i=rnd(n-1),j=i+1+rnd(n-i-1);E.push([i,j,s*l]);}let G={n,E},r=reduce(G,p,d,owner);stats.games++;stats.removed[owner]+=r.P.size;if(r.P.size)stats.strict[owner]++;
 for(let a=0;a<2**p;a++){assert(terminal(G,p,d,owner,a)===terminal(r.G,p,d,owner,a),"pointwise terminal mismatch");stats.publicComparisons++;}
 if(owner==="A"){let F=E.filter(e=>!e[2]);for(let l=p+1;l<=d;l++){let [e,f]=E.filter(e=>Math.abs(e[2])===l);let cut=false;for(let S=1;S<2**n;S+=2){if(S&(1<<(n-1)))continue;let cross=g=>!!(S&(1<<g[0]))&&!(S&(1<<g[1]));if(!F.some(cross)&&cross(e)&&cross(f)){cut=true;break;}}assert(cut===!r.P.has(l),"cut criterion mismatch");stats.cutCriterionChecks++;}}
 }
 function mixed(G,Q){let x=[];function f(i){if(i===Q.length)return val(G,x);x[i]=0;let a=f(i+1);x[i]=1;let b=f(i+1);return Q[i]==="E"?a||b:a&&b;}return f(0);}
 // Parallel paths for equality: early existential x cannot be promoted.
 let GE={n:4,E:[[0,1,1],[1,3,2],[0,2,-1],[2,3,-2]]};
 let badE={n:4,E:GE.E.map(e=>Math.abs(e[2])===1?[e[0],e[1],0]:e)};
 assert(!mixed(GE,["E","A"])&&mixed(badE,["E","A"]),"early existential");
 // Two serial stages x OR y, NOT x OR NOT y: early universal x cannot be deleted.
 let GA={n:3,E:[[0,1,1],[0,1,2],[1,2,-1],[1,2,-2]]};
 let badA={n:3,E:GA.E.filter(e=>Math.abs(e[2])!==1)};
 assert(mixed(GA,["A","E"])&&!mixed(badA,["A","E"]),"early universal");
 stats.counterexamples={earlyE:[false,true],earlyA:[true,false]};
 return stats;
}
if(require.main===module) console.log(JSON.stringify(dualTest(),null,2));
