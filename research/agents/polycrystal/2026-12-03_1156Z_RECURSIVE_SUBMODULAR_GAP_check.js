console.log(JSON.stringify((function main(){
let seed=231203,rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n},ok=(b,m)=>{if(!b)throw Error(m)}, bit=(s,i)=>(s>>>i)&1;
let stats={random:0,submodular:0,hessians:0,conditioned:0,spinChecks:0,family:0,padding:0};
function check(c,h,d,spins=false){
const n=h.length,N=1<<n;
const f=s=>{let v=0;for(let i=0;i<n;i++){v+=h[i]*bit(s,i);for(let j=i+1;j<n;j++)v+=c[i][j]*(bit(s,i)^bit(s,j));}for(const col of d)v-=Math.abs(col.reduce((a,x,i)=>a+x*bit(s,i),0));return v};
let F=Array.from({length:N},(_,s)=>f(s)),bad=[];
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
let B=d.reduce((a,w)=>a+(w[i]*w[j]<0?Math.min(Math.abs(w[i]),Math.abs(w[j])):0),0),bound=2*(B-c[i][j]),mx=-Infinity;
for(let s=0;s<N;s++)if(!(s&((1<<i)|(1<<j)))){let delta=F[s|(1<<i)|(1<<j)]-F[s|(1<<i)]-F[s|(1<<j)]+F[s];mx=Math.max(mx,delta);stats.hessians++;}
ok(mx===bound,"Hessian maximum");if(bound>0)bad.push([i,j]);
}
let cover=0;for(const [i,j] of bad)if(!(cover&((1<<i)|(1<<j))))cover|=(1<<i)|(1<<j);
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(!(cover&((1<<i)|(1<<j))))for(let s=0;s<N;s++)if(!(s&((1<<i)|(1<<j)))){ok(F[s|(1<<i)|(1<<j)]-F[s|(1<<i)]-F[s|(1<<j)]+F[s]<=0,"conditioned submodularity");stats.conditioned++;}
if(spins)for(let s=0;s<N;s++){let mn=Infinity;for(let x=0;x<(1<<d.length);x++){let a=0;for(let i=0;i<n;i++){let y=1-2*bit(s,i);a+=h[i]*(1-y)/2;for(let j=i+1;j<n;j++)a+=c[i][j]*(1-y*(1-2*bit(s,j)))/2;for(let k=0;k<d.length;k++)a+=d[k][i]*(y-1)*(1-2*bit(x,k))/2;}mn=Math.min(mn,a);stats.spinChecks++;}ok(mn===F[s],"spin gap");}
return {min:Math.min(...F),bad:bad.length};
}
for(let r=0;r<600;r++){let n=2+rand(6),m=1+rand(5),d=Array.from({length:m},()=>Array.from({length:n},()=>rand(9)-4)),h=Array.from({length:n},()=>rand(15)-5),c=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let B=d.reduce((a,w)=>a+(w[i]*w[j]<0?Math.min(Math.abs(w[i]),Math.abs(w[j])):0),0);c[i][j]=B+(r%2===0?rand(4):rand(9)-5);}
let a=check(c,h,d,true);stats.random++;if(!a.bad)stats.submodular++;}
for(let n=4;n<=14;n++){let c=Array.from({length:n},()=>Array(n).fill(0)),h=Array(n).fill(0),d=[];for(let i=0;i<n;i++){let j=(i+1)%n,k=(i+2)%n,w=Array(n).fill(0);w[i]=w[j]=1;w[k]=-1;d.push(w);for(let a of [i,j])c[Math.min(a,k)][Math.max(a,k)]++;h[k]++;}let a=check(c,h,d,false);ok(a.min===0&&!a.bad,"cycle family");stats.family++;}
for(let a of [-1,1])for(let b of [-1,1])for(let eta of [-1,1]){let u=(l,m)=>+(l===-1&&m===-1),sum=u(a,eta*b)+u(-a,-eta*b);ok(2*sum===1+eta*a*b,"pair padding");stats.padding++;}
let a=check([[0,0],[0,0]],[2,2],[[1,-1]],true);ok(a.min===0&&a.bad===1,"nonnecessary admission");
return stats;
})(),null,2));
