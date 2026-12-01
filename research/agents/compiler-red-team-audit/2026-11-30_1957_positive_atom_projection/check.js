'use strict';
function audit(){
  let seed=20261130>>>0;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  const results={projection:[],affine:[],clique:{trials:0,sat:0,unsat:0,booleanWords:0,tuples:0}};
  function goodTriple(v){return ((v>>2)&1)===((v&1)&((v>>1)&1));}
  for(let m=1;m<=6;m++){
    let hist=0,queries=0,ones=0;
    const L=2**Math.ceil(Math.log2(m));
    for(let h=0;h<2**(3*m);h++){
      let prod=1,all=1;
      for(let i=0;i<m;i++)prod*=Number(goodTriple((h>>(3*i))&7));
      for(let s=0;s<L;s++){
        let val=0;
        if(s>=m)val=1;else for(let p=0;p<8;p++)if(goodTriple(p)&&p===((h>>(3*s))&7))val++;
        if(val!==0&&val!==1)throw Error("not disjoint");
        all*=val;queries++;
      }
      if(prod!==all)throw Error("projection");
      hist++;ones+=all;
    }
    if(ones!==4**m)throw Error("count");
    results.projection.push({m,hist,queries,ones,inputAtoms:4*m+L-m,positiveFloor:2**m});
  }
  function largestAffine(points){
    let max=0,number=0,examined=0;
    for(let mask=1;mask<2**points.length;mask++){
      const S=points.filter((_,i)=>((mask>>i)&1)!==0),n=S.length;examined++;
      if((n&(n-1))!==0)continue;
      const a=S[0],D=new Set(S.map(v=>v^a));
      let ok=true;for(const u of D){for(const v of D){if(!D.has(u^v)){ok=false;break;}}if(!ok)break;}
      if(ok){number++;max=Math.max(max,n);}
    }
    return {max,number,examined};
  }
  const native=[];for(let w=0;w<64;w++){let good=true;for(let j=0;j<6;j++){let s=0;for(const d of [5,0,1])s+=(w>>((j+d)%6))&1;if(s!==1)good=false;}if(good)native.push(w);}
  if(native.length!==3)throw Error("native");
  for(const [type,local,bits] of [["AND graph",[0,1,2,7],3],["native prism",native,6]]){
    for(let m=1;m<=2;m++){let points=[0];for(let i=0;i<m;i++)points=points.flatMap(x=>local.map(y=>x|(y<<(bits*i))));const r=largestAffine(points);if(r.max!==2**m)throw Error("affine cap");results.affine.push({type,m,points:points.length,...r});}
  }
  for(let trial=0;trial<240;trial++){
    const k=2+rnd(3),width=2+rnd(2),n=k*width,edges=Array.from({length:n},()=>Array(n).fill(false));
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.floor(i/width)!==Math.floor(j/width)){edges[i][j]=edges[j][i]=(rnd(101)<(trial%3===0?25:trial%3===1?55:85));}
    let c=false;function visit(a){if(a.length===k){results.clique.tuples++;if(a.every((v,i)=>a.slice(0,i).every(w=>edges[v][w])))c=true;return;}for(let j=0;j<width;j++)visit([...a,a.length*width+j]);}visit([]);
    let sat=false;for(let w=0;w<2**n;w++){results.clique.booleanWords++;let good=true;for(let a=0;a<k;a++){let s=0;for(let j=0;j<width;j++)s^=(w>>(a*width+j))&1;if(s!==1)good=false;}if(!good)continue;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(((w>>i)&1)&&((w>>j)&1)&&!edges[i][j])good=false;if(good)sat=true;}
    if(c!==sat)throw Error("clique reduction");results.clique.trials++;results.clique[sat?"sat":"unsat"]++;
  }
  return results;
}
console.log(JSON.stringify(audit(),null,2));
