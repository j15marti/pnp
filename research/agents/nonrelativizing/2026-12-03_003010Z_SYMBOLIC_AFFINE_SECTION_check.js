function parity(x){let p=0n;while(x){p^=1n;x&=x-1n}return p}

function evalq(q,x){let v=0n;for(const m of q)if((x&m)===m)v^=1n;return v}

function Q(qs,x){let y=0n;for(let j=0;j<qs.length;j++)y|=evalq(qs[j],x)<<BigInt(j);return y}

function rref(rows,n){let a=rows.slice(),p=[],k=0;for(let i=0;i<n;i++){let b=1n<<BigInt(i),j=k;while(j<a.length&&!(a[j]&b))j++;if(j===a.length)continue;[a[j],a[k]]=[a[k],a[j]];for(let l=0;l<a.length;l++)if(l!==k&&(a[l]&b))a[l]^=a[k];p.push(i);k++}return [a.slice(0,k),p]}

function nullspace(rows,n){let [a,p]=rref(rows,n),s=new Set(p),out=[];for(let i=0;i<n;i++)if(!s.has(i)){let v=1n<<BigInt(i);for(let j=0;j<p.length;j++)if(parity(a[j]&v))v|=1n<<BigInt(p[j]);out.push(v)}return out}

function polarRow(q,v,n){let row=0n;for(let i=0;i<n;i++){let e=1n<<BigInt(i);if(evalq(q,v^e)^evalq(q,v)^evalq(q,e)^evalq(q,0n))row|=e}return row}

function section(qs,n,base,guards){let r=qs.length,rows=guards.slice(),vs=[],ys=[],q0=Q(qs,base);for(let i=0;i<r;i++){let basis=nullspace(rows,n),orth=nullspace(ys,r),lam=orth[0],v=null;for(let j=0;j<basis.length&&v===null;j++){if(parity(lam&(Q(qs,base^basis[j])^q0)))v=basis[j];for(let k=0;k<j&&v===null;k++){let z=basis[j]^basis[k];if(parity(lam&(Q(qs,base^z)^q0)))v=z}}if(v===null)return {vs,ys,lam,rows};vs.push(v);ys.push(Q(qs,base^v)^q0);for(let q of qs)rows.push(polarRow(q,v,n))}return {vs,ys}}

function check(qs,n,base,guards){let r=qs.length,o=section(qs,n,base,guards),q0=Q(qs,base);if(o.lam!==undefined){if(o.lam===0n||o.ys.some(y=>parity(y&o.lam)))throw Error("lambda");let combo=[];for(let j=0;j<r;j++)if(o.lam&(1n<<BigInt(j)))combo.push(...qs[j]);let rank=rref(Array.from({length:n},(_,i)=>polarRow(combo,1n<<BigInt(i),n)),n)[1].length;if(rank>2*rref(o.rows,n)[1].length)throw Error("rank");let b=nullspace(o.rows,n);for(let i=0;i<b.length;i++){if(parity(o.lam&(Q(qs,base^b[i])^q0)))throw Error("single");for(let j=0;j<i;j++)if(parity(o.lam&(Q(qs,base^b[i]^b[j])^q0)))throw Error("pair")}return [0,0]}let seen=new Set;for(let k=0;k<2**r;k++){let v=base,y=q0;for(let i=0;i<r;i++)if(k&(1<<i)){v^=o.vs[i];y^=o.ys[i]}if(Q(qs,v)!==y||guards.some(g=>parity(g&(v^base))))throw Error("section");seen.add(y.toString())}if(seen.size!==2**r)throw Error("coverage");return [1,seen.size]}

function main(){let mono=[0n,1n,2n,4n,3n,5n,6n],all=Array.from({length:128},(_,i)=>mono.filter((m,j)=>i&(1<<j)));let success=0,fail=0,targets=0,exhaustive=0,high=0;for(let q1 of all)for(let q2 of all){let [s,c]=check([q1,q2],3,0n,[]);success+=s;fail+=1-s;targets+=c;exhaustive++}for(let r=1;r<=4;r++)for(let t=0;t<=2;t++){let pairs=r*(r-1)+t+1,n=2*r*pairs,qs=Array.from({length:r},(_,j)=>Array.from({length:pairs},(_,i)=>3n<<BigInt(2*(j*pairs+i))));let guards=Array.from({length:t},(_,i)=>1n<<BigInt(i));let [s,c]=check(qs,n,3n,guards);if(!s)throw Error("high rank promise");success+=s;targets+=c;high++}let trap=[[3n],[5n]];if(section(trap,3,0n,[]).lam===undefined)throw Error("trap");if(new Set(Array.from({length:8},(_,x)=>Q(trap,BigInt(x)).toString())).size!==4)throw Error("trap surjectivity");return {exhaustive,high,success,fail,targets,trap:1,discrepancies:0}}
console.log(main());
