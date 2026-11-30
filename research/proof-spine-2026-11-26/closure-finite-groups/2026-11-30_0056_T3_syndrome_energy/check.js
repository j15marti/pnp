// Node.js, no dependencies. Finite exact certificate and source-level differential controls.
function check(){
 const assert=(x,m)=>{if(!x)throw Error(m||"assert")};
 const G=[[-8,4,-9],[-6,8,-4],[6,9,8],[5,7,-3],[-7,-2,-1],[4,-7,5],[11,-2,-5],[-1,-4,2],[-9,10,6],[3,-8,9],[1,2,7],[-5,3,1],[-6,-3,12]];
 const bit=(x,i)=>(x>>(i-1))&1, wt=x=>{let k=0;while(x){k++;x&=x-1}return k};
 const occ=(row,x)=>row.reduce((a,l)=>a+(bit(x,Math.abs(l))^+(l<0)),0);
 function balance(F,n,ports=0){let a=Array.from({length:n+ports+1},()=>[0,0]),seen=new Set();for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3);let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k));seen.add(k);for(const l of c)a[Math.abs(l)][+(l<0)]++}assert(a.slice(1,n+1).every(z=>z[0]===2&&z[1]===2));assert(a.slice(n+1).every(z=>z[0]===1&&z[1]===0))}
 balance(G,9,3);
 let table=[],minSets=[],localChecks=0,literalChecks=0;
 for(let u=0;u<8;u++){let best=14,ys=[],hist={};for(let y=0;y<512;y++){let x=y+(u<<9),t=0,e=0;for(const c of G){let k=occ(c,x);t+=+(k%2===0);e+=+(k===0);literalChecks+=3}localChecks++;if(t<best){best=t;ys=[];hist={}}if(t===best){ys.push(y);hist[e]=(hist[e]||0)+1}}assert(best===1+wt(u)+2*(u===0));table.push({u,t:best,multiplicity:ys.length,minimumEnergyHistogram:hist,representative:ys[0]});minSets.push(new Set(ys))}
 // Partition by defective port rows at u=0, using a second parity-mask evaluator.
 let b=Array(8).fill(0),rep=Array(8).fill(-1),b0=0;
 for(let y=0;y<512;y++){let t=0,P=0;for(let j=0;j<G.length;j++){let row=G[j],p=1;for(let l of row)p^=bit(y,Math.abs(l))^+(l<0);t+=p;let l=row.find(l=>l>9);if(l&&p)P|=1<<(l-10)}if(P&&t===1+2*wt(P)){b[P]++;if(rep[P]<0)rep[P]=y}if(t===3&&P===0)b0++}
 for(let u=1;u<8;u++){let sum=0,signed=0;for(let P=1;P<8;P++)if((P&u)===P){sum+=b[P];signed+=(-1)**(wt(P)+1);assert(rep[P]>=0&&minSets[u].has(rep[P]))}assert(sum===table[u].multiplicity&&signed===1);let i=u&-u;assert(minSets[u].has(rep[i]));}
 let state=8417529;function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state}
 function gen(n){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let trial=0;trial<100000;trial++){for(let i=a.length-1;i>0;i--){let j=rand()%(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[],s=new Set(),ok=true;for(let i=0;i<a.length;i+=3){let c=a.slice(i,i+3),k=c.slice().sort((a,b)=>a-b).join(",");if(new Set(c.map(Math.abs)).size!==3||s.has(k)){ok=false;break}s.add(k);F.push(c)}if(ok)return F}throw Error("gen cap")}
 let controls=0,sourceWords=0,guardCells=0,sourceLitVisits=0,globalMinCounts=0;
 const F9=[[8,4,9],[-8,-4,-9],[6,-3,9],[-6,7,2],[-4,-6,1],[8,5,-7],[5,-3,-2],[-9,6,-1],[4,-7,-1],[1,-5,-2],[2,3,-5],[3,-8,7]];
 function test(F,n){balance(F,n);let E=[],T=[],W=[],minE=F.length,minT=13*F.length;for(let x=0;x<(1<<n);x++){let e=0,t=0,w=1n,sum=0;for(let c of F){let u=c.reduce((s,l,j)=>s|((bit(x,Math.abs(l))^+(l<0))<<j),0);e+=+(u===0);t+=table[u].t;sum+=wt(u);w*=BigInt(table[u].multiplicity);sourceLitVisits+=3}assert(sum===2*n&&t===F.length+2*n+2*e);E.push(e);T.push(t);W.push(w);minE=Math.min(minE,e);minT=Math.min(minT,t);sourceWords++}assert(minT===F.length+2*n+2*minE);
 for(let pin=-1;pin<n;pin++)for(let v=0;v<(pin<0?1:2);v++){let mE=F.length+1,mT=13*F.length+1,sourceCount=0,targetCount=0n,checkSum=0n;for(let x=0;x<E.length;x++)if(pin<0||bit(x,pin+1)===v){mE=Math.min(mE,E[x]);mT=Math.min(mT,T[x]);}for(let x=0;x<E.length;x++)if(pin<0||bit(x,pin+1)===v){if(E[x]===mE){sourceCount++;checkSum+=W[x]}if(T[x]===mT)targetCount+=W[x]}assert(mT===F.length+2*n+2*mE&&targetCount===checkSum&&sourceCount>0);guardCells++;globalMinCounts++}
 controls++}
 for(let n of [3,6,9,12])for(let j=0;j<12;j++)test(gen(n),n);
 test(F9,9);
 // Peer RLB-113 exact 64-state transfer on flip bits.
 function blockOK(a){const q=i=>bit(a,i);return !(q(1)&&q(2)&&q(3))&&!(q(4)&&q(5)&&q(6))&&(!q(1)||q(2)||q(6))&&(!q(4)||q(6)||q(1))&&(!q(6)||q(5)||q(2))}
 function link(a,b){const p=i=>bit(a,i),q=i=>bit(b,i);return blockOK(a)&&blockOK(b)&&(!q(2)||q(3)||p(5))&&(!q(3)||q(1)||p(4))&&(!p(5)||p(4)||q(3))}
 let edges=Array.from({length:64},()=>[]),loops=[],ind=Array(64).fill(0),pairs=0;
 for(let a=0;a<64;a++)for(let b=0;b<64;b++){pairs++;if(link(a,b)){if(a===b)loops.push(a);else{edges[a].push(b);ind[b]++}}}
 let q=Array.from({length:64},(_,i)=>i).filter(i=>ind[i]===0),top=0;while(q.length){let a=q.pop();top++;for(let b of edges[a])if(--ind[b]===0)q.push(b)}assert(top===64&&loops.length===4);
 function ring(g){let F=[];let v=(i,j)=>6*((i+g)%g)+j;for(let i=0;i<g;i++){let rows=[[v(i,1),-v(i,2),-v(i,6)],[v(i,2),-v(i,3),-v(i-1,5)],[v(i,3),-v(i,1),-v(i-1,4)],[v(i,4),-v(i,6),-v(i,1)],[v(i,5),-v(i,4),-v(i+1,3)],[v(i,6),-v(i,5),-v(i,2)],[v(i,1),v(i,2),v(i,3)],[v(i,4),v(i,5),v(i,6)]];F.push(...rows)}balance(F,6*g);return F}
 function uniformCount(g){let F=ring(g),sum=0n,per=[];for(let a of loops){let v=63^a,w=1n;for(let row of F){let u=row.reduce((s,l,j)=>s|((bit(v,(Math.abs(l)-1)%6+1)^+(l<0))<<j),0);assert(u!==0&&wt(u)%2===1);w*=BigInt(table[u].multiplicity)}sum+=w;per.push(w.toString())}return {sum,per}}
 const base=uniformCount(2);let ringControls=[];for(let g of [4,8,16,32,64,128,256]){let n=6*g,A=uniformCount(g),B=uniformCount(g-2).sum*base.sum;for(let k of [1,2,4,8]){let K=BigInt(13*n)**BigInt(k);assert(A.sum>=K&&B>=K)}ringControls.push({g,n,sourceCounts:[4,16],targetMinSyndrome:20*g,log2TargetCounts:[A.sum.toString(2).length-1,B.toString(2).length-1],capExponentsChecked:[1,2,4,8]})}
 return {G,table,b,rep,b0,localChecks,literalChecks,controls,sourceWords,guardCells,globalMinCounts,sourceLitVisits,ringTransferPairs:pairs,ringSelfLoopsFlipBits:loops,ringDAGVertices:top,ringControls}
}
if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(check(),null,2));
