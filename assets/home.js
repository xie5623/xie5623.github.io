const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

const inView = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) {
      target.classList.add('seen')
      inView.unobserve(target)
    }
  }
}, {rootMargin:'0px 0px 5% 0px'})
if(!compactHome)for (const el of all('.heading,.project,.reach>*,.box-link,.base')) {
  inView.observe(el)
}

// The airflow lines are illustrative. Each path also carries a moving highlight.
const display = one('.display')
const dialog = one('#project-detail')
const streams = one('.streams')
for (let i = -9; i <= 9; i++) {
  const d = 'M0 ' + (539 + i*10) + ' C248 ' + (550 + i*13) + ' 283 ' + (331 + i*9) + ' 570 ' + (297 + i*12) + ' S920 ' + (90 + i*21) + ' 1240 ' + (104 + i*26)
  streams.insertAdjacentHTML('beforeend', '<path d="'+d+'" stroke="#77a9df" stroke-width=".85" opacity=".32"/><path d="'+d+'" class="particle" pathLength="1200" stroke="#398afb" stroke-linecap="round" opacity=".63" stroke-width="1.5" stroke-dasharray="20 1180" style="animation-duration:'+ (3.8 + (i+9)%5*.62) +'s;animation-delay:'+ i*1.31 +'s"/>')
}
for (const button of all('[data-case]')) {
  button.onclick = () => {
    const id = button.dataset.case
    one('#case-title').textContent = button.textContent
    one('#case-topic').textContent = button.closest('article').querySelector('.cover span').textContent
    one('#case-body').replaceChildren(document.getElementById(id).content.cloneNode(true))
    dialog.showModal()
    play()
    dialog.scrollTop = 0
  }
}
dialog.onclose = () => play()
one('.close').onclick = () => dialog.close()
dialog.addEventListener('click', e => {if(e.target === dialog) dialog.close()})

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
