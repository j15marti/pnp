"use strict";
function check(){
 let assertions=0, robust=0, perturbed=0;
 const ck=(v)=>{assertions++;if(!v)throw Error("failed "+assertions)};
 const sign=(y,u)=>((y&u).toString(2).split("1").length%2===0?-1:1);
 const table=[];
 for(let n=0;n<256;n++){let k=n, a=[],d=[];for(let u=0;u<4;u++){const j=k%4;k=Math.floor(k/4);a.push(j?1:0);d.push(j===2?1:j===3?-1:0)}table.push({a,d});}
 const info=({d})=>{let w=Math.min(...d.map(Math.abs));let y=-1;if(w>0)for(let h=0;h<4;h++)if(d.every((x,u)=>x*sign(h,u)>0)){y=h;break}return {y,w:y<0?0:w}};
 const meta=table.map(info);
 for(let i=0;i<256;i++)for(let j=0;j<256;j++)for(let y=0;y<4;y++){
  const a=table[i],b=table[j];
  const s=t=>Math.min(...t.d.map((x,u)=>2*x*sign(y,u)-t.a[u]));
  const sa=s(a),sb=s(b);
  const ia=meta[i],ib=meta[j];
  for(const v of [1,2,3]){
   const minA=v*Math.min(...a.a)+Math.min(...b.a);
   if(minA<=0||v*sa+sb<0)continue;
   robust++;
   const g=(ia.y===y?v*ia.w:0)+(ib.y===y?ib.w:0);
   const bad=(ia.y>=0&&ia.y!==y?v*ia.w:0)+(ib.y>=0&&ib.y!==y?ib.w:0);
   ck(g+bad>0);ck(g>=3*bad);ck(2*g>=minA);
  }
 }
 let seed=123456789;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 for(let it=0;it<20000;it++){
  const y=rand(4), states=[];
  for(let z=0;z<4;z++){
   let a=[],d=[],aa=[],dd=[];
   for(let u=0;u<4;u++){
    let plus=rand(9),minus=rand(9);
    if(z===0){if(sign(y,u)>0){plus=8;minus=0}else{plus=0;minus=8}}
    const pp=plus*(7+rand(3)),mm=minus*(7+rand(3));
    a.push(8*(plus+minus));d.push(8*(plus-minus));aa.push(pp+mm);dd.push(pp-mm);
    ck(8*Math.abs(dd[u]-d[u])<=a[u]);ck(8*Math.abs(aa[u]-a[u])<=a[u]);
   }
   states.push({a,d,aa,dd,mass:z===0?20:1+rand(4)});
  }
  let acc=0,contrast=0,minScore=0,g=0,bad=0;
  for(const t of states){
   let k=0;for(let u=1;u<4;u++)if(4*sign(y,u)*t.dd[u]-t.aa[u]<4*sign(y,k)*t.dd[k]-t.aa[k])k=u;
   acc+=t.mass*t.a[k];contrast+=t.mass*sign(y,k)*t.d[k];minScore+=t.mass*(4*sign(y,k)*t.dd[k]-t.aa[k]);
   const p=info({d:t.dd});if(p.y===y)g+=t.mass*p.w;else if(p.y>=0)bad+=t.mass*p.w;
  }
  if(acc<=0||2*contrast<acc)continue;
  perturbed++;
  ck(8*minScore>=3*acc);ck(3*g>=5*bad);ck(g+bad>0);ck(3*g>=minScore);
 }
 return {assertions,robust,perturbed};
}
console.log(JSON.stringify(check()));
