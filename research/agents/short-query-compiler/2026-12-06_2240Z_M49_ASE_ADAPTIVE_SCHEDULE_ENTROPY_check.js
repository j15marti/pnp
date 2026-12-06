// M49-ASE finite controls; node this_file.js
function checker(){
 let counts={rectangles:0,conditioning:0,entropyCut:0,scheduleCountermodel:0,threshold:0};
 function ok(x){if(!x)throw Error("assertion failed")}
 function par(x){let a=0;while(x){a^=x&1;x>>=1}return a}
 // Exact small Walsh rectangles, including monochromatic cells.
 for(let r=1;r<=3;r++){let q=1<<r;for(let A=1;A<(1<<q);A++)for(let B=1;B<(1<<q);B++){
 let sum=0,k=0;for(let x=0;x<q;x++)if(A>>x&1)for(let y=0;y<q;y++)if(B>>y&1){sum+=1-2*par(x&y);k++}
 ok(sum*sum<=q*k);if(Math.abs(sum)===k)ok(k<=q);counts.rectangles++}}
 // All two-label assignments on 16 source strings; different public
 // conditioning coordinates for different labels. E surprisal <= H(label).
 const ent=p=>p===0?0:-p*Math.log2(p);
 for(let mask=0;mask<65536;mask++){
 let N=[0,0],a=[[0,0,0,0],[0,0,0,0]];
 for(let x=0;x<16;x++){let j=mask>>x&1;N[j]++;let o=j===0?x&3:x>>2;a[j][o]++}
 let h=ent(N[0]/16)+ent(N[1]/16), cond=0;
 for(let j=0;j<2;j++)for(let o=0;o<4;o++)if(a[j][o])cond+=a[j][o]/16*Math.log2(4/a[j][o]);
 ok(cond<=h+1e-10);counts.conditioning++}
 // Disjoint buffer averaging on synthetic variable-length actual states,
 // with early halt zero residency.
 for(let m=1;m<=12;m++)for(let l=1;l<=9;l++)for(let halt=0;halt<=2*l*m;halt++){
 let cm=0,es=0;for(let i=0;i<2*l*m;i++){let s=i<halt?(i*17+7)%31:0;cm+=s;es+=s/m}
 ok(Math.abs(es*m-cm)<1e-7);counts.entropyCut++}
 // Pair-order side channel: a single control bit per triple chooses
 // next two addresses; distinct schedules, parity invariant.
 for(let n=1;n<=5;n++){let schedules=new Set();for(let controls=0;controls<(1<<n);controls++){
 let seq=[];for(let i=0;i<n;i++)seq.push(3*i,3*i+1+((controls>>i)&1),3*i+2-((controls>>i)&1));schedules.add(seq.join(","));
 for(let tail=0;tail<(1<<(2*n));tail++){let vals=[];for(let i=0;i<n;i++)vals.push((controls>>i)&1,(tail>>(2*i))&1,(tail>>(2*i+1))&1);
 ok(seq.reduce((z,i)=>z^vals[i],0)===(par(controls)^par(tail)));counts.scheduleCountermodel++}}
 ok(schedules.size===(1<<n));}
 // Verify variable surprisal cap inequality and excluded-event threshold.
 for(let R=1;R<=100;R++)for(let den=1;den<=30;den++)for(let num=1;num<=den;num++){
 let p=num/den,s=-Math.log2(p),L=Math.floor(R-2*s-8);
 if(L>=0)ok(2**((L-R)/2)<=p/16+1e-12);
 for(let B of [0,Math.max(0,L),Math.max(0,L+1),R+10])if(B>L)ok(B+2*s+8>R-1e-10);
 counts.threshold++}
 return counts;
}
console.log(JSON.stringify(checker()));
