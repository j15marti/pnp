function checker(){
  let ranks=0,upper=0,promotions=0,duels=0;
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  for(let n=2;n<=6;n++){
    const edges=[];for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)edges.push([u,v]);
    const M=edges.length, lim=1<<M;
    const win=(t,u,v)=>u===v||((t>>edges.findIndex(([a,b])=>a===Math.min(u,v)&&b===Math.max(u,v)))&1)===(u<v?1:0);
    const champion=t=>{for(let y=0;y<n;y++){let ok=true;for(let v=0;v<n;v++)if(!win(t,y,v)){ok=false;break}if(ok)return y}return -1};
    const pc=x=>{let s=0;while(x){x&=x-1;s++}return s};
    function matrix(k,d){
      const ms=[];for(let x=0;x<lim;x++)if(pc(x)<=d)ms.push(x);
      const piv=new Map();
      function add(row){while(row){let i=row.toString(2).length-1;if(piv.has(i))row^=piv.get(i);else{piv.set(i,row);return true}}return false}
      for(let y=1;y<=k;y++){
        let one=0,zero=0;edges.forEach(([u,v],i)=>{if(u===y)one|=1<<i;if(v===y)zero|=1<<i});
        const rs=new Map();
        ms.forEach((s,j)=>{if(s&zero)return;const z=s&~one;rs.set(z,(rs.get(z)||0n)^(1n<<BigInt(j)))});
        for(const row of rs.values())add(row);
      }
      return {ms,piv,add};
    }
    for(let k=1;k<n;k++){
      const d=Math.ceil(2*k/3);
      let a=matrix(k,d-1);assert(a.ms.length===a.piv.size,`nonzero below floor ${n} ${k}`);ranks++;
      let b=matrix(k,k-1);assert(!b.add((1n<<BigInt(b.ms.length))-1n),`transitive nonzero below k ${n} ${k}`);ranks++;
      let found=false;
      for(let t=0;t<lim;t++){
        let val=true;
        for(let j=1;j+2<=k;j+=3){
          const x=win(t,j,j+1),y=win(t,j,j+2),z=win(t,j+1,j+2);
          val=val&&((x&&z&&!y)||(!x&&!z&&y));
        }
        for(let j=3*Math.floor(k/3)+1;j<=k;j++)val=val&&win(t,0,j);
        const c=champion(t);
        if(c>=1&&c<=k)assert(!val,"unsound upper");
        if(c===0&&val)found=true;upper++;
      }
      assert(found,"no positive accepted");
      for(let z=0;z<(1<<k);z++){
        let t=lim-1;edges.forEach(([u,v],i)=>{if(v<=k&&(z&(1<<(v-1))))t^=1<<i});
        const c=champion(t);
        assert(c===(z?32-Math.clz32(z):0),"promotion champion");
        for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let l=0;l<n;l++)if(i!==j&&j!==l&&i!==l)assert(!(win(t,i,j)&&win(t,j,l)&&win(t,l,i)),"promotion not transitive");
        promotions++;
        if(c>0){assert(win(t,c,0),"duel wrong");duels++}else for(let a=1;a<=k;a++){assert(win(t,0,a),"duel wrong");duels++}
      }
    }
  }
  return {ranks,upper,promotions,duels};
}
console.log(checker());
