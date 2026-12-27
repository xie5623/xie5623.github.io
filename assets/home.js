const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// The airflow lines are illustrative. Each path also carries a moving highlight.
const display = one('.display')
// The engine loads independently of the résumé and project links.
const splash = one('#preflight')
const root = document.documentElement
async function reveal() {
  const image = one('#fan img')
  try { await image.decode() } catch {
    root.classList.remove('starting')
    if (!image.naturalWidth) one('#fan').append(splash.querySelector('svg'))
    return splash.remove()
  }
  if (!root.classList.contains('starting') || reduced.matches || !splash.animate) {
    root.classList.remove('starting')
    return splash.remove()
  }
  const wheel = splash.querySelector('svg')
  const fan = one('#fan canvas')
  const a = wheel.getBoundingClientRect(), b = fan.getBoundingClientRect()
  const x = b.x+b.width/2-a.x-a.width/2, y = b.y+b.height/2-a.y-a.height/2
  const d = a.width*152/240
  splash.classList.add('leaving')
  root.classList.remove('starting')
  wheel.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px) rotate(-16deg) scale('+fan.offsetWidth/d+','+fan.offsetHeight/d+')'}],
    {duration:630,easing:'cubic-bezier(.35,0,.17,1)',fill:'forwards'})
  splash.animate([{opacity:1},{opacity:0}],{duration:290,delay:420,fill:'forwards'}).onfinish=()=>splash.remove()
  one('.airframe').animate([{clipPath:'ellipse(20% 40% at 23.7% 50%)',opacity:0},{clipPath:'ellipse(85% 112% at 23.7% 50%)',opacity:1}],
    {delay:380,duration:710,fill:'backwards',easing:'ease-out'})
}
reveal()
const streams = one('.streams')
for (let i = -8; i <= 8; i+=2) {
  const d = 'M0 ' + (539 + i*10) + ' C248 ' + (550 + i*13) + ' 283 ' + (331 + i*9) + ' 570 ' + (297 + i*12) + ' S920 ' + (90 + i*21) + ' 1240 ' + (104 + i*26)
  streams.insertAdjacentHTML('beforeend', '<path d="'+d+'" stroke="#77a9df" stroke-width=".85" opacity=".32"/><path d="'+d+'" class="particle" pathLength="1200" stroke="#398afb" stroke-linecap="round" opacity=".63" stroke-width="1.5" stroke-dasharray="20 1180" style="animation-duration:'+ (3.8 + (i+9)%5*.62) +'s;animation-delay:'+ i*1.31 +'s"/>')
}
let reset
one('#copy').onclick = async () => {
  const label = one('#copy span')
  const email = one('.email>a')
  try {
    await navigator.clipboard.writeText(email.textContent)
    label.textContent = '已复制邮箱'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    label.textContent = '邮箱已选中，请手动复制'
  }
  clearTimeout(reset)
  reset = setTimeout(() => label.textContent = '复制邮箱', 2600)
}
