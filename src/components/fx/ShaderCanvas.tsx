/**
 * ShaderCanvas —— 极简全屏片元着色器画布。
 * 思路参考 react-bits（MIT）中的 Aurora / Iridescence / LightRays 等 WebGL 组件，
 * 这里用原生 WebGL 重写，去掉对 ogl / three 的依赖，体积更小、行为可控。
 */
import { useEffect, useRef, type CSSProperties } from 'react'

export type ShaderUniforms = Record<string, number>

type Props = {
  fragment: string
  uniforms?: ShaderUniforms
  className?: string
  style?: CSSProperties
  /** 鼠标是否驱动 uMouse */
  interactive?: boolean
  /** 最大设备像素比，默认 1.5，避免 4K 屏上烧显卡 */
  maxDpr?: number
}

const VERTEX = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('[ShaderCanvas] 着色器编译失败：', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function ShaderCanvas({
  fragment,
  uniforms = {},
  className,
  style,
  interactive = true,
  maxDpr = 1.5,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const uniformsRef = useRef(uniforms)
  uniformsRef.current = uniforms

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = (canvas.getContext('webgl', { antialias: false, alpha: true }) ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment)
    if (!vs || !fs) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[ShaderCanvas] 着色器链接失败：', gl.getProgramInfoLog(program))
      return
    }
    gl.useProgram(program)

    // 一个覆盖全屏的大三角形
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPosition = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(aPosition)
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0)

    const loc = {
      time: gl.getUniformLocation(program, 'uTime'),
      resolution: gl.getUniformLocation(program, 'uResolution'),
      mouse: gl.getUniformLocation(program, 'uMouse'),
    }
    const extraLoc = new Map<string, WebGLUniformLocation | null>()
    for (const key of Object.keys(uniformsRef.current)) {
      extraLoc.set(key, gl.getUniformLocation(program, key))
    }

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      mouse.tx = (e.clientX - rect.left) / rect.width
      mouse.ty = 1 - (e.clientY - rect.top) / rect.height
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    let visible = true
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(canvas)

    if (interactive) window.addEventListener('pointermove', onPointerMove, { passive: true })

    let raf = 0
    let last = performance.now()
    let time = 0

    const render = (now: number) => {
      raf = requestAnimationFrame(render)
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      if (!visible || document.hidden) return
      time += dt

      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06

      gl.uniform1f(loc.time, time)
      gl.uniform2f(loc.resolution, canvas.width, canvas.height)
      gl.uniform2f(loc.mouse, mouse.x, mouse.y)
      for (const [key, value] of Object.entries(uniformsRef.current)) {
        const l = extraLoc.get(key)
        if (l) gl.uniform1f(l, value)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      io.disconnect()
      if (interactive) window.removeEventListener('pointermove', onPointerMove)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [fragment, interactive, maxDpr])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
      aria-hidden
    />
  )
}
