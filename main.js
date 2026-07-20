document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.burger');
  const mm = document.querySelector('.mobile-menu');
  if (burger && mm) burger.addEventListener('click', () => mm.classList.toggle('open'));

  document.querySelectorAll('.fitem .fq').forEach(q => {
    q.addEventListener('click', () => {
      const it = q.closest('.fitem');
      const open = it.classList.contains('open');
      document.querySelectorAll('.fitem.open').forEach(x => {
        x.classList.remove('open');
        x.querySelector('.pm').textContent = '+';
      });
      if (!open) { it.classList.add('open'); q.querySelector('.pm').textContent = '−'; }
    });
  });

  window.showToast = (msg, type='success') => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
    t.textContent = msg; t.dataset.type = type; t.classList.add('show');
    clearTimeout(t._x); t._x = setTimeout(() => t.classList.remove('show'), 2800);
  };

  const NAME = /^[A-Za-z\s]{1,16}$/;
  function err(input, msg) {
    const g = input.closest('.fld, .afld'); if (!g) return;
    let e = g.querySelector('.ferr');
    if (!e) { e = document.createElement('span'); e.className='ferr'; g.appendChild(e); }
    e.textContent = msg || ''; g.classList.toggle('bad', !!msg);
  }
  // live input filtering as the user types
  function applyFilter(i){
    const t = i.dataset.v;
    if (t === 'name'){
      // letters + spaces only, hard cap 16
      let cleaned = i.value.replace(/[^A-Za-z\s]/g,'').slice(0,16);
      if (cleaned !== i.value) i.value = cleaned;
    } else if (t === 'phone'){
      // digits only, max 10
      let cleaned = i.value.replace(/\D/g,'').slice(0,10);
      if (cleaned !== i.value) i.value = cleaned;
    }
  }
  function check(i) {
    const v = i.value.trim(), t = i.dataset.v;
    if (i.required && !v) return err(i,'This field is required'), false;
    if (t==='name' && v && !NAME.test(v)) return err(i,'Letters only (no numbers), max 16 characters'), false;
    if (t==='email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return err(i,'Enter a valid email address'), false;
    if (t==='phone' && v && !/^\d{10}$/.test(v)) return err(i,'Enter a valid 10-digit number'), false;
    if (t==='pass' && v && v.length<6) return err(i,'Minimum 6 characters'), false;
    if (t==='confirm') { const p=i.closest('form').querySelector('[data-v=pass]'); if (p && v!==p.value) return err(i,'Passwords do not match'), false; }
    err(i,''); return true;
  }
  document.querySelectorAll('form[data-form]').forEach(f => {
    f.querySelectorAll('[data-v]').forEach(i => {
      i.addEventListener('input', () => { applyFilter(i); if (i.closest('.bad')) check(i); });
      i.addEventListener('blur', () => check(i));
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      f.querySelectorAll('[data-v]').forEach(i => { if (!check(i)) ok = false; });
      // remember-me requirement on auth forms
      const rm = f.querySelector('.remember input[type=checkbox]');
      if (rm && !rm.checked){
        const g = f.querySelector('.remember');
        let e = g.querySelector('.ferr');
        if (!e){ e = document.createElement('span'); e.className='ferr'; g.appendChild(e); }
        e.textContent = 'Please check "Remember me" to continue';
        g.classList.add('bad');
        ok = false;
      }
      if (ok) {
        showToast(f.dataset.msg || 'Success!');
        if (f.dataset.go) setTimeout(() => location.href = f.dataset.go, 700); else f.reset();
      } else showToast('Please fix the highlighted fields','error');
    });
  });

  document.querySelectorAll('[data-roles]').forEach(group => {
    const form = group.parentElement.querySelector('form[data-form]');
    group.querySelectorAll('.role').forEach(btn => btn.addEventListener('click', () => {
      group.querySelectorAll('.role').forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      if (form && btn.dataset.go) form.dataset.go = btn.dataset.go;
    }));
  });

  document.querySelectorAll('.eye').forEach(b => b.addEventListener('click', () => {
    const i = b.parentElement.querySelector('input');
    i.type = i.type === 'password' ? 'text' : 'password';
  }));

  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('on')); t.classList.add('on');
    const f = t.dataset.f;
    document.querySelectorAll('.crs[data-s]').forEach(c => c.style.display = (f==='all'||c.dataset.s===f)?'':'none');
  }));
  const cs = document.querySelector('#csearch');
  if (cs) cs.addEventListener('input', () => {
    const q = cs.value.toLowerCase();
    document.querySelectorAll('.crs').forEach(c => c.style.display = (c.dataset.n||'').toLowerCase().includes(q)?'':'none');
  });
});

/* ===== scroll reveal ===== */
(function(){
  const sel = '.sec-head, .svc, .cls, .her, .ben, .crs, .vid, .card, .stat, .feat > *, .about-hero > *, .benefits-head, .testi .caplogo, .testi blockquote, .testi .who2, .ct-card, .faq-card, .course-title, .toolbar';
  const els = Array.from(document.querySelectorAll(sel));
  els.forEach(el => el.classList.add('reveal'));
  // stagger items within the same grid row
  document.querySelectorAll('.svc-grid, .cls-grid, .her-grid, .ben-grid, .crs-grid, .vids, .stat4').forEach(grid => {
    Array.from(grid.children).forEach((c, i) => c.classList.add('d' + (Math.min(i, 5) || 1)));
  });
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
})();

/* ===== routing: only nav + auth flow work; everything else -> 404 ===== */
(function(){
  const REAL = new Set(['index.html','about.html','courses.html','contact.html','faq.html','signin.html','signup.html','dashboard.html','admin.html','forgot-password.html','404.html']);
  // pages reachable from the top nav / brand / mobile menu / auth switches
  function pathname(href){
    try { return new URL(href, location.href).pathname.split('/').pop() || 'index.html'; }
    catch(e){ return null; }
  }
  // Mark links that are allowed (nav bar, brand, mobile menu, auth pill switches, footer legal? -> no, only nav)
  const allowSelectors = [
    'header .menu a', 'header .brand', 'header .nav-cta a', 'header .cfa',
    '.mobile-menu a', '.pills a', '.a-foot a', '.auth .a-back',
    '.searchbar', '.searchbar .explore',
    '.dside .brand', '.dlink.red', '.err .brand', '.err .acts a',
    '.f-nav a', '.foot-brand'
  ];
  const allowed = new Set();
  allowSelectors.forEach(s => document.querySelectorAll(s).forEach(el => allowed.add(el)));

  document.addEventListener('click', function(e){
    let el = e.target.closest('a, button');
    // clickable icon spans (social icons, action glyphs) that aren't links/buttons
    if (!el) {
      const span = e.target.closest('.soc span, .f-soc a, .ct-soc span, .iconrow span, .a-social a');
      if (span) { e.preventDefault(); location.href = '404.html'; }
      return;
    }
    // let real form submit buttons run their own handler (validation + role redirect)
    if (el.type === 'submit' && el.closest('form')) return;
    // role toggle buttons handled elsewhere
    if (el.classList.contains('role')) return;
    // FAQ accordion, password eye, filter tabs, burger => interactive, not navigation
    if (el.closest('.fq') || el.classList.contains('eye') || el.classList.contains('tab') || el.classList.contains('burger') || el.classList.contains('explore')) return;

    if (allowed.has(el)) {
      if (el.tagName === 'A') {
        const raw = el.getAttribute('href') || '';
        if (raw.startsWith('javascript:') || raw.startsWith('#') || raw.startsWith('tel:') || raw.startsWith('mailto:')) return;
        const p = pathname(raw);
        if (p && !REAL.has(p)) { e.preventDefault(); location.href = '404.html'; }
      }
      return; // allowed through
    }
    // everything else -> 404
    e.preventDefault();
    location.href = '404.html';
  });
})();
