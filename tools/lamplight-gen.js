/* Make link-the-pairs boards that fill the grid and have exactly one solution. */
function rngf(a){return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function nb(N,i){var o=[],r=(i/N)|0,c=i%N;if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o;}
// merge single cells into paths that never touch themselves
function partition(N,K,rnd){
  var id=[],paths=[];for(var i=0;i<N*N;i++){id[i]=i;paths[i]=[i];}
  var live=N*N;
  function okMerge(a,b,ea,eb){ // only contact between a and b is ea-eb
    var A=paths[a],B=paths[b];if(A.length>B.length){var t=A;A=B;B=t;var t2=a;a=b;b=t2;}
    var n=0;for(var x of A)for(var y of nb(N,x))if(id[y]===b)n++;
    return n===1;}
  for(var guard=0;live>K&&guard<4000;guard++){
    // prefer to merge the shortest paths first
    var ids=paths.map((p,i)=>p?i:-1).filter(i=>i>=0);
    ids.sort((a,b)=>(paths[a].length+rnd()*4)-(paths[b].length+rnd()*4));
    var done=false;
    for(var a of ids){var P=paths[a],ends=P.length===1?[P[0]]:[P[0],P[P.length-1]];if(rnd()<.5)ends.reverse();
      var opts=[];for(var e of ends)for(var y of nb(N,e)){var b=id[y];if(b===a)continue;var Q=paths[b];
        if((y===Q[0]||y===Q[Q.length-1])&&okMerge(a,b,e,y))opts.push([e,y,b]);}
      if(!opts.length)continue;
      var o=opts[(rnd()*opts.length)|0],Q=paths[o[2]];
      if(P[P.length-1]!==o[0])P.reverse(); if(Q[0]!==o[1])Q.reverse();
      paths[a]=P.concat(Q);Q.forEach(x=>id[x]=a);paths[o[2]]=null;live--;done=true;break;}
    if(!done)break;
  }
  var out=paths.filter(Boolean);
  return out.length===K&&out.every(p=>p.length>=3)?out:null;}
/* Count solutions (to 2) by sweeping cell by cell, remembering only which line
   ends cross the frontier: a plug is 0, a colour, or an unlabelled pair id. */
function count(N,ends){
  var at={};ends.forEach((e,k)=>{at[e[0]]=k+1;at[e[1]]=k+1;});
  var st=new Map([[new Array(N+1).fill(0).join(),1]]);
  for(var i=0;i<N*N;i++){
    var r=(i/N)|0,c=i%N,nx=new Map(),K=at[i]||0;
    for(var [key,n] of st){
      var s=key.split(",").map(Number);
      // s[0..N-1] down-plugs by column; s[N] the plug from the left
      var L=c?s[N]:0,U=s[c];
      var canR=c<N-1,canD=r<N-1;
      var deg=(L?1:0)+(U?1:0),need=K?1:2;
      if(deg>need)continue;
      var t0=s.slice();t0[c]=0;t0[N]=0;
      var emit=function(t){ // renumber unlabelled ids
        var m={},q=100,k=t.map(v=>v<100?v:(m[v]||(m[v]=q++))).join();
        nx.set(k,Math.min(2,(nx.get(k)||0)+n));};
      if(K){
        if(deg===1){var v=L||U;if(v<100){if(v===K)emit(t0);}else{var t=t0.map(x=>x===v?K:x);emit(t);}}
        else{ if(canR){var t=t0.slice();t[N]=K;emit(t);} if(canD){var t=t0.slice();t[c]=K;emit(t);} }
      } else if(deg===2){
        if(L<100&&U<100){if(L===U)emit(t0);}
        else if(L<100)emit(t0.map(x=>x===U?L:x));
        else if(U<100)emit(t0.map(x=>x===L?U:x));
        else if(L!==U)emit(t0.map(x=>x===L?U:x));
      } else if(deg===1){var v=L||U;
        if(canR){var t=t0.slice();t[N]=v;emit(t);} if(canD){var t=t0.slice();t[c]=v;emit(t);}
      } else if(canR&&canD){var t=t0.slice();t[N]=999;t[c]=999;emit(t);}
    }
    st=nx;if(!st.size)return 0;
    if(st.size>60000)return 9;
  }
  var tot=0;for(var v of st.values())tot+=v;return Math.min(2,tot);}
function make(N,K,rnd){
  for(var k=0;k<200000;k++){var p=partition(N,K,rnd);if(!p)continue;
    if(count(N,p.map(q=>[q[0],q[q.length-1]]))!==1)continue;
    var g=[];p.forEach((q,c)=>q.forEach(x=>g[x]=c));
    // letters in reading order, so the same board always spells the same
    var m={},n=0;return g.map(v=>(v in m)?m[v]:(m[v]=String.fromCharCode(97+n++))).join("");}
  return null;}
module.exports={make,count,rngf,nb};
if(require.main===module){
  var plan=[[5,[5,5,5,4,5,4,4,4]],[6,[6,6,5,6,5,5,5,4]],[7,[7,7,6,7,6,6,6,5]],[8,[8,8,7,8,7,7,7,6]],[9,[9,9,8,9,8,8,8,7]]];
  var rnd=rngf(20261224),seen={},story=[],pool=[];
  function one(N,K){var s,t0=Date.now();do{s=make(N,K,rnd);}while(s&&seen[s]);if(!s)throw "none "+N+" "+K;seen[s]=1;return s;}
  plan.forEach(([N,ks])=>ks.forEach(K=>{var t=Date.now();story.push(one(N,K));console.error(N,K,Date.now()-t+"ms");}));
  [[7,7,14],[7,6,10],[8,8,14],[8,7,10],[9,9,14],[9,8,8]].forEach(([N,K,n])=>{for(var i=0;i<n;i++)pool.push(one(N,K));console.error("pool",N,K);});
  require("fs").writeFileSync(__dirname+"/levels.json",JSON.stringify({story,pool}));
  console.error("done",story.length,pool.length);
}
