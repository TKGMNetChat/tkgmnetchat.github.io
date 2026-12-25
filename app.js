/* TKGMNetChat tanıtım sitesi — SITE-V4
   İndirme bağlantısı her zaman GitHub'daki EN SON sürümün Hızlı Kurulum dosyasına gider
   (releases/latest/download/<dosya adı>). */
;(() => {
  'use strict'

  const REPO = 'TKGMNetChat/tkgmnetchat.github.io'
  const INDIRME = `https://github.com/${REPO}/releases/latest/download/TKGMNetChat-Kurulum.exe`

  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s))

  const surumYaz = (v) =>
    $$('[data-version]').forEach((n) => {
      n.textContent = v
    })
  // Ana indirme düğmeleri: her zaman en son sürümün Hızlı Kurulum dosyası.
  $$('[data-download]').forEach((a) => {
    a.href = INDIRME
  })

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
    } catch {
      /* GitHub yanıt vermezse sayfadaki “Son sürüm” metni kalır. */
    } finally {
      clearTimeout(timer)
    }
  }
  surumGetir()

  const emek = window.TKGM_EFFORT_STATS
  if (emek && typeof emek === 'object') {
    const trDate = (iso) => {
      const p = String(iso || '').split('-')
      return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : iso || '—'
    }
    const set = (key, value) =>
      $$(`[data-effort="${key}"]`).forEach((n) => {
        n.textContent = value
      })
    set('activeDays', Number(emek.activeDays || 0).toLocaleString('tr-TR'))
    set('estimatedHours', `~${Number(emek.estimatedHours || 0).toLocaleString('tr-TR')} sa`)
    set('totalCommits', Number(emek.totalCommits || 0).toLocaleString('tr-TR'))
    set(
      'meta',
      `${trDate(emek.firstCommitDate)} – ${trDate(emek.lastCommitDate)} (${emek.totalCalendarDays} takvim günü) · ${emek.version}`,
    )
    if (emek.methodology?.summary) set('methodology', emek.methodology.summary)
  }
})()
;(() => {
  const find = (selector) => document.querySelector(selector)
  const header = find('header')
  const menu = find('.menu')
  const nav = find('nav')
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    nav.classList.toggle('open', open)
    if (open) nav.querySelector('a').focus()
  }
  menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) toggleMenu(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false)
      menu.focus()
    }
  })
  matchMedia('(max-width:1050px)').addEventListener('change', () => toggleMenu(false))
  const hero = find('.hero')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function scrollEffects() {
    header.classList.toggle('scrolled', scrollY > 60)
    if (!reduced.matches && scrollY < 1200) {
      hero.style.setProperty('--shift', Math.min(40, scrollY * 0.08) + 'px')
    }
  }
  addEventListener('scroll', scrollEffects, { passive: true })
  scrollEffects()
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add('show')
        observer.unobserve(entry.target)
      }
  })
  document.querySelectorAll('.feature,.three').forEach((el) => observer.observe(el))

  const cards = [...document.querySelectorAll('#galeri .card')]
  const commCards = [...document.querySelectorAll('.comm-card')]
  const normalize = (text) =>
    text
      .toLocaleLowerCase('tr')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replaceAll('ı', 'i')
  const search = find('#ara')
  search.oninput = () => {
    const query = normalize(search.value.trim())
    find('.grid').classList.toggle('filtered', !!query)
    for (const card of cards) card.hidden = !normalize(card.textContent).includes(query)
    const count = cards.filter((c) => !c.hidden).length
    find('output').textContent = count ? count + ' araç' : 'Sonuç yok'
  }

  search.oninput()

  // Tanıtım animasyonları: her .demo-video bağımsız çalışır — yalnız görünürken oynar, azaltılmış harekette otomatik oynamaz, klavyeyle durdurulabilir.
  document.querySelectorAll('.video-wrap').forEach((wrap) => {
    const demoVideo = wrap.querySelector('.demo-video')
    const videoToggle = wrap.querySelector('.video-toggle')
    if (!demoVideo || !videoToggle) return
    let userPaused = reduced.matches
    let inView = false
    const syncToggle = () => {
      const playing = !demoVideo.paused && !demoVideo.ended
      videoToggle.textContent = playing ? 'Duraklat' : 'Oynat'
      videoToggle.setAttribute('aria-pressed', String(playing))
    }
    const playSafe = () => {
      demoVideo.muted = true
      const p = demoVideo.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    }
    const togglePlay = () => {
      if (demoVideo.paused) {
        userPaused = false
        playSafe()
      } else {
        userPaused = true
        demoVideo.pause()
      }
      syncToggle()
    }
    videoToggle.onclick = togglePlay
    demoVideo.onclick = togglePlay
    demoVideo.onkeydown = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        togglePlay()
      }
    }
    demoVideo.addEventListener('play', syncToggle)
    demoVideo.addEventListener('pause', syncToggle)
    const vidObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting
          if (inView && !reduced.matches && !userPaused) playSafe()
          else if (!inView && !demoVideo.paused) demoVideo.pause()
          syncToggle()
        }
      },
      { threshold: 0.25 },
    )
    vidObs.observe(demoVideo)
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        userPaused = true
        demoVideo.pause()
      } else if (inView && !userPaused) {
        playSafe()
      }
      syncToggle()
    })
    syncToggle()
  })

  const dialog = find('dialog')
  const box = find('.preview')
  const image = box.querySelector('img')
  const dlgVideo = box.querySelector('video')
  const zoom = find('.zoom')
  let group = [],
    current = 0
  function setZoom(large) {
    box.classList.toggle('large', large)
    zoom.textContent = large ? 'Sığdır' : 'Yakınlaştır'
    box.scrollTo(0, 0)
  }
  function render(index) {
    current = (index + group.length) % group.length
    const item = group[current]
    if (item.dataset.video) {
      image.hidden = true
      dlgVideo.hidden = false
      zoom.hidden = true
      dlgVideo.poster = item.dataset.poster || ''
      if (dlgVideo.getAttribute('src') !== item.dataset.video) {
        dlgVideo.setAttribute('src', item.dataset.video)
        dlgVideo.load()
      }
      dlgVideo.muted = true
      if (!reduced.matches) {
        const p = dlgVideo.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
      }
      find('#caption').textContent = item.dataset.caption || 'Uzaktan yardım animasyonu'
      setZoom(false)
      return
    }
    dlgVideo.pause()
    dlgVideo.hidden = true
    image.hidden = false
    zoom.hidden = false
    const name = item.dataset.shot
    const original = item.querySelector('img')
    image.src = 'assets/shots/' + name + '-1600.webp'
    image.alt = item.classList.contains('detail') ? find('#' + name + ' img').alt : original.alt
    find('#caption').textContent =
      item.querySelector('strong')?.textContent || find('#' + name + ' strong')?.textContent || original.alt
    setZoom(false)
  }
  document.querySelectorAll('[data-shot]').forEach((item) => {
    item.onclick = () => {
      group = item.closest('.steps')
        ? [...document.querySelectorAll('.steps button')]
        : item.classList.contains('comm-card')
          ? commCards
          : item.closest('#galeri')
            ? cards.filter((c) => !c.hidden)
            : cards
      const index = group.includes(item)
        ? group.indexOf(item)
        : group.findIndex((c) => c.dataset.shot === item.dataset.shot)
      render(index >= 0 ? index : 0)
      dialog.showModal()
      find('.controls').style.display = group.length === 1 ? 'none' : ''
      find('.close').focus()
    }
  })
  document.querySelectorAll('[data-video]').forEach((item) => {
    item.onclick = () => {
      group = [item]
      render(0)
      dialog.showModal()
      find('.controls').style.display = 'none'
      find('.close').focus()
    }
  })
  dialog.addEventListener('close', () => {
    dlgVideo.pause()
  })
  zoom.onclick = () => setZoom(!box.classList.contains('large'))
  find('.prev').onclick = () => render(current - 1)
  find('.next').onclick = () => render(current + 1)
  find('.close').onclick = () => dialog.close()
  dialog.onkeydown = (event) => {
    if (box.classList.contains('large') || group.length <= 1) return
    if (event.key === 'ArrowRight') render(current + 1)
    if (event.key === 'ArrowLeft') render(current - 1)
  }
})()
