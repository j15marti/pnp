// M49-PFI finite verification, no external dependencies. Node.js.
const counts=(function main(){
  let seed=0x3498abc1; function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  const wt=x=>{let s=0;while(x){x&=x-1;s++}return s},par=x=>wt(x)&1;
  const ck=(p,m)=>{if(!p)throw Error(m)};
  const hist={circuits:0,divisibility:0,modular:0,oddFibers:0,decoder:0,positive:0,dynamic:0,projectionCounterexample:0};
  const mod=(x,p=101)=>((x%p)+p)%p;
  function inverse(x){x=mod(x);for(let i=1;i<101;i++)if(mod(x*i)===1)return i;throw Error("singular")}
  function rank(A){A=A.map(r=>r.map(x=>mod(x)));let s=0;for(let j=0;j<(A[0]?.length||0)&&s<A.length;j++){let i=s;while(i<A.length&&!A[i][j])i++;if(i===A.length)continue;[A[i],A[s]]=[A[s],A[i]];let z=inverse(A[s][j]);A[s]=A[s].map(x=>mod(x*z));for(let t=s+1;t<A.length;t++){let q=A[t][j];if(q)A[t]=A[t].map((x,c)=>mod(x-q*A[s][c]))}s++}return s}
  function inv(A){let n=A.length;A=A.map((r,i)=>[...r.map(x=>mod(x)),...Array.from({length:n},(_,j)=>+(i===j))]);for(let j=0;j<n;j++){let i=j;while(i<n&&!A[i][j])i++;ck(i<n,"invert");[A[i],A[j]]=[A[j],A[i]];let z=inverse(A[j][j]);A[j]=A[j].map(x=>mod(x*z));for(let t=0;t<n;t++)if(t!==j){let q=A[t][j];A[t]=A[t].map((x,c)=>mod(x-q*A[j][c]))}}return A.map(r=>r.slice(n))}
  const mat=(A,B)=>A.map(r=>B[0].map((_,j)=>mod(r.reduce((s,x,i)=>s+x*B[i][j],0))));
  function decode(f,D){const t=Math.log2(f.length), mons=Array.from({length:f.length},(_,i)=>i).filter(x=>wt(x)<=D-1), moment=a=>f.reduce((s,w,x)=>s+((x&a)===a?w:0),0);
    const H=mons.map(a=>mons.map(b=>mod(moment(a|b))));let cols=[];for(let j=0;j<mons.length;j++){let c=[...cols,j];if(rank(H.map(r=>c.map(i=>r[i])))>cols.length)cols=c}
    if(!cols.length)return Array(f.length).fill(0);
    const M=cols.map(i=>mons[i]), P=M.map(a=>M.map(b=>mod(moment(a|b)))), Q=inv(P), mu=M.map(a=>[mod(moment(a))]), c=mat(Q,mu);
    let states=[{x:0,P:M.map((_,i)=>M.map((_,j)=>+(i===j)))}];
    for(let i=0;i<t;i++){let A=mat(Q,M.map(a=>M.map(b=>mod(moment(a|b|(1<<i))))));let B=A.map((r,j)=>r.map((x,l)=>mod(+(j===l)-x)));let next=[];for(const s of states)for(const [v,W] of [[0,B],[1,A]]){let Y=mat(s.P,W);if(Y.some(r=>r.some(x=>x)))next.push({x:s.x|(v<<i),P:Y})}states=next}
    let out=Array(f.length).fill(0);for(const s of states){let w=mat([mu.map(r=>r[0])],mat(s.P,c))[0][0];out[s.x]=w>50?w-101:w}return out;
  }
  function count(rows,N){let basis=Array(N).fill(0),r=0, top=1<<N;for(let a of rows){while(a&(top-1)){let i=31-Math.clz32(a&(top-1));if(basis[i])a^=basis[i];else{basis[i]=a;r++;break}}if(a===top)return 0}return 2**(N-r)}
  function momentMod(C,tests,h){let {n,g,ops,out}=C,N=n+g,top=1<<N, base=tests.map(([i,b])=>out[i]^(b?top:0)); // affine form equation 0: desired bit b
    let res=0, slack=g+tests.length-n+h-1, M=2**h;
    function dfs(i,rows,coef,u,v,t){if(2*u+v>slack||t>=h)return;if(i===g){res=mod(res+coef*count([...rows,...base],N),M);return}let [a,b]=ops[i],z=1<<(n+i);dfs(i+1,rows,coef,u+1,v,t);dfs(i+1,[...rows,z^top],-coef,u,v+1,t);dfs(i+1,[...rows,a^top,b^top],-coef,u,v,t);dfs(i+1,[...rows,z^top,a^top,b^top],2*coef,u,v,t+1)}
    if(slack>=0)dfs(0,[],1,0,0,0);
    let uniform=2**(n-tests.length);return mod(uniform-res,M);
  }
  function gen(n,g){let N=n+g,top=1<<N;let form=i=>rnd(1<<i)|(rnd(2)?top:0);return {n,g,ops:Array.from({length:g},(_,i)=>[form(n+i),form(n+i)]),out:Array.from({length:n},()=>form(N))}}
  function truth(C){let {n,g,ops,out}=C,top=1<<(n+g), d=Array(1<<n).fill(1);for(let x=0;x<(1<<n);x++){let X=x|top;for(let i=0;i<g;i++)X|=(par(X&ops[i][0])*par(X&ops[i][1]))<<(n+i);let y=out.reduce((s,a,i)=>s|(par(X&a)<<i),0);d[y]--}return d}
  function split(d,n,coords){const rest=Array.from({length:n},(_,i)=>i).filter(i=>!coords.includes(i)),idx=(x,a)=>a.reduce((s,i,j)=>s|(((x>>i)&1)<<j),0);let fs=Array.from({length:1<<coords.length},()=>Array(1<<rest.length).fill(0));for(let y=0;y<d.length;y++)fs[idx(y,coords)][idx(y,rest)]=d[y];return {fs,rest}}
  for(let rep=0;rep<360;rep++){let n=2+rnd(5),g=rnd(n),C=gen(n,g),d=truth(C),m=n-g;hist.circuits++;
    let k=m+rnd(g+1),coords=Array.from({length:k},(_,i)=>i),{fs,rest}=split(d,n,coords);let r=Math.min(rest.length,rnd(3)),pattern=rnd(1<<r),vals=fs.map(f=>f.reduce((s,w,x)=>s+((x&((1<<r)-1))===pattern?w:0),0)),anf=vals.slice();
    for(let i=0;i<k;i++)for(let a=0;a<anf.length;a++)if(a>>i&1)anf[a]-=anf[a^(1<<i)];
    for(let a=0;a<anf.length;a++){let power=Math.max(0,wt(a)-(k-m)-r);ck(anf[a]%(2**power)===0,"dyadic coefficient");hist.divisibility++}
    let u=rnd(1<<k),tests=[...coords.map((i,j)=>[i,(u>>j)&1]),...rest.slice(0,r).map((i,j)=>[i,(pattern>>j)&1])],h=1+rnd(4);ck(momentMod(C,tests,h)===mod(vals[u],2**h),"authentic moment");hist.modular++;
    if(!d.some(x=>x))continue;
    let masks=Array.from({length:1<<n},(_,i)=>i).sort((a,b)=>wt(a)-wt(b)),U=masks.find(a=>mod(d.reduce((s,w,y)=>s+((y&a)===a?w:0),0),2));ck(U!==undefined,"minimal moment");
    let proj=Array.from({length:n},(_,i)=>i).filter(i=>U>>i&1),s=split(d,n,proj).fs;for(const f of s){ck(mod(f.reduce((a,b)=>a+b,0),2)===1,"odd fibers");hist.oddFibers++}
    let D=Math.max(...s.map(f=>f.reduce((a,b)=>a+Math.abs(b),0)));if(D>4)continue;let h2=Math.ceil(Math.log2(2*D+1)),B=(2**h2-1)*(proj.length-m+h2-1),u2=s.findIndex((f,i)=>wt(i)<=B&&f.reduce((a,b)=>a+b,0)>0);ck(u2>=0,"positive small u");hist.positive++;let recovered=decode(s[u2],D);ck(recovered.every((x,i)=>x===s[u2][i])&&recovered.includes(1),"signed decoder");hist.decoder++;
  }
  // Affine graph: word-sized column updates, prefix recovery; also arbitrary-projection counterexample.
  for(let k=1;k<=5;k++)for(let w=1;w<=3;w++){let H=Array(k).fill(0);for(let t=0;t<20;t++){H[rnd(k)]=rnd(1<<w);let prefix=0;for(let i=0;i<k;i++){prefix^=H[i];let u=(1<<(i+1))-1;let v=0;for(let j=0;j<k;j++)if(u>>j&1)v^=H[j];let ys=[];for(let b=0;b<(1<<w);b++)for(let s=0;s<2;s++)ys.push(2*b+(s^(s*+(b===v))));ck(!ys.includes(2*prefix+1)&&ys.filter(x=>x===2*prefix).length===2,"dynamic defect");hist.dynamic++}}}
  for(let m=1;m<=6;m++){let n=2*m,g=m;let d=Array(1<<n).fill(1);for(let x=0;x<(1<<n);x++){let y=x^+((x&((1<<(g+1))-1))===((1<<(g+1))-1));d[y]--}let fibers=split(d,n,Array.from({length:m},(_,i)=>i+1)).fs;ck(d.filter(x=>x===1).length===2**(m-1)&&Math.max(...fibers.map(f=>f.reduce((a,b)=>a+Math.abs(b),0)))===2**m,"bad projection");hist.projectionCounterexample++}
  return hist;
})();
console.log(JSON.stringify(counts,null,2));
