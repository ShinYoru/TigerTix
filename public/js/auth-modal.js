/**
 * TigerTix - auth-modal.js
 *
 * Handles:
 *  1. Auth Modal (Sign In / Sign Up), Navbar State & Profile Dropdown
 *  2. Mobile Navigation Drawer & Mobile Search Bar
 *  3. Account Settings Page Logic (using localStorage)
 */

/* =====================================================================
   PART 1: AUTH MODAL, NAVBAR, & MOBILE DRAWER / SEARCH
   ===================================================================== */
(function () {
  'use strict';

  /* ---- Safe localStorage helpers ---- */
  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function deleteStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  /* ---- Shared Auth API ---- */
  var TigerAuth = {
    KEY: 'tigertix_user',
    TOKEN_KEY: 'tigertix_token',

    getUser: function () {
      var raw = readStorage(this.KEY);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    },

    getToken: function () {
      return readStorage(this.TOKEN_KEY);
    },

    login: function (name, email, phone, token, id) {
      writeStorage(this.KEY, JSON.stringify({
        id: id || null,
        name: name,
        email: email,
        phone: phone || null
      }));
      if (token) {
        writeStorage(this.TOKEN_KEY, token);
      }
      updateNavbar();
    },

    logout: function () {
      deleteStorage(this.KEY);
      deleteStorage(this.TOKEN_KEY);
      deleteStorage('tigertix_user_phone');
      updateNavbar();
    }
  };

  TigerAuth.open = openModal;
  TigerAuth.close = closeModal;
  TigerAuth.updateNavbar = updateNavbar;
  window.TigerAuth = TigerAuth;

  /* ---- Navbar Sign In / Profile Pill ---- */
  function updateNavbar() {
    var user = TigerAuth.getUser();
    var signInBtn = document.getElementById('navSignInBtn');
    var userArea = document.getElementById('navUserArea');
    var greetEl = document.getElementById('navGreeting');

    if (!signInBtn || !userArea) return;

    if (user) {
      var firstName = (user.name || 'Tiger').split(' ')[0];
      if (!firstName || firstName.toLowerCase() === 'user') {
        firstName = 'Tiger';
      }
      if (greetEl) greetEl.textContent = 'Hi, ' + firstName + '!';
      signInBtn.style.display = 'none';
      userArea.style.display = 'flex';
    } else {
      signInBtn.style.display = '';
      userArea.style.display = 'none';
    }
  }

  /* ---- Profile Dropdown ---- */
  function setupDropdown() {
    var trigger = document.getElementById('navUserArea');
    var dropdown = document.getElementById('navDropdown');
    if (!trigger || !dropdown) return;

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = dropdown.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', function () {
      dropdown.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    });

    dropdown.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    var signOutLink = document.getElementById('navSignOut');
    if (signOutLink) {
      signOutLink.addEventListener('click', function (e) {
        e.preventDefault();
        TigerAuth.logout();
        dropdown.classList.remove('is-open');
      });
    }
  }

  /* ---- Modal & Validation Helpers ---- */
  var HOLE_COUNT = 16;

  function buildHoles(el) {
    if (!el) return;
    el.innerHTML = '';
    for (var i = 0; i < HOLE_COUNT; i++) {
      var hole = document.createElement('div');
      hole.className = 'auth-film-hole';
      el.appendChild(hole);
    }
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function hasSpecialChar(val) {
    var specialChars = '!@#$%^&*()-_=+[]{};\':",.<>?/\\|`~';
    for (var i = 0; i < val.length; i++) {
      if (specialChars.indexOf(val.charAt(i)) !== -1) 
        return true;
    }
    return false;
  }

  function showInputError(input, message) {
    if (!input) 
      return;
    input.classList.add('is-invalid');
    var parent = input.closest('.auth-field') || input.parentElement;
    if (!parent) 
      return;

    var err = parent.querySelector('.auth-field-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'auth-field-error';
      parent.appendChild(err);
    }
    err.textContent = message;
    err.classList.add('is-visible');
  }

  function clearInputError(input) {
    if (!input) 
      return;
    input.classList.remove('is-invalid');
    var parent = input.closest('.auth-field') || input.parentElement;
    if (!parent) 
      return;

    var err = parent.querySelector('.auth-field-error');
    if (err) {
      err.textContent = '';
      err.classList.remove('is-visible');
    }
  }

  function resetForms() {
    var ids = [
      'authSignupName', 'authSignupEmail', 'authSignupPwd', 'authSignupConfirm',
      'authLoginEmail', 'authLoginPwd', 'authLoginRemember'
    ];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) 
        return;
      clearInputError(el);
      if (el.type === 'checkbox') {
        el.checked = false;
      } else {
        el.value = '';
      }
    });

    ['authRuleLen', 'authRuleUpper', 'authRuleNum', 'authRuleSpecial'].forEach(function (id) {
      var ruleEl = document.getElementById(id);
      if (ruleEl) ruleEl.classList.remove('met');
    });
  }

  function switchTab(tab) {
    var tabSignup = document.getElementById('authTabSignup');
    var tabLogin = document.getElementById('authTabLogin');
    var viewSignup = document.getElementById('authViewSignup');
    var viewLogin = document.getElementById('authViewLogin');
    if (!tabSignup || !tabLogin || !viewSignup || !viewLogin) 
      return;

    resetForms();
    var isSignup = (tab === 'signup');
    tabSignup.classList.toggle('active', isSignup);
    viewSignup.classList.toggle('active', isSignup);
    tabLogin.classList.toggle('active', !isSignup);
    viewLogin.classList.toggle('active', !isSignup);
  }

  function openModal(tab) {
    var overlay = document.getElementById('authOverlay');
    if (!overlay) 
      return;
    resetForms();
    switchTab(tab || 'signup');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    var overlay = document.getElementById('authOverlay');
    if (!overlay) 
      return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    resetForms();
  }

  function getPwdRuleStatus(val) {
    return {
      authRuleLen: val.length >= 8,
      authRuleUpper: /[A-Z]/.test(val),
      authRuleNum: /[0-9]/.test(val),
      authRuleSpecial: hasSpecialChar(val)
    };
  }

  function validatePwd(val) {
    var rules = getPwdRuleStatus(val);
    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('met', rules[id]);
    });
    return rules.authRuleLen && rules.authRuleUpper && rules.authRuleNum && rules.authRuleSpecial;
  }

  function initPasswordToggles() {
    if (window._pwTogglesDelegated) 
      return;
    window._pwTogglesDelegated = true;

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.pw-toggle-btn');
      if (!btn) 
        return;
      e.preventDefault();
      e.stopPropagation();

      var wrap = btn.closest('.pw-field-wrap');
      var input = wrap ? wrap.querySelector('input') : null;
      if (!input) 
        return;

      var isPassword = (input.type === 'password');
      input.type = isPassword ? 'text' : 'password';

      var eyeOn = btn.querySelector('.eye-icon');
      var eyeOff = btn.querySelector('.eye-off-icon');
      if (eyeOn && eyeOff) {
        eyeOn.style.display = isPassword ? 'none' : 'block';
        eyeOff.style.display = isPassword ? 'block' : 'none';
      }
    });
  }

  /* ---- Mobile Drawer & Mobile Search ---- */
  function setupMobileDrawer() {
    var toggle = document.getElementById('mobNavToggle');
    var drawer = document.getElementById('mobDrawer');
    var closeBtn = document.getElementById('mobDrawerClose');
    var searchTrig = document.getElementById('mobSearchTrigger');
    var searchBar = document.getElementById('mobSearchBar');
    var searchInput = document.getElementById('mobSearchInput');
    var searchClose = document.getElementById('mobSearchBarClose');
    var searchRes = document.getElementById('mobSearchResults');

    function openDrawer() {
      if (!drawer) 
        return;
      closeMobSearch();
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
      if (!drawer) 
        return;
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    if (toggle) toggle.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    if (drawer) {
      drawer.querySelectorAll('.mob-nav-link').forEach(function (link) {
        link.addEventListener('click', function (e) {
          var href = link.getAttribute('href');
          var isSamePage = href && window.location.pathname.endsWith(href.split('?')[0]);
          if (!href || href === '#' || isSamePage) {
            closeDrawer();
            return;
          }
          e.preventDefault();
          closeDrawer();
          function onTransitionEnd() {
            drawer.removeEventListener('transitionend', onTransitionEnd);
            window.location.href = href;
          }
          drawer.addEventListener('transitionend', onTransitionEnd);
        });
      });

      var touchStartX = 0;
      drawer.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      drawer.addEventListener('touchend', function (e) {
        if (e.changedTouches[0].screenX - touchStartX < -60) closeDrawer();
      }, { passive: true });
    }

    function updateMobSearchPos() {
      if (!searchBar) 
        return;
      var header = document.querySelector('.site-header');
      var bottom = header ? Math.floor(header.getBoundingClientRect().bottom) : 56;
      searchBar.style.setProperty('--mob-search-top', Math.max(0, bottom) + 'px');
    }

    function clearSearchResults() {
      if (!searchRes) 
        return;
      searchRes.classList.remove('is-open');
      searchRes.innerHTML = '';
    }

    function openMobSearch() {
      if (!searchBar) 
        return;
      updateMobSearchPos();
      searchBar.classList.add('is-open');
      var headerSearchBtn = document.getElementById('searchBtn');
      if (headerSearchBtn) headerSearchBtn.setAttribute('aria-expanded', 'true');
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      clearSearchResults();
    }

    function closeMobSearch() {
      if (!searchBar) 
        return;
      searchBar.classList.remove('is-open');
      var headerSearchBtn = document.getElementById('searchBtn');
      if (headerSearchBtn) headerSearchBtn.setAttribute('aria-expanded', 'false');
      clearSearchResults();
    }

    function toggleMobSearch() {
      if (!searchBar) 
        return;
      if (searchBar.classList.contains('is-open')) {
        closeMobSearch();
      } else {
        openMobSearch();
      }
    }

    window.TigerMobileSearch = {
      open: openMobSearch,
      close: closeMobSearch,
      toggle: toggleMobSearch
    };

    if (searchTrig) {
      searchTrig.addEventListener('click', function (e) {
        e.stopPropagation();
        openMobSearch();
      });
    }
    if (searchClose) searchClose.addEventListener('click', closeMobSearch);

    window.addEventListener('scroll', function () {
      if (searchBar && searchBar.classList.contains('is-open')) updateMobSearchPos();
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!searchBar || !searchBar.classList.contains('is-open')) 
        return;
      if (window.matchMedia && !window.matchMedia('(max-width: 768px)').matches) {
        closeMobSearch();
      } else {
        updateMobSearchPos();
      }
    });

    document.addEventListener('click', function (e) {
      if (!searchBar || !searchBar.classList.contains('is-open')) 
        return;
      var headerSearchBtn = document.getElementById('searchBtn');
      if (searchBar.contains(e.target)) 
        return;
      if (headerSearchBtn && headerSearchBtn.contains(e.target)) 
        return;
      if (searchTrig && searchTrig.contains(e.target)) 
        return;
      closeMobSearch();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && searchBar && searchBar.classList.contains('is-open')) {
        closeMobSearch();
      }
    });

    if (searchInput && searchRes) {
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          var firstLink = searchRes.querySelector('.mob-search-result-item');
          if (firstLink) {
            e.preventDefault();
            firstLink.click();
          }
        }
      });
    }

    function escapeHtml(str) {
      if (!str) 
        return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    var FALLBACK_MOVIES = [
      {
        title: '2 Valid IDs',
        badge: 'PG',
        meta: 'Drama \u2022 1hr 33m',
        poster: 'images/2-valid-ids.jpeg',
        url: 'booking.html?movie=2+Valid+IDs',
        genre: 'Drama \u2022 1hr 33m'
      },
      {
        title: 'The Odyssey',
        badge: 'PG',
        meta: 'Fantasy \u2022 1hr 52m',
        poster: 'images/the-odyssey.jpg',
        url: 'booking.html?movie=The+Odyssey',
        genre: 'Fantasy \u2022 1hr 52m'
      },
      {
        title: 'Toy Story 5',
        badge: 'PG',
        meta: 'Adventure \u2022 1hr 42m',
        poster: 'images/toystory-5.jpg',
        url: 'booking.html?movie=Toy+Story+5',
        genre: 'Adventure \u2022 1hr 42m'
      },
      {
        title: 'Wicked: For Good',
        badge: 'PG',
        meta: 'Fantasy \u2022 2hr 18m',
        poster: 'images/wicked.jpeg',
        url: 'booking.html?movie=Wicked%3A%20For%20Good&mode=coming-soon',
        genre: 'Fantasy \u2022 2hr 18m'
      },
      {
        title: 'Moana',
        badge: 'PG',
        meta: 'Animation \u2022 1hr 55m',
        poster: 'images/moana.jpeg',
        url: 'booking.html?movie=Moana&mode=coming-soon',
        genre: 'Animation \u2022 1hr 55m'
      },
      {
        title: 'Spider-Man: Brand New Day',
        badge: 'PG',
        meta: 'Action \u2022 2hr 55m',
        poster: 'images/spiderman.jpeg',
        url: 'booking.html?movie=Spider-Man%3A%20Brand%20New%20Day&mode=coming-soon',
        genre: 'Action \u2022 2hr 55m'
      }
    ];

    function getSearchMovies() {
      if (window.MOVIE_DATA && Array.isArray(window.MOVIE_DATA) && window.MOVIE_DATA.length > 0) {
        return window.MOVIE_DATA;
      }
      return FALLBACK_MOVIES;
    }

    if (searchInput && searchRes) {
      searchInput.addEventListener('input', function () {
        var query = searchInput.value.trim().toLowerCase();
        if (!query) {
          clearSearchResults();
          return;
        }

        var matches = getSearchMovies().filter(function (m) {
          var titleMatch = m.title && m.title.toLowerCase().indexOf(query) !== -1;
          var metaMatch = (m.meta || m.genre || '').toLowerCase().indexOf(query) !== -1;
          return titleMatch || metaMatch;
        }).slice(0, 8);

        if (matches.length === 0) {
          searchRes.innerHTML = '<p class="mob-search-no-results">No movies found for "' + escapeHtml(searchInput.value) + '"</p>';
        } else {
          var html = '';
          matches.forEach(function (m) {
            var targetUrl = m.url || m.bookingUrl || ('booking.html?movie=' + encodeURIComponent(m.title));
            var metaText = m.meta || m.genre || '';
            var posterImg = m.poster || m.posterSrc || '';
            html +=
              '<a href="' + targetUrl + '" class="mob-search-result-item">' +
                (posterImg ? '<img src="' + escapeHtml(posterImg) + '" alt="' + escapeHtml(m.title) + '">' : '') +
                '<div class="mob-search-result-info">' +
                  '<div class="mob-search-result-title">' + escapeHtml(m.title) + '</div>' +
                  (metaText ? '<div class="mob-search-result-meta">' + escapeHtml(metaText) + '</div>' : '') +
                '</div>' +
              '</a>';
          });
          searchRes.innerHTML = html;
        }
        searchRes.classList.add('is-open');
      });

      searchRes.addEventListener('click', closeMobSearch);
    }
  }

  /* ---- Wire Modal & Form Events ---- */
  function setup() {
    initPasswordToggles();

    var overlay = document.getElementById('authOverlay');
    var closeBtn = document.getElementById('authCloseBtn');
    var tabSignup = document.getElementById('authTabSignup');
    var tabLogin = document.getElementById('authTabLogin');
    var toLogin = document.getElementById('authToLogin');
    var toSignup = document.getElementById('authToSignup');
    var pwdInput = document.getElementById('authSignupPwd');
    var confirmPwdInput = document.getElementById('authSignupConfirm');
    var formSignup = document.getElementById('authFormSignup');
    var formLogin = document.getElementById('authFormLogin');
    var signInBtn = document.getElementById('navSignInBtn');

    updateNavbar();
    setupDropdown();
    setupMobileDrawer();

    if (signInBtn) {
      signInBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openModal('login');
      });
    }

    if (!overlay) 
      return;

    buildHoles(document.getElementById('authFilmLeft'));
    buildHoles(document.getElementById('authFilmRight'));

    document.querySelectorAll('.btn-outline').forEach(function (btn) {
      if (btn.id !== 'navSignInBtn' && btn.textContent.trim() === 'Sign In') {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          openModal('login');
        });
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
    });

    if (tabSignup) tabSignup.addEventListener('click', function () { switchTab('signup'); });
    if (tabLogin) tabLogin.addEventListener('click', function () { switchTab('login'); });
    if (toLogin) toLogin.addEventListener('click', function () { switchTab('login'); });
    if (toSignup) toSignup.addEventListener('click', function () { switchTab('signup'); });

    function checkConfirmMatch() {
      if (!confirmPwdInput) 
        return;
      if (!confirmPwdInput.value) {
        clearInputError(confirmPwdInput);
      } else if (pwdInput && pwdInput.value !== confirmPwdInput.value) {
        showInputError(confirmPwdInput, 'Passwords do not match.');
      } else {
        clearInputError(confirmPwdInput);
      }
    }

    if (pwdInput) {
      pwdInput.addEventListener('input', function () {
        validatePwd(pwdInput.value);
        clearInputError(pwdInput);
        if (confirmPwdInput && confirmPwdInput.value) {
          checkConfirmMatch();
        }
      });
    }
    if (confirmPwdInput) {
      confirmPwdInput.addEventListener('input', checkConfirmMatch);
    }

    ['authSignupName', 'authSignupEmail', 'authLoginEmail'].forEach(function (id) {
      var inputEl = document.getElementById(id);
      if (inputEl) {
        inputEl.addEventListener('input', function () {
          clearInputError(inputEl);
        });
      }
    });

    if (formSignup) {
      formSignup.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameInput = document.getElementById('authSignupName');
        var emailInput = document.getElementById('authSignupEmail');
        var signupPwdEl = document.getElementById('authSignupPwd');
        var confirmEl = document.getElementById('authSignupConfirm');

        var name = (nameInput ? nameInput.value : '').trim();
        var email = (emailInput ? emailInput.value : '').trim();
        var pwd = signupPwdEl ? signupPwdEl.value : '';
        var confirmPwd = confirmEl ? confirmEl.value : '';
        var hasError = false;

        if (!name && nameInput) {
          showInputError(nameInput, 'Name is required.');
          hasError = true;
        }

        if (!email) {
          showInputError(emailInput, 'Email address is required.');
          hasError = true;
        } else if (!isValidEmail(email)) {
          showInputError(emailInput, 'Please enter a valid email address (e.g., user@example.com).');
          hasError = true;
        }

        if (!pwd) {
          showInputError(signupPwdEl, 'Password is required.');
          hasError = true;
        } else if (!validatePwd(pwd)) {
          showInputError(signupPwdEl, 'Password must meet all requirement conditions.');
          hasError = true;
        }

        if (!confirmPwd) {
          showInputError(confirmEl, 'Please confirm your password.');
          hasError = true;
        } else if (pwd !== confirmPwd) {
          showInputError(confirmEl, 'Passwords do not match.');
          hasError = true;
        }

        if (hasError) 
          return;

        fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name, email: email, password: pwd })
        })
          .then(function (res) {
            return res.json().then(function (data) { return { ok: res.ok, data: data }; });
          })
          .then(function (result) {
            if (!result.ok) {
              showInputError(emailInput, result.data.error || 'Registration failed.');
              return;
            }
            var u = result.data.user;
            TigerAuth.login(u.name, u.email, u.phone, result.data.token, u.id);
            closeModal();
          })
          .catch(function () {
            showInputError(emailInput, 'Unable to connect to server. Please try again.');
          });
      });
    }

    if (formLogin) {
      formLogin.addEventListener('submit', function (e) {
        e.preventDefault();
        var emailInput = document.getElementById('authLoginEmail');
        var pwdInput = document.getElementById('authLoginPwd');
        var email = (emailInput ? emailInput.value : '').trim();
        var pwd = pwdInput ? pwdInput.value : '';

        if (!email) {
          showInputError(emailInput, 'Email address is required.');
          return;
        }
        if (!isValidEmail(email)) {
          showInputError(emailInput, 'Please enter a valid email address (e.g., user@example.com).');
          return;
        }
        if (!pwd && pwdInput) {
          showInputError(pwdInput, 'Password is required.');
          return;
        }

        fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email, password: pwd })
        })
          .then(function (res) {
            return res.json().then(function (data) { return { ok: res.ok, data: data }; });
          })
          .then(function (result) {
            if (!result.ok) {
              showInputError(pwdInput || emailInput, result.data.error || 'Invalid email or password.');
              return;
            }
            var u = result.data.user;
            TigerAuth.login(u.name, u.email, u.phone, result.data.token, u.id);
            closeModal();
          })
          .catch(function () {
            showInputError(emailInput, 'Unable to connect to server. Please try again.');
          });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();

/* =====================================================================
   PART 2: ACCOUNT SETTINGS PAGE LOGIC
   ===================================================================== */
(function () {
  'use strict';

  if (!document.querySelector('.acct-page')) 
    return;

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function hasSpecialChar(val) {
    var specialChars = '!@#$%^&*()-_=+[]{};\':",.<>?/\\|`~';
    for (var i = 0; i < val.length; i++) {
      if (specialChars.indexOf(val.charAt(i)) !== -1) 
        return true;
    }
    return false;
  }

  function escapeHtml(str) {
    if (!str) 
      return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showAcctError(input, errEl, message) {
    if (input) input.classList.add('is-invalid');
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add('is-visible');
    }
  }

  function clearAcctError(input, errEl) {
    if (input) input.classList.remove('is-invalid');
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.remove('is-visible');
    }
  }

  function toggleAcctModal(modalEl, isOpen) {
    if (!modalEl) 
      return;
    modalEl.classList.toggle('is-active', isOpen);
    modalEl.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }

  function fillUserData() {
    var user = window.TigerAuth && window.TigerAuth.getUser();
    if (!user) {
      window.location.href = 'index.html';
      return;
    }

    var userEmail = (user.email || '').toLowerCase().trim();

    ['tigertix_user_phone', 'tigertix_user_phone_' + userEmail].forEach(function (key) {
      var val = localStorage.getItem(key);
      if (val && (val.indexOf('0912') > -1 || val.indexOf('345') > -1 || val.indexOf('678') > -1 || val === '+63 0912 345 678')) {
        try { localStorage.removeItem(key); } catch (e) {}
      }
    });

    try {
      var globalBookings = localStorage.getItem('tigertix_user_bookings');
      if (globalBookings) {
        var parsedGb = JSON.parse(globalBookings);
        if (Array.isArray(parsedGb)) {
          var mockRefs = ['TIX - 5288', 'TIX - 5400', 'TIX - 9911', 'TIX - 2038'];
          var cleanedGb = parsedGb.filter(function (b) {
            return b.userEmail && mockRefs.indexOf(b.reference) === -1;
          });
          localStorage.setItem('tigertix_user_bookings', JSON.stringify(cleanedGb));
        }
      }
    } catch (e) {}

    if (user.phone && (user.phone.indexOf('0912') > -1 || user.phone.indexOf('345') > -1 || user.phone.indexOf('678') > -1)) {
      delete user.phone;
      try { localStorage.setItem('tigertix_user', JSON.stringify(user)); } catch (e) {}
    }

    var storedPhone = localStorage.getItem('tigertix_user_phone_' + userEmail) || localStorage.getItem('tigertix_user_phone') || '';
    if (storedPhone.indexOf('0912') > -1 || storedPhone.indexOf('345 678') > -1) {
      storedPhone = '';
    }

    var nameVal = user.name || 'Tiger';
    var emailVal = user.email || 'tigertix@gmail.com';
    var phoneVal = (user.phone && user.phone.indexOf('0912') === -1) ? user.phone : storedPhone;

    var sidebarName = document.getElementById('sidebarName');
    var sidebarEmail = document.getElementById('sidebarEmail');
    var acctName = document.getElementById('acctName');
    var acctEmail = document.getElementById('acctEmail');
    var acctPhone = document.getElementById('acctPhone');
    var viewName = document.getElementById('viewName');
    var viewEmail = document.getElementById('viewEmail');
    var viewPhone = document.getElementById('viewPhone');

    if (sidebarName) sidebarName.textContent = nameVal;
    if (sidebarEmail) sidebarEmail.textContent = emailVal;
    if (viewName) viewName.textContent = nameVal;
    if (viewEmail) viewEmail.textContent = emailVal;
    if (viewPhone) viewPhone.textContent = phoneVal || '';

    if (acctName) acctName.value = nameVal;
    if (acctEmail) acctEmail.value = emailVal;
    if (acctPhone) acctPhone.value = phoneVal || '';
  }

  var acctDetailsDisplay = document.getElementById('acctDetailsDisplay');
  var acctDetailsEdit = document.getElementById('acctDetailsEdit');
  var acctEditBtn = document.getElementById('acctEditBtn');

  function clearDetailsErrors() {
    ['acctName', 'acctEmail', 'acctPhone'].forEach(function (id) {
      clearAcctError(document.getElementById(id), document.getElementById(id + 'Error'));
    });
  }

  function setEditMode(isEditing) {
    clearDetailsErrors();
    if (acctDetailsDisplay) acctDetailsDisplay.style.display = isEditing ? 'none' : 'block';
    if (acctDetailsEdit) acctDetailsEdit.style.display = isEditing ? 'block' : 'none';
  }

  if (acctEditBtn) {
    acctEditBtn.addEventListener('click', function () {
      setEditMode(true);
    });
  }

  var panelMap = {
    details: document.getElementById('panelDetails'),
    bookings: document.getElementById('panelBookings'),
    password: document.getElementById('panelPassword')
  };

  function showPanel(key) {
    Object.keys(panelMap).forEach(function (k) {
      if (panelMap[k]) panelMap[k].classList.toggle('is-active', k === key);
    });
    document.querySelectorAll('.acct-sidebar-nav a[data-panel]').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-panel') === key);
    });
  }

  document.querySelectorAll('.acct-sidebar-nav a[data-panel]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showPanel(a.getAttribute('data-panel'));
    });
  });

  var hash = window.location.hash.replace('#', '');
  if (panelMap[hash]) showPanel(hash);

  var logoutBtn = document.getElementById('acctLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (window.TigerAuth) window.TigerAuth.logout();
      window.location.href = 'index.html';
    });
  }

  var detailsForm = document.getElementById('acctDetailsForm');
  var successModal = document.getElementById('acctSuccessModal');
  var alertDoneBtn = document.getElementById('acctAlertDoneBtn');

  function showSuccessModal() { toggleAcctModal(successModal, true); }
  function hideSuccessModal() { toggleAcctModal(successModal, false); }

  if (alertDoneBtn) alertDoneBtn.addEventListener('click', hideSuccessModal);
  if (successModal) {
    successModal.addEventListener('click', function (e) {
      if (e.target === successModal) hideSuccessModal();
    });
  }

  ['acctName', 'acctEmail', 'acctPhone'].forEach(function (id) {
    var input = document.getElementById(id);
    if (input) {
      input.addEventListener('input', function () {
        clearAcctError(input, document.getElementById(id + 'Error'));
      });
    }
  });

  if (detailsForm) {
    detailsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('acctName');
      var emailInput = document.getElementById('acctEmail');
      var phoneInput = document.getElementById('acctPhone');
      var nameErr = document.getElementById('acctNameError');
      var emailErr = document.getElementById('acctEmailError');

      var name = (nameInput ? nameInput.value : '').trim();
      var email = (emailInput ? emailInput.value : '').trim();
      var phone = (phoneInput ? phoneInput.value : '').trim();

      clearDetailsErrors();

      var firstErrorInput = null;

      if (!name) {
        showAcctError(nameInput, nameErr, 'Full name is required.');
        if (!firstErrorInput) firstErrorInput = nameInput;
      }

      if (!email) {
        showAcctError(emailInput, emailErr, 'Email address is required.');
        if (!firstErrorInput) firstErrorInput = emailInput;
      } else if (!isValidEmail(email)) {
        showAcctError(emailInput, emailErr, 'Please enter a valid email address (e.g., user@example.com).');
        if (!firstErrorInput) firstErrorInput = emailInput;
      }

      if (firstErrorInput) {
        firstErrorInput.focus();
        return;
      }

      var token = window.TigerAuth && window.TigerAuth.getToken && window.TigerAuth.getToken();
      if (!token) {
        showAcctError(emailInput, emailErr, 'Please log in again to update your profile.');
        return;
      }

      fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ name: name, email: email, phone: phone || null })
      })
        .then(function (res) {
          return res.json().then(function (data) { return { ok: res.ok, data: data }; });
        })
        .then(function (result) {
          if (!result.ok) {
            showAcctError(emailInput, emailErr, result.data.error || 'Failed to update profile.');
            return;
          }
          var u = result.data.user;
          if (window.TigerAuth) {
            window.TigerAuth.login(u.name, u.email, u.phone, token, u.id);
          }
          fillUserData();
          setEditMode(false);
          showSuccessModal();
        })
        .catch(function () {
          showAcctError(emailInput, emailErr, 'Unable to connect to server.');
        });
    });
  }

  var cancelDetails = document.getElementById('acctCancelDetails');
  if (cancelDetails) {
    cancelDetails.addEventListener('click', function () {
      fillUserData();
      setEditMode(false);
    });
  }

  var pwdSuccessModal = document.getElementById('acctPwdSuccessModal');
  var pwdAlertDoneBtn = document.getElementById('acctPwdAlertDoneBtn');

  function showPwdSuccessModal() { toggleAcctModal(pwdSuccessModal, true); }
  function hidePwdSuccessModal() { toggleAcctModal(pwdSuccessModal, false); }

  if (pwdAlertDoneBtn) pwdAlertDoneBtn.addEventListener('click', hidePwdSuccessModal);
  if (pwdSuccessModal) {
    pwdSuccessModal.addEventListener('click', function (e) {
      if (e.target === pwdSuccessModal) hidePwdSuccessModal();
    });
  }

  var pwdForm = document.getElementById('acctPasswordForm');
  var currentPwdInput = document.getElementById('acctCurrentPwd');
  var newPwdInput = document.getElementById('acctNewPwd');
  var confirmPwdInput = document.getElementById('acctConfirmPwd');
  var updatePwdBtn = document.getElementById('acctUpdatePwdBtn');
  var currentPwdErr = document.getElementById('acctCurrentPwdError');
  var newPwdErr = document.getElementById('acctNewPwdError');
  var confirmPwdErr = document.getElementById('acctConfirmPwdError');

  function resetPwdRules() {
    ['acctRuleLen', 'acctRuleUpper', 'acctRuleNum', 'acctRuleSpecial'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('met');
    });
    clearAcctError(currentPwdInput, currentPwdErr);
    clearAcctError(newPwdInput, newPwdErr);
    clearAcctError(confirmPwdInput, confirmPwdErr);
  }

  function checkPasswordCriteria(val) {
    var rules = {
      acctRuleLen: val.length >= 8,
      acctRuleUpper: /[A-Z]/.test(val),
      acctRuleNum: /[0-9]/.test(val),
      acctRuleSpecial: hasSpecialChar(val)
    };
    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('met', rules[id]);
    });
    return rules.acctRuleLen && rules.acctRuleUpper && rules.acctRuleNum && rules.acctRuleSpecial;
  }

  function updatePwdSubmitState() {
    var cur = currentPwdInput ? currentPwdInput.value : '';
    var npw = newPwdInput ? newPwdInput.value : '';
    var cpw = confirmPwdInput ? confirmPwdInput.value : '';

    var criteriaMet = checkPasswordCriteria(npw);
    var curFilled = cur.trim().length > 0;
    var confirmFilled = cpw.length > 0;
    var match = (npw === cpw);

    if (updatePwdBtn) {
      updatePwdBtn.disabled = !(curFilled && criteriaMet && confirmFilled && match);
    }
  }

  [currentPwdInput, newPwdInput, confirmPwdInput].forEach(function (inp) {
    if (!inp) 
      return;
    inp.addEventListener('input', function () {
      clearAcctError(inp, document.getElementById(inp.id + 'Error'));
      updatePwdSubmitState();
    });
  });

  if (pwdForm) {
    pwdForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var cur = (currentPwdInput ? currentPwdInput.value : '').trim();
      var npw = newPwdInput ? newPwdInput.value : '';
      var cpw = confirmPwdInput ? confirmPwdInput.value : '';

      var criteriaMet = checkPasswordCriteria(npw);
      var firstErrorInput = null;

      if (!cur) {
        showAcctError(currentPwdInput, currentPwdErr, 'Current password is required.');
        if (!firstErrorInput) firstErrorInput = currentPwdInput;
      }

      if (!npw) {
        showAcctError(newPwdInput, newPwdErr, 'New password is required.');
        if (!firstErrorInput) firstErrorInput = newPwdInput;
      } else if (!criteriaMet) {
        showAcctError(newPwdInput, newPwdErr, 'Please meet all password requirements.');
        if (!firstErrorInput) firstErrorInput = newPwdInput;
      }

      if (!cpw) {
        showAcctError(confirmPwdInput, confirmPwdErr, 'Please confirm your new password.');
        if (!firstErrorInput) firstErrorInput = confirmPwdInput;
      } else if (npw !== cpw) {
        showAcctError(confirmPwdInput, confirmPwdErr, 'Passwords do not match.');
        if (!firstErrorInput) firstErrorInput = confirmPwdInput;
      }

      if (firstErrorInput) {
        firstErrorInput.focus();
        return;
      }

      var token = window.TigerAuth && window.TigerAuth.getToken && window.TigerAuth.getToken();
      if (!token) {
        showAcctError(currentPwdInput, currentPwdErr, 'Please log in again.');
        return;
      }

      fetch('/api/auth/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ currentPassword: cur, newPassword: npw })
      })
        .then(function (res) {
          return res.json().then(function (data) { return { ok: res.ok, data: data }; });
        })
        .then(function (result) {
          if (!result.ok) {
            showAcctError(currentPwdInput, currentPwdErr, result.data.error || 'Failed to update password.');
            return;
          }
          pwdForm.reset();
          resetPwdRules();
          updatePwdSubmitState();
          showPwdSuccessModal();
        })
        .catch(function () {
          showAcctError(currentPwdInput, currentPwdErr, 'Unable to connect to server.');
        });
    });
  }

  function getBookings() {
    try {
      var user = window.TigerAuth && window.TigerAuth.getUser();
      var userEmail = user && user.email ? user.email.toLowerCase().trim() : '';
      var list = [];

      if (userEmail) {
        var userStored = localStorage.getItem('tigertix_user_bookings_' + userEmail);
        if (userStored) {
          var userParsed = JSON.parse(userStored);
          if (Array.isArray(userParsed)) list = userParsed;
        }
      }

      if (list.length === 0 && userEmail) {
        var stored = localStorage.getItem('tigertix_user_bookings');
        if (stored) {
          var parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            list = parsed.filter(function (b) {
              return b.userEmail && b.userEmail.toLowerCase().trim() === userEmail;
            });
          }
        }
      }

      var seen = {};
      return list.filter(function (b) {
        var key = (b.reference || b.id || '').trim();
        if (!key) return true;
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });
    } catch (e) {
      return [];
    }
  }

  var currentFilter = 'all';

  function renderBookings() {
    var listEl = document.getElementById('acctBookingsList');
    if (!listEl) 
      return;

    var filtered = getBookings().filter(function (b) {
      if (currentFilter === 'all') return true;
      if (currentFilter === 'expired') return b.status === 'expired' || b.status === 'pending';
      return b.status === currentFilter;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="acct-empty-bookings"><p>No ' + escapeHtml(currentFilter) + ' reservations found.</p></div>';
      return;
    }

    var html = '';
    filtered.forEach(function (b) {
      var isExpired = (b.status === 'expired' || b.status === 'pending');
      var isTicket = !isExpired && (b.btnAction === 'ticket' || b.status === 'upcoming');
      var actionAttr, btnClass, btnLabel;

      if (isExpired) {
        actionAttr = 'href="booking.html?movie=' + encodeURIComponent(b.movie) + '"';
        btnClass = 'acct-booking-btn acct-booking-btn-expired';
        btnLabel = 'Book again';
      } else if (isTicket) {
        actionAttr = 'href="booking.html?movie=' + encodeURIComponent(b.movie) + '&view=ticket&ref=' + encodeURIComponent(b.reference) + '"';
        btnClass = 'acct-booking-btn acct-booking-btn-ticket';
        btnLabel = 'View e-ticket';
      } else {
        actionAttr = 'href="booking.html?movie=' + encodeURIComponent(b.movie) + '"';
        btnClass = 'acct-booking-btn acct-booking-btn-book';
        btnLabel = 'Book again';
      }

      html +=
        '<div class="acct-booking-card" data-status="' + (isExpired ? 'expired' : escapeHtml(b.status)) + '">' +
          '<div class="acct-booking-poster-wrap">' +
            '<img src="' + escapeHtml(b.poster || 'images/logo.png') + '" alt="' + escapeHtml(b.movie) + '" class="acct-booking-poster" onerror="this.src=&quot;images/logo.png&quot;">' +
          '</div>' +
          '<div class="acct-booking-details">' +
            '<div class="acct-booking-main-row">' +
              '<div class="acct-booking-title-group">' +
                '<h3 class="acct-booking-title">' + escapeHtml(b.movie) + '</h3>' +
                '<p class="acct-booking-subtitle">' + escapeHtml(b.cinema) + ' \u2022 ' + escapeHtml(b.format) + '</p>' +
                (isExpired ? '<span class="acct-booking-status-badge acct-booking-status--expired">Expired</span>' : '') +
              '</div>' +
              '<a ' + actionAttr + ' class="' + btnClass + '">' + btnLabel + '</a>' +
            '</div>' +
            '<div class="acct-booking-meta-grid">' +
              '<div class="acct-meta-col">' +
                '<span class="acct-meta-label">' + (isExpired ? 'Expired Date' : 'Purchase Date') + '</span>' +
                '<span class="acct-meta-val">' + escapeHtml(b.purchaseDate || 'Nov 29, 2026') + '</span>' +
              '</div>' +
              '<div class="acct-meta-col">' +
                '<span class="acct-meta-label">Showtime</span>' +
                '<span class="acct-meta-val">' + escapeHtml(b.showtime) + '</span>' +
              '</div>' +
              '<div class="acct-meta-col">' +
                '<span class="acct-meta-label">Seats</span>' +
                '<span class="acct-meta-val">' + escapeHtml(b.seats) + '</span>' +
              '</div>' +
              '<div class="acct-meta-col">' +
                '<span class="acct-meta-label">Total</span>' +
                '<span class="acct-meta-val">' + escapeHtml(b.total) + '</span>' +
              '</div>' +
              '<div class="acct-meta-col">' +
                '<span class="acct-meta-label">Reference</span>' +
                '<span class="acct-meta-val">' + escapeHtml(b.reference) + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    });

    listEl.innerHTML = html;
  }

  document.querySelectorAll('.acct-filter-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.acct-filter-tab').forEach(function (t) {
        t.classList.remove('is-active');
      });
      tab.classList.add('is-active');
      currentFilter = tab.getAttribute('data-filter') || 'all';
      renderBookings();
    });
  });

  renderBookings();

  if (window.location.hash === '#bookings-expired' || window.location.hash === '#bookings-pending') {
    var pt = document.querySelector('.acct-filter-tab[data-filter="expired"]');
    if (pt) {
      document.querySelectorAll('.acct-filter-tab').forEach(function (t) {
        t.classList.remove('is-active');
      });
      pt.classList.add('is-active');
      currentFilter = 'expired';
      renderBookings();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fillUserData);
  } else {
    fillUserData();
  }
})();
