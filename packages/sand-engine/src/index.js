/* @utopia-models/sand-engine: the Utopia particle engine, extracted once from the original utopiamodels.ai home
   (utopia-models/docs, public/_visual/index.html before docs#139, commit 48f36d4^) and unchanged in look: the same grain shader
   (additive gold, pearl sheen), the glyph that keeps becoming the next sign, the Akhet mark with its turning sun, the guide light that
   follows the pointer, the orbiter snake, and the words written in sand that ARE real <a> links (idle / write / follow / absorb).
   Changes from the original, none visual: it is a function (mountSandWorld) instead of a page script; OGL and GSAP are imports;
   the scenes live in @utopia-models/scenes; the words come from the caller; destroy() undoes every listener and ticker; intensity sets
   the canvas opacity (sand-intensity token: 1 on a home world, 0.4 behind content). */
import * as OGL from 'ogl';
import { gsap } from 'gsap';
import { SHAPES, AK, AKHET } from '@utopia-models/scenes';

/* opts: { canvas, words: [{id, el}] (el = the <a> that carries the link), intensity = 1 }.
   opts.layout = 'labs': words carry {id, label, kind: 'title'|'prod'|'nav', el?, d?}; the title and the four products are written big,
   each product's description (d) fades in beside or under it, and the glyph cycle is not drawn (the Labs page).
   Labs on a wide screen (aspect >= 1.15) is the phone's ordered list laid out as rows: each product right-aligned against a centre
   gutter, its description left-aligned beside it (Tyler 12-10: "I really like the mobile view, but I don't really like the desktop view").
   A word of kind 'head' (no el) is the home headline (Epic 9, fleet#16580; prior art: the Lindy home's one line saying what the company
   does): written first, in sand, between the scene's ground line and the door words; one line on a wide screen, two on a phone. It is
   not a link: never traced, hovered or absorbed. Motion: rendering pauses while the canvas is off-screen or the tab is hidden; under
   prefers-reduced-motion the glyph does not morph, the headline and words are shown at once, and one still frame is drawn (again on
   resize), with frames resumed only for a click's absorb. */
export function mountSandWorld(opts){
  var listeners = [], tickFn, dead = false, LABS = opts.layout === 'labs';
  function on(type, fn, o){ addEventListener(type, fn, o); listeners.push([type, fn, o]); }
  if(opts.intensity != null) opts.canvas.style.opacity = String(opts.intensity);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = opts.canvas;
  var Q = new URLSearchParams(location.search), DPR = Q.has('dpr') ? +Q.get('dpr') : Math.min(window.devicePixelRatio||1, 2), lastScale = 0;
  var renderer = new OGL.Renderer({canvas:canvas, alpha:false, antialias:false, dpr:DPR, powerPreference:'high-performance'});
  var gl = renderer.gl; gl.clearColor(10/255,10/255,10/255,1); // Geist background-100 #0a0a0a
  // the grains. Gold (metallic gold #d4af37, lit #f0d28a, spark #fff4d6; Tyler 12-11 'I like the actual gold') is drawn ONLY on the
  // utopiamodels.ai front page, the router to everything else; every other surface gets Geist silver sand (gray-900 #a1a1a1,
  // gray-1000 #ededed, white) (fleet-zzuz9, Tyler 12-14: no yellow-gold anywhere else). opts.tint 'gold' | 'silver' overrides
  // the host rule only for the front page itself and the brand preview of it.
  // the home preview Worker (utopia-home-preview, workers.dev) at / is the front page too, so a preview shows the real look
  var FRONT = /^(www\.)?utopiamodels\.ai$|^utopia-home-preview\.utopia-models-fleet\.workers\.dev$/.test(location.hostname) && (location.pathname === '/' || location.pathname === '');
  var TINT = opts.tint === 'silver' ? 'silver' : (FRONT || (opts.tint === 'gold' && /^brand\.utopiamodels\.ai$|^localhost$/.test(location.hostname))) ? 'gold' : 'silver';
  var GOLD1, GOLD2, GOLD3;
  if(TINT === 'gold'){ GOLD1=[212/255,175/255,55/255]; GOLD2=[240/255,210/255,138/255]; GOLD3=[255/255,244/255,214/255]; }
  else { GOLD1=[161/255,161/255,161/255]; GOLD2=[237/255,237/255,237/255]; GOLD3=[1,1,1]; }
  var rnd = Math.random;
  function gauss(){ var u=0; for(var i=0;i<4;i++) u+=rnd(); return (u-2)*1.7; }

  // ---------- shape sampler: draw a shape on a 400x400 canvas, sample grains weighted by alpha
  var sc = document.createElement('canvas'); sc.width = sc.height = 400;
  var sx = sc.getContext('2d', {willReadFrequently:true});
  function sample(draw, n, out, off, map){
    sx.setTransform(1,0,0,1,0,0); sx.globalCompositeOperation='source-over'; sx.clearRect(0,0,400,400);
    sx.fillStyle='#fff'; sx.strokeStyle='#fff'; sx.lineJoin='round'; sx.lineCap='round';
    draw(sx);
    var d = sx.getImageData(0,0,400,400).data, cand = [], w = [];
    for(var y=0;y<400;y+=1) for(var x=0;x<400;x+=1){ var a = d[(y*400+x)*4+3]; if(a>12){ cand.push(x,y); w.push(a/255); } }
    var k = 0, m = cand.length/2, guard = 0;
    while(k<n && guard < n*60){ guard++; var j = (rnd()*m)|0; if(rnd() > w[j]) continue;
      var p = map(cand[j*2] + rnd() - 0.5, cand[j*2+1] + rnd() - 0.5); out[(off+k)*2] = p[0]; out[(off+k)*2+1] = p[1]; k++; }
  }

  // ---------- grain shaders (one look for every grain: gold, with a slow pearl sheen)
  var FS = 'precision highp float; varying float vL; varying float vSeed; uniform float uT;\
    uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;\
    void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q)*2.0; if(r > 1.0) discard; float a = pow(1.0 - r, 1.6);\
      vec3 col = mix(uC1, uC2, vSeed); float sh = 0.5 + 0.5*sin(vSeed*23.0 + uT*0.7 + vL*2.0);\
      vec3 pearl = mix(vec3(0.72,0.84,1.0), vec3(0.88,0.80,1.0), 0.5+0.5*sin(uT*0.31 + vSeed*9.0));\
      col = mix(col, pearl, (0.28 + 0.3*clamp(vL-0.6, 0.0, 1.0))*sh*sh + 0.08);\
      float glint = step(0.8, fract(vSeed*7.13)); col = mix(col, pearl*vec3(0.92,1.0,1.12), glint*(0.55 + 0.35*sh)); /* one grain in five is a pearl glint */\
      col = mix(col, uC3, clamp(vL-1.0, 0.0, 0.5));\
      gl_FragColor = vec4(col, a*clamp(vL, 0.0, 1.5)*0.85); }';
  function U(extra){ var u = {uT:{value:0}, uAsp:{value:1}, uDpr:{value:DPR}, uC1:{value:GOLD1}, uC2:{value:GOLD2}, uC3:{value:GOLD3}};
    for(var k in extra) u[k] = extra[k]; return u; }
  function add(p){ p.setBlendFunc(gl.SRC_ALPHA, gl.ONE); return p; } // light adds up: every grain and the head glow blend additively
  function prog(vs, uni){ return add(new OGL.Program(gl, {vertex:vs, fragment:FS, uniforms:uni, transparent:true, depthTest:false, depthWrite:false})); }
  function seeds(n){ var s = new Float32Array(n*4); for(var i=0;i<n*4;i++) s[i]=rnd(); return s; }
  var HEAD = 'uniform vec2 uHead; uniform vec3 uPulse;';
  var PUSH = 'vec2 d = p - uHead; float dd = dot(d,d); float f = exp(-dd/0.03); vec2 nn = d/(sqrt(dd)+1e-4);\
      p += nn*f*0.035*pk; /* a straight push, no swirl: a vortex ring around the light read as an eye */ lum += f*0.55; size += f*0.35;\
      vec2 e = p - uPulse.xy; float el = length(e); float w = exp(-pow((el - uPulse.z*1.9)/0.11, 2.0)); p += e/(el+1e-4)*w*0.06*(1.0-uPulse.z)*pk; lum += w*0.8;';

  // ---------- 1. THE GLYPH: sand that keeps becoming the next sign
  var N = 5600;
  var gT0 = new Float32Array(N*2), gT1 = new Float32Array(N*2), gS = seeds(N);
  var gGeo = new OGL.Geometry(gl, {position:{size:2, data:new Float32Array(N*2)}, aT0:{size:2, data:gT0}, aT1:{size:2, data:gT1}, aS:{size:4, data:gS}});
  var gProg = prog('attribute vec2 aT0; attribute vec2 aT1; attribute vec4 aS;\
    uniform float uT; uniform float uAsp; uniform float uDpr; uniform float uMix; uniform float uIntro; uniform float uSwirl; '+HEAD+'\
    varying float vL; varying float vSeed;\
    void main(){\
      float st = aS.w*0.42; float k = smoothstep(st, st+0.58, uMix);\
      vec2 p = mix(aT0, aT1, k); float lum = 0.72 + 0.28*sin(uT*1.6 + aS.x*6.2832); float size = 1.0;\
      float pk = 1.0; float fly = sin(k*3.14159); vec2 dir = aT1 - aT0; vec2 perp = vec2(-dir.y, dir.x);\
      p += perp*fly*(aS.z-0.5)*0.9*uSwirl + vec2(0.0, fly*0.05*(aS.y-0.3)); lum += fly*0.35;\
      p += 0.004*vec2(sin(uT*0.9 + aS.x*40.0), cos(uT*0.8 + aS.y*40.0));\
      '+PUSH+'\
      float ia = clamp(uIntro*1.5 - aS.x*0.5, 0.0, 1.0); ia = ia*ia*(3.0-2.0*ia); p = mix(uHead + (aS.yz-0.5)*0.25, p, ia);\
      gl_Position = vec4(p.x/uAsp, p.y, 0.0, 1.0);\
      gl_PointSize = (1.3 + 2.2*aS.y)*size*uDpr*(0.6 + 0.4*ia); vL = lum*(0.35 + 0.65*ia); vSeed = aS.x; }',
    U({uMix:{value:0}, uIntro:{value:0}, uSwirl:{value:reduce?0:1}, uHead:{value:[0,0]}, uPulse:{value:[0,0,1]}}));
  var gMesh = new OGL.Mesh(gl, {mode:gl.POINTS, geometry:gGeo, program:gProg});

  // ---------- 2. THE MARK: the Akhet in sand, its sun disk slowly turning like molten gold
  var LN = 2400, lT = new Float32Array(LN*2), lS = seeds(LN), lSun = new Float32Array(LN);
  var lGeo = new OGL.Geometry(gl, {position:{size:2, data:new Float32Array(LN*2)}, aT:{size:2, data:lT}, aS:{size:4, data:lS}, aSun:{size:1, data:lSun}});
  var lProg = prog('attribute vec2 aT; attribute vec4 aS; attribute float aSun;\
    uniform float uT; uniform float uAsp; uniform float uDpr; uniform vec3 uLogo; uniform float uIntro; uniform float uFlash; '+HEAD+'\
    varying float vL; varying float vSeed;\
    void main(){ vec2 p = aT; float lum = 0.8; float size = 0.9;\
      if(aSun > 0.5){ vec2 q = p - uLogo.xy; float r = length(q); float a = atan(q.y,q.x) + uT*(0.18 + 0.5*(1.0 - r/uLogo.z));\
        p = uLogo.xy + r*vec2(cos(a), sin(a)); lum = 0.85 + 0.45*smoothstep(0.6, 1.0, r/uLogo.z) + 0.2*sin(uT*2.2 + aS.x*6.28); size = 1.1; }\
      else { lum = 0.55 + 0.3*sin(uT*1.3 + aS.x*6.28 + p.x*30.0); }\
      lum += uFlash*(0.7 + 0.5*aS.y); size += uFlash*0.6; float pk = 1.0;\
      '+PUSH+'\
      float ia = clamp(uIntro*1.4 - aS.x*0.4, 0.0, 1.0); ia = ia*ia*(3.0-2.0*ia); p = mix(uLogo.xy + (aS.yz-0.5)*0.05, p, ia);\
      gl_Position = vec4(p.x/uAsp, p.y, 0.0, 1.0); gl_PointSize = (1.0 + 1.6*aS.y)*size*uDpr; vL = lum*(0.35 + 0.65*ia); vSeed = aS.x; }',
    U({uLogo:{value:[0,0.7,0.05]}, uIntro:{value:0}, uFlash:{value:0}, uHead:{value:[0,0]}, uPulse:{value:[0,0,1]}}));
  var lMesh = new OGL.Mesh(gl, {mode:gl.POINTS, geometry:lGeo, program:lProg});

  // ---------- 3. THE SNAKES: a body of sand grains strung along a trail. The guide follows you; the small one orbits the mark.
  var TR = 64;
  function snake(count, width, zfade){
    var aI = new Float32Array(count), aO = new Float32Array(count), s = seeds(count);
    for(var i=0;i<count;i++){ aI[i] = Math.pow(rnd(), 1.25); aO[i] = gauss()*0.55; }
    var geo = new OGL.Geometry(gl, {position:{size:2, data:new Float32Array(count*2)}, aI:{size:1, data:aI}, aO:{size:1, data:aO}, aS:{size:4, data:s}});
    var trail = new Array(TR*2).fill(0), z = new Array(TR).fill(-1); // plain arrays: OGL only uploads uniform arrays that are Array.isArray
    var pr = prog('attribute float aI; attribute float aO; attribute vec4 aS;\
      uniform float uT; uniform float uAsp; uniform float uDpr; uniform vec2 uTrail['+TR+']; uniform float uZ['+TR+']; uniform float uW; uniform float uA; uniform vec3 uLogo;\
      varying float vL; varying float vSeed;\
      void main(){ float fi = aI*'+(TR-1).toFixed(1)+'; float i0f = floor(fi); int i0 = int(i0f); int i1 = int(min(i0f + 1.0, '+(TR-1).toFixed(1)+'));\
        vec2 p0 = uTrail[i0]; vec2 p1 = uTrail[i1]; float zz = mix(uZ[i0], uZ[i1], fi - i0f);\
        vec2 tg = p1 - p0; float tl = length(tg); tg = tl > 1e-5 ? tg/tl : vec2(1.0, 0.0); vec2 nrm = vec2(-tg.y, tg.x);\
        float wid = uW*mix(1.0, 0.18, aI)*(0.85 + 0.25*sin(aI*18.0 - uT*6.0));\
        vec2 p = mix(p0, p1, fi - i0f) + nrm*aO*wid + 0.003*vec2(sin(uT*3.0 + aS.x*50.0), cos(uT*2.7 + aS.y*50.0));\
        float lum = mix(1.35, 0.35, aI)*(0.8 + 0.3*sin(uT*4.0 + aS.z*30.0));\
        float behind = step(0.0, zz); lum *= mix(1.0, '+zfade.toFixed(2)+', behind);\
        gl_Position = vec4(p.x/uAsp, p.y, 0.0, 1.0); gl_PointSize = (1.2 + 2.0*aS.y)*mix(1.25, 0.6, aI)*uDpr; vL = lum*uA; vSeed = aS.x; }',
      U({uTrail:{value:trail}, uZ:{value:z}, uW:{value:width}, uA:{value:0}, uLogo:{value:[0,0.7,0.05]}}));
    return {mesh:new OGL.Mesh(gl, {mode:gl.POINTS, geometry:geo, program:pr}), prog:pr, trail:trail, z:z};
  }
  var guide = snake(1500, 0.026, 1.0), orbiter = snake(620, 0.012, 0.22);
  // the guide's head: one soft light (the base of /um/c)
  var hGeo = new OGL.Geometry(gl, {position:{size:2, data:new Float32Array(2)}});
  var hProg = new OGL.Program(gl, {transparent:true, depthTest:false, depthWrite:false,
    vertex:'attribute vec2 position; uniform vec2 uP; uniform float uAsp; uniform float uDpr; uniform float uS; void main(){ gl_Position = vec4(uP.x/uAsp, uP.y, 0.0, 1.0); gl_PointSize = uS*uDpr; }',
    fragment:'precision highp float; uniform vec3 uC; uniform float uA; uniform float uT; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q)*2.0; if(r > 1.0) discard;\
      float core = exp(-r*r*20.0); float halo = pow(1.0 - r, 2.6); vec3 rim = mix(vec3(0.72,0.84,1.0), vec3(0.9,0.8,1.0), 0.5+0.5*sin(uT*0.9));\
      vec3 col = mix(mix(uC, rim, smoothstep(0.25, 0.8, r)*0.7), vec3(1.0), core); gl_FragColor = vec4(col, (halo*0.5 + core*0.9)*uA); }',
    uniforms:{uP:{value:[0,0]}, uAsp:{value:1}, uDpr:{value:DPR}, uS:{value:110}, uC:{value:GOLD2}, uA:{value:0}, uT:{value:0}}});
  add(hProg);
  var hMesh = new OGL.Mesh(gl, {mode:gl.POINTS, geometry:hGeo, program:hProg});

  // ---------- 4. THE WORDS: 'live' and 'docs', written by the guide in sand. They ARE the links.
  var WN = innerWidth/innerHeight < 0.8 ? 1100 : 1700;
  var WORDS = opts.words.map(function(w){ return {id:w.id, label:w.label || w.id, kind:w.kind, el:w.el, d:w.d}; });
  var NAV = WORDS.filter(function(w){ return LABS ? w.kind === 'nav' : w.kind !== 'head'; }), LINKS = WORDS.filter(function(w){ return w.el; });
  WORDS.forEach(function(w){
    // per-word grain count: the headline is a whole sentence at 0.6x a door word's height, so it carries 2.2x a door word's sand
    var n = w.n = w.kind === 'head' ? Math.round(WN*2.2) : WN;
    w.t = new Float32Array(n*2); w.r = new Float32Array(n); w.s = seeds(n); w.path = [];
    w.geo = new OGL.Geometry(gl, {position:{size:2, data:new Float32Array(n*2)}, aT:{size:2, data:w.t}, aR:{size:1, data:w.r}, aS:{size:4, data:w.s}});
    w.prog = prog('attribute vec2 aT; attribute float aR; attribute vec4 aS;\
      uniform float uT; uniform float uAsp; uniform float uDpr; uniform float uReveal; uniform float uInk; uniform float uHot; uniform float uAbsorb; '+HEAD+'\
      varying float vL; varying float vSeed;\
      void main(){ float arr = smoothstep(aR, aR + 0.07, uReveal); vec2 p = aT;\
        p += (1.0 - arr)*vec2((aS.y - 0.5)*0.05, 0.06 + 0.04*aS.z);\
        p += 0.0025*vec2(sin(uT*1.1 + aS.x*40.0), cos(uT*0.9 + aS.y*40.0));\
        float lum = 0.95 + 0.25*sin(uT*2.3 + aS.x*6.2832) + uHot*0.55; float size = 1.0 + uHot*0.3;\
        float ink = exp(-pow((aR - uInk)/0.06, 2.0)); lum += 1.1*ink; size += 0.35*ink; p.y += 0.006*ink; float pk = 0.12;\
        '+PUSH+'\
        float ab = smoothstep(aS.w*0.5, aS.w*0.5 + 0.5, uAbsorb); p = mix(p, uHead, ab); lum += ab*0.6;\
        gl_Position = vec4(p.x/uAsp, p.y, 0.0, 1.0); gl_PointSize = (1.4 + 1.9*aS.y)*size*uDpr; vL = lum*arr*1.12; vSeed = aS.x; }',
      U({uReveal:{value:0}, uInk:{value:-1}, uHot:{value:0}, uAbsorb:{value:0}, uHead:{value:[0,0]}, uPulse:{value:[0,0,1]}}));
    w.mesh = new OGL.Mesh(gl, {mode:gl.POINTS, geometry:w.geo, program:w.prog});
    w.st = {reveal:0, ink:-1, hot:0, absorb:0};
  });

  // ---------- layout
  var asp = 1, S = 0.5, GC = 0.04, LOGO = {x:0, y:0.7, r:0.05}, shape = 0, nextShape = 1;
  function glyphMap(px, py){ return [(px-200)/200*S, -(py-200)/200*S + GC]; }
  function layoutGlyph(idx, out){ sample(SHAPES[idx], N, out, 0, glyphMap); }
  function layoutLogo(){
    var ls = LOGO.r/AK.sr*200, mapL = function(px,py){ return [(px-AK.sx)/200*ls + LOGO.x, -(py-AK.sy)/200*ls + LOGO.y]; };
    sample(SHAPES[AKHET], LN, lT, 0, mapL);
    for(var i=0;i<LN;i++){ var dx = lT[i*2]-LOGO.x, dy = lT[i*2+1]-LOGO.y; lSun[i] = (dx*dx+dy*dy < LOGO.r*LOGO.r*0.96) ? 1 : 0; }
    lGeo.attributes.aT.needsUpdate = true; lGeo.attributes.aSun.needsUpdate = true;
  }
  var fontReady = false, redraw = function(){};
  // ONE constant places the nav words: the sand text and the click targets (placeAnchor reads w.box, built from wy) both derive from it.
  var NAV_Y = LABS ? {wide:-0.80, phone:-0.90} : {wide:-0.80, phone:-0.71};
  // Labs rows (wide screens): the gutter's x and the row heights; narrower than ROWS_ASP falls back to the phone's centred column.
  var ROWS_ASP = 1.15, GUT = {x:-0.12, gap:0.05}, ROWS = false;
  function layoutWords(){
    var phone = asp < 0.8, H = phone ? 0.15 : (LABS ? 0.1 : 0.17), gap = phone ? 0.215 : 0.36, wy = phone ? NAV_Y.phone : NAV_Y.wide;
    ROWS = LABS && asp >= ROWS_ASP; var col = LABS && !ROWS && !phone; if(col) wy = -0.88;
    var c = document.createElement('canvas'), W = LABS ? 1100 : 760, Hc = 220; c.width = W; c.height = Hc; var x = c.getContext('2d', {willReadFrequently:true});
    x.font = '600 150px ' + (fontReady ? 'Geist' : 'system-ui, sans-serif');
    var wd = NAV.map(function(w){ return x.measureText(w.label).width; }), gw = (phone ? 0.11 : LABS ? 0.13 : 0.2)*180/H;
    // home doors on a phone: more than two doors go in two centred rows (Tyler 12-22: four sand links readable on a 412 px phone)
    var TWO = !LABS && phone && NAV.length > 2, half = TWO ? Math.ceil(NAV.length/2) : NAV.length, ROW_Y = [-0.62, -0.80];
    var rowTot = function(a, b){ return wd.slice(a, b).reduce(function(s, v){ return s + v; }, 0) + gw*Math.max(0, b - a - 1); };
    var tot = TWO ? Math.max(rowTot(0, half), rowTot(half, NAV.length)) : rowTot(0, NAV.length);
    var fit = Math.min(1, asp*(LABS && phone ? 1.5 : 1.7)*180/H/tot); H *= fit; var cur = -rowTot(0, half)/2;
    var PY = ROWS ? [0.25,0.01,-0.23,-0.47] : phone ? [0.26,-0.02,-0.30,-0.58] : col ? [0.30,0.04,-0.22,-0.48] : [0.14,0.14,-0.34,-0.34],
      PX = (phone || col || ROWS) ? [0,0,0,0] : [-0.78,0.78,-0.78,0.78], PH = ROWS ? 0.13 : (phone || col) ? 0.115 : 0.15;
    var pi = 0, ni = 0, navH = H;
    WORDS.forEach(function(w){
      if(w.kind === 'head'){ layoutHead(w, phone, navH); return; }
      var cxw, wq = wy, Hq = navH;
      if(LABS && w.kind === 'title'){ cxw = 0; wq = phone ? 0.52 : 0.53; Hq = phone ? 0.22 : 0.22; }
      else if(LABS && w.kind === 'prod'){ cxw = PX[pi]; wq = PY[pi]; Hq = PH; pi++; }
      else { if(TWO && ni === half) cur = -rowTot(half, NAV.length)/2;
        if(TWO) wq = ni < half ? ROW_Y[0] : ROW_Y[1];
        cxw = (cur + wd[ni]/2)*navH/180; cur += wd[ni] + gw; ni++; }
      x.clearRect(0,0,W,Hc); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
      x.font = '600 150px ' + (fontReady ? 'Geist' : 'system-ui, sans-serif');
      x.fillText(w.label, W/2, 160);
      var d = x.getImageData(0,0,W,Hc).data, pts = [], minx=W, maxx=0, miny=Hc, maxy=0;
      for(var yy=0;yy<Hc;yy+=1) for(var xx=0;xx<W;xx+=1) if(d[(yy*W+xx)*4+3] > 120){ pts.push(xx,yy); if(xx<minx)minx=xx; if(xx>maxx)maxx=xx; if(yy<miny)miny=yy; if(yy>maxy)maxy=yy; }
      var sc = Hq/180, m = pts.length/2, arr = [];
      if(ROWS && w.kind === 'prod') cxw = GUT.x - GUT.gap - (maxx - W/2)*sc; // right edge of the word on the gutter
      for(var i=0;i<WN;i++){ var j = (rnd()*m)|0; var px = pts[j*2] + rnd() - 0.5, py = pts[j*2+1] + rnd() - 0.5;
        arr.push([ (px - W/2)*sc + cxw, -(py - 110)*sc + wq ]); }
      // writing order: left to right with a little vertical wander, like a hand
      arr.sort(function(a,b){ return (a[0] + 0.12*a[1]) - (b[0] + 0.12*b[1]); });
      for(var i2=0;i2<WN;i2++){ w.t[i2*2] = arr[i2][0]; w.t[i2*2+1] = arr[i2][1]; w.r[i2] = i2/WN*0.93; }
      w.path = []; for(var k=0;k<=40;k++){ var lo = Math.floor(k/40*(WN-1)), sx2=0, sy2=0, cnt=0;
        for(var q=Math.max(0,lo-30); q<=Math.min(WN-1, lo+30); q++){ sx2 += arr[q][0]; sy2 += arr[q][1]; cnt++; } w.path.push([sx2/cnt, sy2/cnt]); }
      w.box = {x0:(minx - W/2)*sc + cxw, x1:(maxx - W/2)*sc + cxw, y0:-(maxy-110)*sc + wq, y1:-(miny-110)*sc + wq};
      w.c = [(w.box.x0+w.box.x1)/2, (w.box.y0+w.box.y1)/2];
      w.geo.attributes.aT.needsUpdate = true; w.geo.attributes.aR.needsUpdate = true;
      if(w.el) placeAnchor(w);
    });
  }
  // the headline: its own wide canvas (the word canvas is too narrow for a sentence), drawn at HL.k of the door words' height (Tyler
  // 12-20: "a bit smaller ... it's the same size as services and learn"), at most HL.fit of the screen width; one line when it fits at
  // nearly that size, else two lines split at the word boundary nearest the middle; centred between the scene's ground and the doors
  var HL = {k:0.6, fit:0.8, min:0.9, lead:190, y:{wide:-0.5, phone:-0.4, phone2:-0.37}};
  function headCanvas(lines){
    var font = '600 150px ' + (fontReady ? 'Geist' : 'system-ui, sans-serif'), m = document.createElement('canvas').getContext('2d');
    m.font = font; var W = Math.ceil(Math.max.apply(null, lines.map(function(l){ return m.measureText(l).width; }))) + 80, Hc = 60 + HL.lead*lines.length;
    var c = document.createElement('canvas'); c.width = W; c.height = Hc; var x = c.getContext('2d', {willReadFrequently:true});
    x.font = font; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
    lines.forEach(function(l, i){ x.fillText(l, W/2, 160 + i*HL.lead); });
    var d = x.getImageData(0,0,W,Hc).data, pts = [], minx=W, maxx=0, miny=Hc, maxy=0;
    for(var yy=0;yy<Hc;yy+=1) for(var xx=0;xx<W;xx+=1) if(d[(yy*W+xx)*4+3] > 120){ pts.push(xx,yy); if(xx<minx)minx=xx; if(xx>maxx)maxx=xx; if(yy<miny)miny=yy; if(yy>maxy)maxy=yy; }
    return {lines:lines, pts:pts, minx:minx, maxx:maxx, miny:miny, maxy:maxy};
  }
  function layoutHead(w, phone, navH){
    var want = HL.k*navH/180, fitSc = function(g){ return Math.min(want, HL.fit*2*asp/Math.max(1, g.maxx - g.minx)); };
    var g = headCanvas([w.label]), sc = fitSc(g), ws = w.label.split(' ');
    if(sc < want*HL.min && ws.length > 1){ var best = 1, bd = 1e9;
      for(var b=1;b<ws.length;b++){ var dd = Math.abs(ws.slice(0,b).join(' ').length - ws.slice(b).join(' ').length); if(dd < bd){ bd = dd; best = b; } }
      g = headCanvas([ws.slice(0,best).join(' '), ws.slice(best).join(' ')]); sc = fitSc(g); }
    var lines = g.lines, pts = g.pts, minx = g.minx, maxx = g.maxx, miny = g.miny, maxy = g.maxy;
    var P = {y: !phone ? HL.y.wide : lines.length > 1 ? HL.y.phone2 : HL.y.phone};
    var cx = (minx+maxx)/2, cy = (miny+maxy)/2, n = w.n, mm = pts.length/2, arr = [];
    for(var i=0;i<n;i++){ var j = (rnd()*mm)|0, px = pts[j*2] + rnd() - 0.5, py = pts[j*2+1] + rnd() - 0.5;
      arr.push([ (px - cx)*sc, -(py - cy)*sc + P.y, Math.max(0, Math.min(lines.length - 1, Math.floor((py - 25)/HL.lead))) ]); }
    // writing order: line by line, left to right, with a little vertical wander
    arr.sort(function(a,b){ return (a[2] - b[2])*100 + (a[0] + 0.12*a[1]) - (b[0] + 0.12*b[1]); });
    for(var i2=0;i2<n;i2++){ w.t[i2*2] = arr[i2][0]; w.t[i2*2+1] = arr[i2][1]; w.r[i2] = i2/n*0.93; }
    w.path = []; for(var k=0;k<=60;k++){ var lo = Math.floor(k/60*(n-1)), sx2=0, sy2=0, cnt=0;
      for(var q=Math.max(0,lo-30); q<=Math.min(n-1, lo+30); q++){ if(arr[q][2] !== arr[lo][2]) continue; sx2 += arr[q][0]; sy2 += arr[q][1]; cnt++; } w.path.push([sx2/cnt, sy2/cnt]); }
    w.box = {x0:(minx-cx)*sc, x1:(maxx-cx)*sc, y0:-(maxy-cy)*sc + P.y, y1:-(miny-cy)*sc + P.y}; w.c = [0, P.y];
    w.geo.attributes.aT.needsUpdate = true; w.geo.attributes.aR.needsUpdate = true;
  }
  function toPx(x, y){ return [ (x/asp + 1)/2*innerWidth, (1 - y)/2*innerHeight ]; }
  function placeAnchor(w){
    var a = toPx(w.box.x0, w.box.y1), b = toPx(w.box.x1, w.box.y0), padX = 18, padY = Math.max(0, (64 - (b[1]-a[1]))/2) + 8;
    if(w.d){ var ds = w.d.style;
      if(ROWS){ var rp = toPx(GUT.x + GUT.gap, (w.box.y0+w.box.y1)/2); ds.left = rp[0]+'px'; ds.top = rp[1]+'px'; ds.width = Math.min(innerWidth*0.3, 420)+'px'; ds.transform = 'translateY(-50%)'; ds.textAlign = 'left'; }
      else { var cp = toPx((w.box.x0+w.box.x1)/2, w.box.y0); ds.left = cp[0]+'px'; ds.top = (cp[1]+10)+'px'; ds.width = Math.min(innerWidth*0.86, 420)+'px'; ds.transform = ''; ds.textAlign = ''; } }
    var s = w.el.style; s.left = (a[0]-padX)+'px'; s.top = (a[1]-padY)+'px'; s.width = (b[0]-a[0]+padX*2)+'px'; s.height = (b[1]-a[1]+padY*2)+'px';
  }
  function resize(){
    var w = innerWidth, h = innerHeight; renderer.setSize(w, h); asp = w/h;
    var phone = asp < 0.8;
    S = phone ? Math.min(asp*0.9, 0.44) : 0.6; GC = phone ? 0.17 : 0.1;
    LOGO = {x:0, y: phone ? 0.76 : 0.77, r: phone ? 0.05 : 0.055};
    [gProg, lProg, guide.prog, orbiter.prog, hProg].concat(WORDS.map(function(x){return x.prog;})).forEach(function(p){ p.uniforms.uAsp.value = asp; });
    lProg.uniforms.uLogo.value = guide.prog.uniforms.uLogo.value = orbiter.prog.uniforms.uLogo.value = [LOGO.x, LOGO.y, LOGO.r];
    if(!LABS){ layoutGlyph(shape, gT0); layoutGlyph(nextShape, gT1); gGeo.attributes.aT0.needsUpdate = gGeo.attributes.aT1.needsUpdate = true; }
    layoutLogo(); layoutWords();
  }
  on('resize', resize);
  resize();
  if(document.fonts && document.fonts.load){ Promise.race([document.fonts.load('600 150px Geist'), new Promise(function(r){ setTimeout(r, 2500); })])
    .then(function(){ if(dead) return; fontReady = document.fonts.check('600 150px Geist'); if(fontReady){ layoutWords(); redraw(); } }); }

  // ---------- the guide: follows the finger; idles in a slow figure; writes when asked
  var st = {hx:0, hy:-0.2, intro:0, mix:0, pulse:1, flash:0, headA:0, mode:'idle'};
  var trail = guide.trail; for(var j=0;j<TR;j++){ trail[j*2] = 0; trail[j*2+1] = -0.2; }
  var qx = gsap.quickTo(st, 'hx', {duration:0.32, ease:'power3.out'}), qy = gsap.quickTo(st, 'hy', {duration:0.32, ease:'power3.out'});
  var lastTouch = -1e9, wordsShown = false, writing = null, leaving = false;
  function toWorld(ev){ return {x:(ev.clientX/innerWidth*2-1)*asp, y:-(ev.clientY/innerHeight*2-1)}; }
  function follow(ev){ if(tracing){ tracing.kill(); tracing = null; WORDS.forEach(function(w){ w.st.ink = -1; }); st.mode = 'follow'; } if(st.mode === 'write' || leaving) return; var p = toWorld(ev); st.mode = 'follow'; lastTouch = performance.now(); qx(p.x); qy(p.y); hover(p); }
  on('pointermove', follow, {passive:true});
  on('pointerdown', function(ev){ if(leaving) return; var p = toWorld(ev); lastTouch = performance.now(); fingerDown = ev.pointerType !== 'mouse';
    if(tracing){ tracing.kill(); tracing = null; WORDS.forEach(function(w){ w.st.ink = -1; }); st.mode = 'follow'; }
    if(st.mode !== 'write'){ st.mode = 'follow'; qx(p.x); qy(p.y); }
    [gProg, lProg].concat(WORDS.map(function(x){return x.prog;})).forEach(function(pg){ pg.uniforms.uPulse.value = [p.x, p.y, 0]; });
    st.pulse = 0; gsap.to(st, {pulse:1, duration:1.4, ease:'power2.out', overwrite:'auto'});
    if(!wordsShown) write(); }, {passive:true});
  function hover(p){ LINKS.forEach(function(w){ var b = w.box, inside = p.x > b.x0-0.03 && p.x < b.x1+0.03 && p.y > b.y0-0.05 && p.y < b.y1+0.05;
    if(inside !== w.isHot){ w.isHot = inside; kick(500); gsap.to(w.st, {hot: inside ? 1 : 0, duration:0.35, ease:'power2.out'}); } }); }

  function write(){
    if(writing || leaving) return;
    st.mode = 'write'; wordsShown = true;
    LINKS.forEach(function(w){ w.el.removeAttribute('aria-hidden'); w.el.tabIndex = 0; });
    var tl = gsap.timeline({onComplete:function(){ writing = null; st.mode = (performance.now() - lastTouch < 2500) ? 'follow' : 'idle'; lastTouch = Math.max(lastTouch, performance.now() - 2000); }});
    writing = tl;
    WORDS.forEach(function(w, i){
      var pr = {p:0}, start = w.path[0];
      tl.to(st, {hx:start[0], hy:start[1], duration: reduce ? 0.2 : (i===0 ? 0.35 : 0.25), ease:'power2.inOut'}, i===0 ? 0 : '>-0.05');
      tl.set(w.st, {reveal:0, absorb:0});
      tl.to(pr, {p:1, duration: reduce ? 0.3 : (LABS ? (w.kind==='nav' ? 0.6 : 0.8) : w.kind === 'head' ? 1.5 : 0.7), ease:'none', onUpdate:function(){
        var f = pr.p*(w.path.length-1), k = Math.floor(f), t = f-k, a = w.path[k], b = w.path[Math.min(k+1, w.path.length-1)];
        st.hx = a[0] + (b[0]-a[0])*t; st.hy = a[1] + (b[1]-a[1])*t + 0.012*Math.sin(pr.p*40.0); w.st.reveal = pr.p; }});
      tl.set(w.st, {reveal:1.1}); if(w.d) tl.to(w.d, {opacity:1, duration:0.5}, '>-0.2');
    });
  }
  // the guide keeps the words alive: it runs back over one, and a band of light follows its head through the sand
  var traceIdx = 0, tracing = null;
  function trace(){
    if(writing || tracing || leaving || !wordsShown || !LINKS.length) return; var w = LINKS[traceIdx++ % LINKS.length], pr = {p:0}; st.mode = 'write';
    tracing = gsap.timeline({onComplete:function(){ tracing = null; w.st.ink = -1; st.mode = 'idle'; }});
    tracing.to(st, {hx:w.path[0][0], hy:w.path[0][1], duration: reduce ? 0.2 : 0.7, ease:'power2.inOut'})
      .to(pr, {p:1, duration: reduce ? 0.4 : 1.1, ease:'none', onUpdate:function(){
        var f = pr.p*(w.path.length-1), k = Math.floor(f), t = f-k, a = w.path[k], b = w.path[Math.min(k+1, w.path.length-1)];
        st.hx = a[0] + (b[0]-a[0])*t; st.hy = a[1] + (b[1]-a[1])*t + 0.012*Math.sin(pr.p*40.0); w.st.ink = pr.p*0.95; }});
  }
  // a tap on a sand word: the word's sand pours into the light, the light leaves through it
  LINKS.forEach(function(w){
    w.el.addEventListener('click', function(ev){
      if(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
      ev.preventDefault(); if(leaving) return; leaving = true; kick(3000); if(writing){ writing.progress(1); } if(tracing){ tracing.kill(); tracing = null; }
      st.mode = 'leave'; gsap.killTweensOf(st, 'hx,hy');
      var tl = gsap.timeline({onComplete:function(){ location.assign(w.el.href); }});
      tl.to(st, {hx:w.c[0], hy:w.c[1], duration:0.25, ease:'power2.out'})
        .to(w.st, {absorb:1, hot:1, duration: reduce ? 0.2 : 0.55, ease:'power2.in'}, 0.1)
        .to(st, {hy:'+=1.6', duration: reduce ? 0.2 : 0.5, ease:'power3.in'}, '>-0.1');
      setTimeout(function(){ location.assign(w.el.href); }, 2500);
    });
    w.el.addEventListener('focus', function(){ gsap.to(w.st, {hot:1, duration:0.3}); });
    w.el.addEventListener('blur', function(){ gsap.to(w.st, {hot:0, duration:0.3}); });
  });
  on('pageshow', function(e){ if(e.persisted){ leaving = false; st.mode = 'idle'; WORDS.forEach(function(w){ w.st.absorb = 0; w.st.hot = 0; }); kick(400); } });

  // ---------- the glyph cycle: sun → pyramid → the three → the cartouche → the mark → sun …
  var fingerDown = false;
  on('pointerup', function(){ fingerDown = false; }, {passive:true}); on('pointercancel', function(){ fingerDown = false; }, {passive:true});
  function morph(){
    if(fingerDown){ gsap.delayedCall(0.5, morph); return; }
    nextShape = (shape + 1) % SHAPES.length; layoutGlyph(nextShape, gT1); gGeo.attributes.aT1.needsUpdate = true; st.mix = 0;
    gsap.to(st, {mix:1, duration: reduce ? 0.9 : 2.0, ease:'power2.inOut', onComplete:function(){
      gT0.set(gT1); gGeo.attributes.aT0.needsUpdate = true; st.mix = 0; shape = nextShape;
      if(shape === AKHET){ gsap.fromTo(st, {flash:0}, {flash:1, duration:0.5, yoyo:true, repeat:1, ease:'sine.inOut'}); }
      gsap.delayedCall(reduce ? 6 : (shape === AKHET ? 3.6 : 2.4), morph); }});
  }

  // ---------- loop
  var t0 = performance.now(), frames = 0, fpsT = t0, orbA = 0, lastTrace = 0;
  // load a: from nothing, C4's own formation played 1.6x (the opening only; everything after runs at normal speed)
  gsap.globalTimeline.timeScale(1.6); gsap.delayedCall(2.4, function(){ gsap.globalTimeline.timeScale(1); });
  if(reduce){ // a still: the scene formed, every word already written, no guide light, no morph
    st.intro = 1; st.headA = 0; wordsShown = true; WORDS.forEach(function(w){ w.st.reveal = 1.1; if(w.d) w.d.style.opacity = '1'; });
    LINKS.forEach(function(w){ w.el.removeAttribute('aria-hidden'); w.el.tabIndex = 0; });
  } else {
    gsap.to(st, {intro:1, duration:1.8, ease:'power2.out'});
    st.headA = 0.6; gsap.to(st, {headA:1, duration:0.8, ease:'power1.out'});
    gsap.delayedCall(0.5, write);
    if(!LABS) gsap.delayedCall(3.2, morph);
  }
  gsap.ticker.fps(-1); gsap.ticker.lagSmoothing(0);
  tickFn = function(){
    var now = performance.now(), t = (now - t0)/1000, idleFor = now - lastTouch;
    if(st.mode === 'follow' && idleFor > 3200) st.mode = 'idle';
    if(st.mode === 'idle'){ qx(Math.sin(t*0.5)*Math.min(asp*0.62, 0.9)); qy(GC + Math.sin(t*0.83)*0.3); }
    // words: after a quiet spell the guide runs back over one of them (they never disappear)
    if(wordsShown && !writing && !tracing && !leaving && idleFor > 7000 && now - lastTrace > 9000){ lastTrace = now; trace(); }
    // guide trail
    var tr = guide.trail; tr[0] = st.hx; tr[1] = st.hy;
    for(var j=1;j<TR;j++){ tr[j*2] += (tr[(j-1)*2]-tr[j*2])*0.38; tr[j*2+1] += (tr[(j-1)*2+1]-tr[j*2+1])*0.38; }
    // orbiter: a small sand snake circling the sun disk of the mark, passing behind it
    orbA += reduce ? 0.006 : 0.021; var otr = orbiter.trail, oz = orbiter.z, rx = LOGO.r*1.85, ry = LOGO.r*1.4, tilt = -0.3;
    for(var k=0;k<TR;k++){ var a = orbA - k*0.052, ex = Math.cos(a)*rx, ey = Math.sin(a)*ry;
      otr[k*2] = LOGO.x + ex*Math.cos(tilt) - ey*Math.sin(tilt); otr[k*2+1] = LOGO.y + ex*Math.sin(tilt) + ey*Math.cos(tilt); oz[k] = Math.sin(a) > 0 ? 1 : -1; }
    var head = [st.hx, st.hy];
    gProg.uniforms.uT.value = t; gProg.uniforms.uMix.value = st.mix; gProg.uniforms.uIntro.value = st.intro; gProg.uniforms.uHead.value = head;
    gProg.uniforms.uPulse.value[2] = st.pulse;
    lProg.uniforms.uT.value = t; lProg.uniforms.uIntro.value = st.intro; lProg.uniforms.uFlash.value = st.flash; lProg.uniforms.uHead.value = head; lProg.uniforms.uPulse.value[2] = st.pulse;
    guide.prog.uniforms.uT.value = t; guide.prog.uniforms.uA.value = st.headA; orbiter.prog.uniforms.uT.value = t; orbiter.prog.uniforms.uA.value = st.intro*0.95;
    hProg.uniforms.uP.value = head; hProg.uniforms.uT.value = t; hProg.uniforms.uA.value = st.headA; hProg.uniforms.uS.value = (st.mode === 'write' ? 70 : 96) + 10*Math.sin(t*3.1);
    WORDS.forEach(function(w){ var u = w.prog.uniforms; u.uT.value = t; u.uReveal.value = w.st.reveal; u.uInk.value = w.st.ink; u.uHot.value = w.st.hot; u.uAbsorb.value = w.st.absorb; u.uHead.value = head; u.uPulse.value[2] = st.pulse; });
    if(LABS) gl.clear(gl.COLOR_BUFFER_BIT); else renderer.render({scene:gMesh});
    renderer.render({scene:lMesh, clear:false});
    WORDS.forEach(function(w){ renderer.render({scene:w.mesh, clear:false}); });
    renderer.render({scene:orbiter.mesh, clear:false});
    renderer.render({scene:guide.mesh, clear:false}); renderer.render({scene:hMesh, clear:false});
    frames++; if(now - fpsT >= 1000){ var fps = window.__fps = frames*1000/(now - fpsT); frames = 0; fpsT = now; window.__dpr = DPR;
      // adaptive resolution: a renderer that cannot hold 55 fps draws fewer pixels, never fewer grains
      if(!Q.has('dpr') && fps < 52 && DPR > 1 && now - t0 > 2500 && now - lastScale > 1200){ lastScale = now; DPR = Math.max(1, DPR - 0.25); renderer.dpr = DPR; renderer.setSize(innerWidth, innerHeight);
        [gProg, lProg, guide.prog, orbiter.prog, hProg].concat(WORDS.map(function(x){return x.prog;})).forEach(function(pg){ pg.uniforms.uDpr.value = DPR; }); } }
    if(reduce && now > kickUntil) stop();
  };
  // ---------- when to draw: never off-screen or in a hidden tab; under reduced motion one still frame, frames only while kicked
  var running = false, onScreen = true, kickUntil = 0;
  function start(){ if(running || dead) return; running = true; frames = 0; fpsT = performance.now(); gsap.ticker.add(tickFn); }
  function stop(){ if(!running) return; running = false; gsap.ticker.remove(tickFn); }
  function still(){ if(!dead && !running) tickFn(); }
  function update(){ if(dead) return; var vis = onScreen && !document.hidden; if(vis && (!reduce || performance.now() < kickUntil)) start(); else { stop(); if(vis) still(); } }
  function kick(ms){ kickUntil = Math.max(kickUntil, performance.now() + ms); update(); }
  var io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function(es){ onScreen = es[es.length - 1].isIntersecting; update(); }) : null;
  if(io) io.observe(canvas);
  function onVis(){ update(); } document.addEventListener('visibilitychange', onVis);
  if(reduce) on('resize', function(){ if(!running) still(); });
  redraw = function(){ if(reduce && !running) still(); };
  update();
  return {
    get shape(){ return shape; }, get words(){ return wordsShown; }, write:write, trace:trace,
    boxes:function(){ return LINKS.map(function(w){ var r = w.el.getBoundingClientRect(); return {id:w.id, href:w.el.href, x:r.x, y:r.y, w:r.width, h:r.height}; }); },
    destroy:function(){ if(dead) return; dead = true; gsap.ticker.remove(tickFn); gsap.globalTimeline.clear(); gsap.globalTimeline.timeScale(1);
      listeners.forEach(function(l){ removeEventListener(l[0], l[1], l[2]); });
      stop(); if(io) io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      var ext = gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }
  };
}
