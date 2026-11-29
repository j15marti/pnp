function cnfTrial(instance,mode){
 const C=instance.dimacs.trim().split("\n").slice(1).map(r=>r.split(" ").map(Number).slice(0,-1));let visits=0,nodes=0,flips=0,changed=0;const n=instance.nvars,cap=4000000;
 const score=(x)=>{let bad=0,res=0;for(let c of C){let k=0,s=0;for(let l of c){visits++;if(x[Math.abs(l)]===(l>0?1:0)){k++;s+=l>0?1:-1;}}if(!k)bad++;else if(s%3===0)res++;}return [bad,res];};
 function unit(a){let ch=true;while(ch){ch=false;for(let c of C){let count=0,last=0,ok=false;for(let l of c){visits++;let v=a[Math.abs(l)];if(v===-1){last=l;count++;}else if(v===(l>0?1:0)){ok=true;break;}}if(ok)continue;if(!count)return false;if(count===1){a[Math.abs(last)]=last>0?1:0;ch=true;}}}return true;}
 function dfs(a){nodes++;if(visits>cap)return null;if(!unit(a))return false;let v=a.indexOf(-1,1);if(v<0)return true;let b=a.slice();b[v]=0;let r=dfs(b);if(r!==false)return r;b=a.slice();b[v]=1;return dfs(b);}
 // Matched complete 2-guard cover, score is only a separate pre-search probe, not proof input.
 let labels=[];
 for(let g=0;g<2;g++){let a=new Int8Array(n+1).fill(-1);a[1]=g;if(mode!=="direct"){let x=new Int8Array(n+1);x[1]=g;let best=score(x);for(let t=0;t<8;t++){let moves=[];for(let i=2;i<=n;i++){x[i]^=1;let y=score(x);x[i]^=1;if(y[0]<best[0])moves.push([i,...y]);}if(!moves.length)break;moves.sort((u,v)=>u[1]-v[1]||u[0]-v[0]);let base=moves[0];if(mode==="residue")moves.sort((u,v)=>u[1]-v[1]||u[2]-v[2]||u[0]-v[0]);let m=moves[0];if(m[0]!==base[0])changed++;x[m[0]]^=1;best=m.slice(1);flips++;}}
 labels.push(dfs(a));}
 return {mode,labels,visits,nodes,flips,changed};
}

function nativeTruth(G){
 let n=4*G.types.length,A=Array.from({length:n},()=>[]);const e=(a,b,s)=>{A[a].push([b,s]);A[b].push([a,s]);};G.edges.forEach(x=>e(...x));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)e(4*i,4*i+j,0);});
 let R=new Int32Array(n).fill(-1),S=new Uint8Array(n),k=0;
 for(let i=0;i<n;i++)if(R[i]<0){R[i]=k++;let Q=[i];while(Q.length){let u=Q.pop();for(let [v,s] of A[u])if(R[v]<0){R[v]=R[u];S[v]=S[u]^s;Q.push(v);}else if(S[v]!== (S[u]^s))return {sat:false,k};}}
 if(k>20)return {sat:null,k};let B=[];G.types.forEach((t,i)=>{if(t==="B")B.push(i);});
 for(let w=0;w<2**k;w++){let p=i=>((w>>R[i])&1)^S[i];if(B.every(i=>p(4*i)+p(4*i+1)+p(4*i+2)+p(4*i+3)===2)){if(!G.edges.every(([a,b,s])=>(p(a)^p(b))===s)||!G.types.every((t,i)=>t==="B"?p(4*i)+p(4*i+1)+p(4*i+2)+p(4*i+3)===2:[1,2,3].every(j=>p(4*i)===p(4*i+j))))throw Error("bad physical witness");return {sat:true,k,checkedPorts:n};}}
 return {sat:false,k};
}
module.exports={cnfTrial,nativeTruth};
