import { useEffect, useRef } from 'react';

// Hero sculpture: a stone T-account lit from the side. The blocks left and right of the stem are
// debits and credits, and both sides add up to the same length. The light follows the pointer.
const vertex = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const fragment = `
precision highp float;
uniform vec2 size, light, shift; uniform float zoom;
float box(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.015; }
float map(vec3 p){
  float d=min(box(p-vec3(0.,1.5,0.),vec3(2.35,.17,.6)),box(p-vec3(0.,-1.2,0.),vec3(.15,2.6,.6)));
  vec3 w=(p.x<0.?vec3(.82,.42,.6):vec3(.5,.76,.58));
  p.x=abs(p.x);
  d=min(d,box(p-vec3(.26+w.x,.82,0.),vec3(w.x,.17,.42)));
  d=min(d,box(p-vec3(.26+w.y,.2,0.),vec3(w.y,.17,.42)));
  return min(d,box(p-vec3(.26+w.z,-.42,0.),vec3(w.z,.17,.42)));
}
float hash(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*size)/size.y-shift;
  vec3 eye=vec3(-3.1+light.x*.35,-1.3+light.y*.2,5.3), f=normalize(vec3(0.,.25,0.)-eye);
  vec3 r=normalize(cross(f,vec3(0.,1.,0.))), u=cross(r,f), ray=normalize(uv.x*r+uv.y*u+zoom*f);
  float t=2.6, near=1.; bool hit=false;
  for(int i=0;i<56;i++){ float d=map(eye+ray*t); near=min(near,d/t); if(d<.0015*t){hit=true;break;} t+=d; if(t>11.)break; }
  if(!hit){ gl_FragColor=vec4(0.); return; }
  vec3 p=eye+ray*t; vec2 e=vec2(.002,0.);
  vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
  float grain=noise(p*7.)*.55+noise(p*23.)*.3+noise(p*61.)*.15;
  vec3 l=normalize(vec3(-.75+light.x*.9,.85+light.y*.7,.55));
  float shade=1., s=.05;
  for(int i=0;i<14;i++){ float d=map(p+n*.01+l*s); shade=min(shade,9.*d/s); s+=clamp(d,.04,.35); if(shade<.01)break; }
  shade=clamp(shade,0.,1.);
  float key=max(dot(n,l),0.)*shade;
  float warm=max(dot(n,normalize(vec3(.8,-.35,.5))),0.);
  float open=clamp(map(p+n*.22)/.22,.25,1.);
  vec3 stone=mix(vec3(.62),vec3(1.05),grain);
  vec3 c=stone*(vec3(.60,.84,.88)*key*.8+vec3(.03,.13,.145)*open*.9+vec3(.59,.28,.20)*warm*.2*open);
  float fade=smoothstep(-2.9,-.1,p.y);
  gl_FragColor=vec4(pow(c,vec3(.85))*fade,fade);
}`;

export default function Monolith({ ready }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    // Let the graphics card prepare the drawing in the background instead of freezing the page.
    const background = gl.getExtension('KHR_parallel_shader_compile');
    let stop, wait;
    const begin = () => {
      if (background && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR)) wait = setTimeout(begin, 50);
      else if (gl.getProgramParameter(program, gl.LINK_STATUS)) stop = run(gl, program, canvas, ready);
    };
    begin();
    return () => { clearTimeout(wait); stop?.(); };
  }, []);
  return <canvas ref={ref} className="monolith" aria-hidden="true" />;
}

function run(gl, program, canvas, ready) {
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['size', 'light', 'shift', 'zoom'].map((k) => [k, gl.getUniformLocation(program, k)]));

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, visible = true, began = 0, last = 0, budget = 420000, slow = 0, tired = false;
  const light = { x: 0, y: 0, tx: 0, ty: 0 };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const scale = Math.min(window.devicePixelRatio || 1, Math.sqrt(budget / (w * h || 1)));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    const wide = w > 900;
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform2f(at.shift, (w / h) * (wide ? 0.235 : 0.04), wide ? 0.12 : 0.2);
    gl.uniform1f(at.zoom, wide ? 1.45 : Math.min(1.15, (w / h) * 1.75));
  };
  const draw = (now) => {
    const seconds = (now - began) / 1000;
    const drift = Math.sin(seconds * 0.35);
    gl.uniform2f(at.light, light.x + (still.matches ? 0 : drift * 0.22), light.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!canvas.classList.contains('lit')) { canvas.classList.add('lit'); ready(); }
  };
  const loop = (now) => {
    began ||= now;
    frame = 0;
    if (still.matches) return draw(now);
    if (now - last > 30) {
      // On a slow device, draw fewer pixels.
      slow = last && now - last > 60 && now - last < 400 ? slow + 1 : 0;
      if (slow > 6) {
        if (budget > 90000) { budget *= 0.6; slow = 0; resize(); }
        else tired = true; // still slow: keep the last picture and stop moving
      }
      last = now;
      light.x += (light.tx - light.x) * 0.07;
      light.y += (light.ty - light.y) * 0.07;
      draw(now);
    }
    if (visible && !tired) frame = requestAnimationFrame(loop);
  };
  const start = () => { if (!frame) { last = 0; frame = requestAnimationFrame(loop); } };
  const move = (e) => {
    light.tx = (e.clientX / window.innerWidth) * 2 - 1;
    light.ty = 1 - (e.clientY / window.innerHeight) * 2;
  };
  const sized = new ResizeObserver(() => { resize(); start(); });
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
  sized.observe(canvas);
  seen.observe(canvas);
  still.addEventListener('change', start);
  window.addEventListener('pointermove', move, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    visible = false;
    sized.disconnect();
    seen.disconnect();
    still.removeEventListener('change', start);
    window.removeEventListener('pointermove', move);
  };
}
