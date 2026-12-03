// Node.js standard library only. Exhaustive small graph and guarded wheel checks.
"use strict";
function check(x,msg){if(!x)throw Error(msg);}
function graph(n,mask){let e=[],i=0;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++,i++)if(mask&(1<<i))e.push([a,b]);return e;}
function brute(n,e){const a=Array(n).fill(0);function rec(i){if(i===n)return e.every(([x,y])=>a[x]!==a[y]);for(let c=0;c<3;c++){a[i]=c;if(e.every(([x,y])=>y!==i||a[x]!==c)&&rec(i+1))return true;}return false;}return rec(0);}
function dominates(n,base,D){return Array.from({length:n},(_,v)=>v).every(v=>D.includes(v)||base.some(([a,b])=>(a===v&&D.includes(b))||(b===v&&D.includes(a))));}
function sat2(n,clauses){let adj=Array.from({length:2*n},()=>[]);for(const [a,b] of clauses){adj[a^1].push(b);adj[b^1].push(a);}function reaches(a,b){let seen=new Set([a]),q=[a];for(let i=0;i<q.length;i++)for(const x of adj[q[i]])if(!seen.has(x)){seen.add(x);q.push(x);}return seen.has(b);}for(let i=0;i<n;i++)if(reaches(2*i,2*i+1)&&reaches(2*i+1,2*i))return false;return true;}
function palette(n,e,base,D){check(dominates(n,base,D),"not dominating");let fixed=Array(n).fill(-1);function rec(i){if(i<D.length){for(let c=0;c<3;c++){fixed[D[i]]=c;if(rec(i+1))return true;}return false;}
let lists=Array.from({length:n},(_,v)=>{if(fixed[v]>=0)return [fixed[v]];let nb=base.find(([a,b])=>(a===v&&D.includes(b))||(b===v&&D.includes(a)));let x=nb[0]===v?nb[1]:nb[0];return [0,1,2].filter(c=>c!==fixed[x]);});
let cnf=[];for(const [a,b] of e)for(let c=0;c<3;c++){let x=lists[a].indexOf(c),y=lists[b].indexOf(c);if(x<0||y<0)continue;if(lists[a].length===1&&lists[b].length===1)return false;if(lists[a].length===1){let l=2*b+(y^1);cnf.push([l,l]);}else if(lists[b].length===1){let l=2*a+(x^1);cnf.push([l,l]);}else cnf.push([2*a+(x^1),2*b+(y^1)]);}
return sat2(n,cnf);}
return rec(0);}
function wheel(m,mask){let e=[];for(let i=1;i<=m;i++)e.push([0,i]);for(let i=1;i<=m;i++)if(mask&(1<<(i-1)))e.push([Math.min(i,i%m+1),Math.max(i,i%m+1)]);return e;}
let stats={graphs:0,dominationComparisons:0,wheelMasks:0,edgeDeletionComparisons:0,vertexCoverComparisons:0,affinePairChecks:0,binaryAffineHullChecks:0,guardedSourceComparisons:0};
for(let n=1;n<=5;n++)for(let mask=0;mask<(1<<(n*(n-1)/2));mask++){let e=graph(n,mask),b=brute(n,e);stats.graphs++;for(let z=0;z<(1<<n);z++){let D=Array.from({length:n},(_,i)=>i).filter(i=>(z>>i)&1);if(dominates(n,e,D)){check(palette(n,e,e,D)===b,"palette mismatch");stats.dominationComparisons++;}}}
for(let m of [3,5,7,9,11]){let all=(1<<m)-1,base=wheel(m,0),full=wheel(m,all);check(!brute(m+1,full),"odd wheel SAT");for(let i=0;i<full.length;i++){check(brute(m+1,full.filter((_,j)=>i!==j)),"edge critical");stats.edgeDeletionComparisons++;}
let vc=m+1;for(let s=0;s<(1<<(m+1));s++){if(full.every(([a,b])=>((s>>a)&1)||((s>>b)&1)))vc=Math.min(vc,s.toString(2).replace(/0/g,"").length);}check(vc===(m+3)/2,"vertex cover");stats.vertexCoverComparisons++;
for(let mask=0;mask<=all;mask++){let e=wheel(m,mask);check(palette(m+1,e,base,[0])===(mask!==all),"guard wheel mismatch");stats.wheelMasks++;}
let v=3*(m+1),binary=[];for(let x=0;x<=m;x++)for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)binary.push([3*x+a,3*x+b]);for(let [a,b] of full)for(let c=0;c<3;c++)binary.push([3*a+c,3*b+c]);for(let i=-1;i<v;i++){check(binary.every(([a,b])=>a!==i||b!==i),"basis model");stats.binaryAffineHullChecks++;}
for(let a=0;a<v;a++)for(let b=a+1;b<v;b++){for(let aa=0;aa<2;aa++)for(let bb=0;bb<2;bb++){let w=Array(v).fill(0);w[a]=aa;w[b]=bb;for(let x=0;x<=m;x++){let free=[3*x,3*x+1,3*x+2].find(j=>j!==a&&j!==b);w[free]^=1^w[3*x]^w[3*x+1]^w[3*x+2];}check(w[a]===aa&&w[b]===bb&&Array.from({length:m+1},(_,x)=>w[3*x]^w[3*x+1]^w[3*x+2]).every(t=>t===1),"pair projection");stats.affinePairChecks++;}}}
let state=23;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n;}
for(let t=0;t<250;t++){let n=1+rand(4),m=3+2*rand(3),clauses=Array.from({length:m},()=>Array.from({length:rand(4)},()=>[rand(n),rand(2)]));for(let u=0;u<(1<<n);u++){let mask=0;for(let i=0;i<m;i++)if(clauses[i].some(([v,b])=>((u>>v)&1)===b))mask|=1<<i;let e=wheel(m,mask);check(palette(m+1,e,wheel(m,0),[0])===!clauses.every(c=>c.some(([v,b])=>((u>>v)&1)===b)),"source mapping");stats.guardedSourceComparisons++;}}
console.log(JSON.stringify(stats));
