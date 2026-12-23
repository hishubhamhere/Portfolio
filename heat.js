// Heat-camera colour, drawn once as still, grainy backgrounds. Nothing here moves or follows the cursor.
(() => {
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 R;uniform float T,seed,px,cool;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec3 pal(float x){
  vec3 c=vec3(.085,.12,.15);
  c=mix(c,vec3(.13,.20,.42),smoothstep(.12,.30,x));
  c=mix(c,vec3(.27,.21,.66),smoothstep(.28,.42,x));
  c=mix(c,vec3(.60,.22,.58),smoothstep(.42,.54,x));
  c=mix(c,vec3(.88,.28,.36),smoothstep(.54,.66,x));
  c=mix(c,vec3(.95,.48,.32),smoothstep(.66,.79,x));
  return mix(c,vec3(.96,.74,.58),smoothstep(.80,.93,x));}
void main(){
  vec2 u=gl_FragCoord.xy/R;float a=R.x/R.y;vec2 q=vec2(u.x*a,u.y);
  // long horizontal bands of light, hottest at the top
  float s=seed*11.3,t=T*.035;
  float warp=fb(vec2(q.x*.8+t+s,u.y*2.+s))*.22;
  float b=fb(vec2(q.x*.62-t*1.4+s,(u.y+warp)*3.9+s));
  float hot=smoothstep(.15,.95,u.y+.22*sin(q.x*1.9+s*1.7));float sky=smoothstep(.24,.84,b+.10*hot)*mix(.40,1.22,hot);
  float x=.10+sky*.86;
  x+=.10*fb(q*1.6+s-t);
  x*=cool;x=x<.62?x:.62+.17*(1.-exp(-(x-.62)/.17)); // keep the sky below cream so yellow text stays readable
  vec2 c=floor(gl_FragCoord.xy/px);float fr=floor(T*9.);
  float g1=h(c+fr*17.)-.5,g2=h(c*1.7+fr*5.+31.)-.5;
  x+=g1*.17;
  vec3 col=pal(x);col+=g2*.10;col*=.93+.07*h(c.yx+fr);
  gl_FragColor=vec4(col,1.);}`;
const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
if (!gl) return;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = k => gl.getUniformLocation(P, k);
const paint = (w, h, t, seed, px, cool) => { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U('R'), w, h); gl.uniform1f(U('T'), t); gl.uniform1f(U('seed'), seed); gl.uniform1f(U('px'), px); gl.uniform1f(U('cool'), cool); gl.drawArrays(gl.TRIANGLES, 0, 3) };

// folders and section backgrounds
[2.2, 5.1, 7.4, 9.3, 3.6].forEach((seed, i) => { const page = i === 4; paint(page ? 1600 : 900, page ? 1067 : 600, 20 + i * 9, seed, page ? 1 : 1.5, page ? .62 : 1); document.documentElement.style.setProperty('--heat' + (i + 1), `url(${cv.toDataURL('image/jpeg', page ? .72 : .82)})`) });

// first and last screens, drawn at their own size
document.querySelectorAll('canvas[data-heat]').forEach(c => {
  const host = c.parentElement, first = c.dataset.heat === 'open', x = c.getContext('2d'); let w0 = 0, h0 = 0;
  const size = () => { const W = host.clientWidth, H = host.clientHeight; if (!W || W === w0 && Math.abs(H - h0) < 90) return; w0 = W; h0 = H; // ignore a phone's address bar sliding away
    const s = Math.min(1.25, devicePixelRatio, 1900 / W); paint(Math.round(W * s), Math.round(H * s), first ? 5 : 4, first ? 1 : 6.2, Math.max(1, s * 1.15), first ? .8 : .64); c.width = cv.width; c.height = cv.height; x.drawImage(cv, 0, 0) };
  new ResizeObserver(size).observe(host); size();
});
})();
