/* Finite controls only; not formal asymptotic verification. */
function check(){
 let count=0; function ok(x){if(!x)throw Error("assertion "+count);count++}
 function rank(rows){let a=rows.slice(),r=0;for(let j=30;j>=0;j--){let i=a.findIndex((v,k)=>k>=r&&((v>>>j)&1));if(i<0)continue;[a[r],a[i]]=[a[i],a[r]];for(let k=r+1;k<a.length;k++)if((a[k]>>>j)&1)a[k]^=a[r];r++}return r}
 let ranks=0;for(let n=2;n<=12;n++){let lo=n>>1;for(let c=1;c<2**n;c++){let a=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i+j>=lo&&i+j<lo+n&&((c>>>(i+j-lo))&1)?1<<j:0).reduce((u,v)=>u^v,0));ok(rank(a)>=Math.floor(n/2));ranks++}}
 function deg(a){return a===0?-1:31-Math.clz32(a)}
 function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>>=1;a<<=1}return z}
 function mod(a,b){while(deg(a)>=deg(b))a^=b<<(deg(a)-deg(b));return a}
 function gcd(a,b){while(b){[a,b]=[b,mod(a,b)]}return a}
 function div(a,b){let q=0;while(deg(a)>=deg(b)){let j=deg(a)-deg(b);q^=1<<j;a^=b<<j}if(a)throw Error("not divisible");return q}
 function evalp(p,a,f){let z=0;for(let j=deg(p);j>=0;j--)z=mod(mul(z,a),f)^((p>>>j)&1);return z}
 let fields=[3,7,11,19],points=[];for(let f of fields)for(let a=0;a<2**deg(f);a++){let min=1;while(evalp(min,a,f)!==0)min++;points.push({a,f,min});}
 let crt=0;for(let d=1;d<=12;d++){for(let u of points)for(let v of points){let l=mul(div(u.min,gcd(u.min,v.min)),v.min);let rows=[];for(let pt of [u,v])for(let b=0;b<deg(pt.f);b++){let r=0;for(let j=0;j<d;j++)if((evalp(1<<j,pt.a,pt.f)>>>b)&1)r^=1<<j;rows.push(r)}ok(rank(rows)===Math.min(d,deg(l)));crt++;}}
 let conv=0;for(let n=2;n<=5;n++)for(let x=0;x<2**n;x++)for(let y=0;y<2**n;y++){let z=mul(x,y);for(let a=0;a<16;a++){ok(evalp(z,a,19)===mod(mul(evalp(x,a,19),evalp(y,a,19)),19));conv++}}
 let budgets=0;for(let n=8;n<=512;n+=8)for(let m=1;m<=n;m++){ok(Math.pow(2,-m)+Math.pow(2,-n/8)<=2*Math.pow(2,-m/8)+1e-15);budgets++}
 return {count,ranks,crt,conv,budgets}
}
console.log(check());
