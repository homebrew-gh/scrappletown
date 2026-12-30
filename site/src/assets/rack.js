// Two lists that follow the pointer and hold the last thing pointed at.
{
  // The home lab: a machine in the cabinet drawing and its notes light up together.
  const pick = m => { for (const n of document.querySelectorAll('.lab [data-m]')) n.classList.toggle('on', n.dataset.m === m); };
  const light = e => { const m = e.target.closest?.('.lab [data-m]')?.dataset.m; if (m) pick(m); };
  // Clicking the drawing brings the notes into view, for phones where they sit below it.
  document.addEventListener('click', e => {
    const m = e.target.closest?.('.lab svg [data-m]')?.dataset.m; if (!m) return;
    pick(m); document.getElementById(m)?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  // Links such as /home-lab/#mac arrive with that machine lit.
  const arrive = () => { const n = document.getElementById(location.hash.slice(1)); if (n?.matches('.lab .machine')) pick(n.dataset.m); };
  addEventListener('hashchange', arrive); arrive();
  // The software list: point at an app and its picture shows, and stays until another app is pointed at.
  const show = e => {
    const app = e.target.closest?.('[data-app]')?.dataset.app; if (!app) return;
    for (const n of document.querySelectorAll('[data-app]')) n.classList.toggle('on', n.dataset.app === app);
    for (const n of document.querySelectorAll('[data-shot]')) n.classList.toggle('on', n.dataset.shot === app);
  };
  document.addEventListener('pointerover', show);
  document.addEventListener('focusin', show);
  // Moving the pointer counts; the page scrolling under a resting one does not.
  document.addEventListener('pointermove', light);
  document.addEventListener('focusin', light);
}
