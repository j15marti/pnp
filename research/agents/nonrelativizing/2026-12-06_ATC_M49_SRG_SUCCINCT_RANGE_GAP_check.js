function check(){
let cases=0,subsets=0,decodes=0,gaps=0,controls=0;
const assert=(x)=>{if(!x)throw Error("assertion failed")};
const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
for(const qs of [[[0,1],[0,1]],[[0,0],[0,1]],[[0,1],[1,2]],[[0,0],[1,1]]]){
 const T=2,A=4,V=T*A;
 for(let f=0;f<16;f++)for(let g=0;g<16;g++){
  let masks=[f,g],valid=[],sets=[];
  for(let v=0;v<V;v++){
   let r=Math.floor(v/A),j=v%A,lab={}; let consistent=true;
   for(let h=0;h<2;h++){let x=qs[r][h],b=(j>>h)&1;if(x in lab&&lab[x]!==b)consistent=false;lab[x]=b;}
   valid[v]=consistent&&!!(masks[r]&(1<<j));sets[v]=lab;
  }
  let edges=[];for(let i=0;i<V;i++)for(let j=i+1;j<V;j++){
   if(valid[i]&&valid[j]&&(Math.floor(i/A)===Math.floor(j/A)||Object.keys(sets[i]).some(x=>x in sets[j]&&sets[i][x]!==sets[j][x])))edges.push([i,j]);
  }
  let opt=0;
  for(let x=0;x<8;x++){
   let score=0;for(let r=0;r<T;r++){let j=qs[r].reduce((acc,h,i)=>acc+(((x>>h)&1)<<i),0);score+=!!(masks[r]&(1<<j));}opt=Math.max(opt,score);
  }
  let maxI=0,minRange=V+1;
  for(let I=0;I<1<<V;I++){
   subsets++;
   if(valid.some((v,i)=>!v&&(I&(1<<i)))||edges.some(([i,j])=>(I&(1<<i))&&(I&(1<<j))))continue;
   maxI=Math.max(maxI,pop(I));
   let proof=0;for(let v=0;v<V;v++)if(I&(1<<v))for(let h in sets[v])if(sets[v][h])proof|=1<<Number(h);
   let score=0;for(let r=0;r<T;r++){let j=qs[r].reduce((acc,h,i)=>acc+(((proof>>h)&1)<<i),0);score+=!!(masks[r]&(1<<j));}
   assert(score>=pop(I));decodes++;
   let range=new Set([V]);
   for(let v=0;v<V;v++)if(!valid[v])range.add(v);
   for(let [i,j] of edges){let b=I&(1<<i)?j:i;assert(!(I&(1<<b)));range.add(b);}
   minRange=Math.min(minRange,range.size);
  }
  assert(maxI===opt);assert(minRange===1+V-opt);cases++;
  if(opt<=T/2){assert(minRange>=1+V-T/2);assert(8*A*minRange>(8*A+1)*(1+V-T));gaps++;}
  let trivial=new Set([V]);for(let v=0;v<V;v++)if(!valid[v])trivial.add(v);for(let [i,j] of edges)trivial.add(i);
  assert(trivial.size>=minRange);controls++;
 }
}
return {cases,subsets,decodes,gaps,controls,failures:0};
}
console.log(JSON.stringify(check()));
