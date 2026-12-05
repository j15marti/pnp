// PSC-1/2 reproducible finite checker; Node.js, no dependencies.
const bit=(x,j)=>(x>>j)&1, pc=x=>{let n=0;while(x){n+=x&1;x>>>=1}return n};
function mono(n){let out=[];for(let t=0;t<2**(2**n);t++){let ok=true;for(let u=0;u<2**n;u++)for(let v=0;v<2**n;v++)if((u&v)===u&&bit(t,u)>bit(t,v))ok=false;if(ok)out.push(t)}return out}
function race(test,R){let b=1,calls=0;for(;;){let ok=[test(0,b),test(1,b)];calls+=2;if(!ok.every(Boolean)){let counts=[];for(let s=0;s<2;s++){if(ok[s])continue;let l=0,h=b-1;while(l<h){let m=Math.floor((l+h+1)/2);calls++;if(test(s,m))l=m;else h=m-1}counts.push([l,s])}counts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return {k:counts[0][0],s:counts[0][1],b,calls}}b=Math.min(R+1,b*2)}}
function assert(x){if(!x)throw Error('discrepancy')}
let controllers=0,feasibleChecks=0,thresholdChecks=0,countPairs=0,mixed=0,graphs=0,balanced=0;
const R=4,mask=15;
for(const t0 of mono(0))for(const t1 of mono(1))for(const t2 of mono(2))for(const t3 of mono(3)){
 const ts=[t0,t1,t2,t3],T=(j,x)=>bit(ts[j],x&((1<<j)-1));
 for(let a=0;a<16;a++){
  const P=(j,x)=>T(j,x^a)^bit(a,j);let y=0;for(let j=0;j<R;j++)y|=P(j,y)<<j;
  let lists=[];
  for(const c of [a,a^mask]){
   let yy=y^c,g=[];
   for(let x=0;x<16;x++){let ok=true;for(let j=0;j<R;j++)if(bit(x,j)&&!(P(j,x^c)^bit(c,j)))ok=false;if(ok){assert((x&~yy)===0);g.push(x);feasibleChecks++}}
   let K=pc(yy);for(let b=0;b<=R+1;b++){assert(g.some(x=>pc(x)===b)===(b<=K));thresholdChecks++}
   assert(g.filter(x=>pc(x)===K).length===1&&g.includes(yy));lists.push(g);
  }
  let res=race((s,b)=>lists[s].some(x=>pc(x)===b),R);
  assert(res.k===Math.min(pc(y^a),R-pc(y^a))&&res.b<=Math.min(R+1,2*(res.k+1)));
  assert(lists[res.s].filter(x=>pc(x)===res.k)[0]===(y^(res.s?a^mask:a)));controllers++;
 }
}
for(let r=1;r<=256;r++)for(let k=0;k<=r;k++){let z=race((s,b)=>b<=(s?r-k:k),r);assert(z.k===Math.min(k,r-k)&&z.b<=Math.min(r+1,2*(z.k+1)));countPairs++}
for(let t0=0;t0<16;t0++)for(let t1=0;t1<16;t1++)for(let a=0;a<4;a++){
 let ts=[t0,t1],m=(j,w,c)=>bit(ts[j],2*w+c),expected=true;
 for(let j=0;j<2;j++){let p=0;for(let w=0;w<2;w++)p|=m(j,w,0)&m(j,w,1);expected=expected&&!!(p^bit(a,j))}
 let found=false;for(let ws=0;ws<4;ws++){let ok=true;for(let z=0;z<2;z++)for(let c=0;c<2;c++)for(let u=0;u<2;u++){let ex=false;for(let d=0;d<2;d++)ex=ex||!!(bit(a,z)?1-m(z,u,d):m(z,bit(ws,z),c));ok=ok&&ex}found=found||ok}assert(expected===found);mixed++;
}
const edges=[];for(let j=0;j<4;j++)for(let i=0;i<j;i++)edges.push([i,j]);
for(let n=0;n<729;n++){let u=n,sg=[];for(let e=0;e<6;e++){sg.push(u%3-1);u=Math.floor(u/3)}
 let exists=false;for(let a=0;a<16;a++)if(edges.every(([i,j],e)=>sg[e]===0||(bit(a,i)^bit(a,j))===Number(sg[e]===-1)))exists=true;
 let colors=Array(4).fill(-1),ok=true;for(let root=0;root<4;root++){if(colors[root]>=0)continue;colors[root]=0;let stack=[root];while(stack.length){let i=stack.pop();edges.forEach(([v,w],e)=>{if(!sg[e]||(v!==i&&w!==i))return;let j=v===i?w:v,c=colors[i]^Number(sg[e]===-1);if(colors[j]<0){colors[j]=c;stack.push(j)}else if(colors[j]!==c)ok=false})}}assert(ok===exists);graphs++;balanced+=Number(exists);
}
const result={controllers,feasibleChecks,thresholdChecks,countPairs,mixed,graphs,balanced,discrepancies:0};console.log(JSON.stringify(result));
