/* Le terrarium en 3D, modelé d'après une photo et une vidéo (les feuilles sont placées à peu près). Tout est calculé, aucune image.
   Dans projets/terrarium.txt : « objet3d : terrarium | légende ». Le bouton allume et éteint les LED du bouchon. */
MODELES3D.terrarium = ({ gl, faire, fig, pret, relancer }) => {
  let graine = 11; const alea = (a = 0, b = 1) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * (graine / 2147483647) };
  const { sin, cos, hypot, max, min, PI } = Math;
  const norme = v => { const l = hypot(...v) || 1; return v.map(x => x / l) }, croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* ---- Formes ---- */
  const forme = (donnees, tailles, index) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const pas = tailles.reduce((a, b) => a + b) * 4; let d = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(donnees), gl.STATIC_DRAW);
    tailles.forEach((t, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, t, gl.FLOAT, false, pas, d); d += t * 4 });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    return { vao, n: index.length };
  };
  const grille = (n, m, dec = 0, ix = []) => { for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = dec + i * (m + 1) + k, b = a + m + 1; ix.push(a, a + 1, b, b, a + 1, b + 1) } return ix };
  const tourne = (prof, N = 96) => {
    const v = [];
    prof.forEach(([r, y], i) => {
      const a = prof[max(i - 1, 0)], b = prof[min(i + 1, prof.length - 1)]; let nr = b[1] - a[1], ny = a[0] - b[0]; const l = hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (let k = 0; k <= N; k++) { const t = k / N * 2 * PI; v.push(r * sin(t), y, r * cos(t), nr * sin(t), ny, nr * cos(t)) }
    });
    return forme(v, [3, 3], grille(prof.length - 1, N));
  };
  const verre = tourne([[.5, -1.5], [.55, -1.47], [.55, -1.4], [.6, -1.365], [.76, -1.32], [.92, -1.255], [1.04, -1.19], [1.09, -1.145], [1.115, -1.08], [1.12, -.98], [1.1, -.7], [1.06, -.35], [1.01, .1], [.955, .55], [.905, .95], [.875, 1.24]]);
  const terre = tourne([[0, -1.36], [.58, -1.345], [.76, -1.3], [.92, -1.235], [1.03, -1.17], [1.075, -1.12], [1.095, -1.06], [1.1, -.96], [1.085, -.75], [1.07, -.6]]);
  const bouchon = tourne([[0, 1.2], [.83, 1.2], [.86, 1.2], [.915, 1.2], [.93, 1.215], [.93, 1.25], [.925, 1.4], [.915, 1.58], [.9, 1.605], [.875, 1.615], [0, 1.62]]);
  const mousse = (() => { const R = 30, N = 90, v = []; for (let i = 0; i <= R; i++) for (let k = 0; k <= N; k++) { const r = i / R * 1.085, t = k / N * 2 * PI; v.push(r * sin(t), r * cos(t)) } return forme(v, [2], grille(R, N)) })();

  /* Tronc et branches : des tubes le long de courbes */
  const bois = [[], []], branches = [];
  const tube = (pts, r0, r1, rayon, marque = 0) => {
    const n = 16, m = 12, dec = bois[0].length / 7, P = t => { const k = min(pts.length - 2, Math.floor(t * (pts.length - 1))), f = t * (pts.length - 1) - k, p = i => pts[max(0, min(pts.length - 1, i))]; return [0, 1, 2].map(j => { const [a, b, c, d] = [p(k - 1)[j], p(k)[j], p(k + 1)[j], p(k + 2)[j]]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f) }) };
    for (let i = 0; i <= n; i++) {
      const t = i / n, c = P(t), d = norme(P(min(1, t + .02)).map((x, j) => x - P(max(0, t - .02))[j])), u = norme(croix(d, [.3, .1, 1])), w = croix(d, u);
      for (let k = 0; k <= m; k++) { const a = k / m * 2 * PI, r = (rayon ? rayon(t) : r0 + (r1 - r0) * t) * (1 + (rayon ? .07 : .04) * sin(a * 2 + t * 5) + (rayon ? .05 : 0) * sin(a * 5 - t * 3)), e = u.map((x, j) => x * cos(a) + w[j] * sin(a)); bois[0].push(...c.map((x, j) => x + e[j] * r), ...e, marque || t) }
    }
    grille(n, m, dec, bois[1]); branches.push(P); return P;
  };
  /* Le ficus : une grosse racine lisse et arrondie, puis des tiges fines qui s'étalent en haut */
  tube([[-.1, -1.05, -.02], [-.13, -.75, -.02], [-.12, -.4, -.03], [-.07, -.08, -.03]], 0, 0, t => .255 * Math.sqrt(max(.004, 1 - t ** 5)) * (1.18 - .28 * t));
  tube([[.34, -1.08, .16], [.2, -.85, .1], [.04, -.62, .05], [-.08, -.4, 0]], 0, 0, t => .10 + .05 * sin(t * 3));
  tube([[-.42, -1.05, -.22], [-.3, -.8, -.14], [-.18, -.55, -.06]], 0, 0, t => .10 + .05 * t);
  const B = [
    [[-.12, -.2, -.02], [-.2, .1, .03], [-.3, .4, .06], [-.36, .66, .05]], [[-.04, -.18, -.03], [.08, .12, -.04], [.14, .42, 0], [.16, .74, .02]],
    [[-.25, .28, .04], [-.42, .42, .22], [-.6, .46, .36]], [[.12, .36, -.01], [.36, .56, .12], [.66, .56, .2]], [[.13, .42, 0], [.3, .6, -.25], [.45, .6, -.5]],
    [[-.3, .42, .05], [-.4, .58, -.2], [-.52, .6, -.48]], [[-.18, .08, .02], [-.42, .1, -.14], [-.68, .04, -.24]], [[.1, .26, -.02], [.06, .5, .28], [.04, .5, .58]], [[.1, .2, -.03], [.08, .44, -.3], [-.02, .46, -.62]],
    [[.14, .5, .01], [.34, .72, .2], [.5, .66, .46]], [[-.33, .56, .05], [-.4, .76, .22], [-.36, .72, .5]],
  ];
  B.forEach((b, i) => tube(b, i < 2 ? .06 : .022, i < 2 ? .026 : .01));
  const ecorce = forme(bois[0], [3, 3, 1], bois[1]);

  /* Feuilles : une seule forme, répétée et orientée autour des branches */
  const fv = [], L = 10, l = 6; for (let i = 0; i <= L; i++) for (let k = 0; k <= l; k++) fv.push(i / L, k / l * 2 - 1);
  const feuille = forme(fv, [2], grille(L, l)), F = [];
  const poser = (p, d, t) => {
    for (let e = 0; e < 14; e++) { const b = p.map((x, j) => x + d[j] * t); if (hypot(b[0], b[2]) < .93 - .1 * b[1] && b[1] < 1.12) break; d = norme([d[0] * .75, d[1] - (b[1] > 1.05 ? .25 : -.12), d[2] * .75]); t *= .95 }
    const c = norme(croix(d, [alea(-.35, .35), 1, alea(-.35, .35)])); F.push(...p, ...d, ...c, t, alea(), alea());
  };
  B.forEach((b, i) => {
    const P = branches[i + 3], n = i < 2 ? 9 : 8;
    for (let k = 0; k < n; k++) { const t = i < 2 ? .5 + .5 * k / (n - 1) : .35 + .65 * k / (n - 1), a = k * 2.4 + i, p = P(t), o = norme([p[0], 0, p[2]]), u = i < 2 && k === n - 1 ? .9 : -.1; poser(p, norme([sin(a) + o[0] * .8, u + alea(-.75, .3), cos(a) + o[2] * .8]), alea(.34, .54)) }
  });
  /* Jeunes feuilles claires qui pendent devant, tiges coupées */
  const jeune = (p, d, t) => { poser(p, norme(d), t); F[F.length - 2] = 1.35 };
  tube([[.1, .3, .1], [.12, .22, .34], [.1, -.02, .46]], .016, .009); [[-.35, -.8, .25], [.5, -.7, .3], [.05, -1, .4]].forEach((d, i) => jeune([.1, -.02, .46], d, [.3, .26, .32][i]));
  [[-.3, .7, .1], [.62, .56, .16]].forEach(p => { for (let k = 0; k < 2; k++) jeune(p, [p[0] + alea(-.6, .6), .5, alea(-.6, .8)], .24) });
  tube([[-.35, .6, .05], [-.44, .9, -.05], [-.5, 1.0, -.02]], .018, .014); tube([[.16, .7, .02], [.22, .92, -.08], [.2, 1.02, -.1]], .018, .014);
  /* Les quatre chevilles en bois qui tiennent le bouchon */
  for (let k = 0; k < 4; k++) { const a = .5 + k * PI / 2; tube([[sin(a) * .78, 1.2, cos(a) * .78], [sin(a) * .78, 1.15, cos(a) * .78], [sin(a) * .78, 1.1, cos(a) * .78]], .035, .035, null, 2) }
  const ecorce2 = forme(bois[0], [3, 3, 1], bois[1]);
  gl.bindVertexArray(feuille.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F), gl.STATIC_DRAW);
  [3, 3, 3, 3].forEach((t, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, t, gl.FLOAT, false, 48, i * 12); gl.vertexAttribDivisor(i + 1, 1) });

  /* ---- Lumière et matières ---- */
  const commun = `uniform vec2 vuA;uniform vec3 oeil,cle;uniform float lampe;
    float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return br(p)*.5+br(p*2.1+7.)*.3+br(p*4.3+3.)*.2;}
    float h(vec2 p){float r=length(p);vec2 b=p-vec2(.52,-.45),g=p-vec2(-.6,.1);
      float y=-.93+.34*exp(-dot(b,b)*3.2)+.10*exp(-dot(g,g)*5.)+.17*exp(-dot(p-vec2(.06,.44),p-vec2(.06,.44))*16.)+.10*sin(p.x*3.3+.6)*cos(p.y*3.9-.4)+.26*(fb(p*4.6+2.)-.5)+.10*(br(p*13.)-.5);
      return mix(y,-1.03+.30*exp(-dot(b,b)*2.4)+.26*(fb(p*4.+2.)-.5),smoothstep(.82,1.09,r));}
    vec4 ecran(vec3 a){float c=cos(vuA.x),s=sin(vuA.x),C=cos(vuA.y),S=sin(vuA.y);vec3 q=vec3(c*a.x+s*a.z,a.y,-s*a.x+c*a.z);q=vec3(q.x,q.y*C-q.z*S,q.y*S+q.z*C);float w=9.-q.z;return vec4(q.x*4.6,(q.y-.03)*4.6,(w-9.)/3.*w,w);}
    vec3 led(int i){float a=.35+.7854*float(i*2);return vec3(sin(a)*.62,1.15,cos(a)*.62);}
    vec3 perle(int i){float a=.35+.7854*float(i);return vec3(sin(a)*.66,1.165+.02*sin(float(i)*2.4),cos(a)*.66);}
    vec3 lum(vec3 p,vec3 n,float tr){
      float k=dot(n,cle);vec3 l=(vec3(.50,.52,.55)*(n.y*.25+.75)+vec3(.95,.93,.9)*mix(max(k,0.),abs(k),tr))*mix(1.,.2,lampe);
      if(lampe>.001)for(int i=0;i<4;i++){vec3 d=led(i)-p;float r=dot(d,d);float e=dot(n,d)/sqrt(r);l+=vec3(1.,.70,.36)*lampe*1.15*mix(max(e,0.),abs(e),tr)/(.35+r*.85);}
      return l;}
    float bri(vec3 p,vec3 n,float g){vec3 e=normalize(oeil-p);float s=pow(max(dot(n,normalize(e+cle)),0.),g)*mix(1.,.25,lampe);
      for(int i=0;i<4;i++)s+=lampe*.5*pow(max(dot(n,normalize(e+normalize(led(i)-p))),0.),g);return s;}
    vec3 ton(vec3 c){return pow(1.-exp(-c*1.35),vec3(1./2.2));}`;
  const P = (vs, fs) => { const p = faire(commun + vs, commun + fs), u = {}; return { p, u: n => u[n] ??= gl.getUniformLocation(p, n) } };
  const simple = 'layout(location=0) in vec3 a;layout(location=1) in vec3 n;out vec3 vP,vN;void main(){vP=a;vN=n;gl_Position=ecran(a);}', ent = 'in vec3 vP,vN;out vec4 o;';
  const pTerre = P(simple, ent + `void main(){if(vP.y>h(normalize(vP.xz)*1.085)+.02)discard;vec2 u=vec2(atan(vP.x,vP.z)*5.,vP.y*6.);float f=fb(u*3.),g=h2(floor(u*9.));vec3 b=mix(vec3(.030,.024,.024),vec3(.105,.082,.072),f)+vec3(.12)*step(.95,g);o=vec4(ton(b*lum(vP,normalize(vN),0.)*1.2),1.);}`);
  const pBouchon = P(simple, ent + `void main(){vec3 n=normalize(vN);float c=step(1.612,vP.y),t;vec3 b;
      if(c>.5){vec2 q=vP.xz;float r=length(q);b=mix(vec3(.66,.57,.43),vec3(.80,.72,.57),fb(q*vec2(2.,9.)+br(q*3.)));t=smoothstep(.022,.0,abs(r-.30-.03*br(q*6.)))*(.35+.65*br(q*7.+2.));t=max(t,.35*smoothstep(.06,.0,abs(r-.62-.05*br(q*4.)))*br(q*5.));}
      else{vec2 u=vec2(atan(vP.x,vP.z)*3.,vP.y*2.2);b=mix(vec3(.62,.53,.41),vec3(.76,.67,.53),fb(u*vec2(5.,1.5)));t=smoothstep(.70,.80,fb(u*vec2(24.,3.5)+9.))*.8;}
      b=mix(b,vec3(.26,.18,.12),t*.7);
      vec3 l=lum(vP,n,0.);if(vP.y>1.2&&n.y>-.6)l=(vec3(.5,.52,.55)*(n.y*.25+.75)+vec3(.95,.93,.9)*max(dot(n,cle),0.))*mix(1.,.3,lampe)+vec3(1.,.6,.28)*lampe*.25*smoothstep(1.5,1.2,vP.y);
      o=vec4(ton(b*l),1.);}`);
  const pEcorce = P('layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in float t;out vec3 vP,vN;out float vT;void main(){vP=a;vN=n;vT=t;gl_Position=ecran(a);}',
    ent + `in float vT;void main(){float f=fb(vec2(atan(vP.x+.1,vP.z)*3.,vP.y*3.)),g=fb(vP.xy*16.+vP.z*9.);float gros=smoothstep(-.02,-.14,vP.y);
      vec3 b=mix(mix(vec3(.14,.09,.05),vec3(.30,.21,.12),g),mix(vec3(.038,.020,.017),vec3(.15,.070,.048),f*.7+g*.3),gros);b=mix(b,vec3(.05,.10,.015),smoothstep(-.72,-1.,vP.y)*step(.45,g));if(vT>1.5)b=vec3(.72,.40,.18);
      vec3 n=normalize(vN+(g-.5)*.25);float sol=mix(.4,1.,smoothstep(-1.,-.3,vP.y));o=vec4(ton(b*lum(vP,n,0.)*1.15*(vT>1.5?1.:sol)+bri(vP,n,18.)*.05*gros),1.);}`);
  const pMousse = P(`layout(location=0) in vec2 a;uniform float couche;out vec3 vP,vN;
    void main(){float y=h(a),e=.02;vN=normalize(vec3(y-h(a+vec2(e,0)),e,y-h(a+vec2(0,e))));vec3 p=vec3(a.x,y,a.y)+vN*couche*(.05+.05*br(a*9.));float r=length(p.xz),R=mix(1.04,1.1,smoothstep(-1.17,-1.05,p.y))*(1.-.05*smoothstep(-.9,.0,p.y));if(r>R)p.xz*=R/r;vP=p;gl_Position=ecran(p);}`,
    ent + `uniform float couche;void main(){vec2 q=vP.xz-vN.xz*couche*.05,g=q*78.,i=floor(g);float m=0.;for(int k=0;k<4;k++){vec2 c=i+vec2(k&1,k>>1)-.5+0.;c=floor(g-.5)+vec2(k&1,k>>1);float t=h2(c);vec2 d=g-c-vec2(.5)-.35*(vec2(h2(c+3.),h2(c+9.))-.5);m=max(m,(.35+.65*t)*(1.-dot(d,d)*1.7));}
      if(couche>0.&&m<couche*(.75+.35*br(q*9.)))discard;
      float z=fb(q*4.);vec3 b=mix(vec3(.012,.035,.006),mix(vec3(.05,.135,.012),vec3(.20,.30,.03),smoothstep(.35,.8,z)),couche*.85+.1);b=mix(b,vec3(.20,.12,.05)*(couche*.7+.3),smoothstep(.70,.82,fb(q*3.+4.))*.6);
      float tr=length(q-vec2(-.10,-.02));float cr=smoothstep(-.16,.10,vP.y-(-.93+.34*exp(-dot(q-vec2(.52,-.45),q-vec2(.52,-.45))*3.2)));o=vec4(ton(b*lum(vP,normalize(vN+vec3(0,.3,0)),0.)*1.45*(.35+.65*smoothstep(.2,.65,tr))*mix(.6,1.15,cr)),1.);}`);
  const pFeuille = P(`layout(location=0) in vec2 a;layout(location=1) in vec3 p;layout(location=2) in vec3 d;layout(location=3) in vec3 c;layout(location=4) in vec3 k;out vec3 vP,vN;out vec2 vU;out vec2 vK;
    vec3 f(vec2 u){vec3 n=cross(c,d);float t=max(0.,(u.x-.1)/.9),l=k.x*mix(.38,.46,k.z)*(k.y>1.15&&k.y<1.3?.42:1.)*pow(sin(3.14159*pow(t,.88)),.7)*(1.-.15*t)+.005;float cr=mix(.05,.32,k.z);
      return p+d*(u.x*k.x)+c*(u.y*l)-n*(k.x*cr*u.x*u.x)+n*(abs(u.y)*l*.28)+n*(sin(u.x*9.+k.y*6.)*u.y*.012);}
    void main(){vU=a;vK=k.yz;vec3 q=f(a);vN=normalize(cross(f(a+vec2(0,.02))-q,f(a+vec2(.02,0))-q));if(dot(vN,cross(d,c))>0.)vN=-vN;vP=q;gl_Position=ecran(q);}`,
    ent + `in vec2 vU,vK;void main(){vec3 e=normalize(oeil-vP),n=normalize(vN);if(dot(n,e)<0.)n=-n;
      float r=abs(vU.y),ner=smoothstep(.07,.0,r)*step(.08,vU.x),v=abs(fract((vU.x-r*.22)*8.)-.5);float vei=smoothstep(.12,.0,v)*.35*(1.-r);
      vec3 b=mix(vec3(.016,.075,.018),vec3(.075,.19,.03),vK.x*vK.x*.8+.15*br(vU*5.));if(vK.x>1.)b=mix(vec3(.17,.33,.03),vec3(.26,.40,.04),vU.x);b=mix(b,vec3(.42,.5,.16),ner*.4+vei*.16);if(vU.x<.1)b=vec3(.25,.28,.08);
      vec2 g=vec2(vU.x*13.,vU.y*5.)+vK*20.,i=floor(g);float s=h2(i),dg=length(fract(g)-.5-.2*(s-.5)),go=step(.66,s)*smoothstep(.27,.2,dg);n=normalize(n+vec3((fract(g)-.5)*go*1.4,0.).xzy);
      vec3 l=lum(vP,n,.62);l*=mix(.55,1.,smoothstep(-.5,.7,vP.y));float sp=bri(vP,n,34.)*.5+go*bri(vP,n,90.)*1.4;
      o=vec4(ton(b*l*(1.3+go*.3)+sp*vec3(1.,.97,.9)*.6),1.);}`);
  const pVerre = P(simple, ent + `uniform float cote;void main(){vec3 n=normalize(vN),e=normalize(oeil-vP);float c=dot(n,e);if(c*cote<0.)discard;c=abs(c);float f=pow(1.-c,3.),ax=atan(vP.x-0.,vP.z);
      vec3 r=reflect(-e,cote>0.?n:-n),R=normalize(cross(vec3(0,1,0),oeil));float x=dot(r,R);
      float fen=(smoothstep(-.80,-.74,x)-smoothstep(-.60,-.54,x))*.55+(smoothstep(.70,.74,x)-smoothstep(.79,.83,x))*.3;fen*=smoothstep(-1.15,-.8,vP.y)*smoothstep(1.2,1.,vP.y)*step(0.,cote);
      vec2 g=vec2(ax*14.,vP.y*13.),i=floor(g);float s=h2(i),d=length((fract(g)-.5)-.5*(vec2(h2(i+5.),h2(i+8.))-.5));float go=step(.72,s)*smoothstep(.12*s+.02,.0,d)*smoothstep(-.9,-.2,vP.y);
      float cl0=smoothstep(.40,.60,fb(vec2(sin(ax)*1.7+3.,cos(ax)*1.7+vP.y*1.5)));float bu=(.08+.30*cl0)*smoothstep(-1.25,-.95,vP.y)*smoothstep(.5,-.6,vP.y)*(cote>0.?1.:.6);float pied=smoothstep(-1.36,-1.41,vP.y);
      vec3 cl=mix(vec3(1.),vec3(1.,.78,.5),lampe*.75);float I=mix(1.,.45,lampe);float li=smoothstep(.022,.004,abs(vP.y+1.165+.004*sin(ax*40.)))*(.55+.45*br(vec2(ax*30.,1.)));float a=f*.42+bu+pied*.45;
      vec3 k=mix(vec3(.50,.58,.55),vec3(.80,.86,.84),f)*I*a;k=mix(k,vec3(.10,.17,.13)*(I+.3),pied*.5*a);
      float w=fen*.55*I+go*.45*I+pow(1.-c,8.)*.4*I+li*.6*I;k+=cl*w;a=min(1.,a+w);o=vec4(min(k,vec3(a)),a);}`);
  const pSol = P('out vec2 p;void main(){p=(vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.)*2.;gl_Position=ecran(vec3(p.x,-1.505,p.y));}',
    `in vec2 p;out vec4 o;void main(){float r=length(p),a=mix(.40*(1.-smoothstep(.25,1.5,r))+.35*(1.-smoothstep(.48,.74,r)),0.,lampe);float q=lampe*.30*(1.-smoothstep(.2,1.95,r));q*=q*2.6;vec3 g=vec3(1.,.62,.28)*q*(.35+.65*smoothstep(.4,.9,r));o=vec4(vec3(.03,.03,.05)*a+g,a+q*.6);}`);
  const pHalo = P('uniform int num;out vec2 p;void main(){p=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;vec4 q=ecran(perle(num));q.xy+=p*1.05;gl_Position=q;}',
    `in vec2 p;out vec4 o;void main(){float r=length(p);float a=(smoothstep(.16,.09,r)*1.2+.32*exp(-r*r*14.)*(1.-smoothstep(.7,1.,r)))*lampe;o=vec4(vec3(1.,.74,.42)*a+smoothstep(.1,.03,r)*lampe*.4,0.);}`);
  const vide = gl.createVertexArray();

  /* Le bouton de la lampe */
  let but = 1, lampe = 1; fig.classList.add('nuit');
  const b = document.createElement('button'); b.type = 'button'; b.className = 'lampe';
  const dire = () => { b.textContent = but ? 'Éteindre la lampe' : 'Allumer la lampe'; fig.classList.toggle('nuit', !!but) };
  b.addEventListener('click', () => { but = 1 - but; dire(); relancer() }); dire(); fig.insertBefore(b, fig.lastChild);

  const dessin = ({ tour, pente, dt, calme }) => {
    lampe = calme ? but : lampe + (but - lampe) * (1 - Math.exp(-dt * 7)); if (Math.abs(but - lampe) < .004) lampe = but;
    const s = sin(tour), c = cos(tour), inv = v => { const y = v[1] * cos(pente) + v[2] * sin(pente), z = -v[1] * sin(pente) + v[2] * cos(pente); return [c * v[0] - s * z, y, s * v[0] + c * z] };
    const oeil = inv([0, 0, 9]), cle = inv(norme([-.55, .62, .56]));
    const use = q => { gl.useProgram(q.p); gl.uniform2f(q.u('vuA'), tour, pente); gl.uniform3fv(q.u('oeil'), oeil); gl.uniform3fv(q.u('cle'), cle); gl.uniform1f(q.u('lampe'), lampe); return q };
    const tracer = (q, f) => { use(q); gl.bindVertexArray(f.vao); gl.drawElements(gl.TRIANGLES, f.n, gl.UNSIGNED_SHORT, 0) };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
    if (pente > .02) { use(pSol); gl.bindVertexArray(vide); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    tracer(pTerre, terre); tracer(pBouchon, bouchon); tracer(pEcorce, ecorce2);
    use(pMousse); gl.bindVertexArray(mousse.vao); for (let i = 0; i < 14; i++) { gl.uniform1f(pMousse.u('couche'), i / 13); gl.drawElements(gl.TRIANGLES, mousse.n, gl.UNSIGNED_SHORT, 0) }
    use(pFeuille); gl.bindVertexArray(feuille.vao); gl.drawElementsInstanced(gl.TRIANGLES, feuille.n, gl.UNSIGNED_SHORT, 0, F.length / 12);
    gl.enable(gl.BLEND); gl.depthMask(false);
    for (const k of [-1, 1]) { use(pVerre); gl.uniform1f(pVerre.u('cote'), k); gl.bindVertexArray(verre.vao); gl.drawElements(gl.TRIANGLES, verre.n, gl.UNSIGNED_SHORT, 0) }
    if (lampe > .01) { use(pHalo); gl.bindVertexArray(vide); for (let i = 0; i < 8; i++) { gl.uniform1i(pHalo.u('num'), i); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) } }
    gl.depthMask(true);
    return lampe !== but;
  };
  dessin.pente = .27; dessin.tour = 0;
  pret(); return dessin;
};
