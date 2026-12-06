// CIRC-M49-RAF finite controls; F_101 interpolation tests are not real asymptotic proofs.
function run(){
 const p=101,mod=x=>((x%p)+p)%p;let seed=136781,count={treeSpan:0,leafChecks:0,cover:0,hamming:0,phase:0,rank:0};
 const rnd=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k};
 const pop=x=>{let s=0;while(x){s+=x&1;x>>>=1}return s};
 function inv(x){let z=1;for(let i=0;i<p-2;i++)z=mod(z*x);return z}
 function rank(a){a=a.map(r=>r.map(mod));let r=0;if(!a.length)return 0;for(let j=0;j<a[0].length&&r<a.length;j++){let k=r;while(k<a.length&&!a[k][j])k++;if(k===a.length)continue;[a[r],a[k]]=[a[k],a[r]];let q=inv(a[r][j]);for(let l=j;l<a[r].length;l++)a[r][l]=mod(a[r][l]*q);for(let i=r+1;i<a.length;i++){let z=a[i][j];for(let l=j;l<a[i].length;l++)a[i][l]=mod(a[i][l]-z*a[r][l]);}r++}return r}
 function assert(b,k){if(!b)throw Error(k);count[k]++}
 function tree(xs,n,budget){if(xs.length<=1||budget===0||rnd(5)===0)return {out:rnd(2)?1:-1};let a=Array.from({length:n},()=>rnd(5)-2),f=x=>a.reduce((z,v,i)=>z+v*((x>>i)&1),0),groups=new Map();for(const x of xs){let v=f(x);if(!groups.has(v))groups.set(v,[]);groups.get(v).push(x)}if(groups.size<=1||groups.size-1>budget)return {out:rnd(2)?1:-1};let children=new Map();for(const [v,g] of groups)children.set(v,tree(g,n,budget-groups.size+1));return {f,children}}
 function evalTree(t,x){return t.children?evalTree(t.children.get(t.f(x)),x):t.out}
 function expand(t,x){if(!t.children)return mod(t.out);let z=0,v=t.f(x);for(const [a,c] of t.children){let coeff=1;for(const b of t.children.keys())if(a!==b)coeff=mod(coeff*mod(v-b)*inv(mod(a-b)));z=mod(z+coeff*expand(c,x))}return z}
 for(let n=2;n<=6;n++)for(let tr=0;tr<80;tr++){let xs=Array.from({length:1<<n},(_,i)=>i).filter(()=>rnd(7)<4);if(!xs.length)xs=[0];let d=1+rnd(n),t=tree(xs,n,d),masks=Array.from({length:1<<n},(_,i)=>i).filter(i=>pop(i)<=d),mat=xs.map(x=>masks.map(m=>(x&m)===m?1:0)),out=xs.map(x=>evalTree(t,x));for(let i=0;i<xs.length;i++)assert(expand(t,xs[i])===mod(out[i]),"leafChecks");assert(rank(mat)===rank(mat.map((row,i)=>[...row,out[i]])),"treeSpan")}
 for(let n=1;n<=6;n++){let M=1<<n,H=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>pop(x&y)%2?-1:1));assert(rank(H)===M,"rank");for(let d=0;d<=n;d++){let masks=Array.from({length:M},(_,i)=>i).filter(i=>pop(i)<=d);assert(rank(masks.map(x=>masks.map(m=>(x&m)===m?1:0)))===masks.length,"rank");let centers=[],uncovered=new Set(Array.from({length:M},(_,x)=>x));while(uncovered.size){let best=-1,score=-1;for(let c=0;c<M;c++){let k=0;for(let x of uncovered)if(pop(c^x)<=d)k++;if(k>score){best=c;score=k}}centers.push(best);for(let x of uncovered)if(pop(x^best)<=d)uncovered.delete(x)}assert(centers.length*masks.length>=M,"cover");assert(centers.length<=Math.ceil((n*Math.log(2)+1)*M/masks.length),"cover");for(let x=0;x<M;x++){let c=centers.find(c=>pop(c^x)<=d);for(let y=0;y<M;y++){let v=pop((x^c)&y);assert(v<=d&&((pop(c&y)+v)&1)===(pop(x&y)&1),"phase")}}}}
 for(let m=2;m<=4;m++){let n=(1<<m)-1,M=1<<n,syndrome=x=>{let s=0;for(let j=0;j<n;j++)if(x&(1<<j))s^=j+1;return s};for(let x=0;x<M;x++){let s=syndrome(x),c=s?x^(1<<(s-1)):x;assert(syndrome(c)===0&&pop(x^c)<=1,"hamming")}}
 return count
}
console.log(JSON.stringify(run(),null,2));
