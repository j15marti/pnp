// Exact finite controls, Node.js; no dependencies.
function check(){const assert=(x)=>{if(!x)throw Error("assertion")};assert.equal=(a,b)=>assert(a===b);
function rank(cols,A){let b=[0,0,0],r=0;for(let i=0;i<cols.length;i++)if(A>>i&1){let x=cols[i];for(let k=2;k>=0;k--)if(x>>k&1){if(b[k])x^=b[k];else{b[k]=x;r++;break;}}}return r;}
let counts={matrices:0,xor:0,treeCuts:0,metricPairs:0,unitCuts:0,equality:0};
function pop(x){let c=0;while(x){x&=x-1;c++;}return c;}
function test(cols){let m=cols.length,F=(1<<m)-1;let rr=Array.from({length:F+1},(_,a)=>rank(cols,a)+rank(cols,F^a)-rank(cols,F));counts.matrices++;
for(let a=0;a<=F;a++){assert(rr[a]>=0&&rr[a]<=Math.min(pop(a),pop(F^a)));assert(rr[a]<=pop(a&~1)*(a&1?0:1)+pop((F^a)&~1)*(a&1?1:0));counts.unitCuts++;for(let b=0;b<=F;b++){assert(rr[a^b]<=rr[a]+rr[b]);counts.xor++;}}
for(let mode=0;mode<3;mode++){let p=Array.from({length:m},(_,v)=>v===0?-1:mode===0?v-1:mode===1?0:Math.floor((v-1)/2));let masks=Array.from({length:m},(_,v)=>1<<v);for(let v=m-1;v>0;v--)masks[p[v]]|=masks[v];let L=Array.from({length:m},(_,v)=>1+(v%3));
for(let a=0;a<=F;a++){let cap=0;for(let v=1;v<m;v++)if(((a>>v)^(a>>p[v]))&1)cap+=rr[masks[v]];assert(cap>=rr[a]);counts.treeCuts++;}
function dist(u,v){let du=0,seen=new Map();while(u>=0){seen.set(u,du);du+=L[u];u=p[u];}let dv=0;while(!seen.has(v)){dv+=L[v];v=p[v];}return dv+seen.get(v);}
for(let u=0;u<m;u++)for(let v=u+1;v<m;v++){let d=0;for(let w=1;w<m;w++)if(((masks[w]>>u)^(masks[w]>>v))&1)d+=L[w];assert.equal(d,dist(u,v));counts.metricPairs++;}}
}
for(let m=2;m<=5;m++)for(let t=0;t<4**m;t++){let cols=Array.from({length:m},(_,i)=>(t>>(2*i))&3);test(cols);}
for(let n=1;n<=8;n++){let m=2*n,F=(1<<m)-1;for(let a=0;a<=F;a++){let split=pop((a^(a>>n))&((1<<n)-1));assert(split<=Math.min(pop(a),m-pop(a)));counts.equality++;}}
return counts;}
console.log(JSON.stringify(check()));
