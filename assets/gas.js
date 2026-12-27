// Wireframe surface of a converging-diverging nozzle.
function nozzle() {
  function project(t,a) {
    const r = 43+100*(1-Math.exp(-10*(t-.43)**2)) + 16*t
    return [(t*596 + r*.35*Math.cos(a)).toFixed(2), (238-142*t + r*Math.sin(a)+r*.09*Math.cos(a)).toFixed(2)]
  }
  let drawing = '<defs><linearGradient id="wire"><stop stop-color="#36a7fd"/><stop offset=".47" stop-color="#d9ffff"/><stop offset="1" stop-color="#5cb6ff"/></linearGradient></defs>'
  for(let i=0; i<52; i++) {
    let path = ''
    for(let j=0; j<=100; j++) path += (j?'L':'M') + project(j/100,i*Math.PI/26)
    drawing += '<path d="'+path+'" opacity=".74"/>'
  }
  for(let j=0; j<=44; j++) {
    let path=''
    for(let i=0; i<70; i++) path += (i?'L':'M')+project(j/44,i*Math.PI/35)
    drawing += '<path d="'+path+'Z" opacity=".56"/>'
  }
  one('#flow').innerHTML = '<g fill="none" stroke="url(#wire)" stroke-width=".82">'+drawing+'</g>'
}
if(one('#flow')){
  const near=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    near.disconnect()
    nozzle()
  },{rootMargin:'300px'})
  near.observe(one('#flow'))
}
