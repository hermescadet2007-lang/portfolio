/* Une tasse en 3D à faire tourner. Dans un projet : « objet3d : image.webp | légende ».
   Dans un projet : « objet3d : terrarium | légende » affiche un modèle décrit dans son propre fichier (terrarium3d.js).
   L'image est le dessin de la tasse déroulé à plat (un tour complet, du bord au pied). Aucune bibliothèque. */
const MODELES3D = {};
const objet3d = (fichier, legende, titre) => {
  const fig = document.createElement('figure'), c = document.createElement('canvas'), cap = document.createElement('figcaption');
  fig.className = 'objet3d'; cap.textContent = legende || 'Fais-la glisser pour la tourner.';
  c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${titre} en 3D. Glisse, ou utilise les flèches du clavier, pour la tourner.`);
  fig.append(c, cap);
  const gl = c.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const faire = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
    gl.linkProgram(p); return p;
  };
  let prete = false, demande = 0;
  const relancer = () => { if (prete && !demande) demande = requestAnimationFrame(t => dessiner(t)) };
  const pret = () => { prete = true; relancer() };
  const modele = (MODELES3D[fichier] || MODELES3D.tasse)({ gl, faire, fig, c, pret, relancer, fichier });

  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tour = modele.tour ?? -.35, pente = modele.pente ?? .42, vit = 0, auto = !calme, tenu = null, visible = false, avant = 0;
  const dessiner = t => {
    demande = 0;
    if (!c.isConnected) { if (avant) gl.getExtension('WEBGL_lose_context')?.loseContext(); return }
    const dt = Math.min(t - avant, 50) / 1000; avant = t;
    if (!tenu) { if (auto) tour += dt * .45; else { tour += vit * dt; vit *= Math.exp(-dt * 3); if (Math.abs(vit) < .02) vit = 0 } }
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const encore = modele({ tour, pente, dt, calme });
    fig.dataset.tour = tour.toFixed(2);
    if (visible && (auto || vit || tenu || encore)) relancer();
  };

  c.addEventListener('pointerdown', e => { auto = false; vit = 0; tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; c.setPointerCapture(e.pointerId); relancer() });
  c.addEventListener('pointermove', e => {
    if (!tenu) return;
    const d = (e.clientX - tenu.x) / c.clientWidth * 4.2, dt = Math.max(e.timeStamp - tenu.t, 1) / 1000;
    tour += d; vit = Math.max(-7, Math.min(7, .6 * vit + .4 * d / dt));
    if (e.pointerType === 'mouse') pente = Math.max(.05, Math.min(1.15, pente + (e.clientY - tenu.y) / c.clientHeight * 2));
    tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; relancer();
  });
  const lacher = e => { if (tenu && e.timeStamp - tenu.t > 90 || calme) vit = 0; tenu = null; relancer() };
  c.addEventListener('pointerup', lacher); c.addEventListener('pointercancel', lacher);
  c.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (!k) return;
    e.preventDefault(); auto = false; vit = 0; tour += k[0]; pente = Math.max(.05, Math.min(1.15, pente + k[1])); relancer();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) relancer() }).observe(c);
  new ResizeObserver(relancer).observe(c);
  return fig;
};

/* ---------- La tasse ---------- */
MODELES3D.tasse = ({ gl, faire, fig, pret, fichier }) => {
  /* La forme : un profil (rayon, hauteur) tourné autour de l'axe. zone 0 = extérieur peint, 1 = émail nu. */
  const H = 2.262, prof = [[0, 0], [.88, 0], [.95, .015], [.985, .05], [1, .11], [1, .6], [1, 1.2], [1, 1.8], [1, H - .045], [.993, H - .02], [.978, H - .005], [.96, H], [.942, H - .005], [.927, H - .02], [.92, H - .05], [.92, 1.6], [.92, .9], [.92, .3], [.9, .19], [.84, .12], [.74, .1], [0, .1]];
  const N = 128, v = [], ix = [];
  prof.forEach(([r, z], i) => {
    const a = prof[Math.max(i - 1, 0)], b = prof[Math.min(i + 1, prof.length - 1)];
    let nr = b[1] - a[1], nz = a[0] - b[0]; const l = Math.hypot(nr, nz) || 1; nr /= l; nz /= l;
    for (let k = 0; k <= N; k++) { const t = k / N * 2 * Math.PI; v.push(r * Math.sin(t), z - H / 2, r * Math.cos(t), nr * Math.sin(t), nz, nr * Math.cos(t), k / N, 1 - z / H, i < 11 ? 0 : 1) }
  });
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < N; k++) { const a = i * (N + 1) + k, b = a + N + 1; ix.push(a, a + 1, b, b, a + 1, b + 1) }

  const cam = `uniform float tour,pente; const float D=7.2,F=4.6;
    vec3 vue(vec3 p){float c=cos(pente),s=sin(pente);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
    vec4 ecran(vec3 q){float w=D-q.z;return vec4(q.x*F/1.18,(q.y-.02)*F/1.18,(w-5.)*.2*w-.0*w,w);}`;
  const pTasse = faire(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 u;out vec3 vN,vP,vU;out float vY;${cam}
    void main(){float c=cos(tour),s=sin(tour);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 q=vue(R*a);vN=vue(R*n);vP=q;vU=u;vY=a.y;gl_Position=ecran(q);}`,
    `in vec3 vN,vP,vU;in float vY;uniform sampler2D dessin;uniform float pente;out vec4 o;
    vec3 ciel(vec3 r){float f=smoothstep(.0,.5,r.y)*.35+.25;
      float fen=smoothstep(-.86,-.78,r.x)*(1.-smoothstep(-.5,-.42,r.x))*smoothstep(-.35,-.2,r.y)*(1.-smoothstep(.55,.7,r.y));return vec3(f)+vec3(1.5,1.55,1.6)*fen;}
    void main(){vec3 n=normalize(vN),e=normalize(vec3(0.,0.,7.2)-vP);bool dedans=vU.z>.5;
      vec3 b=dedans?vec3(.945,.925,.875):texture(dessin,vU.xy).rgb;b=pow(b,vec3(2.2));
      vec3 h=vec3(0.,cos(pente),sin(pente));
      float d=max(dot(n,normalize(vec3(-.62,.5,.6))),0.),w=dot(n,normalize(vec3(-.62,.5,.6)))*.5+.5,a=dot(n,h)*.5+.5;
      float l=.34+.42*w+.26*d+.12*a;
      if(dedans){float t=clamp((vY+1.14)/2.28,0.,1.);l*=mix(.5,1.,smoothstep(0.,1.,t));}
      else l*=mix(.72,1.,smoothstep(-1.15,-.75,vY));
      float fr=.035+.5*pow(1.-max(dot(n,e),0.),5.);
      vec3 k=b*l+ciel(reflect(-e,n))*fr*(dedans?.35:1.);
      k=pow(clamp(k,0.,1.),vec3(1./2.2));o=vec4(k,1.);}`);
  const pOmbre = faire(`out vec2 p;${cam}void main(){p=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;p*=2.1;gl_Position=ecran(vue(vec3(p.x+.12,-1.1435,p.y-.05)));}`,
    `in vec2 p;out vec4 o;void main(){float r=length(p-vec2(.1,-.04)),c=length(p+vec2(.12,-.05));float a=.42*(1.-smoothstep(.82,1.18,c))+.22*(1.-smoothstep(.7,1.8,r));o=vec4(vec3(.03,.03,.08)*a,a);}`);
  const vao = gl.createVertexArray(), vide = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12) });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);

  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    pret();
  };
  image.onerror = () => fig.remove();
  image.src = 'images/' + fichier;

  return ({ tour, pente }) => {
    const regler = p => { gl.useProgram(p); gl.uniform1f(gl.getUniformLocation(p, 'tour'), tour); gl.uniform1f(gl.getUniformLocation(p, 'pente'), pente) };
    if (pente > .02) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); regler(pOmbre); gl.bindVertexArray(vide); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND) }
    gl.enable(gl.DEPTH_TEST); regler(pTasse); gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
  };
};
