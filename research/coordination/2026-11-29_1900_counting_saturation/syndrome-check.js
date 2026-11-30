// Differential audit: exact sparse syndrome energy counts via inclusion-exclusion.
function check(){
const assert=(x,m)=>{if(!x)throw Error(m)}, pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
function choose(n,k){let z=1;if(k<0||k>n)return 0;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return z}
function countLinear(rows,n){let p=new Map;for(let [a,b] of rows){while(a){let k=31-Math.clz32(a);if(!p.has(k)){p.set(k,[a,b]);break}let q=p.get(k);a^=q[0];b^=q[1]}if(!a&&b)return 0}return 2**(n-p.size)}
const F0=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]],F1=[[1,2,3],[1,2,-3],[-1,-2,3],[-1,-2,-3]];
let cases=0,systems=0,words=0,nonzero=0,litTests=0;
for(const A of [F0,F1])for(const B of [F0,F1]){let F=A.concat(B.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+3)))),n=6,m=F.length;
let masks=F.map(c=>c.reduce((s,l)=>s^(1<<(Math.abs(l)-1)),0)),sign=F.map(c=>c.filter(l=>l<0).length%2);
for(let guard of [[],[[0,0]],[[0,1]],[[0,1],[4,0]]]){
let truth=new Map;
for(let x=0;x<1<<n;x++){if(guard.some(([v,b])=>((x>>v)&1)!==b))continue;words++;let t=0,e=0;for(let i=0;i<m;i++){let h=0;for(let l of F[i]){litTests++;h+=+(((x>>(Math.abs(l)-1))&1)===(+(l>0)))}if(h%2===0)t|=1<<i;if(h===0)e++}let k=t+":"+e;truth.set(k,(truth.get(k)||0)+1)}
for(let t=0;t<1<<m;t++){if(pc(t)>3)continue;let base=masks.map((a,i)=>[a,1^((t>>i)&1)^sign[i]]).concat(guard.map(([v,b])=>[1<<v,b])),sums=Array(pc(t)+1).fill(0);
for(let s=t;;s=(s-1)&t){let rows=base.slice();for(let i=0;i<m;i++)if((s>>i)&1)for(let l of F[i])rows.push([1<<(Math.abs(l)-1),+(l<0)]);systems++;sums[pc(s)]+=countLinear(rows,n);if(!s)break}
for(let e=0;e<=pc(t);e++){let z=0;for(let j=e;j<sums.length;j++)z+=(-1)**(j-e)*choose(j,e)*sums[j];cases++;if(z)nonzero++;assert(z===(truth.get(t+":"+e)||0),"IE mismatch")}
}
}}
return {cases,systems,words,nonzero,litTests}
}
if(typeof module!=='undefined'&&require.main===module)console.log(JSON.stringify(check()));
