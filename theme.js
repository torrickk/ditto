// Light or dark, before the first paint: a chosen dark must not start with a white flash. The choice is made in Settings (src/app/theme.ts).
{
  const phone = matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    let choice = null;
    try { choice = localStorage.getItem('ditto:theme'); } catch { /* then the phone decides */ }
    const dark = choice ? choice === 'dark' : phone.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    // The strip behind the clock. The same values as --paper in src/ui/base.css.
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0f1011' : '#ffffff';
  };
  apply();
  phone.addEventListener('change', apply);
  addEventListener('ditto:theme', apply);
}
