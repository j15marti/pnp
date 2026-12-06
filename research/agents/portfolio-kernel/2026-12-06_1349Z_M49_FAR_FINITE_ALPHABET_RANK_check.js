// CIRC-M49-FAR finite controls. Exact integer rank via fraction-free elimination with gcd reduction.
console.log(JSON.stringify((function run(){
 const counts={indicator:0,lookup:0,rowtypes:0,private_adaptive:0,public_adaptive:0,correlation:0,nontrivial:0,innerproduct:0,basis:0};
 function check(v,k){if(!v)throw Error(k+" failed");counts[k]++;}
 function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){let t=a%b;a=b;b=t;}return a;}
 function rank(A){let a=A.map(row=>row.map(BigInt)),m=a.length,n=a[0]?.length??0,k=0;for(let j=0;j<n&&k<m;j++){let p=k;while(p<m&&!a[p][j])p++;if(p===m)continue;[a[k],a[p]]=[a[p],a[k]];for(let i=k+1;i<m;i++)if(a[i][j]){const u=a[k][j],v=a[i][j];for(let l=j;l<n;l++)a[i][l]=u*a[i][l]-v*a[k][l];let g=0n;for(let l=j+1;l<n;l++)g=gcd(g,a[i][l]);if(g>1n)for(let l=j+1;l<n;l++)a[i][l]/=g;}k++;}return k;}
 function choose(n,k){if(k<0||k>n)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v);}
 function pop(a){let n=0;while(a){n+=a&1;a>>>=1;}return n;}
 function matrix(M,f){return Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>f(x,y)));}
 function testCorr(A,bound){const M=A.length;let v=0;for(let x=0;x<M;x++)for(let y=0;y<M;y++)v+=A[x][y]*(pop(x&y)%2?-1:1);check(v*v<=bound*M*M*M,"correlation");}
 for(let z=0;z<81;z++){let v=z,flat=[];for(let i=0;i<4;i++){flat.push(v%3);v=Math.floor(v/3);}const D=[flat.slice(0,2),flat.slice(2)],r=rank(D),K=new Set(flat).size,B=choose(r+K-1,K-1);for(let k of new Set(flat))check(rank(D.map(row=>row.map(x=>+(x===k))))<=B,"indicator");for(let b=0;b<8;b++)check(rank(D.map(row=>row.map(x=>b&(1<<x)?1:-1)))<=B,"lookup");check(new Set(D.map(row=>row.join(","))).size<=K**r,"rowtypes");}
 let seed=123456789;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
 for(let trial=0;trial<80;trial++){let n=4+(trial%2),M=1<<n,L=3;let bank=Array.from({length:L},()=>{let a=Array.from({length:M},()=>rand()>>>31),b=Array.from({length:M},()=>rand()>>>31);return matrix(M,(x,y)=>a[x]*b[y]);});let salt=rand()%37;
 for(let s=0;s<=1;s++)for(let c=0;c<=1;c++)for(let t=0;t<=3;t++){let A=matrix(M,(x,y)=>{let u=s?(x>>1)&1:0,m=c?((x^salt)&1):0,z=(salt+y+u+2*m)%19;for(let j=0;j<t;j++){const k=(z+y+j)%L;z=(z*3+bank[k][x][y]+j)%19;}return (z+y+u+m)%2?-1:1;});let B=2**(s+c)*Array.from({length:t+1},(_,i)=>choose(L,i)).reduce((a,b)=>a+b,0);check(rank(A)<=B,"private_adaptive");testCorr(A,Math.min(M,B));if(B<M)check(true,"nontrivial");}
 for(let t=1;t<=2;t++){let A=matrix(M,(x,y)=>{let z=bank[salt%L][x][y],m=(x+z+salt)%2;for(let j=1;j<t;j++)z=bank[(m+z+j)%L][x][y];return (z+m+y)%2?-1:1;});let B=2*4**t;check(rank(A)<=B,"public_adaptive");testCorr(A,Math.min(M,B));}
 }
 for(let n=1;n<=6;n++){let M=1<<n,D=matrix(M,(x,y)=>pop(x&y)),H=D.map(row=>row.map(v=>v%2?-1:1));check(rank(D)===n&&rank(H)===M,"innerproduct");let dif=Array.from({length:n+1},(_,i)=>i%2?-1:1);for(let i=0;i<n;i++)dif=dif.slice(1).map((v,j)=>v-dif[j]);check(dif[0]===(-2)**n,"innerproduct");let cols=[];for(let j=0;j<M;j++){let cand=[...cols,j];if(rank(D.map(row=>cand.map(k=>row[k])))>cols.length)cols=cand;}check(cols.length===n,"basis");let keys=new Map();for(let row of D){let key=cols.map(k=>row[k]).join(","),full=row.join(",");check(!keys.has(key)||keys.get(key)===full,"basis");keys.set(key,full);}}
 return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
})(),null,2));
