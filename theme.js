(function () {
  try {
    var m = document.querySelector('meta[name="theme-color"]');
    if (localStorage.getItem('oncall:theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (m) m.setAttribute('content', '#0b1830');
    } else if (m) {
      m.setAttribute('content', '#e0e7ff');
    }
  } catch (e) {}
})();
