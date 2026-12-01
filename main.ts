import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=new Proxy({},{get:(t,p)=>t[p]??={e:p}});
const V=E['#VALUE!'],A=E['#N/A'],U=E['#NUM!'],R=E['#REF!'],D=E['#DIV/0!'],M=E['#NAME?'];
const e=v=>v?.e;
const th=c=>{throw c};
const F=x=>Number.isFinite(x)?x:th(U);
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(e(v))th(v);if(typeof v=='boolean')return v?1:0;const m=NR.exec(v);if(!m)th(V);return m[2]?+m[1]/100:+m[1];};
const T=v=>{if(typeof v=='string')return v;if(v===null)return '';if(e(v))th(v);if(typeof v=='boolean')return v?'TRUE':'FALSE';return v===0?'0':''+(+v.toPrecision(15));};
const B=v=>{if(typeof v=='boolean')return v;if(e(v))th(v);if(v===null)return false;if(typeof v=='number')return v!==0;const u=v.toUpperCase();if(u=='TRUE')return true;if(u=='FALSE')return false;th(V);};
const k=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=(a,b)=>a===null?(typeof b=='number'?0:typeof b=='string'?'':!1):a;
const C=(a,b)=>{a=bl(a,b);b=bl(b,a);const x=k(a),y=k(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const Q={'=':o=>!o,'<>':o=>!!o,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0};
const bn=(op,a,b)=>{
if(op==='&')return T(a)+T(b);
if(Q[op])return Q[op](C(a,b));
const x=N(a),y=N(b);
if(op==='+'||op==='-'||op==='*')return F(op=='+'?x+y:op=='-'?x-y:x*y);
if(op==='/'){if(y===0)th(D);return F(x/y);}
if(x===0&&y===0)th(U);
if(x===0&&y<0)th(D);
const p=Math.pow(x,y);
if(Number.isNaN(p))th(U);
return F(p);};
const U2=(op,a)=>()=>op=='+'?a():-N(a())||0;
const P2=a=>()=>N(a())/100;
const B2=(op,l,r)=>()=>bn(op,l(),r());
const ar=(a,l,h)=>{if(a.length<l||a.length>h)th(V);};
const rr=x=>{const q=x.r;if(!q)th(V);return q;};
const X=()=>th(new Error);
const K=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|(\w[\w.]*)|([<>][=>]?|[-+*/^&=%,(),]))/g;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src,H,val){const ts=[];const rf=[];
for(const m of src.matchAll(K)){const g=m.findIndex((x,i)=>i>0&&x!==undefined),s=m[g];ts.push(g==1?['n',+s]:g==2?['n',s.slice(1,-1).replaceAll('""','"')]:g==3?['r',s]:g==4?['w',s.toUpperCase()]:s);}
let i=0;const op=v=>ts[i]==v;
const bin=(nx,ops)=>()=>{let a=nx();while(typeof ts[i]=='string'&&ops.includes(ts[i])){const o=ts[i++];a=B2(o,a,nx());}return a;};
const prim=()=>{const t=ts[i++];if(!t)X();
if(t[0]=='n')return()=>t[1];
if(t[0]=='r'){const[p,q]=t[1].replaceAll('$','').split(':'),a=at(p);if(q===undefined){const f=()=>val(a[0],a[1]);f.r=[a[0],a[1],a[0],a[1]];rf.push([a[0],a[1]]);return f;}const b=at(q),c1=Math.min(a[0],b[0]),r1=Math.min(a[1],b[1]),c2=Math.max(a[0],b[0]),r2=Math.max(a[1],b[1]),f=()=>{th(V)};f.r=[c1,r1,c2,r2];rf.push([c1,r1,c2,r2]);return f;}
if(t[0]=='w'){if(op('(')){i++;const a=[];if(!op(')')){a.push(cf());while(op(',')){i++;a.push(cf());}}if(!op(')'))X();i++;return()=>{const z=H[t[1]];if(!z)th(M);return z(a);};}
return t[1]=='TRUE'?()=>true:t[1]=='FALSE'?()=>false:()=>{th(M)};}
if(t=='('){const x=cf();if(!op(')'))X();i++;return x;}
X();};
const un=()=>op('-')||op('+')?U2(ts[i++],un()):prim();
const pc=()=>{let a=un();while(op('%')){i++;a=P2(a);}return a;};
let cf=pc;for(const o of['^','*/','+-','&','=|<>|<|>|<=|>='])cf=bin(cf,o);
const tree=cf();if(i<ts.length)X();return[tree,rf];}
function evaluate(text){const cells=[],order=[],fs=[];
const cir=new Set;
const raw=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(!x[2])return x[4];if(cir.has(x))return E['#CIRC!'];if(x[5])return x[4];x[5]=true;let v;try{v=x[3]();}catch(o){v=o;}return x[4]=v===null?0:v;};
const val=(c,r)=>{const v=raw(c,r);if(e(v))th(v);return v;};
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(raw(c,r));return o;};
const nums=a=>{const o=[];for(const n of a){const q=n.r;if(q){for(const v of all(q)){if(e(v))th(v);if(v===+v)o.push(v);}}else o.push(N(n()));}return o;};
const look=(v,l,t)=>{let z=-1;for(let j=0;j<l.length;j++){const x=l[j];if(x===null||e(x)||k(x)!==k(v))continue;const o=C(x,v);if(!t){if(!o)return j;}else if(t>0?o<=0:o>=0)z=j;else break;}return z;};
const wh=v=>Math.trunc(v);
const sd=(a,L)=>{ar(a,1,2);const t=T(a[0]());const n=a[1]?wh(N(a[1]())):1;if(n<0)th(V);return L?t.slice(0,n):n===0?'':t.slice(-n);};
const pt=(a,j)=>{ar(a,1,1);let n=Math.floor(N(a[0]()));if(n<61||n>2958465)th(U);return new Date((n-25569)*864e5)[['getUTCFullYear','getUTCMonth','getUTCDate'][j]]()+(j==1);};
const ex=(a,h)=>{const x=nums(a);return x.reduce((m,v)=>h?v>m?v:m:v<m?v:m,x.length?x[0]:0);};
const H={
SUM(a){const x=nums(a);return F(x.reduce((s,b)=>s+b,0));},
AVERAGE(a){const x=nums(a);if(!x.length)th(D);return F(x.reduce((s,b)=>s+b,0)/x.length);},
MIN(a){return ex(a,0);},
MAX(a){return ex(a,1);},
COUNT(a){let n=0;for(const x of a){const q=x.r;if(q){for(const v of all(q))if(v===+v)n++;}else try{const v=x();if(v===+v||typeof v=='boolean')n++;else if(typeof v=='string')try{N(v);n++;}catch{}}catch{}}return n;},
IF(a){ar(a,2,3);const c=B(a[0]());return c?a[1]():a[2]?a[2]():false;},
VLOOKUP(a){ar(a,3,4);const v=a[0]();if(v===null)th(A);const q=rr(a[1]);const c=wh(N(a[2]()));const p=a[3]?B(a[3]()):true;if(c<1)th(V);if(c>q[2]-q[0]+1)th(R);const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);if(k<0)th(A);return val(q[0]+c-1,q[1]+k);},
INDEX(a){ar(a,2,3);const q=rr(a[0]);let r=wh(N(a[1]()));let c=1;if(a[2])c=wh(N(a[2]()));else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)th(V);if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)th(R);return val(q[0]+c-1,q[1]+r-1);},
MATCH(a){ar(a,2,3);const v=a[0]();if(v===null)th(A);const q=rr(a[1]);let t=1;if(a[2]){t=wh(N(a[2]()));t=Math.sign(t);}if(q[1]!==q[3]&&q[0]!==q[2])th(A);const k=look(v,all(q),t);if(k<0)th(A);return k+1;},
CONCAT(a){let s='';for(const x of a){const q=x.r;for(const v of q?all(q):[x()])s+=T(v);}return s;},
LEFT(a){return sd(a,true);},
RIGHT(a){return sd(a,false);},
LEN(a){ar(a,1,1);return T(a[0]()).length;},
DATE(a){ar(a,3,3);const[y,m,d]=a.map(x=>wh(N(x())));if(y<1900||y>9999)th(U);const s=Date.UTC(y,m-1,d)/864e5+25569;if(s!==s)return s;if(s<61||s>2958465)th(U);return s;},
YEAR(a){return pt(a,0);},
MONTH(a){return pt(a,1);},
DAY(a){return pt(a,2);}};
for(const line of text.split('\n')){if(!line)continue;const t=line.indexOf('\t'),ref=line.slice(0,t),s=line.slice(t+1),c=ref.charCodeAt(0)-64,r=+ref.slice(1),f=s[0]=='=';
const v=f?null:s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?[\d.]+$/.test(s)?+s:s;
const cl=[c,r,f,0,v,!f,0,ref];
cells[r*32+c]=cl;
if(f){const p=parse(s.slice(1),H,val);cl[3]=p[0];cl[6]=p[1];order.push(cl);fs.push(cl);}}
const dep=new Map;for(const x of fs){const o=[];for(const g of x[6]){if(g.length==2){const t=cells[g[1]*32+g[0]];if(t&&t[2])o.push(t);}else for(const t of fs)if(t[0]>=g[0]&&t[0]<=g[2]&&t[1]>=g[1]&&t[1]<=g[3])o.push(t);}dep.set(x,o);}
for(const x of fs){const s=new Set,q=[...dep.get(x)];while(q.length){const y=q.pop();if(y===x){cir.add(x);break;}if(s.has(y))continue;s.add(y);q.push(...dep.get(y));}}
const fmt=v=>e(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v===0?0:v);
return order.map(x=>x[7]+'\t'+fmt(raw(x[0],x[1]))+'\n').join('');}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',evaluate(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
