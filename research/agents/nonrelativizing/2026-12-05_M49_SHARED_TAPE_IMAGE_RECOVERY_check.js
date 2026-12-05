function checker(){
const assert=(x)=>{if(!x)throw Error("assertion failed")};
let stats={subsets:0,independent:0,cache:0,repair:0,sharp:0,guard:0,pairs:0};
for(let Y=0;Y<4;Y++){
 const V=[];for(let i=0;i<2;i++)for(let t=0;t<2;t++)for(let z=0;z<2;z++)for(let w=0;w<2;w++)V.push({i,t,z,w,ok:z===((Y>>i)&1)||w===t});
 const valid=V.map((v,j)=>v.ok?j:-1).filter(j=>j>=0), n=valid.length,T=4,C=16;
 const conflict=(a,b)=>a.i===b.i&&(a.t===b.t||a.z!==b.z||(a.z===b.z&&a.w!==b.w));
 const errors=(mask)=>{let e=0,by=[0,0];for(let i=0;i<2;i++)for(let t=0;t<2;t++){const j=V.findIndex((v,j)=>v.ok&&v.i===i&&v.t===t&&((mask>>j)&1));const z=j<0?0:V[j].z;if(z!==((Y>>i)&1)){e++;by[t]++}}return [e,by]};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const masks=Array(1<<n).fill(0),best=Array(1<<n).fill(0),ind=Array(1<<n).fill(false);ind[0]=true;
 for(let s=0;s<(1<<n);s++){
  if(s){const lo=s&-s,k=31-Math.clz32(lo),rem=s^lo; masks[s]=masks[rem]|(1<<valid[k]);ind[s]=ind[rem]&&valid.every((j,l)=>!(rem&(1<<l))||!conflict(V[valid[k]],V[j]));best[s]=ind[s]?pop(s):Math.max(...valid.map((_,l)=>(s&(1<<l))?best[s^(1<<l)]:0));}
  const [e,by]=errors(masks[s]),sz=pop(s),kap=sz-best[s],delta=Math.max(0,T-sz);
  assert(e<=2*(delta+kap)+kap);stats.repair++;stats.subsets++;
  if(ind[s]){
   const D=T-sz;assert(D>=0&&e<=2*D&&Math.min(...by)*2<=2*D);stats.independent++;
   if(D>0&&e===2*D)stats.sharp++;
   for(let j=-1;j<C;j++)for(let k=j+1;k<C;k++){
    const noise=(j<0?0:1<<j)|(1<<k),E=errors(masks[s]^noise)[0];assert(E<=2*D+pop(noise));stats.cache++;
   }
  }
 }
}
for(let M of [1,2,4,8,16,32]){
 for(let a=0;a<=8;a++){let f=a/8;if(f<=.5){assert(f*f+(1-f*f)/4<=7/16);stats.guard++}}
 let hits=0;for(let i=0;i<M;i++)for(let j=0;j<M;j++)for(let u=0;u<4;u++)for(let v=0;v<4;v++){if(i===j&&u!==v)hits++;stats.pairs++}
 assert(hits*4*M===3*(4*M)**2);
}
return stats;
}
console.log(JSON.stringify(checker(),null,2));
