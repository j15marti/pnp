// Independent finite certificate; execute with node.
const result = (function certificate(){
 const assert=(b)=>{if(!b)throw Error("check failed")};
 const t=(l,x)=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);
 const E=(F,x)=>F.reduce((s,c)=>s+(!c.some(l=>t(l,x))?1:0),0);
 const defect=(F,x)=>F.reduce((s,c)=>s+((c.reduce((a,l)=>a^t(l,x),0))?0:1),0);
 const S=[[1,-4,5],[2,-5,6],[3,4,-6],[4,5,6],[-4,-5,-6]];
 const P=[[1,4,-5],[2,5,6],[3,-4,6],[4,-5,-6],[-4,5,-6]];
 const tables=[S,P].map(F=>Array.from({length:8},(_,x)=>Array.from({length:8},(_,y)=>E(F,x|(y<<3))===0).filter(Boolean).length));
 assert(JSON.stringify(tables)==JSON.stringify([[0,2,2,4,2,4,4,6],[2,3,3,4,3,4,5,6]]));
 const W=[[-1,5,6],[-2,3,4],[2,-3,4],[1,3,-4],[1,2,-4],[-1,-2,-3]];
 for(let u=0;u<4;u++){let c=Array.from({length:16},(_,p)=>defect(W,p|(u<<4)));assert(Math.min(...c)==(u===1||u===2?1:0));if(u===0||u===3)assert(c[0]===0&&c.filter(v=>v===0).length===1)}
 const keys=new Set();for(let p=0;p<16;p++){let z=W.slice(1).map(c=>c.reduce((a,l)=>a^((p>>(Math.abs(l)-1))&1),0)).join("");keys.add(z)}assert(keys.size===16);
 for(let x=0;x<8;x++){let a=x&1,b=(x>>1)&1,c=(x>>2)&1;let d=[a,b,c,a^b,a^c,b^c,a^b^c].filter(v=>v===0).length;assert(d===3+4*(x===0?1:0));for(let s=0;s<2;s++){let found=0;for(let z=0;z<2;z++){let good=((!a||z)&&(!b||z)&&(a||b||!z)&&(!s||z||c));if(good)found++}assert(found===(!s||x!==0?1:0))}}
 const bks=(sat)=>{let F=[],h=3;for(const l of [[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]]){let a=++h,b=++h,c=++h;F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c])}if(sat)for(const i of [0,10])F[i][0]*=-1;return F};
 const ring=n=>Array.from({length:n},(_,i)=>[-i-1,(i+1)%n+1,(i+2)%n+1]).concat(Array.from({length:n/3},(_,i)=>[-3*i-1,-3*i-2,-3*i-3]));
 const rows=[];let words=0;
 for(const [id,F,n] of [["BKS-NO",bks(false),15],["BKS-YES",bks(true),15],...[3,6,9,12,15].map(n=>["ring-"+n,ring(n),n])]){let cnt=0,base=0,alt=0;for(let x=0;x<1<<n;x++){let sat=E(F,x)===0;cnt+=sat?1:0;base+=x===0?1:0;alt+=sat?1:0;words++}assert(base===1&&alt===cnt);rows.push({id,count:cnt,anchorBin:1+cnt})}
 assert(rows[0].count===0&&rows[1].count===128);for(let i=2;i<rows.length;i++)assert(rows[i].count===3**(i-1)+1);
 function expander(d){const E=new Set();for(let x=0;x<d;x++)for(let y=0;y<d;y++){const v=x*d+y;for(const [a,b] of [[(x+2*y)%d,y],[(x+2*y+1)%d,y],[x,(y+2*x)%d],[x,(y+2*x+1)%d]]){let u=a*d+b;if(u!==v)E.add([Math.min(u,v),Math.max(u,v)].join(","))}}return [...E].map(v=>v.split(",").map(Number))}
 const cuts=[];let cutChecks=0;
 for(const d of [3,4]){const q=d*d,es=expander(d),count=x=>{let c=0;while(x){x&=x-1;c++}return c};let ratio=Infinity;for(let x=1;x<(1<<q);x++){const w=count(x);if(w>q/2)continue;let cut=0;for(const [a,b] of es)cut+=((x>>a)^(x>>b))&1;ratio=Math.min(ratio,cut/w);cutChecks++}cuts.push({q,edges:es.length,ratio})}
 assert(cuts[0].ratio===2&&cuts[1].ratio===1.5);
 return {tables,wireWords:64,privateKernelWords:16,sourceWords:words,rows,cutChecks,cuts,groupVariableBound:136+15*128+4*(272+60+14*256+128)};
})();
console.log(JSON.stringify(result,null,2));
