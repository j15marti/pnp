
function geoDP(F,h,cap=1000000){
 let T=F.map(f=>({v:f.v.slice(),a:f.a.slice()})),elims=[],W={joins:0,score:0,rows:0,cap},status="UNKNOWN",witness=null;
 function tick(k=1){W.joins+=k;if(W.joins+W.score>cap)throw Error("CAP")}
 try{while(T.length){if(T.some(f=>!f.a.length)){status="UNSAT";break}let V=[...new Set(T.flatMap(f=>f.v))];if(!V.length){status="SAT";break}
 let best=null;for(let x of V){let B=T.filter(f=>f.v.includes(x)),U=[...new Set(B.flatMap(f=>f.v))].sort((a,b)=>a-b);W.score+=T.length;if(W.joins+W.score>cap)throw Error("CAP");if(!best||U.length<best.U.length)best={x,B,U}}
 let {x,B,U}=best;if(U.length>18)throw Error("WIDTH");let S=U.filter(v=>v!==x),pos=B.map(f=>f.v.map(v=>U.indexOf(v))),M=B.map(f=>new Set(f.a)),a=[],lift={};
 for(let w=0;w<2**U.length;w++){let ok=true;for(let i=0;i<B.length;i++){tick(pos[i].length+1);let y=pos[i].reduce((s,k,j)=>s|((w>>k&1)<<j),0);if(!M[i].has(y)){ok=false;break}}if(ok){let y=S.reduce((s,v,j)=>s|((w>>U.indexOf(v)&1)<<j),0);if(lift[y]===undefined){a.push(y);lift[y]=w>>U.indexOf(x)&1}}}
 elims.push({x,S,a,lift,width:U.length});W.rows+=a.length;T=T.filter(f=>!B.includes(f)).concat({v:S,a});
 }
 if(status==="SAT"){let z=Array(h).fill(0);for(let e of elims.slice().reverse()){let k=e.S.reduce((s,v,j)=>s|(z[v]<<j),0);if(e.lift[k]===undefined)throw Error("lift");z[e.x]=e.lift[k]}if(!F.every(f=>f.a.includes(f.v.reduce((s,v,j)=>s|(z[v]<<j),0))))throw Error("invalid");witness=z}
 }catch(e){if(!["WIDTH","CAP"].includes(e.message))throw e;status="UNKNOWN-"+e.message}
 return {status,W,elims,witness}
}
function gfSolve(F,h,cap=1000000){
 let D=new Map(),rows=[],W={checks:0,xors:0,candidates:0,cap},bad=false,enumerated=[],witness=null;
 function parity(x){let b=0;while(x){x&=x-1;b^=1}return b}
 function insert(x,b){while(x){let k=x.toString(2).length-1;if(!D.has(k)){D.set(k,[x,b]);return}let [y,c]=D.get(k);x^=y;b^=c;W.xors++}if(b)bad=true}
 for(let f of F){if(!f.a.length){bad=true;break}for(let q=1;q<2**f.v.length;q++){let b=parity(q&f.a[0]);if(f.a.every(w=>{W.checks++;return parity(q&w)===b})){let x=f.v.reduce((s,v,j)=>s|((q>>j&1)?1n<<BigInt(v):0n),0n);rows.push([x.toString(16),b]);insert(x,b)}}}
 let free=Array.from({length:h},(_,i)=>i).filter(i=>!D.has(i));let status=bad?"UNSAT":"UNKNOWN";
 if(!bad&&free.length<=16){let piv=[...D.keys()].sort((a,b)=>a-b);for(let k=0;k<2**free.length;k++){if(W.checks+W.xors+W.candidates>cap)break;let z=Array(h).fill(0);free.forEach((v,j)=>z[v]=k>>j&1);for(let i of piv){let [x,b]=D.get(i);for(let j=0;j<i;j++)if(x>>BigInt(j)&1n){b^=z[j];W.xors++}z[i]=b}
 let failed=-1;for(let i=0;i<F.length;i++){let f=F[i];W.candidates+=f.v.length+1;if(!f.a.includes(f.v.reduce((s,v,j)=>s|(z[v]<<j),0))){failed=i;break}}if(failed<0){status="SAT";witness=z;break}enumerated.push(failed)}
 if(enumerated.length===2**free.length)status="UNSAT";}
 return {status,rank:D.size,free:free.length,W,rows,basis:[...D].map(([k,[x,b]])=>[k,x.toString(16),b]),enumerated,witness}
}
function binaryProjection(F,h){
 let adj=Array.from({length:2*h},()=>[]),rows=[],bad=false,W=0;
 function ban(i,a,j,b){adj[2*i+a].push(2*j+(b^1));adj[2*j+b].push(2*i+(a^1));rows.push([i,a,j,b])}
 for(let f of F){if(!f.a.length){bad=true;break}for(let a=0;a<f.v.length;a++){let i=f.v[a],bits=0;for(let w of f.a){W++;bits|=1<<(w>>a&1)}for(let b=0;b<2;b++)if(!(bits>>b&1))ban(i,b,i,b);for(let b=a+1;b<f.v.length;b++){let j=f.v[b],mask=0;for(let w of f.a){W++;mask|=1<<((w>>a&1)+2*(w>>b&1))}for(let k=0;k<4;k++)if(!(mask>>k&1))ban(i,k&1,j,k>>1)}}}
 let reach=adj.map((_,i)=>{let s=new Set([i]),Q=[i];for(let j of Q)for(let k of adj[j]){W++;if(!s.has(k)){s.add(k);Q.push(k)}}return s});let conflict=[];for(let i=0;i<h;i++)if(reach[2*i].has(2*i+1)&&reach[2*i+1].has(2*i))conflict.push(i);return {status:bad||conflict.length?"UNSAT":"UNKNOWN",rows:rows.length,W,conflict}
}
function localSearch(F,h,cap=1000000){
 let W=0,best=Infinity,witness=null,seed=723;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 function score(a){let k=0;for(let f of F){W+=f.v.length+1;if(!f.a.includes(f.v.reduce((s,v,j)=>s|(a[v]<<j),0)))k++}return k}
 let starts=0;while(W<cap&&starts<32){starts++;let a=Array.from({length:h},()=>rand()>>>31),v=score(a);best=Math.min(best,v);if(!v){witness=a;break}while(W<cap){let b=v,k=-1;for(let j=0;j<h;j++){a[j]^=1;let q=score(a);a[j]^=1;if(q<b){b=q;k=j}if(W>=cap)break}if(k<0)break;a[k]^=1;v=b;best=Math.min(best,v);if(!v){witness=a;break}}if(witness)break}
 return {status:witness?"SAT":"UNKNOWN",W,best,starts,witness}
}
function compareLanes(X,peer){
 let h=X.vars.length,F=fused(X.chart,[]),out=[],rootW={index:0,probe:0,deletions:0,queue:0,cap:1e7};
 let Q=buildHub(F,h,rootW,"hub"),D=dualClose(Q,null,[],rootW,true);if(!D)throw Error("root already terminal");let R=rootProjection(Q,D).slice(0,Q.m);
 // Independent roots then hybrid on exact tuple projection. Geometry is min-width elimination, not a certified width lower bound.
 for(let [kind,T] of [["original",F],["semijoin",R]])out.push({kind,factors:T.length,words:T.reduce((s,f)=>s+f.a.length,0),affine:gfSolve(T,h),binary:binaryProjection(T,h),geometry:geoDP(T,h),stochastic:localSearch(T,h)});
 // After imported first-parent ablation, use exact sparse semijoin and affine carrier enumeration, not unsupported parent.
 if(peer){let gs=peer.translated.map(([i,a,j,b])=>[X.vars.indexOf(i),a,X.vars.indexOf(j),b]),A=[],refused=[],W={index:0,probe:0,deletions:0,queue:0,cap:5e6},H=[];
 for(let k=1;k<gs.length;k++){let g=gs[k],[i,a,j,b]=g,U=fused(X.chart,A),Q=buildHub(U,h,W,"hub"),D=dualClose(Q,null,[],W,true);if(!D){H.push({at:k+1,status:"UNSAT"});break}if(!dualClose(Q,D,[[i,a],[j,b]],W))A.push(g);else refused.push(k);U=fused(X.chart,A);Q=buildHub(U,h,W,"hub");D=dualClose(Q,null,[],W,true);if(!D){H.push({at:k+1,status:"UNSAT"});break}let T=rootProjection(Q,D).slice(0,Q.m),G=gfSolve(T,h),B=binaryProjection(T,h);H.push({at:k+1,rank:G.rank,free:G.free,affine:G.status,binary:B.status,work:G.W,accepted:A.length});if(G.status==="UNSAT"){out.push({kind:"first-parent-omitted",admitted:A,refused,H,affine:G,binary:B,W});break}
 if(k===gs.length-1)out.push({kind:"first-parent-omitted",admitted:A,refused,H,affine:G,binary:B,W});
 }}
 return {name:X.name,rootW,out}
}
