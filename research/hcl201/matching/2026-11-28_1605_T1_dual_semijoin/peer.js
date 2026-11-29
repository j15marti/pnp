
function replayPeer(X,C,peerSha){
 if(C.instance_id!==X.source.instance_id||C.original_N_bits!==X.N||C.inner.guard[0][0]!==10||C.inner.guard[0][1]!==0||X.gauge!==10)throw Error("identity");
 const gs=C.proof.admissions.map(([i,j,w])=>{if(![i,j].every(v=>X.map.representatives[v]===v&&X.map.signs[v]===0))throw Error("peer port");let a=X.vars.indexOf(i),b=X.vars.indexOf(j);if(a<0||b<0||w<0||w>3||!Number.isInteger(w))throw Error("adapter");return a<b?[a,w&1,b,w>>1]:[b,w>>1,a,w&1]});
 let out=[];
 for(let mode of ["scalar","hub","hub-omit-first","hub-omit-last"]){let W={index:0,probe:0,deletions:0,queue:0,cap:3e6},V={visits:0,cap:3e6},A=[],status="UNKNOWN",refused=[],terminalAt=null,rankHistory=[];try{for(let k=0;k<gs.length;k++){if(mode==="hub-omit-first"&&k===0||mode==="hub-omit-last"&&k===gs.length-1)continue;let g=gs[k],[i,a,j,b]=g,T=fused(X.chart,A);let ok;
 if(mode==="scalar")ok=!scalar(T,X.vars.length,[[i,a],[j,b]],V,true);else{let Q=buildHub(T,X.vars.length,W,"hub"),D=dualClose(Q,null,[],W,true);ok=!D||!dualClose(Q,D,[[i,a],[j,b]],W)}
 if(ok){A.push(g);let U=fused(X.chart,A);if(mode==="scalar"){if(!scalar(U,X.vars.length,[],V,true)&&terminalAt===null)terminalAt=k+1}else{let Q=buildHub(U,X.vars.length,W,"hub"),D=dualClose(Q,null,[],W,true);if(!D){if(terminalAt===null)terminalAt=k+1}else rankHistory.push({at:k+1,...affineHull(rootProjection(Q,D).slice(0,Q.m),X.vars.length)})}}else refused.push(k)
 if(terminalAt!==null){status="UNSAT";break}
 }}catch(e){if(e.message!=="CAP")throw e}
 out.push({mode,status,accepted:A.length,refused,terminalAt,W,V,rankHistory})}
 return {name:X.name,peerSha,peerInstance:C.instance_id,peerResidual:C.inner.residual_id,guard:C.inner.guard,translated:gs.map(g=>[X.vars[g[0]],g[1],X.vars[g[2]],g[3]]),out}
}
function affineHull(F,h){
 const D=new Map();let rank=0,bad=false,nontrivial=0;
 function insert(x,b){while(x){let k=x.toString(2).length-1;if(!D.has(k)){D.set(k,[x,b]);rank++;return}let [y,c]=D.get(k);x^=y;b^=c}if(b)bad=true}
 let rows=0,checks=0;
 for(let f of F){if(!f.a.length){bad=true;continue}for(let q=1;q<2**f.v.length;q++){let s=w=>{let z=q&w,b=0;while(z){z&=z-1;b^=1}return b},b=s(f.a[0]);if(f.a.every(w=>{checks++;return s(w)===b})){let x=f.v.reduce((z,v,j)=>z|((q>>j&1)?1n<<BigInt(v):0n),0n);insert(x,b);rows++}}}
 return {rank,bad,rows,checks}
}
