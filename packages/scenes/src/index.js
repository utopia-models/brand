/* @utopia-models/scenes: the sand world's scenes, each a canvas draw function the engine samples into grains (sample() in sand-engine).
   Extracted from the original utopiamodels.ai home (docs 48f36d4^). Brand-safe motifs only: pyramid, horizon, sun disk, rays;
   never an ankh, Eye of Horus or a deity. The cycle tells the brand story with no words: the builder's cord, the first architect
   builds in steps, the true pyramid, the three of Giza, the sun and its rays, then the mark: the sun rising between two pyramids.
   Draw functions work on a 400x400 canvas in white; alpha is the grain density. */
  function tri(c, ax,ay,bx,by,cx,cy){ c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by); c.lineTo(cx,cy); c.closePath(); }
  function ground(c, x0, x1, y){ c.globalAlpha=1; c.lineWidth=5; c.beginPath(); c.moveTo(x0,y); c.lineTo(x1,y); c.stroke(); }
  // Brand-safe motifs only (net/brand/README.md: pyramid, horizon, sun disk, rays; never ankh, Eye of Horus, a deity).
  // The cycle tells the brand story with no words: the light falls on the ground, the first architect builds in steps
  // (Imhotep's step pyramid), the true pyramid, the three of Giza, then the mark: the sun rising between two pyramids.
  export const AK = {sx:200, sy:236, sr:44}, AKHET = 5;
  export function akhetPyr(c){ tri(c,22,300,111,174,200,300); tri(c,200,300,289,174,378,300); }
  export const SHAPES = [
    function cord(c){ /* the builder's taut cord between two pegs: plan before build */
      c.globalAlpha=1; c.lineWidth=8; c.beginPath(); c.moveTo(40,250); c.lineTo(360,250); c.stroke();
      c.lineWidth=7; c.beginPath(); c.moveTo(32,236); c.lineTo(40,300); c.moveTo(368,236); c.lineTo(360,300); c.stroke();
      c.globalAlpha=.9; c.beginPath(); c.arc(40,250,10,0,6.2832); c.fill(); c.beginPath(); c.arc(360,250,10,0,6.2832); c.fill();
      c.globalAlpha=.35; c.lineWidth=4; c.beginPath(); c.moveTo(10,300); c.lineTo(390,300); c.stroke(); },
    function steps(c){ var half = [164,134,106,80,56,34], h = 34;
      for(var i=0;i<half.length;i++){ var y1 = 300 - i*h, y0 = y1 - h + 5, x0 = 200 - half[i], x1 = 200 + half[i];
        c.globalAlpha=.28; c.fillRect(x0, y0, x1-x0, y1-y0); c.globalAlpha=1; c.lineWidth=5; c.strokeRect(x0, y0, x1-x0, y1-y0); }
      ground(c,10,390,300); },
    function pyramid(c){ c.globalAlpha=.3; tri(c,58,300,200,92,342,300); c.fill();
      c.globalAlpha=1; c.lineWidth=7; tri(c,58,300,200,92,342,300); c.stroke();
      c.lineWidth=4; c.globalAlpha=.6; c.beginPath(); c.moveTo(200,92); c.lineTo(228,300); c.stroke();
      c.globalAlpha=1; tri(c,200,92,222,124,178,124); c.fill(); ground(c,18,382,300); },
    function giza(c){ c.globalAlpha=.3; tri(c,30,300,145,148,260,300); c.fill(); tri(c,170,300,268,170,366,300); c.fill(); tri(c,300,300,342,240,384,300); c.fill();
      c.globalAlpha=1; c.lineWidth=6; tri(c,30,300,145,148,260,300); c.stroke(); tri(c,170,300,268,170,366,300); c.stroke(); tri(c,300,300,342,240,384,300); c.stroke();
      ground(c,10,390,300); },
    function light(c){ c.globalAlpha=.7; c.beginPath(); c.arc(200,112,56,0,6.2832); c.fill();
      c.globalAlpha=1; c.lineWidth=7; c.beginPath(); c.arc(200,112,56,0,6.2832); c.stroke();
      for(var i=0;i<11;i++){ var x1 = 40 + i*32, a = Math.atan2(300-112, x1-200), x0 = 200 + 74*Math.cos(a), y0 = 112 + 74*Math.sin(a);
        c.globalAlpha = .75; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,292); c.stroke(); }
      ground(c,14,386,300); },
    function akhet(c){ c.globalAlpha=.8; c.beginPath(); c.arc(AK.sx,AK.sy,AK.sr,0,6.2832); c.fill(); c.globalAlpha=1; c.lineWidth=6; c.beginPath(); c.arc(AK.sx,AK.sy,AK.sr,0,6.2832); c.stroke();
      c.globalCompositeOperation='destination-out'; akhetPyr(c); c.fill(); c.globalCompositeOperation='source-over';
      c.globalAlpha=.2; akhetPyr(c); c.fill();
      c.globalAlpha=1; c.lineWidth=7; tri(c,22,300,111,174,200,300); c.stroke(); tri(c,200,300,289,174,378,300); c.stroke();
      tri(c,111,174,125,193,97,193); c.fill(); tri(c,289,174,303,193,275,193); c.fill(); ground(c,6,394,300); }
  ];

/* The scene cycle in order, by name. The nav words and the guide light (the "figure": a body of sand grains that follows the pointer)
   are drawn by the engine because they need the live layout; their definitions are in sand-engine. */
export const SCENE_NAMES = ['cord', 'steps', 'pyramid', 'giza', 'sun-and-rays', 'akhet'];
export const scenes = Object.fromEntries(SHAPES.map((fn, i) => [SCENE_NAMES[i], fn]));
export const akhetMark = akhetPyr;
