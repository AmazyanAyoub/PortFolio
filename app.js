(() => {
  'use strict';
  const projects = window.portfolioProjects || [];
  const grid = document.querySelector('#project-grid');
  const dialog = document.querySelector('#project-dialog');
  const content = document.querySelector('#dialog-content');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let motionPaused = motionPreference.matches;
  let opener = null;
  let diagramSequence = 0;
  let mermaidLoader;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  try { const saved = localStorage.getItem('ltl-motion'); if (saved !== null) motionPaused = saved === 'paused' || motionPreference.matches; } catch (_) {}

  grid.innerHTML = projects.map(p => `<article class="project-card ${p.size || ''} reveal" data-category="${p.filter}" id="card-${p.id}">
    <div class="project-visual ${p.theme}"><span class="visual-label">Workflow illustration</span><div class="art-graphic">${window.projectIllustration(p.id)}</div></div>
    <div class="project-content"><span class="project-category">${escape(p.category)}</span><h3>${escape(p.title)}</h3><p>${escape(p.summary)}</p><div class="project-impact">${escape(p.proof)}</div><div class="project-bottom"><div class="tag-list">${p.tools.map(t => `<span class="tag">${escape(t)}</span>`).join('')}</div><button class="project-open" data-project="${p.id}" aria-label="Explore ${escape(p.fullTitle)}"><span aria-hidden="true">+</span></button></div></div>
  </article>`).join('');

  document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    document.querySelectorAll('.filter').forEach(b => { const selected = b === button; b.classList.toggle('active', selected); b.setAttribute('aria-pressed', String(selected)); });
    grid.classList.toggle('filtered', category !== 'all');
    let count = 0;
    grid.querySelectorAll('.project-card').forEach(card => { card.hidden = category !== 'all' && card.dataset.category !== category; if (!card.hidden) { count++; card.classList.add('visible'); } });
    document.querySelector('#filter-status').textContent = `Showing ${count} ${category === 'all' ? '' : button.textContent.trim() + ' '}projects`;
  }));

  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } }), { threshold: .07 });
  if (!motionPreference.matches) document.documentElement.classList.add('js-motion');
  document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

  const animationObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('out-of-view', !entry.isIntersecting)), { rootMargin: '100px' });
  document.querySelectorAll('.project-visual,.hero-art').forEach(element => animationObserver.observe(element));

  const motionButton = document.querySelector('#motion-toggle');
  function applyMotionPreference() {
    document.documentElement.classList.toggle('motion-paused', motionPaused);
    motionButton.setAttribute('aria-pressed', String(motionPaused));
    motionButton.innerHTML = motionPaused ? '<span aria-hidden="true">▷</span> Resume motion' : '<span aria-hidden="true">Ⅱ</span> Pause motion';
  }
  motionButton.addEventListener('click', () => { motionPaused = !motionPaused; applyMotionPreference(); try { localStorage.setItem('ltl-motion', motionPaused ? 'paused' : 'running'); } catch (_) {} });
  motionPreference.addEventListener('change', e => { motionPaused = e.matches; applyMotionPreference(); });
  applyMotionPreference();
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('page-hidden', document.hidden));

  const heroArt = document.querySelector('.hero-art');
  heroArt.addEventListener('pointermove', e => {
    if (motionPaused || !finePointer.matches) return;
    const rect = heroArt.getBoundingClientRect();
    heroArt.style.setProperty('--px', `${((e.clientX - rect.left) / rect.width - .5) * 16}px`);
    heroArt.style.setProperty('--py', `${((e.clientY - rect.top) / rect.height - .5) * 12}px`);
  });
  heroArt.addEventListener('pointerleave', () => { heroArt.style.setProperty('--px','0px'); heroArt.style.setProperty('--py','0px'); });
  grid.addEventListener('pointermove', e => {
    if (motionPaused || !finePointer.matches) return;
    const card = e.target.closest('.project-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--tx', `${((e.clientX - rect.left) / rect.width - .5) * 9}px`);
    card.style.setProperty('--ty', `${((e.clientY - rect.top) / rect.height - .5) * 7}px`);
  });
  grid.querySelectorAll('.project-card').forEach(card => card.addEventListener('pointerleave', () => { card.style.setProperty('--tx','0px'); card.style.setProperty('--ty','0px'); }));

  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  function closeMenu() { mobileNav.hidden = true; menuToggle.setAttribute('aria-expanded','false'); menuToggle.setAttribute('aria-label','Open navigation'); }
  menuToggle.addEventListener('click', () => { mobileNav.hidden = !mobileNav.hidden; menuToggle.setAttribute('aria-expanded', String(!mobileNav.hidden)); menuToggle.setAttribute('aria-label', mobileNav.hidden ? 'Open navigation' : 'Close navigation'); });
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  function getMermaid() {
    if (!mermaidLoader) mermaidLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/mermaid.min.js';
      script.onload = () => {
        if (!window.mermaid) { reject(new Error('Diagram renderer unavailable')); return; }
        window.mermaid.initialize({ startOnLoad:false, securityLevel:'strict', theme:'base', fontFamily:'DM, Arial, sans-serif', themeVariables:{ primaryColor:'#f6f2e9',primaryTextColor:'#1f3d2b',primaryBorderColor:'#768568',lineColor:'#708367',secondaryColor:'#e8dcc4',tertiaryColor:'#dbe1ce',fontSize:'15px',edgeLabelBackground:'#e9e5d9' }, flowchart:{ htmlLabels:false,curve:'basis',padding:18,nodeSpacing:25,rankSpacing:35,useMaxWidth:true } });
        resolve(window.mermaid);
      };
      script.onerror = () => reject(new Error('Diagram renderer unavailable'));
      document.head.appendChild(script);
    });
    return mermaidLoader;
  }

  async function renderDiagram(project, token) {
    try {
      const mermaid = await getMermaid();
      if (token !== diagramSequence || !dialog.open) return;
      const {svg} = await mermaid.render(`diagram-${project.id}-${token}`, project.diagram);
      if (token !== diagramSequence || !dialog.open) return;
      const panel = document.querySelector('#workflow-diagram');
      if (panel) { panel.innerHTML = svg; const rendered = panel.querySelector('svg'); rendered.setAttribute('role','img'); rendered.setAttribute('aria-label', `${project.fullTitle}: high-level workflow diagram`); }
    } catch (_) { /* The readable workflow is already rendered as a resilient fallback. */ }
  }

  function openProject(id, updateHash = true) {
    const p = projects.find(project => project.id === id);
    if (!p) return;
    opener = document.querySelector(`[data-project="${id}"]`);
    const token = ++diagramSequence;
    content.innerHTML = `<div class="dialog-intro"><p class="eyebrow">${escape(p.category)}</p><h2 id="dialog-title">${escape(p.fullTitle)}</h2><p>${escape(p.description)}</p><div class="dialog-stats">${p.metrics.map(m=>`<span>${escape(m)}</span>`).join('')}</div></div>
      <div class="dialog-main"><div class="case-grid"><section><h3>The challenge</h3><p>${escape(p.problem)}</p></section><section><h3>What I built</h3><ul>${p.built.map(b=>`<li>${escape(b)}</li>`).join('')}</ul></section></div>
      <div class="diagram-heading"><h3>How it works</h3><button class="diagram-toggle" aria-expanded="false" aria-controls="mermaid-source">View Mermaid source</button></div>
      <div class="diagram-panel"><p>A high-level overview of the workflow.</p><div id="workflow-diagram"><ol class="workflow-text">${p.steps.map(s=>`<li><strong>${escape(s[0])}</strong><span>${escape(s[1])}</span></li>`).join('')}</ol></div></div><pre class="diagram-source" id="mermaid-source" hidden>${escape(p.diagram)}</pre>
      <h3>The toolkit</h3><div class="case-tools">${p.allTools.map(t=>`<span class="tag">${escape(t)}</span>`).join('')}</div><div class="case-impact"><strong>The outcome</strong>${escape(p.impact)}</div>
      ${p.note ? `<p class="case-note">${escape(p.note)}</p>` : ''}
      ${p.screenshot ? `<details class="screenshot-details"><summary>See the original project screenshot</summary><img class="case-screenshot" src="assets/${p.screenshot}" alt="Original screenshot of ${escape(p.fullTitle)}" loading="lazy"></details>` : ''}
      <div class="case-actions"><a class="button button-green" href="https://cal.com/ayoub-amz-9o5ebr/30-min-meeting" target="_blank" rel="noopener">Let’s build something like this</a>${p.live ? `<a class="button button-outline" href="${p.live}" target="_blank" rel="noopener">Explore the live app</a>` : ''}<button class="text-link next-project" data-next="${projects[(projects.indexOf(p)+1)%projects.length].id}">Next project</button></div></div>`;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('dialog-open');
    dialog.scrollTop = 0;
    document.querySelector('.dialog-close').focus({preventScroll:true});
    if (updateHash) history.pushState({project:id},'',`#project-${id}`);
    renderDiagram(p,token);
  }

  function closeProject(updateHash = true) {
    if (!dialog.open) return;
    diagramSequence++;
    dialog.close();
    document.body.classList.remove('dialog-open');
    if (updateHash && location.hash.startsWith('#project-')) history.replaceState(null,'','#work');
    if (opener && !opener.closest('[hidden]')) opener.focus({preventScroll:true});
  }
  grid.addEventListener('click', event => { const button = event.target.closest('[data-project]'); if (button) openProject(button.dataset.project); });
  document.querySelector('.dialog-close').addEventListener('click', () => closeProject());
  document.querySelector('.dialog-brand').addEventListener('click', event => { event.preventDefault(); closeProject(); });
  dialog.addEventListener('cancel', e => { e.preventDefault(); closeProject(); });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) closeProject();
  });
  content.addEventListener('click', e => {
    const toggle = e.target.closest('.diagram-toggle');
    if (toggle) { const source = content.querySelector('#mermaid-source'); source.hidden = !source.hidden; toggle.setAttribute('aria-expanded',String(!source.hidden)); toggle.textContent = source.hidden ? 'View Mermaid source' : 'Hide Mermaid source'; }
    const next = e.target.closest('[data-next]');
    if (next) openProject(next.dataset.next);
  });
  window.addEventListener('popstate', () => { if (location.hash.startsWith('#project-')) openProject(location.hash.slice(9),false); else closeProject(false); });
  if (location.hash.startsWith('#project-')) openProject(location.hash.slice(9),false);
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
