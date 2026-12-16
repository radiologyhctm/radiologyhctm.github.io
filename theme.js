(function () {
  try {
    if (localStorage.getItem('oncall:theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', '#0b1020');
    }
  } catch (e) {}
})();
