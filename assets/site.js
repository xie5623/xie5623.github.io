(() => {
  const loader = document.currentScript
  const root = loader.dataset.root || ''
  const current = loader.dataset.page
  const home = current === 'home' ? '#home' : root+'index.html'
  const links = [
    ['home', '首页', 'Home', home],
    ['portfolio', '项目经历', 'Projects', root+'portfolio/index.html'],
    ['resume', '个人简历', 'Résumé', root+'resume/index.html'],
    ['box', '其他作品', 'Other work', root+'box/index.html']
  ].filter(([id])=>id!=='box' || current==='box')
  const bar = document.createElement('header')
  bar.id = 'sitebar'
  bar.innerHTML = `<div class="rail">
    <a class="logotype" href="${home}"><img width="41" height="35" src="${root}assets/wing.svg" alt="">xyhnwpu<span>.space</span></a>
    <nav id="navigation" aria-label="主导航">
      ${links.map(([id,zh,en,url])=>`<a href="${url}" ${id===current?'aria-current="page"':''}><span lang="zh-CN">${zh}</span><span lang="en">${en}</span></a>`).join('')}
    </nav>
    <div class="tools">
      <a class="github" aria-label="GitHub" href="https://github.com/xie5623" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 .7A11.5 11.5 0 0 0 8.37 23.1c.58.1.79-.25.79-.55v-2.13c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.18 1.77 1.18 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.47.11-3.05 0 0 .96-.31 3.16 1.18a11.1 11.1 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.24 2.76.12 3.05a4.48 4.48 0 0 1 1.18 3.1c0 4.42-2.69 5.39-5.26 5.68.42.36.78 1.05.78 2.13v3.16c0 .3.21.66.8.55A11.5 11.5 0 0 0 12 .7Z"/></svg></a>
      <a class="contact-link" href="${current==='home'?'#contact':root+'index.html#contact'}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/></svg><span lang="zh-CN">联系我</span><span lang="en">Contact</span></a>
      <button type="button" id="menu" aria-controls="navigation" aria-expanded="false" aria-label="打开导航"><i></i><i></i></button>
    </div></div>`
  document.body.prepend(bar)
  const menu=bar.querySelector('button')
  const toggle=open=>{
    bar.classList.toggle('is-open',open)
    menu.setAttribute('aria-expanded',open)
    menu.setAttribute('aria-label',document.documentElement.lang==='en'?(open?'Close navigation':'Open navigation'):(open?'关闭导航':'打开导航'))
  }
  if(document.documentElement.lang==='en')bar.querySelector('nav').setAttribute('aria-label','Main navigation')
  toggle(false)
  matchMedia('(max-width:800px)').addEventListener('change',()=>toggle(false))
  menu.onclick=()=>{
    const open=!bar.classList.contains('is-open')
    toggle(open)
    if(open)bar.querySelector('nav a').focus({preventScroll:true})
  }
  bar.addEventListener('focusout',e=>{
    if(e.relatedTarget && !bar.contains(e.relatedTarget))toggle(false)
  })
  document.addEventListener('click',e=>{ if(!menu.contains(e.target))toggle(false) })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && bar.classList.contains('is-open')) {toggle(false);menu.focus()}
  })
  const foot=document.querySelector('#sitefoot')
  if (foot) foot.innerHTML=`<div class="rail"><span>© 解宇航 · xyhnwpu.space</span><a href="${home}"><span lang="zh-CN">返回主页</span><span lang="en">Home</span> ↗</a></div>`
})()
