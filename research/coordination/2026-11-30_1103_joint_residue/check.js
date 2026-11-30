function check(){
 const P=[[4,6,-2],[-1,-3,2],[1,4,5],[-1,-4,-5],[1,3,2],[-2,-6,-3],[-4,-6,5],[3,6,-5]];
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 let F=[],n=1;for(const x of [1,-1]){let y=++n;for(const l of [[x,y,y],[x,-y,-y]]){F.push(...S(l,n+1,n+2,n+3));n+=3;}}
 let G=F.map(c=>c.slice());let a=G.find(c=>c.includes(1)),b=G.find(c=>c.includes(-1));a[a.indexOf(1)]=-1;b[b.indexOf(-1)]=1;
 function hist(A,n){let H={};const signed={};for(const c of A){if(new Set(c.map(Math.abs)).size!==3)throw Error("not proper");for(const l of c)signed[l]=(signed[l]||0)+1;}for(let i=1;i<=n;i++)if(signed[i]!==2||signed[-i]!==2)throw Error("not balanced");if(new Set(A.map(c=>c.slice().sort((x,y)=>x-y).join(","))).size!==A.length)throw Error("not unique");
 for(let w=0;w<2**n;w++){let e=0,t=0;for(const c of A){const j=c.filter(l=>((w>>(Math.abs(l)-1))&1)===(l>0?1:0)).length;e+=+(j===0);t+=+(j%2===0);}if(t%2)throw Error("odd syndrome");let key=e+","+t/2;H[key]=(H[key]||0)+1;}return H;}
 let p=hist(P,6),no=hist(F,n),yes=hist(G,n);let z=h=>Object.entries(h).filter(([s])=>s.startsWith("0,")).reduce((a,[,v])=>a+v,0);if(z(no)!==0||z(yes)!==128||z(p)!==18)throw Error("wrong labels");
 for(const k of ["0,1","1,1","0,2"])if(p[k]<8)throw Error("padding multiplicity");
 let checks=0;for(let q=1;q<=32;q++)for(let u=0;u<q;u++)for(let v=0;v<q;v++){const g=2*(q-1);let i=u,j=(v-g%q+q)%q;if(i+j>g)throw Error("too few blocks");if(i%q!==u||(g+j)%q!==v)throw Error("wrong target");checks++;}
 return {padding:p,base_sat:z(yes),base_unsat:z(no),padding_sat:z(p),exhaustive_words:2**6+2*2**n,residue_checks:checks};
}
console.log(JSON.stringify(check(),null,2));
