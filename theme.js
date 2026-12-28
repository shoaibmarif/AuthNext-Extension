// Runs before the page is drawn, so the saved look shows without a flash.
function applyLook() {
  const { dataset, style } = document.documentElement;
  for (const name of ['theme', 'color', 'list', 'menu', 'blur']) dataset[name] = localStorage[name] ?? '';
  style.setProperty('--code-size', localStorage.size ? `${localStorage.size}px` : '');
}
applyLook();
