"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`

// Domain-warped fbm, thresholded through an 8×8 Bayer matrix. Rendered at 1/PIXEL resolution and upscaled crisp.
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform vec3 uInk;
uniform float uAlpha;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bayer4(vec2 a){return bayer2(.5*a)*.25+bayer2(a);}
float bayer8(vec2 a){return bayer4(.5*a)*.25+bayer2(a);}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float aspect=uRes.x/uRes.y;
  vec2 p=vec2(uv.x*aspect,uv.y);
  float t=uTime*.045;
  vec2 q=vec2(fbm(p*1.3+vec2(0.,t)),fbm(p*1.3+vec2(5.2,-t)));
  float n=fbm(p*1.7+q*1.7+vec2(t*.7,0.));
  float mask=smoothstep(.2,1.1,uv.x*.7+(1.-uv.y)*.55);
  vec2 m=vec2(uMouse.x*aspect,uMouse.y);
  float d=distance(p,m);
  float lift=uMouseOn*.55*exp(-d*d*7.);
  float v=clamp((n-.36)*2.1*mask+lift,0.,1.);
  float on=step(bayer8(mod(gl_FragCoord.xy,8.))+.001,v);
  gl_FragColor=vec4(uInk,on*uAlpha);
}`

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "")
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h.slice(0, 6)
  const n = parseInt(full || "ffffff", 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function DitherField({
  className,
  pixel = 3,
}: {
  className?: string
  pixel?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
      alpha: true,
      powerPreference: "low-power",
    })
    if (!gl || gl.isContextLost()) return

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    )
    const loc = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    const u = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = u("uRes"),
      uTime = u("uTime"),
      uMouse = u("uMouse"),
      uMouseOn = u("uMouseOn"),
      uInk = u("uInk"),
      uAlpha = u("uAlpha")

    const readTheme = () => {
      const cs = getComputedStyle(document.documentElement)
      const dark = document.documentElement.classList.contains("dark")
      gl.uniform3fv(
        uInk,
        hexToRgb(cs.getPropertyValue("--dither-ink") || "#d4ff3f")
      )
      gl.uniform1f(uAlpha, dark ? 0.62 : 0.5)
    }
    readTheme()
    const mo = new MutationObserver(readTheme)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.ceil(r.width / pixel))
      canvas.height = Math.max(1, Math.ceil(r.height / pixel))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const mouse = { x: 0.7, y: 0.4, tx: 0.7, ty: 0.4, on: 0, ton: 0 }
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.tx = (e.clientX - r.left) / r.width
      mouse.ty = 1 - (e.clientY - r.top) / r.height
      mouse.ton =
        mouse.tx >= 0 && mouse.tx <= 1 && mouse.ty >= 0 && mouse.ty <= 1 ? 1 : 0
    }
    window.addEventListener("pointermove", onMove, { passive: true })

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    let visible = true
    let raf = 0
    const t0 = performance.now()
    let last = 0
    const frame = (now: number) => {
      // The field drifts slowly: 30 frames a second is plenty and halves the GPU work.
      if (now - last < 32 && !reduced && visible) {
        raf = requestAnimationFrame(frame)
        return
      }
      last = now
      mouse.x += (mouse.tx - mouse.x) * 0.12
      mouse.y += (mouse.ty - mouse.y) * 0.12
      mouse.on += (mouse.ton - mouse.on) * 0.08
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uTime, (now - t0) / 1000 + 12)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uMouseOn, mouse.on)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!reduced && visible) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const io = new IntersectionObserver(([e]) => {
      const was = visible
      visible = e.isIntersecting && !document.hidden
      if (visible && !was && !reduced) raf = requestAnimationFrame(frame)
    })
    io.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener("pointermove", onMove)
      // No loseContext(): StrictMode re-runs this effect on the same canvas and getContext() would hand back a dead context.
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [pixel])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none size-full [image-rendering:pixelated]",
        className
      )}
    />
  )
}
