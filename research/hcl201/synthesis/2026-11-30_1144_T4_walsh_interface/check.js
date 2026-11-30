function verify(){
  const rank=(vs)=>{const B=new Map();for(let v of vs){while(v){const h=v.toString(2).length-1;if(B.has(h))v^=B.get(h);else{B.set(h,v);break;}}}return B.size;};
  const pop=(x)=>{let n=0;while(x){x&=x-1n;n++;}return n;};
  const ring=(n)=>[...Array.from({length:n},(_,i)=>[i+1,-((i+1)%n+1),-((i+2)%n+1)]),...Array.from({length:n/3},(_,i)=>[3*i+1,3*i+2,3*i+3])];
  const native=(F,n)=>{const H={};for(let x=0;x<2**n;x++){let e=0,t=0;for(const C of F){let a=0;for(const l of C)a+=Number(Boolean(x&(1<<(Math.abs(l)-1)))===(l>0));e+=Number(a===0);t+=Number(a%2===0);}const key=`${e},${t}`;H[key]=(H[key]||0)+1;}return H;};
  const rows=[];let words=0;for(const n of [6,9,12,24,48,96,192]){const F=ring(n);const occ=new Map(),E=new Map();for(const C of F){if(new Set(C.map(Math.abs)).size!==3)throw Error("proper");for(const l of C)occ.set(l,(occ.get(l)||0)+1);for(let a=1;a<8;a++){let mask=0n,c=1;for(let i=0;i<3;i++)if(a&(1<<i)){const l=C[i];mask^=1n<<BigInt(Math.abs(l)-1);c*=Math.sign(l);}E.set(mask,(E.get(mask)||0)+c);}}
    for(let i=1;i<=n;i++)if(occ.get(i)!==2||occ.get(-i)!==2)throw Error("balance");
    const masks=[...E].filter(([v,c])=>c).map(([v])=>v).sort((a,b)=>{let x=(a&-a).toString(2).length-(b&-b).toString(2).length;return x|| (a<b?-1:a>b?1:0);});
    const A=masks.filter(x=>pop(x)===2),B=masks.filter(x=>pop(x)===3),R=rank(masks),cut=rank(A)+rank(B)-R;
    let width=0;for(let i=0;i<=masks.length;i++)width=Math.max(width,rank(masks.slice(0,i))+rank(masks.slice(i))-R);
    if(cut!==n-3||width>5||R!==n)throw Error("rank mismatch");
    if(n<=12){const H=native(F,n),sat=Object.entries(H).filter(([k])=>k.startsWith("0,")).reduce((a,[k,v])=>a+v,0);if(BigInt(sat)!==3n**BigInt(n/3)+1n)throw Error("count mismatch");words+=2**n;}
    rows.push({n,cut,width,R,terms:masks.length});
  }
  const P=[[4,6,-2],[-1,-3,2],[1,4,5],[-1,-4,-5],[1,3,2],[-2,-6,-3],[-4,-6,5],[3,6,-5]];const H=native(P,6);const ref={"0,2":8,"0,4":10,"1,2":8,"1,4":12,"1,6":8,"2,4":10,"2,6":8};if(Object.keys(ref).length!==Object.keys(H).length||Object.entries(ref).some(([k,v])=>H[k]!==v))throw Error("padding");return {rows,words:words+64,padding:H};
}
console.log(JSON.stringify(verify(),null,2));
