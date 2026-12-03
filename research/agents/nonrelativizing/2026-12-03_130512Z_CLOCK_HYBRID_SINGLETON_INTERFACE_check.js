function check(){
  let seed=0x13751a, fixtures=0, assignments=0, localChecks=0, flagChecks=0, accepted=0, hardChecks=0;
  const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const bit=(x,i)=>(x>>>i)&1, lit=(x,l)=>bit(x,Math.abs(l)-1)===(l>0?1:0);
  const assert=(a,m)=>{if(!a)throw Error(m)};
  const ns=6, us=3;
  const specs=[{vs:[0,1],p:-1,children:[1,2]},{vs:[0,2,3],p:0,children:[3]},{vs:[1,4],p:1,children:[]},{vs:[3,5],p:3,children:[]}];
  const offsets=[0,1,3,5];
  const flag=(f,i,b=0)=>bit(f,offsets[i]+b);
  const xor=(xs,x)=>xs.reduce((s,i)=>s^bit(x,i),0);
  const holds=(c,x)=>c.type==="A"?xor(c.xs,x)===c.r:c.ls.some(l=>lit(x,l));
  const unit=(type,v,b)=>type==="A"?{type,xs:[v],r:b}:{type,ls:[b?v+1:-v-1]};
  function unsatDual(cs){
    let rows=cs.map(c=>[c.xs.reduce((a,i)=>a^(1<<i),0),c.r]);
    for(let a=0;a<1<<rows.length;a++){let x=0,r=0;for(let j=0;j<rows.length;j++)if(bit(a,j)){x^=rows[j][0];r^=rows[j][1]}if(x===0&&r===1)return true}
    return false;
  }
  function unsatPath(cs){
    let reach=Array.from({length:2*ns},(_,i)=>Array.from({length:2*ns},(_,j)=>i===j));
    let id=l=>2*(Math.abs(l)-1)+ +(l<0);
    for(let c of cs){if(!c.ls.length)return true;let a=id(c.ls[0]),b=id(c.ls[c.ls.length-1]);reach[a^1][b]=true;reach[b^1][a]=true}
    for(let k=0;k<2*ns;k++)for(let i=0;i<2*ns;i++)if(reach[i][k])for(let j=0;j<2*ns;j++)if(reach[k][j])reach[i][j]=true;
    return Array.from({length:ns},(_,i)=>i).some(i=>reach[2*i][2*i+1]&&reach[2*i+1][2*i]);
  }
  for(let t=0;t<360;t++){
    let mods=specs.map((s,i)=>{let type=rand(2)?"A":"B", cs=[];let nr=rand(5);
      for(let j=0;j<nr;j++){let g=Array.from({length:rand(3)},()=> (rand(2)?1:-1)*(1+rand(us)));
        if(type==="A")cs.push({type,g,xs:s.vs.filter(()=>rand(2)),r:rand(2)});
        else cs.push({type,g,ls:Array.from({length:rand(3)},()=> (rand(2)?1:-1)*(1+s.vs[rand(s.vs.length)]))});
      }return {...s,type,cs}});
    for(let u=0;u<1<<us;u++){
      let active=mods.map(m=>m.cs.filter(c=>!c.g.some(l=>lit(u,l))));
      let globalBad=true;for(let x=0;x<1<<ns;x++)if(active.every(cs=>cs.every(c=>holds(c,x)))){globalBad=false;break}
      let table=mods.map((m,i)=>{
        let tab={};
        for(let b=0;b<(i?2:1);b++)for(let f=0;f<1<<(2*m.children.length);f++){
          let cs=active[i].slice();if(i)cs.push(unit(m.type,m.p,b));
          m.children.forEach((j,h)=>{for(let v=0;v<2;v++)if(bit(f,2*h+v))cs.push(unit(m.type,mods[j].p,1-v))});
          let b1=true;for(let x=0;x<1<<ns;x++)if(cs.every(c=>holds(c,x))){b1=false;break}
          let b2=m.type==="A"?unsatDual(cs):unsatPath(cs);
          assert(b1===b2,"local certificate discrepancy");localChecks++;tab[b+","+f]=b2;
        }return tab;
      });
      let found=false;
      for(let f=0;f<128;f++){
        let valid=true;
        for(let i=0;i<mods.length;i++){
          let childMask=0;mods[i].children.forEach((j,h)=>{for(let b=0;b<2;b++)childMask|=flag(f,j,b)<<(2*h+b)});
          for(let b=0;b<(i?2:1);b++)if(flag(f,i,b)&&!table[i][b+","+childMask])valid=false;
        }
        if(valid&&flag(f,0)){assert(globalBad,"unsound root claim");found=true;accepted++}
        flagChecks++;
      }
      assert(found===globalBad,"incomplete root claim");assignments++;
    }fixtures++;
  }
  // Every original clause truth vector has a satisfying XOR selector + binary leaves iff it is nonzero.
  for(let l=0;l<8;l++)for(let mask=0;mask<8;mask++){
    let selected=[0,1,2].filter(i=>bit(mask,i)), parity=selected.length%2===1;
    let pairwise=selected.length<=1, imp=selected.every(i=>bit(l,i));
    assert((parity&&pairwise&&imp)===(selected.length===1&&imp),"star gadget");hardChecks++;
  }
  for(let l=0;l<8;l++){let exists=false;for(let s=0;s<8;s++)if([0,1,2].filter(i=>bit(s,i)).length===1&&(s&l)===s)exists=true;assert(exists===(l!==0),"star projection");hardChecks++}
  return {fixtures,assignments,localChecks,flagChecks,accepted,hardChecks,discrepancies:0};
}
console.log(JSON.stringify(check()));
