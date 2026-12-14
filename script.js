(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const intro = $('#introScreen');
  const enter = $('#enterButton');
  const progress = $('#progress');
  const nav = $('#navigation');
  const menu = $('#menuButton');
  const toast = $('#toast');
  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightboxImage');
  const lightboxCaption = $('#lightboxCaption');
  const lightboxCount = $('#lightboxCount');
  const images = $$('[data-lightbox]');
  let activeImage = 0, toastTimer, secretClicks = 0;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  enter.addEventListener('click', () => {
    intro.classList.add('exit');
    document.body.classList.remove('preload');
    setTimeout(() => intro.remove(), 1100);
  });
  // Allow keyboard users to enter immediately.
  document.addEventListener('keydown', e => {
    if (intro && !intro.classList.contains('exit') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); enter.click();
    }
  });

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener('scroll', updateProgress, {passive:true}); updateProgress();

  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded','false');
  }));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {threshold:.12});
    $$('.reveal').forEach(el => observer.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('visible'));

  function openLightbox(index) {
    activeImage = (index + images.length) % images.length;
    const img = images[activeImage];
    lightboxImage.src = img.currentSrc || img.src;
    lightboxImage.alt = img.alt || 'Harsh photograph';
    const caption = img.closest('figure')?.querySelector('figcaption')?.innerText || `PHOTOGRAPH ${String(activeImage+1).padStart(2,'0')}`;
    lightboxCaption.textContent = caption.replace(/\s+/g,' / ');
    lightboxCount.textContent = `${String(activeImage+1).padStart(2,'0')} / ${String(images.length).padStart(2,'0')}`;
    lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden','true');
    document.body.style.overflow=''; lightboxImage.src='';
  }
  images.forEach((img,i) => img.addEventListener('click', () => openLightbox(i)));
  $('#lightboxClose').addEventListener('click', closeLightbox);
  $('#lightboxPrev').addEventListener('click', () => openLightbox(activeImage-1));
  $('#lightboxNext').addEventListener('click', () => openLightbox(activeImage+1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(activeImage-1);
    if (e.key === 'ArrowRight') openLightbox(activeImage+1);
  });

  // Desktop custom cursor. Keep the native cursor until the custom one has
  // received its first real pointer position, so it can never disappear alone.
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    if (dot && ring) {
      let x=innerWidth/2, y=innerHeight/2, rx=x, ry=y, cursorStarted=false;
      const moveCursor = e => {
        x=e.clientX; y=e.clientY;
        dot.style.left=x+'px'; dot.style.top=y+'px';
        if (!cursorStarted) {
          rx=x; ry=y; ring.style.left=rx+'px'; ring.style.top=ry+'px';
          cursorStarted=true;
          document.body.classList.add('cursor-ready');
        }
      };
      window.addEventListener('pointermove', moveCursor, {passive:true});
      const follow = () => {
        if (cursorStarted) {
          rx += (x-rx)*.18; ry += (y-ry)*.18;
          ring.style.left=rx+'px'; ring.style.top=ry+'px';
        }
        requestAnimationFrame(follow);
      };
      requestAnimationFrame(follow);
      $$('a,button,[data-lightbox]').forEach(el => {
        el.addEventListener('pointerenter', () => ring.classList.add('hover'));
        el.addEventListener('pointerleave', () => ring.classList.remove('hover'));
      });
      $$('.magnetic').forEach(el => {
        el.addEventListener('pointermove', e => {
          const r=el.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
          el.style.transform=`translate(${dx*.08}px,${dy*.08}px)`;
        });
        el.addEventListener('pointerleave', () => el.style.transform='');
      });
    }
  }

  // Very restrained parallax on the hero prints.
  const parallaxItems = $$('[data-parallax]');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('mousemove', e => {
      const dx=(e.clientX/innerWidth-.5), dy=(e.clientY/innerHeight-.5);
      parallaxItems.forEach((el,i) => { const factor=(i+1)*5; el.style.marginTop=`${dy*factor}px`; el.style.marginLeft=`${dx*factor}px`; });
    }, {passive:true});
  }

  // Hidden catchphrase: click the brand five times.
  const brand = $('.brand');
  brand.addEventListener('click', e => {
    if (scrollY > 100) return;
    secretClicks++;
    if (secretClicks >= 5) { e.preventDefault(); showToast('DAI CHOD DENGE. — THE SUBJECT, PROBABLY'); secretClicks=0; }
    setTimeout(() => { secretClicks=0; }, 1800);
  });
  $('#secretButton').addEventListener('click', () => showToast('DAI CHOD DENGE. THAT IS THE WHOLE MESSAGE.'));

  // Optional local soundtrack. Add your own licensed track at assets/track.mp3.
  const audio = $('#backgroundAudio'), soundButton = $('#soundButton');
  audio.addEventListener('canplay', () => { soundButton.hidden=false; });
  audio.addEventListener('error', () => { soundButton.hidden=true; });
  soundButton.addEventListener('click', async () => {
    try {
      if (audio.paused) { await audio.play(); soundButton.innerHTML='SOUND ON <span>♪</span>'; }
      else { audio.pause(); soundButton.innerHTML='SOUND OFF <span>♪</span>'; }
    } catch { showToast('ADD A TRACK TO ASSETS/TRACK.MP3 FIRST.'); }
  });
})();