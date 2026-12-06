function check(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let totals={recurrence:0,rank:0,bipartite:0,matching:0,orthogonality:0};
 const pc=x=>{let r=0;while(x){x&=x-1;r++}return r};
 const rank=(M,p)=>{M=M.map(r=>r.map(x=>((x%p)+p)%p));let k=0;for(let j=0;j<M[0].length&&k<M.length;j++){let i=k;while(i<M.length&&!M[i][j])i++;if(i===M.length)continue;[M[i],M[k]]=[M[k],M[i]];let a=M[k][j],b=1;while(a*b%p!==1)b++;M[k]=M[k].map(x=>x*b%p);for(i=k+1;i<M.length;i++){let z=M[i][j];if(z)M[i]=M[i].map((x,l)=>(x-z*M[k][l]+p*p)%p)}k++}return k};
 for(let n=2;n<=5;n++){
 let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
 for(let code=0;code<(1<<edges.length);code++){
 let adj=Array(n).fill(0);for(let i=0;i<edges.length;i++)if(code>>i&1){let [u,v]=edges[i];adj[u]|=1<<v;adj[v]|=1<<u}
 let ind=Array(1<<n).fill(true);for(let x=0;x<ind.length;x++)for(let j=0;j<n;j++)if((x>>j&1)&&(adj[j]&x))ind[x]=false;
 for(let l=1;l<n;l++){let L=1<<l,R=1<<(n-l),C=Array.from({length:L},()=>Array(R).fill(0)),D=C.map(r=>r.slice());
 for(let x=0;x<L;x++)for(let y=0;y<R;y++){D[x][y]=+ind[x|(y<<l)];for(let z=y;;z=(z-1)&y){C[x][y]+=+ind[x|(z<<l)];if(!z)break}}
 for(let x=0;x<L;x++)for(let y=0;y<R;y++)if(y){let b=y&-y,i=l+Math.log2(b),allowed=(adj[i]&x)===0;let expected=C[x][y^b]+(allowed?C[x][(y^b)&~(adj[i]>>l)]:0);assert(expected===C[x][y],"recurrence");totals.recurrence++}else{assert(C[x][y]===+ind[x],"base");totals.recurrence++}
 for(let p of [2,3,5]){assert(rank(C,p)===rank(D,p),"zeta rank");totals.rank++}
 if(adj.slice(0,l).every(a=>(a&(L-1))===0)&&adj.slice(l).every(a=>(a>>l)===0)){let masks=new Set();for(let x=0;x<L;x++){let u=0;for(let i=0;i<l;i++)if(x>>i&1)u|=adj[i]>>l;masks.add(u)}for(let p of [2,3,5]){assert(rank(C,p)===masks.size,"bipartite rank");totals.bipartite++}}
 }
 }
 }
 for(let k=1;k<=7;k++){let N=1<<k,H=Array.from({length:N},(_,x)=>Array.from({length:N},(_,y)=>pc(x&y)%2?-1:1));
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){let mod=(2**pc(y&~x))%3;assert((mod===1?1:-1)*(pc(y)%2?-1:1)===H[x][y],"matching");totals.matching++}
 for(let x=0;x<N;x++)for(let z=0;z<N;z++){let a=H[x].reduce((s,v,i)=>s+v*H[z][i],0);assert(a===(x===z?N:0),"orthogonality");totals.orthogonality++}
 }
 return totals;
}
console.log(check());
