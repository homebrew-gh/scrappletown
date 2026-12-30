// The front page. The cabinet: point at a machine or its line in the list and both light up.
{
  const light = e => {
    const hero = document.querySelector('.hero'); if (!hero) return;
    const m = e.target.closest?.('.hero [data-m]')?.dataset.m;
    for (const n of hero.querySelectorAll('[data-m]')) n.classList.toggle('on', n.dataset.m === m);
  };
  // The software list: point at an app and its picture shows, and stays until another app is pointed at.
  const show = e => {
    const app = e.target.closest?.('[data-app]')?.dataset.app; if (!app) return;
    for (const n of document.querySelectorAll('[data-app]')) n.classList.toggle('on', n.dataset.app === app);
    for (const n of document.querySelectorAll('[data-shot]')) n.classList.toggle('on', n.dataset.shot === app);
  };
  document.addEventListener('pointerover', show);
  document.addEventListener('focusin', show);
  document.addEventListener('pointerover', light);
  document.addEventListener('focusin', light);
}
