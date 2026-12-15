/* TKGMNetChat tanıtım sitesi — SITE-v1.0.11
   Sürüm etiketi: GitHub'daki en son sürümün etiketi; okunamazsa tek yedek sabit SURUM.
   İndirme bağlantısı her zaman GitHub'daki EN SON sürümün Hızlı Kurulum dosyasına gider
   (releases/latest/download/<dosya adı>). */
(() => {
  'use strict'

  const SURUM = 'v1.0.11'
  const REPO = 'TKGMNetChat/tkgmnetchat.github.io'
  const INDIRME = `https://github.com/${REPO}/releases/latest/download/TKGMNetChat-Kurulum.exe`

  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s))

  // Sürüm numarası tek kaynaktan gösterilir: önce GitHub'daki en son sürümün etiketi, olmazsa SURUM.
  const surumYaz = (v) => $$('[data-version]').forEach((n) => { n.textContent = v })
  surumYaz(SURUM)
  // Ana indirme düğmeleri: her zaman en son sürümün Hızlı Kurulum dosyası.
  $$('[data-download]').forEach((a) => { a.href = INDIRME })

  const surumGetir = async () => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 5000)
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: ctrl.signal,
      })
      if (!res.ok) return
      const rel = await res.json()
      const tag = String(rel.tag_name || '').trim()
      if (tag) surumYaz(/^v/i.test(tag) ? tag : `v${tag}`)
    } catch { /* yedek sabit zaten yazıldı */ } finally { clearTimeout(timer) }
  }
  surumGetir()

  // Üst çubuk: kaydırınca sakin cam zemin.
  const nav = $('#nav')
  if (nav) {
    let ticking = false
    const update = () => { ticking = false; nav.classList.toggle('is-stuck', window.scrollY > 8) }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }
    update()
    addEventListener('scroll', onScroll, { passive: true })
  }

  // Görünüşe giriş: kısa, yumuşak, yalnız bir kez.
  const items = $$('.reveal')
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((n) => n.classList.add('is-in'))
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    items.forEach((n) => io.observe(n))
  }
})()
