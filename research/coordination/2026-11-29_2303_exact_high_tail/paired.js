function paired(){
let F=[],next=1;function fresh(){return ++next}function gadget(l){let a=fresh(),b=fresh(),c=fresh();F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c])}
for(let x of [1,-1]){let y=fresh();gadget([x,y,y]);gadget([x,-y,-y])}
function hist(F){let H=Array(F.length+1).fill(0),w=null,max=-1;for(let x=0;x<2**next;x++){let E=0;for(let c of F){if(c.every(l=>((x>>(Math.abs(l)-1))&1)!==Number(l>0)))E++}H[E]++;if(E>max){max=E;w=x}}return {H,w,max}}
let no=hist(F), G=null,yes=null,sw=null;outer:for(let v=1;v<=next;v++){let p=[],q=[];F.forEach((c,j)=>c.forEach((l,k)=>{if(l===v)p.push([j,k]);if(l===-v)q.push([j,k])}));for(let a of p)for(let b of q){let H=F.map(c=>c.slice());H[a[0]][a[1]]*=-1;H[b[0]][b[1]]*=-1;let h=hist(H);if(h.H[0]>0){G=H;yes=h;sw=[a,b];break outer}}}
if(no.H[0]||!yes||next!==15)throw Error("labels");return {n:next,m:F.length,NO:F,YES:G,NOhist:no.H,YEShist:yes.H,swap:sw,NOmax:no.max,YESmax:yes.max,NOmaxword:no.w,YESmaxword:yes.w}}
console.log(JSON.stringify(paired(),null,2));
