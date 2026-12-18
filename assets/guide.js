// Winter Arc guides: live countdown, late-start date, checklist and contract.
(function () {
  var DAY = 86400000;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmt(d) { return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  // ---- Countdown: inside the season shows "Day N of 92", outside counts down to October 1.
  document.querySelectorAll('[data-countdown]').forEach(function (box) {
    var label = box.querySelector('.cd-label'), big = box.querySelector('.cd-big'),
        sub = box.querySelector('.cd-sub'), units = box.querySelector('.cd-units'), bar = box.querySelector('.bar i');
    function tick() {
      var now = new Date(), y = now.getFullYear();
      var start = new Date(y, 9, 1), end = new Date(y, 11, 31, 23, 59, 59);
      if (now >= start && now <= end) {
        var total = Math.round((midnight(end) - start) / DAY) + 1;
        var day = Math.floor((midnight(now) - start) / DAY) + 1;
        label.textContent = 'WINTER ARC ' + y + ' IS LIVE';
        big.innerHTML = 'DAY <span>' + day + '</span> / ' + total;
        var left = total - day;
        sub.textContent = 'Oct 1 → Dec 31 = ' + total + ' days · ' + (left === 0 ? 'last day' : left + (left === 1 ? ' day left' : ' days left'));
        units.hidden = true;
        bar.parentNode.hidden = false;
        bar.style.width = (day / total * 100).toFixed(1) + '%';
      } else {
        var next = now < start ? start : new Date(y + 1, 9, 1);
        var ms = next - now, d = Math.floor(ms / DAY);
        label.textContent = 'WINTER ARC ' + next.getFullYear() + ' STARTS IN';
        big.innerHTML = '<span>' + d + '</span> DAYS';
        sub.textContent = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][next.getDay()] + ', ' + fmt(next);
        units.hidden = false;
        units.innerHTML = '<div><b>' + pad(Math.floor(ms / 3600000) % 24) + '</b><small>HOURS</small></div>' +
          '<div><b>' + pad(Math.floor(ms / 60000) % 60) + '</b><small>MIN</small></div>' +
          '<div><b>' + pad(Math.floor(ms / 1000) % 60) + '</b><small>SEC</small></div>';
        bar.parentNode.hidden = true;
      }
    }
    tick();
    setInterval(tick, 1000);
  });

  // ---- "Start today" end date (90 days including today).
  document.querySelectorAll('[data-late-start]').forEach(function (el) {
    var t = midnight(new Date());
    el.textContent = fmt(new Date(t.getTime() + 89 * DAY));
  });
  document.querySelectorAll('[data-today]').forEach(function (el) { el.textContent = fmt(new Date()); });

  // ---- Checklist with a live count, kept for today on this device.
  document.querySelectorAll('[data-checklist]').forEach(function (list) {
    var boxes = list.querySelectorAll('input[type=checkbox]'), count = list.querySelector('.cl-count');
    var key = 'wa-checklist-' + new Date().toDateString();
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
    boxes.forEach(function (b, i) {
      if (saved[i]) b.checked = true;
      b.addEventListener('change', function () {
        saved[i] = b.checked;
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
        update();
      });
    });
    function update() {
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done++; });
      count.textContent = done + ' / ' + boxes.length;
    }
    update();
  });

  // ---- Print buttons (Save as PDF).
  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });

  // ---- Lock-screen pictures 1080×1920 (rules, checklist, contract share this frame).
  function frame(kicker) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#0d1626'); bg.addColorStop(1, '#04060b');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    var glow = g.createRadialGradient(540, 120, 10, 540, 120, 700); glow.addColorStop(0, 'rgba(0,242,254,0.25)'); glow.addColorStop(1, 'rgba(0,242,254,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 1080, 900);
    g.strokeStyle = 'rgba(0,242,254,0.45)'; g.lineWidth = 3; g.strokeRect(60, 60, 960, 1800);
    g.textAlign = 'center'; g.fillStyle = '#00f2fe'; g.font = '800 34px system-ui, sans-serif'; g.fillText(kicker, 540, 200);
    return { c: c, g: g };
  }
  function fit(g, text, max) {
    if (g.measureText(text).width <= max) return text;
    while (text.length > 1 && g.measureText(text + '…').width > max) text = text.slice(0, -1);
    return text + '…';
  }
  function download(canvas, name) {
    var a = document.createElement('a'); a.download = name; a.href = canvas.toDataURL('image/png'); a.click();
  }

  // ---- Save as image: the rules or the checklist as a lock-screen picture.
  function listImage(kind) {
    var rows = [], title, foot;
    if (kind === 'rules') {
      title = 'MY RULES'; foot = 'No negotiating with yourself.';
      document.querySelectorAll('.rules .rule').forEach(function (r) {
        var pill = r.querySelector('.pill');
        rows.push({ t: r.querySelector('h3').textContent, s: pill && pill.textContent === 'OPTIONAL' ? 'optional' : '' });
      });
    } else {
      title = 'DAILY CHECKLIST'; foot = 'Tick it. Close the day.';
      document.querySelectorAll('[data-checklist] .cl-text').forEach(function (el) {
        var small = el.querySelector('small');
        rows.push({ t: el.firstChild.textContent, s: small ? small.textContent : '', box: true });
      });
    }
    var f = frame('WINTER ARC'), g = f.g;
    g.fillStyle = '#ffffff'; g.font = '120px Anton, Impact, sans-serif'; g.fillText(title, 540, 350);
    var step = Math.min(132, 1180 / Math.max(rows.length, 1)), y = 500;
    g.textAlign = 'left';
    rows.forEach(function (r, i) {
      if (r.box) { g.strokeStyle = '#00f2fe'; g.lineWidth = 4; g.strokeRect(124, y - 44, 52, 52); }
      else { g.fillStyle = '#00f2fe'; g.font = '56px Anton, Impact, sans-serif'; g.fillText(pad(i + 1), 120, y); }
      g.fillStyle = '#e6edf7'; g.font = '600 46px system-ui, sans-serif'; g.fillText(fit(g, r.t, 720), 220, y);
      if (r.s) { g.fillStyle = '#7d8aa0'; g.font = '30px system-ui, sans-serif'; g.fillText(fit(g, r.s, 720), 220, y + 40); }
      y += step;
    });
    g.textAlign = 'center'; g.fillStyle = '#9aa8bd'; g.font = 'italic 40px system-ui, sans-serif'; g.fillText(foot, 540, 1730);
    g.fillStyle = '#00f2fe'; g.font = '800 28px system-ui, sans-serif'; g.fillText('winterarc.fit', 540, 1800);
    return f.c;
  }
  window.waListImage = listImage;
  document.querySelectorAll('[data-image]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.getAttribute('data-image');
      var go = function () { download(listImage(kind), 'winter-arc-' + kind + '.png'); };
      if (document.fonts && document.fonts.load) document.fonts.load('120px Anton').then(go, go); else go();
    });
  });

  // ---- Contract: the form fills the paper in real time.
  var form = document.querySelector('[data-contract]');
  if (!form) return;
  var paper = document.querySelector('.paper');
  function val(name) { var el = form.querySelector('[name=' + name + ']'); return el ? el.value.trim() : ''; }
  var startInput = form.querySelector('[name=start]');
  if (!startInput.value) {
    var t = new Date();
    startInput.value = t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
  }
  function render() {
    var name = val('name') || 'Your name';
    var days = parseInt(val('days'), 10) || 90;
    var s = new Date(val('start') + 'T00:00:00');
    if (isNaN(s)) s = midnight(new Date());
    var e = new Date(s.getTime() + (days - 1) * DAY);
    paper.querySelector('[data-p=name]').textContent = name;
    paper.querySelector('[data-p=days]').textContent = days;
    paper.querySelector('[data-p=dates]').textContent = fmt(s) + ' → ' + fmt(e);
    var items = [];
    form.querySelectorAll('[name=nn]').forEach(function (i) { if (i.value.trim()) items.push(i.value.trim()); });
    var ul = paper.querySelector('.p-list');
    ul.innerHTML = '';
    items.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
    paper.querySelector('[data-p=penalty]').textContent = val('penalty') || 'start again from Day 1';
    paper.querySelector('[data-p=sig]').textContent = val('sig');
    paper.querySelector('[data-p=signed]').textContent = fmt(midnight(new Date()));
  }
  form.addEventListener('input', render);
  render();

  // Save as image: draws the contract on a 1080×1920 canvas for a phone lock screen.
  var imgBtn = document.querySelector('[data-contract-image]');
  if (imgBtn) imgBtn.addEventListener('click', function () {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#0d1626'); bg.addColorStop(1, '#04060b');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    var glow = g.createRadialGradient(540, 120, 10, 540, 120, 700); glow.addColorStop(0, 'rgba(0,242,254,0.25)'); glow.addColorStop(1, 'rgba(0,242,254,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 1080, 900);
    g.strokeStyle = 'rgba(0,242,254,0.45)'; g.lineWidth = 3; g.strokeRect(60, 60, 960, 1800);
    g.textAlign = 'center';
    g.fillStyle = '#00f2fe'; g.font = '800 34px system-ui, sans-serif'; g.fillText('WINTER ARC · CONTRACT', 540, 200);
    g.fillStyle = '#ffffff'; g.font = '120px Anton, Impact, sans-serif';
    g.fillText(paper.querySelector('[data-p=days]').textContent + ' DAYS', 540, 350);
    g.fillStyle = '#9aa8bd'; g.font = '36px system-ui, sans-serif'; g.fillText(paper.querySelector('[data-p=dates]').textContent, 540, 420);
    g.textAlign = 'left'; g.fillStyle = '#e6edf7'; g.font = '600 44px system-ui, sans-serif';
    var y = 560;
    paper.querySelectorAll('.p-list li').forEach(function (li, i) {
      g.fillStyle = '#00f2fe'; g.font = '56px Anton, Impact, sans-serif'; g.fillText(pad(i + 1), 130, y);
      g.fillStyle = '#e6edf7'; g.font = '600 44px system-ui, sans-serif'; g.fillText(li.textContent.slice(0, 34), 230, y);
      y += 110;
    });
    g.fillStyle = '#9aa8bd'; g.font = '36px system-ui, sans-serif';
    g.fillText('If I break my word: ' + paper.querySelector('[data-p=penalty]').textContent, 130, Math.max(y + 40, 1300));
    g.fillStyle = '#ffffff'; g.font = 'italic 72px "Segoe Script", "Brush Script MT", cursive';
    g.fillText(paper.querySelector('[data-p=sig]').textContent || paper.querySelector('[data-p=name]').textContent, 130, 1640);
    g.fillStyle = '#5d6b80'; g.font = '800 28px system-ui, sans-serif'; g.fillText('SIGNED · ' + paper.querySelector('[data-p=signed]').textContent.toUpperCase(), 130, 1700);
    g.textAlign = 'right'; g.fillStyle = '#00f2fe'; g.fillText('winterarc.fit', 950, 1800);
    var a = document.createElement('a'); a.download = 'winter-arc-contract.png'; a.href = c.toDataURL('image/png'); a.click();
  });
})();
