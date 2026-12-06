function check(){
 let systems=0, assignments=0, endpointChecks=0, hornChecks=0;
 function bit(f,a,b){return (f>>(2*a+b))&1}
 function gate(clauses,a,b,c,f){
  for(let x=0;x<2;x++)for(let y=0;y<2;y++)clauses.push([-(2*a+x+1),-(2*b+y+1),2*c+bit(f,x,y)+1]);
 }
 function sat(cs,m){return cs.every(c=>c.some(l=>l>0?((m>>(l-1))&1)===1:((m>>(-l-1))&1)===0))}
 for(let f=0;f<16;f++)for(let g=0;g<16;g++)for(let x=0;x<2;x++)for(let y=0;y<2;y++){
  const cs=[];for(let v=0;v<4;v++)cs.push([-(2*v+1),-(2*v+2)]);
  cs.push([x+1],[2+y+1]);gate(cs,0,1,2,f);gate(cs,2,1,3,g);
  for(const c of cs){if(c.length>3||c.filter(v=>v>0).length>1)throw Error("not Horn");hornChecks++;}
  const z=bit(f,x,y),w=bit(g,z,y);const expected=(1<<x)|(1<<(2+y))|(1<<(4+z))|(1<<(6+w));
  let found=0;
  for(let m=0;m<256;m++){const a=sat(cs,m);if(a!==(m===expected))throw Error("incorrect model");found+=Number(a);assignments++;
   for(let b=0;b<2;b++){const pinned=sat([...cs,[7+b]],m);if(pinned!==(m===expected&&b===w))throw Error("incorrect pin");endpointChecks++;}
  }
  if(found!==1)throw Error("not unique");systems++;
 }
 return {systems,assignments,endpointChecks,hornChecks};
}
console.log(JSON.stringify(check()));
