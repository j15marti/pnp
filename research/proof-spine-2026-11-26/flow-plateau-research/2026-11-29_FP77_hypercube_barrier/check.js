function audit(){
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const rows=[];for(let d=2;d<=4;d++){const n=2**d,M=2**n,edges=[];for(let i=0;i<n;i++)for(let j=0;j<d;j++)if(i<(i^(1<<j)))edges.push([i,i^(1<<j)]);
 const energies=[new Int32Array(M),new Int32Array(M)];let spectral=0,lip=0,min=[Infinity,Infinity],edgeReads=0,band=Infinity;
 for(let x=0;x<M;x++){let c=0;for(const [u,v] of edges){c+=((x>>>u)^(x>>>v))&1;edgeReads++}const k=pop(x);if(n*c<2*k*(n-k))throw Error("spectral");spectral++;energies[0][x]=c+1-(x&1);energies[1][x]=energies[0][x]+((x>>>1)&1);for(let b=0;b<2;b++)min[b]=Math.min(min[b],energies[b][x]);if(k>=n/2&&k<=n/2+n/4-1)band=Math.min(band,energies[0][x]);}
 for(let x=0;x<M;x++)for(let v=0;v<n;v++)for(let b=0;b<2;b++){if(Math.abs(energies[b][x]-energies[b][x^(1<<v)])>d+1)throw Error("lip");lip++}
 const dimacs=b=>{let s=`p cnf ${n} ${2*edges.length+1+b}\n`;for(const [u,v] of edges)s+=`-${u+1} ${v+1} 0\n${u+1} -${v+1} 0\n`;return s+"1 0\n"+(b?"-2 0\n":"")};
 if(min[0]!==0||min[1]!==1||8*band<3*n)throw Error("energy");
 let exactBarrier=null,transitionChecks=0;if(n<=8){const masks=[];for(let z=1;z<M;z++)if(pop(z)<=n/4)masks.push(z);for(let B=1;B<=Math.max(...energies[0]);B++){let seen=new Uint8Array(M),queue=[0];seen[0]=1;for(let i=0;i<queue.length;i++)for(const z of masks){const y=queue[i]^z;transitionChecks++;if(!seen[y]&&energies[0][y]<=B){seen[y]=1;queue.push(y)}}if(seen[M-1]){exactBarrier=B;break}}}
 rows.push({d,n,edges:edges.length,N_bits:[8*dimacs(0).length,8*dimacs(1).length],min,spectral,lip,edgeReads,band,exactBarrier,transitionChecks,full_state_rows:2*M});}
 return rows;
}
console.log(JSON.stringify(audit(),null,2));
