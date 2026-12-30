// Apply the theme before first paint, even when pages open directly from disk.
(() => {
  const html = document.documentElement;
  let savedTheme, savedMotion;
  try {
    savedTheme = localStorage.getItem('sea-theme');
    savedMotion = localStorage.getItem('sea-motion');
  } catch {}
  html.classList.toggle('night',savedTheme==='night');
  html.classList.toggle('still',savedMotion==='false' || matchMedia('(prefers-reduced-motion: reduce)').matches);
})();
