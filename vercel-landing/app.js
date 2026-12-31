(function () {
  var API_ORIGIN = 'https://lazyeye.onrender.com';
  var HEALTH_URL = API_ORIGIN + '/api/health';

  var GAMES = [
    {
      name: 'Tetris',
      category: 'spatial',
      icon: './images/tetris-mascot.svg',
      tag: 'Spatial Fusion',
      desc: 'Falling blocks appear to the amblyopic eye while the grid stays with the fellow eye.',
      target: 'Binocular Stereopsis',
      input: 'Keyboard / Arrows',
    },
    {
      name: 'Snake',
      category: 'tracking',
      icon: './images/snake-mascot.svg',
      tag: 'Pursuit Tracking',
      desc: 'Snake body and food targets split across red and cyan lenses for smooth coordination.',
      target: 'Pursuit Tracking',
      input: 'Keyboard / Swipe',
    },
    {
      name: 'Flappy Bird',
      category: 'tracking',
      icon: './images/flappy-mascot.svg',
      tag: 'Visual Timing',
      desc: 'Navigate altitude gates requiring simultaneous dual-eye recognition to clear obstacles.',
      target: 'Saccadic Latency',
      input: 'Space / Tap',
    },
    {
      name: 'Ping Pong',
      category: 'tracking',
      icon: './images/pingpong-mascot.svg',
      tag: 'Depth Perception',
      desc: 'Fast-paced ball tracking tuned to dynamic disparity and acuity thresholds.',
      target: 'Depth & Reaction',
      input: 'Mouse / Trackpad',
    },
    {
      name: 'Bubble Shooter',
      category: 'fixation',
      icon: './images/bubbles-mascot.svg',
      tag: 'Foveal Fixation',
      desc: 'Central targets isolate the amblyopic eye fovea to help break suppression.',
      target: 'Foveal Acuity',
      input: 'Mouse / Touch',
    },
    {
      name: 'Sticky Holds',
      category: 'spatial',
      icon: './images/stickyholds-mascot.svg',
      tag: 'Motor Coordination',
      desc: 'Stretch a bridge across pillars accurately using binocular depth judgement.',
      target: 'Hand-Eye Precision',
      input: 'Keyboard / Touch',
    },
  ];

  // Year stamp
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Light / Dark theme toggle
  var toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('lazyeye-theme', next);
      } catch (e) {}
    });
  }

  // Render games catalog with category filter
  var grid = document.getElementById('games-grid');
  function renderGames(filter) {
    if (!grid) return;
    var items =
      filter === 'all'
        ? GAMES
        : GAMES.filter(function (g) {
            return g.category === filter;
          });
    grid.innerHTML = items
      .map(function (g) {
        return (
          '<article class="game-card">' +
          '<div>' +
          '<div class="game-top">' +
          '<div class="game-icon"><img src="' +
          g.icon +
          '" alt="' +
          g.name +
          '" /></div>' +
          '<span class="chip">' +
          g.tag +
          '</span>' +
          '</div>' +
          '<h3>' +
          g.name +
          '</h3>' +
          '<p>' +
          g.desc +
          '</p>' +
          '</div>' +
          '<div class="game-meta">' +
          '<div class="meta-line"><span>Focus: <strong>' +
          g.target +
          '</strong></span><span>' +
          g.input +
          '</span></div>' +
          '<a class="btn btn-secondary btn-sm" data-portal-link="/Login_view" href="' +
          API_ORIGIN +
          '/Login_view">Launch Module &rarr;</a>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
    bindPortalLinks();
  }

  var filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterButtons.forEach(function (b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');
      renderGames(btn.getAttribute('data-filter') || 'all');
    });
  });

  // Silent background wake-up for Render Free backend
  var backendState = 'waking'; // 'waking' | 'ready' | 'degraded'
  var pendingUrl = null;
  var retryTimer = null;

  var statusBadge = document.getElementById('status-badge');
  var statusText = document.getElementById('status-text');
  var serverNote = document.getElementById('server-note');
  var dialog = document.getElementById('wakeup-dialog');
  var wakeupDirect = document.getElementById('wakeup-direct');
  var wakeupCancel = document.getElementById('wakeup-cancel');

  function setStatus(state, label, note) {
    backendState = state;
    if (statusBadge) statusBadge.setAttribute('data-state', state);
    if (statusText) statusText.textContent = label;
    if (serverNote) serverNote.textContent = note || '';

    if (pendingUrl && (state === 'ready' || state === 'degraded')) {
      var target = pendingUrl;
      pendingUrl = null;
      window.location.href = target;
    }
  }

  function pingBackend() {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timeoutId = controller
      ? setTimeout(function () {
          controller.abort();
        }, 15000)
      : null;

    fetch(HEALTH_URL, {
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    })
      .then(function (res) {
        if (timeoutId) clearTimeout(timeoutId);
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            if (res.ok && data.status !== 'degraded') {
              setStatus('ready', 'Portal online', '');
            } else {
              // Server is awake (HTTP responded), even if DB is disconnected
              setStatus(
                'degraded',
                'Portal awake · DB offline',
                'Portal server is awake, but the database is currently disconnected.'
              );
            }
          });
      })
      .catch(function () {
        if (timeoutId) clearTimeout(timeoutId);
        setStatus('waking', 'Waking portal…', '');
        clearTimeout(retryTimer);
        retryTimer = setTimeout(pingBackend, 4000);
      });
  }

  function bindPortalLinks() {
    document.querySelectorAll('[data-portal-link]').forEach(function (el) {
      if (el.getAttribute('data-bound') === '1') return;
      el.setAttribute('data-bound', '1');
      el.addEventListener('click', function (e) {
        var path = el.getAttribute('data-portal-link') || '/Login_view';
        var fullUrl = API_ORIGIN + path;
        if (backendState === 'ready' || backendState === 'degraded') {
          return; // navigate directly with zero delay
        }
        if (dialog && typeof dialog.showModal === 'function') {
          e.preventDefault();
          pendingUrl = fullUrl;
          if (wakeupDirect) wakeupDirect.setAttribute('href', fullUrl);
          dialog.showModal();
          pingBackend();
        }
      });
    });
  }

  if (wakeupCancel && dialog) {
    wakeupCancel.addEventListener('click', function () {
      pendingUrl = null;
      dialog.close();
    });
  }

  renderGames('all');
  bindPortalLinks();
  setStatus('waking', 'Connecting…', '');
  pingBackend();
})();
