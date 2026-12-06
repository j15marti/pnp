// M49-R1D checker. Node.js; exact GF(2), seeded finite tests.
let seed=20261205;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16;}
const zero=n=>Array.from({length:n},()=>Array(n).fill(0));
function rank(A){A=A.map(r=>r.slice());let h=0;for(let j=0;j<(A[0]||[]).length&&h<A.length;j++){let i=h;while(i<A.length&&!A[i][j])i++;if(i===A.length)continue;[A[i],A[h]]=[A[h],A[i]];for(let t=h+1;t<A.length;t++)if(A[t][j])for(let k=j;k<A[t].length;k++)A[t][k]^=A[h][k];h++;}return h;}
const det=A=>+(rank(A)===A.length);
function add(A,B){return A.map((r,i)=>r.map((x,j)=>x^B[i][j]));}
function outer(u,v){return u.map(x=>v.map(y=>x&y));}
function evalP(A,B,mask){let M=A;for(let j=0;j<B.length;j++)if(mask>>j&1)M=add(M,B[j]);return M;}
function border(A,U,V){let n=A.length,r=U.length;return Array.from({length:n+r},(_,i)=>Array.from({length:n+r},(_,j)=>i<n?(j<n?A[i][j]:U[j-n][i]):(j<n?V[i-n][j]:0)));}
let counts={border:0,hybrid:0,point:0,rank:0,span:0,parity:0,temporal:0};
function check(x,k){if(!x)throw Error(k);counts[k]++;}
for(let t=0;t<300;t++){let n=1+rnd()%5,r=rnd()%5,k=rnd()%4;const vec=()=>Array.from({length:n},()=>rnd()&1);let A=Array.from({length:n},vec),U=Array.from({length:r},vec),V=Array.from({length:r},vec),B=U.map((u,i)=>outer(u,V[i])),H=Array.from({length:k},()=>Array.from({length:n},vec));let p=0,q=0;
for(let z=0;z<1<<k;z++){let C=evalP(A,H,z),s=0;for(let y=0;y<1<<r;y++)s^=det(evalP(C,B,y));check(s===det(border(C,U,V)),'border');p^=s;q^=det(border(C,U,V));}check(p===q,'hybrid');}
function pencil(clauses,n){let copies=[],groups=Array.from({length:n},()=>[]),L=0;for(let cl of clauses){let ids=[];for(let lit of cl){groups[Math.abs(lit)-1].push(L);ids.push(L++);}copies.push(ids);}
let A=zero(2*L),B=Array.from({length:L},()=>zero(2*L));let pos=0;
for(let c=0;c<clauses.length;c++){let cl=clauses[c],s=cl.length;for(let j=0;j<s;j++){let u=pos+j,v=pos+(j+1)%s;A[u][u]^=1;if(cl[j]>0)A[u][v]^=1;B[copies[c][j]][u][v]^=1;}pos+=s;}
for(let g of groups){let s=g.length;if(s<2)throw Error('need at least two copies');for(let j=0;j<s;j++){let u=pos+j,v=pos+(j+1)%s;A[u][u]=1;B[g[j]][u][u]^=1;B[g[j]][u][v]^=1;}pos+=s;}return {A,B,copies,groups,L};}
for(let t=0;t<80;t++){let n=1+rnd()%3,clauses=Array.from({length:1+rnd()%2},()=>Array.from({length:1+rnd()%3},()=> (1+rnd()%n)*(rnd()&1?1:-1)));for(let j=1;j<=n;j++)clauses.push([j,-j]);let {A,B,copies,groups,L}=pencil(clauses,n);for(let b of B)check(rank(b)===2,'rank');let p=0,q=0;
for(let m=0;m<1<<n;m++){let sat=clauses.every(c=>c.some(l=>Boolean(m>>(Math.abs(l)-1)&1)===(l>0)));q^=+sat;}
for(let m=0;m<1<<L;m++){let sat=clauses.every((c,j)=>c.some((l,k)=>Boolean(m>>copies[j][k]&1)===(l>0)))&&groups.every(g=>g.every(i=>(m>>i&1)===(m>>g[0]&1)));let M=evalP(A,B,m);let d=det(M);check(d===+sat,'point');p^=d;if(m&& (L<=7||m%127===0)){let s=m.toString(2).replace(/0/g,'').length;check(rank(evalP(zero(2*L),B,m))>=s+1,'span');}}
check(p===q,'parity');}
for(let d=1;d<=5;d++)for(let u=0;u<1<<d;u++)for(let v=0;v<1<<d;v++){let A=zero(d+2),B=zero(d+2);B[0][0]=1;for(let j=0;j<d;j++){A[j+1][j+1]=1;A[j+1][d+1]=u>>j&1;A[d+1][j+1]=v>>j&1;}let dot=0;for(let j=0;j<d;j++)dot^=(u>>j&1)&(v>>j&1);check((det(A)^det(add(A,B)))===dot,'temporal');}
console.log(JSON.stringify(counts));
