'use client'

/**
 * The hero's living background: domain-warped noise drawn on the GPU, like ink
 * moving in deep water. Ultramarine and violet with a thin thread of lime,
 * pulled gently toward the pointer, with film grain on top. Plain WebGL, one
 * fragment shader. Without WebGL the CSS gradient behind it shows; with
 * reduced motion it draws one still frame.
 */
import { useEffect, useRef } from 'react'

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`

const FRAG = `precision highp float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float dark;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<6;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r.xy;vec2 p=(gl_FragCoord.xy-.5*r.xy)/r.y;
  vec2 mp=(m-.5*r.xy)/r.y;float md=exp(-3.*length(p-mp));
  float T=t*.045;
  vec2 q=vec2(fbm(p*.9+vec2(0.,T)),fbm(p*.9+vec2(5.2,1.3)-T));
  vec2 w=vec2(fbm(p*.9+2.2*q+vec2(1.7,9.2)+.15*T+md*.5),fbm(p*.9+2.2*q+vec2(8.3,2.8)-.12*T));
  float f=fbm(p*.9+2.4*w);
  vec3 deep=mix(vec3(.027,.024,.09),vec3(.10,.07,.42),dark);
  vec3 blue=vec3(.20,.14,.96);vec3 violet=vec3(.48,.22,.98);vec3 lime=vec3(.84,1.,.25);
  vec3 c=mix(deep,blue,smoothstep(.2,.8,f));
  c=mix(c,violet,smoothstep(.55,1.05,length(q))*.35);
  float vein=smoothstep(.02,0.,abs(f-.6))*smoothstep(.55,1.,length(w));
  c=mix(c,lime*.9,vein*.18);
  c+=vec3(.25,.2,.9)*md*.18;
  c*=.78+.35*smoothstep(1.2,.0,length(p-vec2(.35,.0)));
  c+=(h(gl_FragCoord.xy+fract(t))-.5)*.06;
  gl_FragColor=vec4(c,1.);
}`

export function Ink() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false })
    if (!gl) return
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'), uM = gl.getUniformLocation(prog, 'm'), uD = gl.getUniformLocation(prog, 'dark')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Render at reduced resolution: the field is soft, and phones thank us.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6
    let W = 0, H = 0, raf = 0, visible = true
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const resize = () => {
      W = Math.max(1, Math.floor(cv.clientWidth * scale)); H = Math.max(1, Math.floor(cv.clientHeight * scale))
      cv.width = W; cv.height = H; gl.viewport(0, 0, W, H)
      mouse.x = mouse.tx = W * 0.7; mouse.y = mouse.ty = H * 0.5
      if (reduced) frame(40000)
    }
    const frame = (t: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.04; mouse.y += (mouse.ty - mouse.y) * 0.04
      gl.uniform2f(uR, W, H); gl.uniform1f(uT, t / 1000); gl.uniform2f(uM, mouse.x, mouse.y)
      gl.uniform1f(uD, document.documentElement.dataset.theme === 'dark' ? 0 : 1)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const loop = (t: number) => { if (!visible) return; frame(t); raf = requestAnimationFrame(loop) }
    const ro = new ResizeObserver(resize); ro.observe(cv); resize()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduced) raf = requestAnimationFrame(loop) })
    io.observe(cv)
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) * scale; mouse.ty = (r.bottom - e.clientY) * scale }
    window.addEventListener('pointermove', onMove, { passive: true })
    cv.dataset.ready = 'true'
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove) }
  }, [])
  return <canvas ref={ref} className="ink" aria-hidden="true" />
}
