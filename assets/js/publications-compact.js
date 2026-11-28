document.querySelectorAll('.publications-compact .publication-entry-compact').forEach(entry => {
  // Preserve links to the original BibTeX key when that fragment is available.
  if (!document.getElementById(entry.dataset.entryKey)) {
    entry.id = entry.dataset.entryKey;
  }

  entry.querySelectorAll('button[aria-controls]').forEach(button => {
    const panel = entry.querySelector('#' + CSS.escape(button.getAttribute('aria-controls')));
    if (!panel) return;

    button.addEventListener('click', () => {
      const expanded = panel.hidden;
      panel.hidden = !expanded;
      panel.classList.toggle('open', expanded);
      button.setAttribute('aria-expanded', String(expanded));
    });
  });
});
