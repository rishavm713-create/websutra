(function () {
  var SENTENCE = "A launch site for our new motorcycle. Night ride, loud, pre-order button.";
  var typed = document.getElementById("typed");
  var frame = document.getElementById("siteFrame");
  var box = document.getElementById("promptBox");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showAll() {
    typed.textContent = SENTENCE;
    frame.classList.add("open");
  }

  if (reduce) {
    showAll();
    return;
  }

  var started = false;

  function run() {
    if (started) return;
    started = true;
    var i = 0;
    var timer = setInterval(function () {
      i++;
      typed.textContent = SENTENCE.slice(0, i);
      if (i >= SENTENCE.length) {
        clearInterval(timer);
        setTimeout(function () { frame.classList.add("open"); }, 500);
      }
    }, 38);
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      });
    }, { threshold: 0.4 });
    io.observe(box);
  } else {
    run();
  }
})();
