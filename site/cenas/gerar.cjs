/**
 * Desenha as cenas e os ícones em 3D do site (site/img/3d/*.webp, com fundo transparente).
 * Uso, na raiz do projeto: node site/cenas/gerar.cjs [nome ...]   (precisa do Microsoft Edge)
 * Cada cena é uma soma de formas: O(forma, material). As cores ficam em `cor`.
 */
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { execFileSync } = require('node:child_process');

const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const SAIDA = path.join(__dirname, '../img/3d');

// Materiais: 1 azul-claro, 2 azul, 3 azul-forte, 4 amarelo, 5 coral, 6 branco, 7 tinta
const BASE = `precision highp float;uniform vec2 R;uniform vec3 olho,alvo;uniform float lente;vec2 D;
void O(float d,float m){if(d<D.x)D=vec2(d,m);}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float esf(vec3 p,vec3 c,float r){return length(p-c)-r;}
float cx(vec3 p,vec3 c,vec3 b,float r){vec3 q=abs(p-c)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float disco(vec3 p,vec3 c,float r,float h,float a){p-=c;vec2 w=vec2(length(p.xz)-r+a,abs(p.y)-h+a);return min(max(w.x,w.y),0.)+length(max(w,0.))-a;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r;}
float alca(vec3 p,vec3 c,float r,float g){p-=c;return length(vec2(length(vec2(p.x,max(p.y,0.)))-r,p.z))-g;}
float ext(float d,float z,float h,float a){vec2 w=vec2(d+a,abs(z)-h+a);return min(max(w.x,w.y),0.)+length(max(w,0.))-a;}
float telha(vec3 p,vec3 c,float l,float h,float z){p-=c;vec2 n=normalize(vec2(h,l));float d=smax(dot(vec2(abs(p.x)-l,p.y),n),-p.y,.12);return ext(d,p.z,z,.06);}
float brasao(vec3 p,float s,float z,float h){p.xy/=s;float d=smax(smax(abs(p.x)-.78,p.y-.80,.3),p.y<.1?length(vec2(abs(p.x)+.62,p.y-.1))-1.4:abs(p.x)-.78,.12);return ext(d*s,p.z-z,h,.07);}
vec2 gira(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void escolinha(vec3 p,vec3 c,float s){p=(p-c)/s;float k=D.x/s;vec2 g=D;D=vec2(k,g.y);
O(cx(p,vec3(0.,.62,0.),vec3(.42,.62,.44),.07),6.);O(telha(p,vec3(0.,1.2,0.),.62,.52,.54),5.);
vec3 q=vec3(abs(p.x),p.yz);O(cx(q,vec3(.82,.40,0.),vec3(.50,.40,.38),.07),1.);O(cx(q,vec3(.82,.84,0.),vec3(.56,.07,.44),.05),2.);
O(cx(p,vec3(0.,.28,.43),vec3(.16,.30,.05),.04),3.);O(cap(p,vec3(0.,.88,.42),vec3(0.,.88,.47),.15),4.);
O(cx(vec3(abs(q.x-.86),q.yz),vec3(.17,.42,.38),vec3(.09,.15,.03),.025),3.);D.x*=s;}
void mapa(vec3 p){D=vec2(1e3,0.);
//CENA
}
float f(vec3 p){mapa(p);return D.x;}
float cena(vec3 p){return min(f(p),p.y+1.);}
vec3 cor(float i){if(i<1.5)return vec3(.58,.76,1.);if(i<2.5)return vec3(.20,.49,1.);if(i<3.5)return vec3(.03,.21,.84);if(i<4.5)return vec3(1.,.71,.16);if(i<5.5)return vec3(1.,.43,.27);if(i<6.5)return vec3(.95,.95,.94);return vec3(.07,.10,.20);}
vec3 normal(vec3 p){vec2 e=vec2(.0012,0.);return normalize(vec3(f(p+e.xyy)-f(p-e.xyy),f(p+e.yxy)-f(p-e.yxy),f(p+e.yyx)-f(p-e.yyx)));}
float sombra(vec3 o,vec3 d){float r=1.,t=.03;for(int i=0;i<56;i++){float h=f(o+d*t);r=min(r,6.5*h/t);t+=clamp(h,.025,.25);if(t>7.||r<.005)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float oclui(vec3 p,vec3 q){float a=0.;for(int i=1;i<6;i++){float h=float(i)*.09;a+=(h-cena(p+q*h))/pow(1.7,float(i));}return clamp(1.-1.05*a,0.,1.);}
vec4 raio(vec2 u){vec3 F=normalize(alvo-olho),X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F),d=normalize(F*lente+X*u.x+Y*u.y);
vec3 l=normalize(vec3(-.55,1.,.7));float t=length(olho)-6.,c=1.;t=max(t,0.);bool bateu=false;float chao=(-1.-olho.y)/d.y;if(chao<0.)chao=1e3;
for(int i=0;i<150;i++){float h=f(olho+d*t);if(h<.0007*c){bateu=true;break;}t+=h*.86;if(t>chao||t>40.)break;}
if(bateu){vec3 p=olho+d*t,q=normal(p);float m=D.y;mapa(p);m=D.y;vec3 a=cor(m);float s=sombra(p+q*.006,l),A=oclui(p,q),n=max(dot(q,l),0.)*s;
vec3 k=a*(n*vec3(1.,.97,.93)*.74+A*mix(vec3(.40,.44,.56),vec3(.50,.60,.76),.5+.5*q.y)*.92);
vec3 v=reflect(d,q);k+=pow(max(dot(v,l),0.),70.)*.42*s+smoothstep(.55,1.,v.y)*.05*A+pow(1.-max(dot(q,-d),0.),4.)*.22*A;
return vec4(pow(clamp(k,0.,1.),vec3(.88)),1.);}
if(chao<40.){vec3 p=olho+d*chao;float s=sombra(p+vec3(0.,.01,0.),l),A=oclui(p,vec3(0.,1.,0.));float a=((1.-s)*.34+(1.-A)*.42)*smoothstep(5.5,2.2,length(p.xz-alvo.xz))*smoothstep(R.x/R.y-.01,R.x/R.y-.32,abs(u.x));return vec4(.05,.14,.36,clamp(a,0.,1.));}
return vec4(0.);}
void main(){vec4 s=vec4(0.);for(int k=0;k<9;k++){vec2 o=vec2(mod(float(k),3.),floor(float(k)/3.))/3.-.333;vec4 c=raio((gl_FragCoord.xy+o-.5*R)/(.5*R.y));s+=vec4(c.rgb*c.a,c.a);}
gl_FragColor=vec4(s.rgb/max(s.a,1e-4),s.a/9.);}`;

const icone = (cena, y = -.05) => ({ cena, w: 400, h: 400, olho: [-3.3, 2.5, 9], alvo: [0, y, 0], lente: 6.6 });
const CENAS = {
  // ── Ícones ──
  casa: icone(`O(cx(p,vec3(0.,-.42,0.),vec3(.78,.58,.66),.08),6.);O(cx(p,vec3(.48,.62,-.1),vec3(.13,.36,.13),.05),2.);O(telha(p,vec3(0.,.1,0.),1.08,.86,.82),5.);O(cx(p,vec3(-.2,-.62,.65),vec3(.21,.38,.06),.05),3.);O(cx(p,vec3(.38,-.34,.65),vec3(.17,.17,.05),.04),4.);`),
  mochila: icone(`O(alca(p,vec3(0.,.72,0.),.26,.075),3.);O(cx(p,vec3(0.,-.12,0.),vec3(.74,.88,.46),.34),2.);O(cx(vec3(abs(p.x),p.yz),vec3(.74,-.52,0.),vec3(.17,.34,.30),.13),5.);O(cx(p,vec3(0.,-.50,.44),vec3(.52,.36,.22),.15),1.);O(cx(p,vec3(0.,.16,.47),vec3(.50,.05,.05),.04),6.);O(cap(p,vec3(0.,-.32,.66),vec3(0.,-.44,.66),.075),4.);`),
  professor: icone(`O(cap(p,vec3(-.62,-.2,-.05),vec3(-.80,-.96,.1),.07),1.);O(cap(p,vec3(.62,-.2,-.05),vec3(.80,-.96,.1),.07),1.);O(cx(p,vec3(0.,.28,0.),vec3(1.16,.76,.09),.08),6.);O(cx(p,vec3(0.,.28,.07),vec3(1.04,.64,.07),.05),3.);O(cap(p,vec3(-.68,.58,.15),vec3(.18,.58,.15),.055),6.);O(cap(p,vec3(-.68,.32,.15),vec3(-.10,.32,.15),.055),1.);O(cx(p,vec3(0.,-.50,.17),vec3(1.0,.05,.12),.04),2.);O(esf(p,vec3(.60,.12,.18),.23),4.);O(cap(p,vec3(-.5,-.42,.18),vec3(-.22,-.42,.18),.05),5.);`),
  escola: icone(`escolinha(p,vec3(0.,-1.,0.),1.02);`, -.08),
  livro: icone(`vec3 q=p-vec3(0.,.02,0.);q.yz=gira(q.yz,.30);float l=q.x;q.x=abs(q.x);q.xz=gira(q.xz,-.30);O(cx(q,vec3(.62,0.,0.),vec3(.66,.88,.055),.05),l<0.?3.:3.);O(cx(q,vec3(.59,.02,.12),vec3(.58,.79,.09),.07),6.);if(l<0.){O(cap(q,vec3(.28,.42,.22),vec3(.92,.42,.22),.045),2.);O(cap(q,vec3(.28,.16,.22),vec3(.92,.16,.22),.045),1.);O(cap(q,vec3(.50,-.10,.22),vec3(.92,-.10,.22),.045),1.);}else{O(esf(q,vec3(.60,.16,.20),.25),5.);O(cap(q,vec3(.28,-.36,.22),vec3(.92,-.36,.22),.045),1.);}`, -.02),
  moedas: icone(`for(int i=0;i<6;i++){float h=float(i);O(disco(p,vec3(-.42+.035*sin(h*2.3),-.87+.262*h,-.15+.03*cos(h*3.)),.54,.115,.05),4.);if(i<3)O(disco(p,vec3(.62+.03*cos(h*2.),-.87+.262*h,.05),.50,.115,.05),i==2?5.:2.);}O(esf(p,vec3(.62,.13,.05),.27),6.);`, -.1),
  conversa: icone(`vec3 q=p-vec3(-.18,.32,-.1);O(cx(q,vec3(0.),vec3(.98,.60,.20),.19),2.);O(cap(q,vec3(-.52,-.44,0.),vec3(-.74,-.86,0.),.11),2.);for(int i=0;i<3;i++)O(esf(q,vec3(-.42+.42*float(i),.02,.20),.115),6.);q=p-vec3(.48,-.46,.42);O(cx(q,vec3(0.),vec3(.66,.38,.17),.16),5.);O(cap(q,vec3(.32,-.26,0.),vec3(.50,-.46,0.),.085),5.);O(cap(q,vec3(-.36,.10,.17),vec3(.36,.10,.17),.045),6.);O(cap(q,vec3(-.36,-.10,.17),vec3(.08,-.10,.17),.045),6.);`),
  grafico: icone(`O(cx(p,vec3(-.78,-.62,0.),vec3(.34,.38,.36),.08),1.);O(cx(p,vec3(0.,-.32,0.),vec3(.34,.68,.36),.08),2.);O(cx(p,vec3(.78,-.05,0.),vec3(.34,.95,.36),.08),3.);O(esf(p,vec3(-.78,.02,0.),.26),4.);O(esf(p,vec3(0.,.66,0.),.30),5.);`, .0),
  agenda: icone(`O(cx(p,vec3(0.,-.10,0.),vec3(.90,.88,.17),.12),6.);O(cx(p,vec3(0.,.58,.03),vec3(.94,.27,.20),.12),5.);O(cap(vec3(abs(p.x),p.yz),vec3(.46,.72,.06),vec3(.46,1.02,.06),.075),3.);O(cap(p,vec3(-.36,-.30,.20),vec3(-.10,-.56,.20),.095),2.);O(cap(p,vec3(-.10,-.56,.20),vec3(.42,.02,.20),.095),2.);`),
  escudo: icone(`vec3 q=p-vec3(0.,.12,0.);O(brasao(q,1.12,0.,.15),3.);O(brasao(q,.92,.12,.12),2.);O(cap(q,vec3(-.34,.0,.27),vec3(-.08,-.27,.27),.10),6.);O(cap(q,vec3(-.08,-.27,.27),vec3(.42,.32,.27),.10),6.);O(esf(p,vec3(.86,-.76,.45),.24),4.);`, .0),
  // ── Cenas ──
  degraus: { w: 1300, h: 1300, olho: [-3.1, 2.25, 8.6], alvo: [.05, .62, 0], lente: 4.05,
    cena: `O(cx(p,vec3(-1.13,-.62,.2),vec3(.53,.38,.6),.12),1.);O(cx(p,vec3(0.,-.30,0.),vec3(.53,.70,.6),.12),2.);O(cx(p,vec3(1.13,.05,-.2),vec3(.53,1.05,.6),.12),3.);O(esf(p,vec3(-1.13,.04,.2),.29),4.);O(esf(p,vec3(0.,.80,0.),.41),5.);O(esf(p,vec3(1.13,1.63,-.2),.54),6.);` },
  escolaGrande: { w: 1400, h: 1160, olho: [-3.4, 2.9, 9], alvo: [0, .22, 0], lente: 3.75,
    cena: `escolinha(p,vec3(0.,-1.,-.2),1.5);O(cx(p,vec3(0.,-.97,1.05),vec3(.42,.05,.75),.03),6.);O(cap(p,vec3(-1.62,-1.,.95),vec3(-1.62,-.5,.95),.06),3.);O(esf(p,vec3(-1.62,-.15,.95),.42),4.);O(cap(p,vec3(1.55,-1.,1.05),vec3(1.55,-.6,1.05),.05),3.);O(esf(p,vec3(1.55,-.42,1.05),.31),5.);O(esf(p,vec3(.86,-.80,1.35),.20),2.);O(cap(p,vec3(0.,1.5,-.2),vec3(0.,2.15,-.2),.035),3.);O(cx(p,vec3(.27,1.98,-.2),vec3(.26,.15,.03),.03),4.);` },
  rede: { w: 1400, h: 1160, olho: [-3.2, 3.0, 9], alvo: [0, .22, 0], lente: 3.75,
    cena: `O(cx(p,vec3(-1.45,-.76,.55),vec3(.78,.24,.62),.10),1.);O(cx(p,vec3(.05,-.45,-.35),vec3(.78,.55,.62),.10),2.);O(cx(p,vec3(1.55,-.14,.25),vec3(.78,.86,.62),.10),3.);escolinha(p,vec3(-1.45,-.52,.55),.50);escolinha(p,vec3(.05,.10,-.35),.50);escolinha(p,vec3(1.55,.72,.25),.50);O(esf(p,vec3(.12,-.72,.95),.28),4.);O(esf(p,vec3(-.42,-.84,1.25),.16),5.);` },
  cadeado: { w: 1200, h: 1160, olho: [-3.2, 2.4, 9], alvo: [.1, .25, 0], lente: 4.3,
    cena: `O(max(alca(p,vec3(0.,.82,0.),.55,.15),-p.y-.2),6.);O(cx(p,vec3(0.,-.25,0.),vec3(1.02,.75,.46),.20),2.);O(cap(p,vec3(0.,-.08,.40),vec3(0.,-.08,.46),.20),4.);O(cap(p,vec3(0.,-.10,.46),vec3(0.,-.48,.46),.09),4.);O(esf(p,vec3(1.42,-.62,.55),.38),5.);O(esf(p,vec3(-1.28,-.76,.72),.24),3.);` },
  arco: { w: 1300, h: 1160, olho: [-3.1, 2.3, 9], alvo: [.1, .3, 0], lente: 4.1,
    cena: `float a=cx(p,vec3(.2,.18,-.3),vec3(1.32,1.18,.45),.12);float v=p.y>.25?length(p.xy-vec2(.2,.25))-.72:abs(p.x-.2)-.72;O(smax(a,-v,.10),1.);O(esf(p,vec3(.2,-.45,.05),.55),6.);O(esf(p,vec3(-.92,-.62,.85),.38),5.);O(esf(p,vec3(1.18,-.72,.85),.28),4.);O(cx(p,vec3(1.25,1.52,-.3),vec3(.17,.17,.17),.05),4.);` },
};

const pagina = (c) => `<!doctype html><body><canvas id="c" width="${c.w}" height="${c.h}"></canvas><pre id="r"></pre><script>
const v=document.getElementById('c'),g=v.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false,antialias:false}),erro=[];
const s=(t,x)=>{const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))erro.push(g.getShaderInfoLog(h));return h};
const p=g.createProgram();g.attachShader(p,s(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,s(g.FRAGMENT_SHADER,${JSON.stringify(BASE.replace('//CENA', () => c.cena))}));g.linkProgram(p);g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
const u=n=>g.getUniformLocation(p,n);g.uniform2f(u('R'),${c.w},${c.h});g.uniform3f(u('olho'),${c.olho});g.uniform3f(u('alvo'),${c.alvo});g.uniform1f(u('lente'),${c.lente});
g.enable(g.SCISSOR_TEST);for(let y=0;y<${c.h};y+=50)for(let x=0;x<${c.w};x+=100){g.scissor(x,y,100,50);g.drawArrays(g.TRIANGLES,0,3);g.finish();}
document.getElementById('r').textContent=erro.length?'ERRO '+erro.join():v.toDataURL('image/webp',.86);</script>`;

fs.mkdirSync(SAIDA, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cenas-'));
const pedidas = process.argv.slice(2);
for (const [nome, c] of Object.entries(CENAS)) {
  if (pedidas.length && !pedidas.includes(nome)) continue;
  const arquivo = path.join(tmp, `${nome}.html`), t = Date.now();
  fs.writeFileSync(arquivo, pagina(c));
  const dom = execFileSync(EDGE, ['--headless=new', '--enable-unsafe-swiftshader', `--user-data-dir=${path.join(tmp, 'perfil')}`, '--dump-dom', `file:///${arquivo.replaceAll('\\', '/')}`], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'], timeout: 170000 });
  const dados = /data:image\/webp;base64,([\w+/=]+)/.exec(dom);
  if (!dados) throw new Error(`${nome}: ${dom.slice(dom.indexOf('ERRO'), dom.indexOf('ERRO') + 500)}`);
  fs.writeFileSync(path.join(SAIDA, `${nome}.webp`), Buffer.from(dados[1], 'base64'));
  console.log(nome, `${Math.round(dados[1].length * .75 / 1024)} KB`, `${Date.now() - t} ms`);
}
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* o Edge ainda pode estar soltando a pasta */ }
