/**
 * TigerTix — auth-modal.js
 * Sign In / Sign Up modal logic + navbar auth-state management (localStorage)
 *
 * HOW TO CONNECT TO A REAL BACKEND LATER:
 *  1. Replace the `TigerAuth.login(name, email)` call in the form-submit handlers
 *     with your real API call; call TigerAuth.login() on success.
 *  2. Replace `TigerAuth.logout()` with an API sign-out request, then call it.
 *  3. The localStorage key is 'tigertix_user' (JSON: { name, email }).
 *     Swap localStorage for a secure token / session cookie as needed.
 */
(function () {
  'use strict';

  /* =====================================================================
     AUTH STATE — localStorage façade
     ===================================================================== */
  var TigerAuth = {
    KEY: 'tigertix_user',

    /** Returns the stored user object { name, email } or null */
    getUser: function () {
      try {
        var raw = localStorage.getItem(this.KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },

    /** Persist a signed-in user and refresh the navbar */
    login: function (name, email) {
      try {
        localStorage.setItem(this.KEY, JSON.stringify({ name: name, email: email, phone: null }));
        // For every new login, reset contact number to null/empty
        localStorage.removeItem('tigertix_user_phone');
        if (email) {
          localStorage.removeItem('tigertix_user_phone_' + email.toLowerCase().trim());
        }
      } catch (e) {}
      updateNavbar();
    },

    /** Clear the stored user and refresh the navbar */
    logout: function () {
      try {
        localStorage.removeItem(this.KEY);
        localStorage.removeItem('tigertix_user_phone');
      } catch (e) {}
      updateNavbar();
    }
  };

  /* Expose globally so other pages and scripts can check auth and trigger modal */
  TigerAuth.open = openModal;
  TigerAuth.close = closeModal;
  TigerAuth.updateNavbar = updateNavbar;
  window.TigerAuth = TigerAuth;

  /* =====================================================================
     NAVBAR — toggle between guest (Sign In btn) and signed-in (profile pill)
     ===================================================================== */
  function updateNavbar() {
    var user = TigerAuth.getUser();

    /* Every page has: id="navSignInBtn"  (guest)  and  id="navUserArea" (signed-in) */
    var signInBtn  = document.getElementById('navSignInBtn');
    var userArea   = document.getElementById('navUserArea');
    var greetEl    = document.getElementById('navGreeting');

    if (!signInBtn || !userArea) return;

    if (user) {
      /* Show user pill, hide Sign In */
      var firstName = (user.name || 'Tiger').split(' ')[0];
      if (!firstName || firstName.toLowerCase() === 'user') {
        firstName = 'Tiger';
      }
      if (greetEl) greetEl.textContent = 'Hi, ' + firstName + '!';
      signInBtn.style.display = 'none';
      userArea.style.display  = 'flex';
    } else {
      /* Show Sign In, hide user pill */
      signInBtn.style.display = '';
      userArea.style.display  = 'none';
    }
  }

  /* =====================================================================
     PROFILE DROPDOWN toggle
     ===================================================================== */
  function setupDropdown() {
    var trigger  = document.getElementById('navUserArea');
    var dropdown = document.getElementById('navDropdown');
    if (!trigger || !dropdown) return;

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = dropdown.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', function () {
      dropdown.classList.remove('is-open');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });

    dropdown.addEventListener('click', function (e) { e.stopPropagation(); });

    /* Sign-Out link inside the dropdown */
    var signOutLink = document.getElementById('navSignOut');
    if (signOutLink) {
      signOutLink.addEventListener('click', function (e) {
        e.preventDefault();
        TigerAuth.logout();
        dropdown.classList.remove('is-open');
      });
    }
  }

  /* =====================================================================
     MODAL HELPERS
     ===================================================================== */
  var HOLE_COUNT = 16;

  function buildHoles(el) {
    if (!el) return;
    el.innerHTML = '';
    for (var i = 0; i < HOLE_COUNT; i++) {
      var d = document.createElement('div');
      d.className = 'auth-film-hole';
      el.appendChild(d);
    }
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function showInputError(input, message) {
    if (!input) return;
    input.classList.add('is-invalid');
    var parent = input.closest('.auth-field') || input.parentElement;
    if (!parent) return;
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
    if (!input) return;
    input.classList.remove('is-invalid');
    var parent = input.closest('.auth-field') || input.parentElement;
    if (!parent) return;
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
      if (!el) return;
      clearInputError(el);
      if (el.type === 'checkbox') { el.checked = false; }
      else { el.value = ''; }
    });
    ['authRuleLen', 'authRuleUpper', 'authRuleNum', 'authRuleSpecial'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('met');
    });
  }

  function switchTab(tab) {
    var tabSignup  = document.getElementById('authTabSignup');
    var tabLogin   = document.getElementById('authTabLogin');
    var viewSignup = document.getElementById('authViewSignup');
    var viewLogin  = document.getElementById('authViewLogin');
    if (!tabSignup || !tabLogin || !viewSignup || !viewLogin) return;
    resetForms();
    if (tab === 'signup') {
      tabSignup.classList.add('active');    tabLogin.classList.remove('active');
      viewSignup.classList.add('active');   viewLogin.classList.remove('active');
    } else {
      tabLogin.classList.add('active');     tabSignup.classList.remove('active');
      viewLogin.classList.add('active');    viewSignup.classList.remove('active');
    }
  }

  function openModal(tab) {
    var overlay = document.getElementById('authOverlay');
    if (!overlay) return;
    resetForms();
    switchTab(tab || 'signup');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    var overlay = document.getElementById('authOverlay');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    resetForms();
  }

  /* Live password validation */
  function getPwdRuleStatus(val) {
    return {
      authRuleLen:     val.length >= 8,
      authRuleUpper:   /[A-Z]/.test(val),
      authRuleNum:     /[0-9]/.test(val),
      authRuleSpecial: /[!@#$%^&*()\-_=+\[\]{};:'",.<>?/\\|`~]/.test(val)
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

  /* =====================================================================
     WIRE EVERYTHING
     ===================================================================== */
  
  // Show / Hide toggle for password & CVC fields (Event Delegation for reliability)
  function initPasswordToggles() {
    if (window._pwTogglesDelegated) return;
    window._pwTogglesDelegated = true;

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.pw-toggle-btn');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();

      var wrap = btn.closest('.pw-field-wrap');
      if (!wrap) return;

      var input = wrap.querySelector('input');
      if (!input) return;

      var isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';

      var eyeOn = btn.querySelector('.eye-icon');
      var eyeOff = btn.querySelector('.eye-off-icon');

      if (eyeOn && eyeOff) {
        eyeOn.style.display = isPassword ? 'none' : '';
        eyeOff.style.display = isPassword ? '' : 'none';
      }
    });
  }

  /* =====================================================================
     MOBILE DRAWER — hamburger nav + mobile search
     Runs on every page that has #mobNavToggle and #mobDrawer
     ===================================================================== */
  function setupMobileDrawer() {
    var toggle       = document.getElementById('mobNavToggle');
    var drawer       = document.getElementById('mobDrawer');
    var closeBtn     = document.getElementById('mobDrawerClose');
    var searchTrig   = document.getElementById('mobSearchTrigger');
    var searchBar    = document.getElementById('mobSearchBar');
    var searchInput  = document.getElementById('mobSearchInput');
    var searchClose  = document.getElementById('mobSearchBarClose');
    var searchRes    = document.getElementById('mobSearchResults');

    /* ---- Drawer open / close ---- */
    function openDrawer() {
      if (!drawer) return;
      closeMobSearch();
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
      if (!drawer) return;
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    /* ---- Wire hamburger ---- */
    if (toggle) toggle.addEventListener('click', openDrawer);

    /* ---- Wire close button ---- */
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    /* ---- Close on nav link click (wait for slide-out before navigating) ---- */
    if (drawer) {
      var navLinks = drawer.querySelectorAll('.mob-nav-link');
      navLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
          var href = link.getAttribute('href');
          /* Same-page anchor or no href: just close, let default fire */
          var isSamePage = href && window.location.pathname.endsWith(href.split('?')[0]);
          if (!href || href === '#' || isSamePage) {
            closeDrawer();
            return;
          }
          /* Cross-page link: prevent immediate navigation, close drawer,
             then navigate once the slide-out transition finishes */
          e.preventDefault();
          closeDrawer();
          function onTransitionEnd() {
            drawer.removeEventListener('transitionend', onTransitionEnd);
            window.location.href = href;
          }
          drawer.addEventListener('transitionend', onTransitionEnd);
        });
      });
    }

    /* ---- Header search icon → open mobile search bar ---- */
    if (searchTrig) {
      searchTrig.addEventListener('click', function (e) {
        e.stopPropagation();
        openMobSearch();
      });
    }

    function updateMobSearchPos() {
      if (!searchBar) return;
      var header = document.querySelector('.site-header');
      var bottom = header ? Math.floor(header.getBoundingClientRect().bottom) : 56;
      searchBar.style.setProperty('--mob-search-top', Math.max(0, bottom) + 'px');
    }

    /* ---- Mobile search bar open / close / toggle ---- */
    function openMobSearch() {
      if (!searchBar) return;
      updateMobSearchPos();
      searchBar.classList.add('is-open');
      var headerSearchBtn = document.getElementById('searchBtn');
      if (headerSearchBtn) headerSearchBtn.setAttribute('aria-expanded', 'true');
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      if (searchRes) {
        searchRes.classList.remove('is-open');
        searchRes.innerHTML = '';
      }
    }

    function closeMobSearch() {
      if (!searchBar) return;
      searchBar.classList.remove('is-open');
      var headerSearchBtn = document.getElementById('searchBtn');
      if (headerSearchBtn) headerSearchBtn.setAttribute('aria-expanded', 'false');
      if (searchRes) {
        searchRes.classList.remove('is-open');
        searchRes.innerHTML = '';
      }
    }

    function toggleMobSearch() {
      if (!searchBar) return;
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

    if (searchClose) searchClose.addEventListener('click', closeMobSearch);

    window.addEventListener('scroll', function () {
      if (searchBar && searchBar.classList.contains('is-open')) updateMobSearchPos();
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!searchBar || !searchBar.classList.contains('is-open')) return;
      if (window.matchMedia && !window.matchMedia('(max-width: 768px)').matches) {
        closeMobSearch();
      } else {
        updateMobSearchPos();
      }
    });

    document.addEventListener('click', function (e) {
      if (!searchBar || !searchBar.classList.contains('is-open')) return;
      var headerSearchBtn = document.getElementById('searchBtn');
      if (searchBar.contains(e.target)) return;
      if (headerSearchBtn && headerSearchBtn.contains(e.target)) return;
      if (searchTrig && searchTrig.contains(e.target)) return;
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
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    /* ---- Shared movie catalog for mobile search across all pages ---- */
    var FALLBACK_MOVIES = [
      {
        title: '2 Valid IDs',
        badge: 'PG',
        meta: 'Drama • 1hr 33m',
        poster: 'images/2-valid-ids.jpeg',
        url: 'booking.html?movie=2+Valid+IDs',
        genre: 'Drama • 1hr 33m'
      },
      {
        title: 'The Odyssey',
        badge: 'PG',
        meta: 'Fantasy • 1hr 52m',
        poster: 'images/the-odyssey.jpg',
        url: 'booking.html?movie=The+Odyssey',
        genre: 'Fantasy • 1hr 52m'
      },
      {
        title: 'Toy Story 5',
        badge: 'PG',
        meta: 'Adventure • 1hr 42m',
        poster: 'images/toystory-5.jpg',
        url: 'booking.html?movie=Toy+Story+5',
        genre: 'Adventure • 1hr 42m'
      },
      {
        title: 'Wicked: For Good',
        badge: 'PG',
        meta: 'Fantasy • 2hr 18m',
        poster: 'images/wicked.jpeg',
        url: 'booking.html?movie=Wicked%3A%20For%20Good&mode=coming-soon',
        genre: 'Fantasy • 2hr 18m'
      },
      {
        title: 'Moana',
        badge: 'PG',
        meta: 'Animation • 1hr 55m',
        poster: 'images/moana.jpeg',
        url: 'booking.html?movie=Moana&mode=coming-soon',
        genre: 'Animation • 1hr 55m'
      },
      {
        title: 'Spider-Man: Brand New Day',
        badge: 'PG',
        meta: 'Action • 2hr 55m',
        poster: 'images/spiderman.jpeg',
        url: 'booking.html?movie=Spider-Man%3A%20Brand%20New%20Day&mode=coming-soon',
        genre: 'Action • 2hr 55m'
      }
    ];

    function getSearchMovies() {
      if (window.MOVIE_DATA && Array.isArray(window.MOVIE_DATA) && window.MOVIE_DATA.length > 0) {
        return window.MOVIE_DATA;
      }
      return FALLBACK_MOVIES;
    }

    /* ---- Live search results in mobile search bar ---- */
    if (searchInput && searchRes) {
      searchInput.addEventListener('input', function () {
        var query = searchInput.value.trim().toLowerCase();
        if (!query) {
          searchRes.classList.remove('is-open');
          searchRes.innerHTML = '';
          return;
        }

        var moviesList = getSearchMovies();

        var matches = moviesList.filter(function (m) {
          var titleMatch = m.title && m.title.toLowerCase().indexOf(query) !== -1;
          var metaMatch = (m.meta || m.genre || '').toLowerCase().indexOf(query) !== -1;
          return titleMatch || metaMatch;
        }).slice(0, 8);

        if (matches.length === 0) {
          searchRes.innerHTML = '<p class="mob-search-no-results">No movies found for "' + escapeHtml(searchInput.value) + '"</p>';
        } else {
          searchRes.innerHTML = matches.map(function (m) {
            var targetUrl = m.url || m.bookingUrl || ('booking.html?movie=' + encodeURIComponent(m.title));
            var metaText = m.meta || m.genre || '';
            var posterImg = m.poster || m.posterSrc || '';
            return '<a href="' + targetUrl + '" class="mob-search-result-item">' +
              (posterImg ? '<img src="' + escapeHtml(posterImg) + '" alt="' + escapeHtml(m.title) + '">' : '') +
              '<div class="mob-search-result-info">' +
                '<div class="mob-search-result-title">' + escapeHtml(m.title) + '</div>' +
                (metaText ? '<div class="mob-search-result-meta">' + escapeHtml(metaText) + '</div>' : '') +
              '</div>' +
            '</a>';
          }).join('');
        }
        searchRes.classList.add('is-open');
      });

      /* Close search bar on result click */
      searchRes.addEventListener('click', function () {
        closeMobSearch();
      });
    }

    /* ---- Swipe left on drawer to close (matches left-to-right slide-in) ---- */
    if (drawer) {
      var touchStartX = 0;
      drawer.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      drawer.addEventListener('touchend', function (e) {
        if (e.changedTouches[0].screenX - touchStartX < -60) closeDrawer();
      }, { passive: true });
    }
  }

  function setup() {
    initPasswordToggles();
    var overlay    = document.getElementById('authOverlay');
    var closeBtn   = document.getElementById('authCloseBtn');
    var tabSignup  = document.getElementById('authTabSignup');
    var tabLogin   = document.getElementById('authTabLogin');
    var toLogin    = document.getElementById('authToLogin');
    var toSignup   = document.getElementById('authToSignup');
    var pwdInput   = document.getElementById('authSignupPwd');
    var formSignup = document.getElementById('authFormSignup');
    var formLogin  = document.getElementById('authFormLogin');
    var signInBtn  = document.getElementById('navSignInBtn');

    /* ---- Apply stored auth state immediately ---- */
    updateNavbar();
    setupDropdown();
    setupMobileDrawer();

    /* ---- Sign In button in navbar ---- */
    if (signInBtn) {
      signInBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openModal('login');
      });
    }

    if (!overlay) return;

    buildHoles(document.getElementById('authFilmLeft'));
    buildHoles(document.getElementById('authFilmRight'));

    /* Legacy: catch any inline Sign In buttons (e.g. hero slides) */
    document.querySelectorAll('.btn-outline').forEach(function (btn) {
      if (btn.id === 'navSignInBtn') return; /* already wired above */
      if (btn.textContent.trim() === 'Sign In') {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          openModal('login');
        });
      }
    });

    /* Close via button, backdrop, Escape */
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
    });

    /* Tab switches */
    if (tabSignup) tabSignup.addEventListener('click', function () { switchTab('signup'); });
    if (tabLogin)  tabLogin.addEventListener('click',  function () { switchTab('login');  });
    if (toLogin)   toLogin.addEventListener('click',   function () { switchTab('login');  });
    if (toSignup)  toSignup.addEventListener('click',  function () { switchTab('signup'); });

    /* Live password rules */
    var confirmPwdInput = document.getElementById('authSignupConfirm');
    if (pwdInput) {
      pwdInput.addEventListener('input', function () {
        validatePwd(pwdInput.value);
        clearInputError(pwdInput);
        if (confirmPwdInput && confirmPwdInput.value) {
          if (pwdInput.value !== confirmPwdInput.value) {
            showInputError(confirmPwdInput, 'Passwords do not match.');
          } else {
            clearInputError(confirmPwdInput);
          }
        }
      });
    }

    if (confirmPwdInput) {
      confirmPwdInput.addEventListener('input', function () {
        if (!confirmPwdInput.value) {
          clearInputError(confirmPwdInput);
        } else if (pwdInput && pwdInput.value !== confirmPwdInput.value) {
          showInputError(confirmPwdInput, 'Passwords do not match.');
        } else {
          clearInputError(confirmPwdInput);
        }
      });
    }

    var signupNameEl = document.getElementById('authSignupName');
    var signupEmailEl = document.getElementById('authSignupEmail');
    var loginEmailEl = document.getElementById('authLoginEmail');

    if (signupNameEl) {
      signupNameEl.addEventListener('input', function () {
        clearInputError(signupNameEl);
      });
    }
    if (signupEmailEl) {
      signupEmailEl.addEventListener('input', function () {
        clearInputError(signupEmailEl);
      });
    }
    if (loginEmailEl) {
      loginEmailEl.addEventListener('input', function () {
        clearInputError(loginEmailEl);
      });
    }

    /* ---- Sign Up form submit ---- */
    if (formSignup) {
      formSignup.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameInput = document.getElementById('authSignupName');
        var emailInput = document.getElementById('authSignupEmail');
        var pwdInput = document.getElementById('authSignupPwd');
        var confirmInput = document.getElementById('authSignupConfirm');

        var name = (nameInput ? nameInput.value : '').trim();
        var email = (emailInput ? emailInput.value : '').trim();
        var pwd = pwdInput ? pwdInput.value : '';
        var confirmPwd = confirmInput ? confirmInput.value : '';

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

        // Validate password presence and conditions
        if (!pwd) {
          showInputError(pwdInput, 'Password is required.');
          hasError = true;
        } else {
          var allMet = validatePwd(pwd);
          if (!allMet) {
            showInputError(pwdInput, 'Password must meet all requirement conditions.');
            hasError = true;
          }
        }

        // Validate confirm password presence and match
        if (!confirmPwd) {
          showInputError(confirmInput, 'Please confirm your password.');
          hasError = true;
        } else if (pwd !== confirmPwd) {
          showInputError(confirmInput, 'Passwords do not match.');
          hasError = true;
        }

        if (hasError) return;

        /* ↑ Replace with real API call. On success → TigerAuth.login(name, email) */
        // For a new sign up, ensure bookings list is initialized empty
        try {
          var cleanEmail = email.toLowerCase().trim();
          if (cleanEmail) {
            localStorage.setItem('tigertix_user_bookings_' + cleanEmail, JSON.stringify([]));
          }
        } catch (e) {}

        // On sign up, default user name to 'Tiger' so greeting is 'Hi, Tiger!'
        // User can later adjust their name in Account Details
        var cleanEmail = email.toLowerCase().trim();
        var displayName = 'Tiger';
        if (cleanEmail) {
          try {
            // Save initial default name as Tiger unless already customized
            var existingCustom = localStorage.getItem('tigertix_user_name_' + cleanEmail);
            if (existingCustom) displayName = existingCustom;
            else localStorage.setItem('tigertix_user_name_' + cleanEmail, 'Tiger');
          } catch (e) {}
        }
        TigerAuth.login(displayName, email);
        closeModal();
      });
    }

    /* ---- Log In form submit ---- */
    if (formLogin) {
      formLogin.addEventListener('submit', function (e) {
        e.preventDefault();
        var emailInput = document.getElementById('authLoginEmail');
        var email = (emailInput ? emailInput.value : '').trim();

        if (!email) {
          showInputError(emailInput, 'Email address is required.');
          return;
        } else if (!isValidEmail(email)) {
          showInputError(emailInput, 'Please enter a valid email address (e.g., user@example.com).');
          return;
        }

        /* ↑ Replace with real API call. On success → TigerAuth.login(name, email) */
        /* Check if user previously customized their name in account details; otherwise default to "Tiger" */
        var cleanEmail = email.toLowerCase().trim();
        var customName = '';
        try {
          var savedCustomName = localStorage.getItem('tigertix_user_name_' + cleanEmail);
          if (savedCustomName) customName = savedCustomName;
        } catch (e) {}

        // Ensure user-specific bookings array exists so new logins never inherit legacy/shared bookings
        try {
          if (cleanEmail && localStorage.getItem('tigertix_user_bookings_' + cleanEmail) === null) {
            localStorage.setItem('tigertix_user_bookings_' + cleanEmail, JSON.stringify([]));
          }
        } catch (e) {}

        var name = customName || 'Tiger';
        TigerAuth.login(name, email);
        closeModal();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();
