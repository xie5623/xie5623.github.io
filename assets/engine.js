// Pivots, projected widths and radii are in the Blender scene's local units.
const engines = {
  fan: {
    title:'涡扇发动机', code:'01 / TURBOFAN', center:3.19, scale:9.13,
    overview:'双转子涡扇', note:'风扇后的气流分为两路。外涵气流绕过核心机，内涵气流经压缩、燃烧和膨胀后排出。',
    parts:[
      [.54,3.17,2.02,'进气道与机匣','前缘引导来流，机匣环绕风扇叶尖。展开时先把环形机匣与风扇转子分离。'],
      [.01,2,1.81,'风扇转子','低压涡轮通过内轴带动风扇。风扇对空气做功，外涵气流贡献了高涵道比涡扇的大部分推力。'],
      [1.36,1.98,1.11,'低压压气机','进入核心机的空气先经过低压压气机。它与风扇同属低压转子，为后面的高压级增压。'],
      [2.657,2.05,.94,'高压压气机','多级转子和静子交替排列，逐级提高气流总压。它由高压涡轮通过外轴驱动。'],
      [4.05,1.73,.98,'环形燃烧室','压缩后的空气与燃油混合燃烧，燃气温度升高。环形火焰筒沿周向布置。'],
      [4.85,1.17,.86,'高压涡轮','燃气首先经过高压涡轮，膨胀做功。高压涡轮与高压压气机组成高压转子。'],
      [5.62,1.78,1.06,'低压涡轮','继续从燃气中提取功率，通过穿过高压转子的内轴驱动前方的风扇和低压压气机。'],
      [6.72,1.93,1.14,'核心喷管','内涵燃气在喷管中继续膨胀并加速排出。在这里的分排构型里，外涵气流从另一条通道排出。']
    ]
  },
  jet: {
    title:'涡喷发动机', code:'02 / TURBOJET', center:3.59, scale:9.56,
    overview:'单转子涡喷', note:'主气流沿一条通道穿过核心机。涡轮带动压气机，燃气在尾喷管内加速后向后喷出。',
    parts:[
      [.282,2.23,1.47,'进气道','把来流导入压气机，尽量减小总压损失和进口畸变。涡喷没有独立的风扇外涵通道。'],
      [1.951,3.82,1.31,'轴流压气机','转子叶片向气流输入机械功，静子叶片扩压并调整流向。沿轴向排列的多级叶片逐步提高压力。'],
      [3.781,1.47,1.1,'扩压器','压气机出口的气流在进入燃烧室前减速，部分动能转化为静压，有助于稳定燃烧。'],
      [4.792,2.1,1.13,'环形燃烧室','燃油与压缩空气混合并持续燃烧，产生高温燃气，为涡轮和喷管提供能量。'],
      [5.876,1.55,1.1,'涡轮','燃气在涡轮内膨胀做功。这个单转子构型通过同一根轴把功率传给前方的压气机。'],
      [7.213,2.57,1.19,'尾喷管','把涡轮后燃气的部分热能转化为定向动能，形成高速射流并产生推力。']
    ]
  }
}
const lab = one('#lab'), split = one('#split'), motion = one('#motion')
const rotors = {}, library = {}
const imageSuffix=compactHome?'-small.webp?v=a8060b8':'.webp'
let kind = 'fan', stopped = compactHome || reduced.matches, visible = false, heroTimer
const buttons = all('[data-engine]')

// Cut out the intake in the canvas itself. The sprite corners contain other parts of the casing.
function intakeMask(id,w,h) {
  const mask=document.createElement('canvas')
  mask.width=w; mask.height=h
  const pen=mask.getContext('2d')
  if(!pen)return null
  const radius=w*(id==='fan'?.49:.38)
  pen.translate(radius,h/2)
  pen.scale(radius,h/2)
  const fade=pen.createRadialGradient(0,0,id==='fan'?.975:.96,0,0,1)
  fade.addColorStop(0,'black')
  fade.addColorStop(1,'transparent')
  pen.fillStyle=fade
  pen.fillRect(-1,-1,2,2)
  return mask
}

function play() {
  cancelAnimationFrame(heroTimer)
  const idle = stopped || !visible || document.hidden || lab.open
  one('.sky').classList.toggle('still',idle)
  motion.title = stopped ? '播放动画' : '暂停动画'
  motion.setAttribute('aria-label',motion.title)
  motion.querySelector('path').setAttribute('d',stopped?'M7 5v14l11-7Z':'M8 5v14M16 5v14')
  if (idle) return
  if (!rotors[kind]) {
    const strip = rotors[kind] = new Image()
    strip.src = (kind === 'fan' ? 'assets/rotor' : 'assets/jet/spin')+imageSuffix
  }
  const sheet = rotors[kind]
  if (!sheet.complete) { sheet.onload=sheet.onerror=play; return }
  const c=one('#'+kind+' canvas'), ctx=c.getContext('2d')
  const w=sheet.naturalWidth/6, h=sheet.naturalHeight/4
  const mask=ctx && w && h && intakeMask(kind,w,h)
  if (!mask) {
    delete rotors[kind]
    stopped=true
    play()
    motion.title='动画未载入，点击重试'
    motion.setAttribute('aria-label',motion.title)
    return
  }
  if(c.width!==w || c.height!==h){c.width=w;c.height=h}
  let lastFrame=-1
  function spin(time) {
    const frame=Math.floor(time*(compactHome?24:60)/1000)%24
    if(frame!==lastFrame){
      ctx.globalCompositeOperation='copy'
      ctx.drawImage(mask,0,0)
      ctx.globalCompositeOperation='source-in'
      ctx.drawImage(sheet,frame%6*w,Math.floor(frame/6)*h,w,h,0,0,w,h)
      lastFrame=frame
    }
    heroTimer=requestAnimationFrame(spin)
  }
  heroTimer=requestAnimationFrame(spin)
}
motion.onclick = () => {
  stopped = !stopped
  document.documentElement.classList.toggle('motion-enabled',!stopped && reduced.matches)
  play()
}
reduced.addEventListener('change',()=>{
  document.documentElement.classList.remove('motion-enabled')
  stopped=compactHome || reduced.matches
  play()
})
new IntersectionObserver(([e])=>{visible=e.isIntersecting; play()}).observe(one('.sky'))
document.addEventListener('visibilitychange',play)
play()

function changeEngine(next) {
  kind = next
  const image=one('#'+kind+' img')
  if(!image.src && image.dataset.src)image.src=image.dataset.src+imageSuffix
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.engine===kind))
  all('.powerplant').forEach(el=>el.classList.toggle('active',el.id===kind))
  for (const el of [display,lab]) el.classList.toggle('jet',kind==='jet')
  display.setAttribute('aria-label',engines[kind].title+'交互示意图')
  one('.figure-note span').textContent = 'FIG. '+engines[kind].code.slice(0,2)
  one('.figure-note b').textContent = engines[kind].title
  play()
}

// Native playback avoids copying, decoding and enlarging an atlas every frame.
// Seconds 0–1.8 turn towards the side. Seconds 1.8–3.6 retrace that path.
const orbitLayer = one('#orbit-layer')
const poster = one('#orbit-still')
const turnTime = 1.8
const TURN_END = .25
function movieFor(id) {
  if(compactHome || reduced.matches)return null
  const v=document.createElement('video')
  v.muted=true
  v.playsInline=true
  v.preload='auto'
  v.disablePictureInPicture=true
  const codec='avc1.640033'
  if (!v.canPlayType('video/mp4; codecs="'+codec+'"')) return Promise.resolve(null)
  return new Promise(resolve=>{
    function finish(movie){
      clearTimeout(timeout)
      v.onerror=v.onprogress=v.onloadeddata=v.oncanplaythrough=null
      if(!movie){v.removeAttribute('src');v.load()}
      resolve(movie)
    }
    // Keep the exploded view accessible if a browser defers video preloading.
    const timeout=setTimeout(()=>finish(null),12000)
    // Buffer the forward turn before starting the synchronized timeline.
    const ready=()=>{
      if(v.readyState<2)return
      const end=v.buffered.length?v.buffered.end(0):0
      if(v.readyState===4 || end>=turnTime){
        finish(v)
      }else if(pending && kind===id && lab.open){
        describe(scene.overview,'正在载入高清视角 · '+Math.round(100*end/turnTime)+'%')
      }
    }
    v.onprogress=v.onloadeddata=v.oncanplaythrough=ready
    v.onerror=()=>finish(null)
    v.src='assets/'+id+'/smooth.mp4'
  })
}
function atlas(id) {
  if (!library[id]) {
    const load = name => {
      const image = new Image()
      image.src = 'assets/'+id+'/'+name+imageSuffix
      return image.decode().then(()=>image)
    }
    library[id] = Promise.all([
      movieFor(id),load('profile'),load('reveal'),
      Promise.all(engines[id].parts.map((_,i)=>load('part'+i)))
    ]).then(([movie,profile,reveal,parts])=>({movie,profile,reveal,parts})).catch(error=>{
      delete library[id]
      throw error
    })
  }
  return library[id]
}
const surface = one('#diagram'), ctx = surface.getContext('2d')
const theatre = one('.theatre'), area = one('#area'), picks = one('#picks')
const track = one('#track'), run = one('#run'), reverse = one('#reverse'), air = one('#air')
const smooth = (a,b,t) => {
  const q = Math.min(1,Math.max(0,(t-a)/(b-a)))
  return q*q*(3-2*q)
}
const mix = (a,b,t) => a+(b-a)*t
const pi = Math.PI
const DURATION = 7200
let scene, assets, markers, geometry, request, last, version=0
let progress=0, entrance=0, direction=1, closing=false, switching=false
let focusPart=-1, flowing=false, flowTime=0, phase='', pending=false
let replaying=false, pausedDirection=1

function measure() {
  const w=lab.clientWidth, h=lab.clientHeight
  const ratio=Math.min(devicePixelRatio,compactHome?1.25:2,2600/Math.max(w,h))
  surface.width = Math.round(w*ratio)
  surface.height = Math.round(h*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  const box=area.getBoundingClientRect(), origin=display.getBoundingClientRect()
  const tall=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)').matches
  const length=tall?box.height:box.width, cross=tall?box.width:box.height
  geometry={
    w,h,tall,length,cross,angle:tall?pi/2:0,
    cx:box.left+box.width/2,cy:box.top+box.height/2,
    sx:origin.left+origin.width/2,sy:origin.top+origin.height*.08+origin.width*11/36,sw:origin.width,
    hero:Math.min(w*.87,box.height*1.65),side:Math.min(length*.925,cross*1.66)
  }
}
function describe(title,text) {
  one('#subject').textContent=title
  one('#explanation').textContent=text
}
function overview() {
  describe(scene.overview,scene.note)
}
function controls() {
  const playing=direction!==0 || flowing
  const replay=progress>=1 && !playing
  const label=playing?'暂停演示':replay?'重新播放':'继续拆解'
  run.setAttribute('aria-label',label)
  run.title=label
  run.querySelector('path').setAttribute('d', playing?'M8 5v14M16 5v14':replay?'M4 10a8 8 0 1 1 2 8M4 4v6h6':'M7 5v14l11-7Z')
  air.setAttribute('aria-pressed',flowing)
  reverse.disabled=pending || (progress===0 && !direction)
  track.disabled=run.disabled=air.disabled=pending
}
function select(index) {
  focusPart=index
  markers.forEach((m,i)=>m.setAttribute('aria-pressed',i===index))
  if(index<0) overview()
  else {
    const part=scene.parts[index]
    describe(String(index+1).padStart(2,'0')+'  /  '+part[3],part[4])
  }
  wake()
}
function resetLayers() {
  if (flowing || focusPart>=0) {
    flowing=false
    select(-1)
  }
}
async function prepare(id) {
  const ticket=++version
  scene=engines[id]
  progress=0; direction=1; focusPart=-1; flowing=false; phase=''
  replaying=false; pausedDirection=1
  assets?.movie?.pause()
  orbitLayer.querySelector('video')?.remove()
  const image=one('#'+id+' img')
  poster.src=image.currentSrc || image.src
  poster.hidden=false
  poster.style.opacity=1
  assets=null; pending=true
  one('#lab-name').textContent=scene.title
  one('#series').textContent=scene.code
  describe(scene.overview,'正在载入部件…')
  scene.parts.forEach(part=>{part.light=part.zoom=1})
  markers=scene.parts.map((part,i)=>{
    const button=document.createElement('button')
    button.className='marker'
    button.hidden=true
    button.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small>'+part[3]
    button.setAttribute('aria-pressed','false')
    button.onclick=()=>select(focusPart===i?-1:i)
    return button
  })
  picks.replaceChildren(...markers)
  controls()
  wake()
  try {
    const pack=await atlas(id)
    if (ticket!==version || !lab.open) return
    assets=pack; pending=false
    if(compactHome || reduced.matches){
      progress=1
      direction=0
    }
    if(pack.movie){
      pack.movie.hidden=true
      pack.movie.currentTime=0
      orbitLayer.append(pack.movie)
    }
    overview()
    controls()
    wake()
  } catch {
    if(ticket!==version) return
    direction=0
    describe('部件未载入','请检查网络连接，关闭演示后再试一次。')
    controls()
  }
}

function speedMs() {
  return closing?1150:switching||replaying?1400:direction<0?4650:DURATION
}
function orbit(x,y,angle,width,t) {
  const video=assets?.movie
  const hidden=t>=.425
  orbitLayer.hidden=hidden
  if(hidden){
    if(video && !video.paused)video.pause()
    return
  }
  orbitLayer.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'rad) scale('+(width/2016)+') translate(-50%,-50%)'
  const moving=video && (t>0 || entrance>=.9) && t<TURN_END
  const image=one('#'+kind+' img')
  const src=t>=TURN_END || (!video && t>.125) ? assets?.profile.src : image.currentSrc || image.src
  if(src && poster.src!==src)poster.src=src
  poster.hidden=!!moving
  if(!video){
    poster.style.opacity=assets?Math.min(1,Math.abs(t-.125)*13+.12):1
    return
  }
  video.hidden=!moving
  if(!moving || t===0){
    if(moving && video.currentTime>.02)video.currentTime=0
    if(!video.paused)video.pause()
    return
  }
  const dir=closing?-1:direction
  const pos=t/TURN_END
  const target=(dir<0?2-pos:pos)*turnTime
  if(!dir){
    if(!video.paused)video.pause()
    if(Math.abs(video.currentTime-target)>.007)video.currentTime=target
    video.dataset.dir='0'
    return
  }
  if(video.dataset.dir!==String(dir) || video.paused){
    video.dataset.dir=dir
    if(Math.abs(video.currentTime-target)>.025)video.currentTime=target
    video.playbackRate=DURATION/speedMs()
    video.play().catch(error=>{
      if(error.name!=='NotAllowedError' || assets?.movie!==video)return
      video.hidden=true
      assets.movie=null
      wake()
    })
  }
}
function line(x,y,x2,y2,color,size=1) {
  ctx.beginPath()
  ctx.moveTo(x,y);ctx.lineTo(x2,y2)
  ctx.strokeStyle=color;ctx.lineWidth=size
  ctx.stroke()
}
function ruler(length,amount) {
  ctx.save()
  ctx.globalAlpha=amount
  ctx.setLineDash([6,7])
  line(-length/2,0,length/2,0,'#70b3ee88')
  ctx.setLineDash([])
  for (const s of [-1,1]) {
    const x=s*length/2
    line(x,-6,x,6,'#9ed8ff')
    line(x-6,0,x+6,0,'#9ed8ff')
  }
  ctx.restore()
}
function scan(width,t) {
  const h=width*11/18
  const x=mix(-.5,.5,t)*width
  ctx.save()
  ctx.beginPath();ctx.rect(-width/2,-h/2,width*t,h);ctx.clip()
  ctx.drawImage(assets.reveal,-width/2,-h/2,width,h)
  ctx.restore()
  if(t>0 && t<1){
    const g=ctx.createLinearGradient(x-width*.17,0,x,0)
    g.addColorStop(0,'#28caff00');g.addColorStop(1,'#4acbff55')
    ctx.fillStyle=g
    ctx.fillRect(x-width*.17,-h*.43,width*.17,h*.86)
    ctx.save()
    ctx.shadowBlur=13;ctx.shadowColor='#16c7ff'
    line(x,-h*.43,x,h*.43,'#adf6ff',2)
    ctx.restore()
  }
}

// Spread adjacent gaps in sequence. The camera pulls back as the span grows.
function poses(t) {
  const {length,cross,side}=geometry
  const gap=kind==='fan'?.58:.7
  const openWidth=scene.parts.reduce((n,p)=>n+p[1]+gap,0)-gap
  const endScale=Math.min(length*.95/openWidth,cross/5.8)

  const step=.31/(scene.parts.length-2)
  const ease=i=>smooth(.438+step*i,.666+step*i,t)
  let extra=0
  const xs=scene.parts.map(([x,width],i)=>{
    if(i){
      const prev=scene.parts[i-1]
      const separation=(width+prev[1])/2+gap
      extra+=(separation-(x-prev[0])*.8879189)*ease(i-1)
    }
    return x*.8879189-scene.center+extra
  })
  const left=xs[0]-scene.parts[0][1]/2
  const right=xs.at(-1)+scene.parts.at(-1)[1]/2
  // Fit the real span, including the unusually large first separation.
  const span=right-left
  const closedSpan=span-extra
  const scale=mix(side*closedSpan/scene.scale,endScale*openWidth,smooth(.43,.96,t))/span
  return {scale,centers:xs.map(x=>(x-(left+right)*.5*smooth(.43,.56,t))*scale)}
}

function flowPaths(centers,unit) {
  const left=-geometry.length*.50,right=-left
  const burner=centers[kind==='fan'?4:3]
  ctx.save()
  ctx.lineCap='round'
  const heat=ctx.createLinearGradient(burner-unit,0,burner+unit,0)
  heat.addColorStop(0,'#61eaff');heat.addColorStop(.58,'#ffe58c');heat.addColorStop(1,'#ff923e')
  for(const sign of [-1,1]) {
    for (let i=0;i<3;i++) {
      const y=sign*unit*(.18+.14*i)
      ctx.beginPath()
      ctx.moveTo(left,y*1.7)
      ctx.bezierCurveTo(centers[1],y*1.5,centers[2],y,burner,y)
      ctx.bezierCurveTo(burner+unit,y,centers.at(-1),y*1.35,right,y*.65)
      trail(heat,flowTime*(.085+i*.018)+i*31)
      if(kind==='fan'){
        const outer=sign*unit*(1.76+i*.16)
        ctx.beginPath();ctx.moveTo(left,y*2.2)
        ctx.bezierCurveTo(centers[1],y*2.6,centers[1],outer,centers[2],outer)
        ctx.bezierCurveTo(centers[4],outer,centers[6],outer*.74,right,outer*.66)
        trail('#48caff',flowTime*(.07+i*.007)+i*21)
      }
    }
  }
  ctx.restore()
}
function trail(color,offset) {
  ctx.strokeStyle=color
  ctx.globalAlpha=.44;ctx.lineWidth=1
  ctx.setLineDash([]);ctx.stroke()
  ctx.globalAlpha=1;ctx.lineWidth=2.25
  ctx.setLineDash([12,64]);ctx.lineDashOffset=-offset;ctx.stroke()
}
function drawParts(t) {
  const {cross,tall,cx,cy,length}=geometry
  const {centers,scale}=poses(t)
  const alpha=smooth(.426,.5,t)
  ctx.save()
  ruler(length,alpha*.72)
  for(let i=scene.parts.length-1;i>=0;i--){
    const part=scene.parts[i]
    part.zoom=mix(part.zoom||1,focusPart===i?1.27:1,.16)
    part.light=mix(part.light||1,focusPart===-1||focusPart===i?1:.39,.17)
    const size=scale*4.24*part.zoom
    ctx.globalAlpha=alpha*part.light
    ctx.drawImage(assets.parts[i],centers[i]-size/2,-size/2,size,size)
  }
  ctx.globalAlpha=1
  if(flowing) flowPaths(centers,scale)
  for(let i=0;i<markers.length;i++){
    const marker=markers[i]
    const reveal=smooth(.60+.295*i/(markers.length-1),.70+.295*i/(markers.length-1),t)
    marker.hidden=reveal===0
    if(!reveal)continue
    const x=centers[i],side=i%2===0?-1:1
    const y=side*scene.parts[i][2]*scale*scene.parts[i].zoom*.9
    const distance=Math.max(35,Math.min(cross/2-(tall?53:31),scale*2.14+(tall?57:82)))
    const end=side*(distance-(tall?45:28))
    const color=kind==='fan'?'#7cceff':'#ffc495'
    ctx.globalAlpha=reveal
    line(x,y,x,mix(y,end,reveal),color)
    ctx.fillStyle=color
    ctx.beginPath();ctx.arc(x,y,2.7,0,pi*2);ctx.fill()
    const lift=distance+12*(1-reveal)
    const px=tall?cx-side*lift:Math.max(52,Math.min(geometry.w-52,cx+x))
    const py=tall?cy+x:cy+side*lift
    marker.style.transform='translate3d('+px+'px,'+py+'px,0)'
    marker.style.opacity=reveal
    marker.disabled=t<.995
  }
  ctx.restore()
  surface.hits=centers.map((x,i)=>({x,rx:scene.parts[i][1]*scale*.51,ry:scene.parts[i][2]*scale}))
}

function draw() {
  const g=geometry,t=progress
  const k=smooth(0,1,entrance), turn=smooth(0,TURN_END,t)
  const x=mix(g.sx,g.cx,k), y=mix(g.sy,g.cy,k)
  const angle=mix(-16*pi/180,mix(-10*pi/180,g.angle,smooth(0,TURN_END,t)),k)
  const size=mix(g.sw,mix(g.hero,g.side,turn),k)
  if(entrance<1 || closing || theatre.style.getPropertyValue('--alpha')!=='1')theatre.style.setProperty('--alpha',smooth(0,.75,entrance))
  orbit(x,y,angle,size,t)
  if(t<=TURN_END && !surface.hidden){
    surface.hidden=true
    for(const m of markers)m.hidden=true
  }
  if(t>TURN_END){
    if(surface.hidden)surface.hidden=false
    ctx.clearRect(0,0,g.w,g.h)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    if(t<.5 && assets){
      ctx.save()
      ctx.globalAlpha=1-smooth(.43,.50,t)
      scan(size,smooth(TURN_END,.425,t))
      ctx.restore()
    }
    if(t>.426 && assets) drawParts(t)
    else for(const m of markers) m.hidden=true
    ctx.restore()
  }
  surface.classList.toggle('ready',t===1 && !closing)
  lab.classList.toggle('unpacked',t===1 && focusPart<0 && !flowing)
  const next=t===1?'拆解完成':t===0?'整机':t<.25?'视角转换':t<.445?'机匣透视':'轴向分解'
  if(next!==phase) { phase=next; one('#phase').textContent=phase }
  track.value=Math.round(t*1000)
  track.style.setProperty('--p',t*100+'%')
  track.setAttribute('aria-valuetext',phase+' '+Math.round(t*100)+'%')
  const value=Math.round(t*100)+'%'
  if(one('#percent').textContent!==value)one('#percent').textContent=value
}

function wake() {
  if (!lab.open || request || document.hidden) return
  last=performance.now()
  request=requestAnimationFrame(update)
}
function update(now){
  request=0
  if(!lab.open || document.hidden) return
  // A 60 fps movie needs no extra layout work between very fast refreshes.
  if(now-last<(compactHome?30:6) && (direction || flowing) && !pending && !closing){
    request=requestAnimationFrame(update)
    return
  }
  const elapsed=Math.max(0,Math.min(60,now-last))
  last=now
  if(closing){
    if(compactHome || reduced.matches)entrance=0
    else if(progress>0) progress=Math.max(0,progress-elapsed/1150)
    else entrance=Math.max(0,entrance-elapsed/620)
    if(!entrance){
      assets?.movie?.pause()
      lab.close()
      one('.airframe').style.visibility=''
      closing=false
      play()
      return
    }
  } else if(entrance<1) {
    entrance=Math.min(1,entrance+elapsed/860)
    if(entrance===1)document.body.classList.add('inspecting')
  } else if(direction && !pending){
    const speed=speedMs()
    progress=Math.max(0,Math.min(1,progress+direction*elapsed/speed))
    if((direction>0 && progress===1) || (direction<0 && progress===0)){
      direction=0
      if(replaying){
        replaying=false
        direction=1
      } else if(switching){
        const next=switching
        switching=false
        changeEngine(next)
        prepare(next)
        one('#diagram').animate([{opacity:.14},{opacity:1}],{duration:600})
      }
      controls()
    }
  }
  if(flowing)flowTime+=elapsed
  draw()
  const easing=scene.parts.some((part,i)=>Math.abs((part.zoom||1)-(i===focusPart?1.27:1))>.002 || Math.abs((part.light||1)-(focusPart<0||focusPart===i?1:.39))>.002)
  if(!request && (closing || entrance<1 || (direction && !pending) || flowing || easing)) request=requestAnimationFrame(update)
}

function leave(){
  if(closing)return
  version++
  switching=false
  closing=true
  document.body.classList.remove('inspecting')
  resetLayers()
  wake()
}
split.onclick = () => {
  if(lab.open)return
  entrance=compactHome || reduced.matches ? 1 : 0
  closing=false; switching=false
  lab.showModal()
  measure()
  prepare(kind)
  draw()
  one('.airframe').style.visibility='hidden'
  play()
}
lab.oncancel = e=>{e.preventDefault();leave()}
one('#leave').onclick=leave
buttons.forEach(b=>b.onclick=()=>{
  const next=b.dataset.engine
  if(next===kind||closing)return
  if(!lab.open) return changeEngine(next)
  resetLayers()
  if(!progress || pending || compactHome || reduced.matches){
    changeEngine(next)
    prepare(next)
    return
  }
  switching=next
  replaying=false
  direction=-1
  controls()
  wake()
})
function transport(dir) {
  if(pending || closing)return
  switching=false
  replaying=false
  resetLayers()
  direction=dir
  controls()
  wake()
}
run.onclick=()=>{
  if(direction || flowing){
    pausedDirection=direction||1
    return transport(0)
  }
  if(progress===1){
    transport(-1)
    replaying=true
  }else transport(progress===0?1:pausedDirection)
}
reverse.onclick=()=>transport(-1)
track.oninput=()=>{
  if(pending || closing)return
  pausedDirection=1
  progress=track.valueAsNumber/1000
  transport(0)
}
air.onclick=()=>{
  if (pending || closing) return
  switching=false
  replaying=false
  flowing=!flowing
  select(-1)
  if(flowing){
    if(progress<1)direction=1
    describe('气流示意',kind==='fan'?'蓝色外涵气流绕过核心机，内涵气流经过燃烧室后以橙色表示。流线仅示意路径。':'主气流进入压气机，在燃烧室加热后变为橙色，经涡轮和尾喷管排出。流线仅示意路径。')
  }
  controls()
  wake()
}
surface.addEventListener('click',e=>{
  if (progress!==1 || !surface.hits || closing) return
  const {cx,cy,tall}=geometry
  const x=tall?e.clientY-cy:e.clientX-cx
  const y=tall?e.clientX-cx:e.clientY-cy
  const pad=e.pointerType==='touch'?20:0
  let hit=-1,distance=Infinity
  surface.hits.forEach((p,i)=>{
    const dx=Math.abs(x-p.x)
    if(dx<Math.max(pad,p.rx) && Math.abs(y)<Math.max(pad,p.ry) && dx<distance){
      hit=i
      distance=dx
    }
  })
  select(hit===focusPart?-1:hit)
})
new ResizeObserver(()=>{
  if(!lab.open)return
  measure()
  wake()
}).observe(area)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)assets?.movie?.pause()
  else wake()
})
