function check(){
 let seed=20261202; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 function rank(rows,n){rows=rows.slice();let r=0;for(let c=0;c<n;c++){let j=r;while(j<rows.length&&!(rows[j]&(1<<c)))j++;if(j===rows.length)continue;[rows[r],rows[j]]=[rows[j],rows[r]];for(let k=r+1;k<rows.length;k++)if(rows[k]&(1<<c))rows[k]^=rows[r];r++;}return r;}
 function ensure(x){if(!x)throw Error("discrepancy");}
 let histories=0,fibers=0,formulae=0,monomialCases=0;
 for(let z=0;z<240;z++){let n=1+rnd(4),m=1+rnd(3),C=Array.from({length:m},()=>Array.from({length:3},()=>[rnd(n),rnd(2)]));let satcount=0,total=0;
 for(let a=0;a<(1<<n);a++){let sat=C.every(c=>c.some(([v,e])=>((a>>v)&1)^e));satcount+=+sat;let count=0;
 for(let t=0;t<(1<<(3*m));t++){let rows=Array.from({length:n},(_,i)=>(1<<i)|(((a>>i)&1)<<n));let f=1;
 for(let j=0;j<m;j++){let row=1<<n,par=0;for(let i=0;i<3;i++)if((t>>(3*j+i))&1){let [v,e]=C[j][i];row^=(1<<v)^(e<<n);par^=((a>>v)&1)^e;}rows.push(row);f&=par;}
 let r=rank(rows,n+1);ensure(r===n+1-f);ensure(rank(rows.concat([1<<n]),n+1)===n+1);count+=f;histories++;}
 ensure(count===(sat?4**m:0));total+=count;fibers++;}
 ensure(total===satcount*4**m);formulae++;}
 for(let m=1;m<=3;m++){let k=6*m,tab=new Uint8Array(1<<k);for(let a=0;a<tab.length;a++){let f=1;for(let j=0;j<m;j++){let p=0;for(let i=0;i<3;i++)p^=((a>>(6*j+i))&1)*(1^((a>>(6*j+3+i))&1));f&=p;}tab[a]=f;}
 for(let i=0;i<k;i++)for(let a=0;a<tab.length;a++)if(a&(1<<i))tab[a]^=tab[a^(1<<i)];
 let count=0,deg=0;for(let a=0;a<tab.length;a++)if(tab[a]){count++;let b=a,d=0;while(b){b&=b-1;d++;}deg=Math.max(deg,d);}
 ensure(count===6**m&&deg===2*m);monomialCases++;}
 return {formulae,fibers,histories,monomialCases,discrepancies:0};
}
console.log(JSON.stringify(check()));
