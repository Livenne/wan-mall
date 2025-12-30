export function showToast(message, type = 'error', duration = 3500) {
  const id = 'wan-toast'
  let container = document.getElementById(id)
  if (!container) {
    container = document.createElement('div')
    container.id = id
    container.style.position = 'fixed'
    container.style.right = '20px'
    container.style.top = '20px'
    container.style.zIndex = 2000
    document.body.appendChild(container)
  }

  const el = document.createElement('div')
  el.className = 'wan-toast-item wan-toast-' + type
  el.textContent = message
  el.style.marginTop = '8px'
  el.style.padding = '10px 14px'
  el.style.borderRadius = '8px'
  el.style.boxShadow = '0 6px 22px rgba(0,0,0,0.08)'
  el.style.color = type === 'error' ? '#fff' : '#083344'
  el.style.background = type === 'error' ? '#ff4d4f' : '#e6fffb'
  el.style.fontSize = '14px'
  el.style.minWidth = '160px'
  el.style.maxWidth = '360px'

  container.appendChild(el)

  setTimeout(() => {
    el.style.transition = 'opacity 240ms ease, transform 240ms ease'
    el.style.opacity = '0'
    el.style.transform = 'translateY(-6px)'
    setTimeout(() => { try{ container.removeChild(el) }catch(e){} }, 260)
  }, duration)
}

export default showToast
