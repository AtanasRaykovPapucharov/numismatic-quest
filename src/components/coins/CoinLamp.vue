<script setup>
/**
 * Raking-light viewer. A normal map of the relief is lit in WebGL by a lamp that follows the pointer
 * (or the arrow keys), the way a numismatist tilts a coin to read a worn legend.
 * Falls back to the pre-lit image when WebGL is missing.
 */
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { symOutlinedFlip, symOutlinedLightbulb } from '@quasar/extras/material-symbols-outlined'
import CoinFace from './CoinFace.vue'
import { COIN_BY_ID } from '@/data/coins'
import { asset, useText } from '@/composables/useText'
import { useAppStore } from '@/stores/app'

const props = defineProps({ id: { type: String, required: true }, startSide: { type: String, default: 'obv' }, controls: { type: Boolean, default: true } })
const { t, coin } = useText()
const app = useAppStore()
const side = ref(props.startSide); const canvas = ref(null); const ready = ref(false); const turning = ref(false); const broken = ref(false)
const METAL = { silver: [[1.06, 1.04, 1.0], [0.115, 0.11, 0.12], 0.17], gold: [[1.0, 0.77, 0.36], [0.30, 0.15, 0.035], 0.05], electrum: [[0.97, 0.85, 0.55], [0.24, 0.17, 0.07], 0.12], bronze: [[0.62, 0.50, 0.30], [0.105, 0.115, 0.075], 0.55], copper: [[0.80, 0.50, 0.33], [0.15, 0.07, 0.045], 0.32], nickel: [[0.84, 0.83, 0.80], [0.13, 0.125, 0.12], 0.08], bimetal: [[0.84, 0.83, 0.80], [0.13, 0.125, 0.12], 0.05] }
const BI = { 'bg-1-lev-2002': [0.33, 1], 'bg-euro-2026': [0.34, -1] }
const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;varying vec2 u;uniform sampler2D nm,fc;uniform vec2 lamp;uniform vec3 m,tn;uniform float pat;uniform vec2 bi;
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
void main(){float al=texture2D(fc,u).a;if(al<.01){gl_FragColor=vec4(0.);return;}
vec4 t=texture2D(nm,u);vec2 n=(t.xy-.5)*2.;float nz=sqrt(max(1.-dot(n,n),.02));float cav=1.-t.z;vec2 g=u-.5;
vec3 r=vec3(2.*nz*n.x+g.x*.42,2.*nz*n.y+g.y*.42,2.*nz*nz-1.);
float e=.07+.2*ss(-.4,1.,r.z)+.08*ss(0.,-1.,r.y);float d=distance(r.xy,lamp);e+=1.85*exp(-pow(d/.33,2.))+.6*exp(-pow(d/.74,2.));
e+=.34*exp(-pow((r.x-.72)/.16,2.))*ss(-.9,-.1,r.y)*ss(.9,.1,r.y);
vec3 M=m;if(bi.x>0.){float q=ss(bi.x-.003,bi.x+.003,length(g));if(bi.y>0.)q=1.-q;M=mix(m,vec3(.96,.77,.414),q);}
vec3 L=normalize(vec3(lamp*1.25,.72));float df=clamp(dot(vec3(n,nz),L),0.,1.);float p=clamp(pat+cav*1.5,0.,.95);
vec3 c=M*e*(1.-p)+tn*(.55+1.5*df)*p+M*.12*df;c=c/(1.+.32*c);c=pow(clamp(c,0.,1.),vec3(1./1.52));gl_FragColor=vec4(c*al,al);}`
let gl, prog, loc = {}, texN, texF, raf = 0, dead = false, token = 0
const lamp = { x: -0.42, y: -0.58, tx: -0.42, ty: -0.58 }

const label = computed(() => `${coin(props.id).name}. ${t(`coin.${side.value}`)}. ${t('coin.lampHint')}`)
function compile (type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
function init () {
  gl = canvas.value.getContext('webgl', { premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('no webgl')
  prog = gl.createProgram(); gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  for (const k of ['nm', 'fc', 'lamp', 'm', 'tn', 'pat', 'bi']) loc[k] = gl.getUniformLocation(prog, k)
  texN = gl.createTexture(); texF = gl.createTexture()
}
const loadImg = (src) => new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = src })
function bind (unit, tex, img) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
}
async function load () {
  if (broken.value) return
  const my = ++token
  try {
    const [n, f] = await Promise.all([loadImg(asset(`coins/${props.id}-${side.value}-n.jpg`)), loadImg(asset(`coins/${props.id}-${side.value}.webp`))])
    if (dead || my !== token) return
    bind(0, texN, n); bind(1, texF, f)
    const [m, tn, pat] = METAL[COIN_BY_ID[props.id].metal]
    gl.uniform1i(loc.nm, 0); gl.uniform1i(loc.fc, 1); gl.uniform3fv(loc.m, m); gl.uniform3fv(loc.tn, tn); gl.uniform1f(loc.pat, pat); gl.uniform2fv(loc.bi, BI[props.id] || [0, 0])
    ready.value = true; draw()
  } catch { if (!dead) broken.value = true }
}
function draw () { gl.viewport(0, 0, canvas.value.width, canvas.value.height); gl.uniform2f(loc.lamp, lamp.x, lamp.y); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
function tick () {
  raf = 0; if (dead || !ready.value) return
  lamp.x += (lamp.tx - lamp.x) * 0.2; lamp.y += (lamp.ty - lamp.y) * 0.2; draw()
  if (Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > 0.002) raf = requestAnimationFrame(tick)
}
const poke = () => { if (!raf) raf = requestAnimationFrame(tick) }
function move (e) { const b = canvas.value.getBoundingClientRect(); aim(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1) }
function aim (x, y) { const q = Math.max(1, Math.hypot(x, y) / 0.98); lamp.tx = (x / q) * 0.96; lamp.ty = (y / q) * 0.96; app.lampUsed = true; poke() }
function key (e) {
  const d = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.16], ArrowDown: [0, 0.16] }[e.key]
  if (d) { e.preventDefault(); aim(lamp.tx + d[0], lamp.ty + d[1]) } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip() }
}
function flip () { if (turning.value) return; turning.value = true; setTimeout(() => { side.value = side.value === 'obv' ? 'rev' : 'obv' }, 190); setTimeout(() => { turning.value = false }, 400) }
watch(() => [props.id, side.value], load)
watch(() => props.startSide, (s) => { side.value = s })
onMounted(() => { try { init(); load() } catch { broken.value = true } })
onBeforeUnmount(() => { dead = true; cancelAnimationFrame(raf); gl?.getExtension('WEBGL_lose_context')?.loseContext() })
defineExpose({ flip, side })
</script>
<template>
  <div class="lamp">
    <div class="stage" :class="{ turning }">
      <CoinFace v-if="broken || !ready" :id="id" :side="side" />
      <canvas v-show="ready && !broken" ref="canvas" width="840" height="840" tabindex="0" role="img" :aria-label="label" @pointermove="move" @pointerdown="move" @keydown="key" />
    </div>
    <div v-if="controls" class="bar">
      <button type="button" class="btn ghost small" @click="flip"><q-icon :name="symOutlinedFlip" size="20px" />{{ t(side === 'obv' ? 'coin.showRev' : 'coin.showObv') }}</button>
      <span v-if="!broken" class="hint"><q-icon :name="symOutlinedLightbulb" size="19px" />{{ t('coin.lampHint') }}</span>
    </div>
  </div>
</template>
<style scoped>
.stage { position: relative; aspect-ratio: 1; transition: transform .19s ease-in; }
.stage.turning { transform: scaleX(.02); }
canvas { width: 100%; height: 100%; display: block; touch-action: pan-y; cursor: crosshair; filter: var(--coin-shadow); border-radius: 50%; }
.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 18px; margin-top: 16px; }
.hint { display: inline-flex; gap: 7px; align-items: center; font-size: 15px; opacity: .8; }
</style>
