// Independent full-word affine-energy identity and rare control test.
function run(){
  const b=4,v=2*b,n=3*b,z={};for(let j=0;j<v;j+=4){z[j]=z[j+2]=v+1+j/2;z[j+1]=z[j+3]=v+2+j/2}
  const F=[];for(let i=0;i<v;i++){F.push([-(1+(i+v-1)%v),1+i,z[i]],[-(1+(i+v-1)%v),1+i,-z[i]])}
  const occ={};for(const c of F){if(new Set(c.map(Math.abs)).size!==3)throw Error("distinct");for(const l of c)occ[l]=(occ[l]||0)+1}for(let i=1;i<=n;i++)if(occ[i]!==2||occ[-i]!==2)throw Error("balance");
  const hist=[{},{}];let comparisons=0;
  for(let x=0;x<2**n;x++){
    const bit=l=>(x>>(Math.abs(l)-1))&1,truth=l=>bit(l)^(l<0?1:0);let e=0,linear=0;const syn=[];
    for(const c of F){const p=c.reduce((a,l)=>a^bit(l),0),j=c.reduce((a,l)=>a+truth(l),0);syn.push(p);e+=j===0?1:0;if((p^(c.filter(l=>l<0).length%2))===0)linear+=2-c.filter(l=>l<0).length+c.reduce((a,l)=>a+(l<0?1:-1)*bit(l),0)}
    if(linear!==2*e)throw Error("linear identity");comparisons++;
    if(bit(v)!==0)continue;
    for(let a=0;a<2;a++)if(syn.every((p,i)=>p===(a===1&&i<4?1:0)))hist[a][e]=(hist[a][e]||0)+1;
  }
  const expected=[{"0":1,"1":4,"2":6,"3":4,"4":1},{"1":4,"2":8,"3":4}];if(JSON.stringify(hist)!==JSON.stringify(expected))throw Error("hist");
  return {n,comparisons,hist}
}
console.log(JSON.stringify(run(),null,2));
