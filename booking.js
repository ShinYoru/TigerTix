/**
 * TigerTix — booking.js
 * Handles all interactivity for the 5-step booking flow on booking.html
 */

(function () {
  'use strict';

  /* =========================================================
     MOVIE DATA  — populate page from URL ?movie=
     ========================================================= */
  var MOVIES = {
    '2 Valid IDs': {
      title: '2 Valid IDs',
      badge: 'PG',
      meta: 'Drama \u2022 1hr 33m \u2022 Released October 14 2026',
      desc: 'When a poor farmer needs two valid IDs to claim remittance money for her ailing husband’s medical treatment, a simple requirement turns into an impossible hurdle. Desperate and out of options, she turns to a fixer as bureaucracy and dwindling funds push her faith and humanity to the brink. This moving drama is a powerful look at survival and dignity.',
      cast: 'Cast: Joey Marquez, Pokwang, Zalijan Jaranilla, Meryl Soriano, Joem Bascon',
      poster: 'images/2-valid-ids.jpeg',
      themeBg: '#2a221b',
      youtubeId: 'TbJXOHeBfWw',
      trailerTitle: '2 Valid IDs \u2022 Official Trailer',
      trailerDuration: '01:45',
      priceRegular: 350,
      priceDirectors: 600,
      priceScreenX: 450
    },
    'Wicked: For Good': {
      title: 'Wicked: For Good',
      badge: 'PG',
      meta: 'Fantasy/Adventure \u2022 2hr 18m \u2022 Releasing November 2026',
      desc: 'When their paths diverge in the Land of Oz, Elphaba, the future Wicked Witch of the West, and Glinda, the Good Witch of the North, face the ultimate test of their friendship. Can their bond survive the destiny awaiting them in this thrilling conclusion to the two-part adaptation? This spellbinding musical event is a must-see for fans everywhere!',
      cast: 'Cast: Cynthia Erivo, Ariana Grande, Jonathan Bailey, Ethan Slater, Jeff Goldblum',
      poster: 'images/wicked.jpeg',
      themeBg: '#132e18',
      youtubeId: 'vt98AlBDI9Y',
      trailerTitle: 'Wicked: For Good \u2022 Official Trailer',
      trailerDuration: '02:18'
    },
    'Moana': {
      title: 'Moana',
      badge: 'PG',
      meta: 'Animation \u2022 1hr 55m \u2022 Releasing December 2026',
      desc: 'An adventurous teenager sails out on a daring mission to save her people, fulfilling the ancient quest of her ancestors alongside the demigod Maui.',
      cast: "Cast: Auli'i Cravalho, Dwayne Johnson, Rachel House, Temuera Morrison",
      poster: 'images/moana.jpeg',
      themeBg: '#0e2b3d',
      youtubeId: 'n7f6hlKsxxo',
      trailerTitle: 'Moana \u2022 Official Trailer',
      trailerDuration: '01:55'
    },
    'Spider-Man: Brand New Day': {
      title: 'Spider-Man: Brand New Day',
      badge: 'PG',
      meta: 'Action/Adventure \u2022 2hr 55m \u2022 Releasing December 2026',
      desc: 'When a world that has forgotten Peter Parker pushes him into an uncontrollable transformation, he must embrace his darkest change yet to stop a shocking new villain no one can even see. Can Spider-Man save the city and the friends who moved on without him? This thrilling superhero adventure is an action-packed spectacle!',
      cast: 'Cast: Tom Holland, Zendaya, Jacob Batalon',
      poster: 'images/spiderman.jpeg',
      themeBg: '#341417',
      youtubeId: '62bIsvRcPv0',
      trailerTitle: 'Spider-Man: Brand New Day \u2022 Official Trailer',
      trailerDuration: '02:55'
    },
    'The Odyssey': {
      title: 'The Odyssey',
      badge: 'PG',
      meta: 'Action \u2022 2hrs 53m \u2022 Released July 15 2026',
      desc: 'When the Trojan War finally ends, Odysseus embarks on a perilous voyage home to Ithaca, facing deadly mythical threats like the Cyclops Polyphemus, the enchanting Sirens, and the nymph Calypso. Can he outwit gods and monsters to reclaim his kingdom? This epic adventure is a thrilling journey of survival and resilience!',
      cast: 'Cast: Tom Holland, Robert Pattinson, Matt Damon, Anne Hathaway',
      poster: 'images/the-odyssey.jpg',
      themeBg: '#102538',
      youtubeId: 'Mzw2ttJD2qQ',
      trailerTitle: 'The Odyssey \u2022 Official Trailer',
      trailerDuration: '01:20',
      priceRegular: 350,
      priceScreenX: 450,
      priceDirectors: 600
    },
    'Toy Story 5': {
      title: 'Toy Story 5',
      badge: 'PG',
      meta: 'Animation \u2022 1hr 42m \u2022 Released June 17 2026',
      desc: 'When toys face a new challenge with the arrival of high-tech gadgets, Woody, Buzz Lightyear, and their friends must navigate a world where playtime is changing. Can these beloved toys find their place in a world of technology? This heartwarming animated adventure is a fun-filled treat for the whole family!',
      cast: 'Cast: Tom Hanks, Tim Allen, Joan Cusack',
      poster: 'images/toystory-5.jpg',
      themeBg: '#1c341e',
      youtubeId: 'c51ND9Hdbw0',
      trailerTitle: 'Toy Story 5 \u2022 Official Trailer',
      trailerDuration: '01:30',
      priceRegular: 350,
      priceDirectors: 600,
      priceScreenX: 450
    }
  };

  var MOVIE_ALIASES = {
    '2 valid ids': '2 Valid IDs',
    'the wicked: for good': 'Wicked: For Good',
    'spiderman: brand new day': 'Spider-Man: Brand New Day'
  };

  var DEFAULT_MOVIE = '2 Valid IDs';

  function getYouTubeEmbedUrl(videoId, autoplay) {
    if (!videoId) return '';
    return 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?rel=0' + (autoplay ? '&autoplay=1' : '');
  }

  function resolveMovieKey(rawKey) {
    if (!rawKey) return DEFAULT_MOVIE;
    if (MOVIES[rawKey]) return rawKey;
    var normalized = rawKey.trim().toLowerCase();
    if (MOVIE_ALIASES[normalized]) return MOVIE_ALIASES[normalized];
    var keys = Object.keys(MOVIES);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === normalized) return keys[i];
    }
    return DEFAULT_MOVIE;
  }

  /* ---- Read URL param ?movie=... ---- */
  function getUrlParam(key) {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get(key) || '';
    } catch (e) {
      var match = window.location.search.match(new RegExp('[?&]' + key + '=([^&]+)'));
      return match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : '';
    }
  }

  /* ---- Populate movie hero from data ---- */
  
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

  function populateMovieHero() {
    var key = resolveMovieKey(getUrlParam('movie'));
    var movie = MOVIES[key] || MOVIES[DEFAULT_MOVIE];

    var titleEl    = document.getElementById('bkMovieTitle');
    var metaEl     = document.getElementById('bkMovieMeta');
    var descEl     = document.getElementById('bkMovieDesc');
    var castEl     = document.getElementById('bkMovieCast');
    var posterImg  = document.getElementById('bkPosterImgTag');
    var bgEl       = document.getElementById('bkMovieBg');

    if (titleEl) titleEl.innerHTML = escapeHtml(movie.title) + ' <span class="badge">' + escapeHtml(movie.badge) + '</span>';
    if (metaEl)  metaEl.textContent = movie.meta;
    if (descEl)  descEl.textContent = movie.desc;
    if (castEl)  castEl.innerHTML = '<strong>Cast:</strong> ' + escapeHtml(movie.cast.replace('Cast: ', ''));
    if (posterImg) {
      posterImg.src = movie.poster;
      posterImg.alt = movie.title + ' poster';
    }
    if (bgEl && movie.themeBg) {
      bgEl.style.backgroundColor = movie.themeBg;
    }

    // Check if coming-soon / view-details mode
    var modeParam = getUrlParam('mode');
    var isComingSoon = modeParam === 'coming-soon' || modeParam === 'details' || (movie.meta && movie.meta.toLowerCase().indexOf('releasing') !== -1);
    var flowSection = document.getElementById('bkFlowSection');
    var bottomBar = document.getElementById('bkBottomBar');
    var trailerBtn = document.getElementById('bkOpenTrailerBtn');
    var eyebrowEl = document.querySelector('.bk-eyebrow');

    if (isComingSoon) {
      document.title = movie.title + ' | TigerTix';
      if (eyebrowEl) {
        eyebrowEl.textContent = (movie.meta && movie.meta.toLowerCase().indexOf('releasing') !== -1) ? 'Coming Soon' : 'Movie Details';
      }
      if (flowSection) flowSection.style.display = 'none';
      if (bottomBar) bottomBar.style.display = 'none';
      if (trailerBtn) trailerBtn.style.display = 'none';

      // Insert embedded responsive YouTube trailer player below movie details
      var existingTrailerSection = document.getElementById('bkComingSoonTrailerSection');
      if (!existingTrailerSection) {
        var trailerTitle = movie.trailerTitle || (movie.title + ' \u2022 Official Trailer');
        var embedUrl = getYouTubeEmbedUrl(movie.youtubeId, false);
        var trailerSection = document.createElement('section');
        trailerSection.id = 'bkComingSoonTrailerSection';
        trailerSection.className = 'bk-coming-soon-trailer-section';
        trailerSection.innerHTML = [
          '<div class="bk-cs-trailer-container">',
          '  <div class="bk-cs-header">',
          '    <div class="bk-cs-tag"><span class="bk-cs-dot"></span> OFFICIAL TRAILER</div>',
          '    <h2 class="bk-cs-title">' + escapeHtml(trailerTitle) + '</h2>',
          '    <p class="bk-cs-subtitle">' + ((movie.meta && movie.meta.toLowerCase().indexOf('releasing') !== -1) ? 'Tickets will become available closer to the release date.' : 'Watch the official trailer below.') + '</p>',
          '  </div>',
          '  <div class="bk-cs-player-card">',
          '    <div class="bk-trailer-video-wrap">',
          '      <iframe src="' + escapeHtml(embedUrl) + '" title="' + escapeHtml(movie.title + ' Official Trailer') + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>',
          '    </div>',
          '  </div>',
          '</div>'
        ].join('');

        if (flowSection && flowSection.parentNode) {
          flowSection.parentNode.insertBefore(trailerSection, flowSection.nextSibling);
        }
      }
    }

    // Store current movie globally for order summary & modal trailer
    window._bkMovie = movie;
    window._bkMovieKey = key;
    window._bkIsComingSoonMode = isComingSoon;
  }

  /* =========================================================
     STEP MANAGER
     ========================================================= */
  var currentStep = 1;
  var TOTAL_STEPS = 5;

  // State
  var state = {
    cinema: 'Glorietta 4',
    cinemaAddr: 'Ayala Center, Makati City',
    date: 'Today',
    day: '29',
    month: 'Nov',
    dayName: 'Sun',
    format: 'Regular',
    time: '12:10 PM',
    seats: [],
    name: '',
    email: '',
    phone: '',
    payMethod: 'card',
    hasDiscount: false,
    ticketPrice: 350,
    refCode: ''
  };


  // Expose state for pending-booking helper
  window._bkState = state;
  function updatePriceForFormat(fmt) {
    var movie = window._bkMovie || {};
    var format = fmt || state.format;
    if (format === "Director's Club") {
      state.ticketPrice = movie.priceDirectors || 600;
    } else if (format === 'IMAX') {
      state.ticketPrice = movie.priceIMAX || 500;
    } else if (format === 'ScreenX') {
      state.ticketPrice = movie.priceScreenX || 450;
    } else {
      state.ticketPrice = movie.priceRegular || 350;
    }
  }

  function goToStep(n) {
    if (n < 1 || n > TOTAL_STEPS) return;

    var prevStep = currentStep;

    // Hide all panels
    document.querySelectorAll('.bk-panel').forEach(function (p) {
      p.classList.remove('is-active');
    });

    // Update steps
    document.querySelectorAll('.bk-step').forEach(function (s) {
      var sn = parseInt(s.getAttribute('data-step'), 10);
      s.classList.remove('is-active', 'is-done');
      var numEl = s.querySelector('.bk-step-num');

      if (sn === n) {
        s.classList.add('is-active');
        if (numEl) {
          numEl.textContent = sn;
          // Apply boop/pop animation ONLY to the newly activated step
          if (prevStep !== n) {
            numEl.classList.remove('is-booping');
            void numEl.offsetWidth; // trigger reflow
            numEl.classList.add('is-booping');
          }
        }
      } else if (sn < n) {
        s.classList.add('is-done');
        if (numEl) {
          numEl.textContent = sn;
          // Previous finished steps remain static without animation
          numEl.classList.remove('is-booping');
        }
      } else {
        if (numEl) {
          numEl.textContent = sn;
          numEl.classList.remove('is-booping');
        }
      }
    });

    // Update arrows color if previous steps finished
    document.querySelectorAll('.bk-step-arrow').forEach(function (arr) {
      var afterStep = parseInt(arr.getAttribute('data-after-step'), 10);
      if (afterStep < n) {
        arr.classList.add('is-done');
      } else {
        arr.classList.remove('is-done');
      }
    });

    // Show panel
    var panel = document.getElementById('bkPanel' + n);
    if (panel) panel.classList.add('is-active');
    document.body.classList.toggle('bk-is-ticket-step', n === 5);

    if (n === 2) {
      requestAnimationFrame(function () {
        updateFormatGlider();
      });
      setTimeout(function () {
        updateFormatGlider();
      }, 50);
    }

    if (n === 3) {
      updatePriceForFormat();
      buildSeatMap();
      updateSeatSummary();
      var s3info = document.getElementById('bkStep3Info');
      if (s3info) {
        var dayPart = (state.dayName ? state.dayName + ' ' : '') + state.day + ' ' + (state.month || 'Nov');
        s3info.textContent = state.cinema + ' \u2022 ' + state.format + ' \u2022 ' + dayPart + ' \u2022 ' + state.time;
      }
    }

    if (n === 4) {
      updatePriceForFormat();
      updateOrderSummary();
      if (window.startPaymentTimer) window.startPaymentTimer();
    } else {
      if (window.stopPaymentTimer) window.stopPaymentTimer();
    }

    currentStep = n;
    updateBottomBar();

    // Scroll to top of flow section
    var flowSection = document.getElementById('bkFlowSection');
    if (flowSection) {
      flowSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function updateBottomBar() {
    var bar = document.getElementById('bkBottomBar');
    var backBtn = document.getElementById('bkBackBtn');
    var continueBtn = document.getElementById('bkContinueBtn');
    var selLabel = document.getElementById('bkSelVal');

    if (!bar) return;

    // Step 5: hide floating bar (e-ticket step has own layout)
    if (currentStep === 5) {
      bar.style.display = 'none';
      return;
    }

    // Change mode: bar is already visible with change layer showing — don't touch it
    if (changeMode) return;

    bar.style.display = 'flex';
    bar.classList.remove('is-done');

    // Back button visibility
    if (backBtn) {
      backBtn.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
      backBtn.classList.toggle('is-hidden', currentStep === 1);
    }

    // Continue / Proceed button label
    if (continueBtn) {
      if (currentStep === 3) {
        continueBtn.innerHTML = 'Proceed to Payment <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
      } else if (currentStep === 4) {
        if (state.payMethod === 'gcash') {
          continueBtn.innerHTML = 'Continue to GCash <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        } else if (state.payMethod === 'maya') {
          continueBtn.innerHTML = 'Continue to Maya <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        } else if (state.payMethod === 'grabpay') {
          continueBtn.innerHTML = 'Continue to GrabPay <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        } else {
          continueBtn.innerHTML = 'Pay ' + formatCurrency(calcTotal());
        }
      } else {
        continueBtn.innerHTML = 'Continue <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
      }
    }

    // Selection info text per step
    if (selLabel) {
      var txt = '';
      if (currentStep === 1) {
        txt = state.cinema + ' \u2022 ' + state.cinemaAddr;
      } else if (currentStep === 2) {
        var dayPart = (state.dayName ? state.dayName + ' ' : '') + state.day + ' ' + (state.month || 'Nov');
        var fmtPart = state.format || 'Regular';
        var timePart = state.time || '12:10 PM';
        txt = dayPart + ' \u2022 ' + fmtPart + ' \u2022 ' + timePart;
      } else if (currentStep === 3) {
        var seatText = state.seats.length > 0 ? (state.seats.length === 1 ? 'Seat ' + state.seats[0] : state.seats.length + ' Seats (' + state.seats.join(', ') + ')') : 'No seat selected';
        var totalText = formatCurrency(state.seats.length * state.ticketPrice);
        txt = state.cinema + ' \u2022 ' + seatText + ' \u2022 ' + totalText;
      } else if (currentStep === 4) {
        var seatsStr = state.seats.length > 0 ? state.seats.join(', ') : 'None';
        txt = state.cinema + ' \u2022 ' + seatsStr + ' \u2022 ' + formatCurrency(calcTotal());
      }
      selLabel.textContent = txt;
    }
  }

  /* =========================================================
     STEP 1 — Cinema selection
     ========================================================= */
  function initStep1() {
    var cards = document.querySelectorAll('.bk-cinema-card');
    var searchInput = document.getElementById('cinemaSearch');
    var cityPills = document.querySelectorAll('.bk-city-pill');
    var countEl = document.getElementById('cinemaCount');

    // Radio: select cinema card
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        cards.forEach(function (c) { c.classList.remove('is-selected'); });
        card.classList.add('is-selected');

        var radio = card.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;

        state.cinema = card.getAttribute('data-cinema') || '';
        state.cinemaAddr = card.getAttribute('data-addr') || '';

        // Dynamically update Step 2 available experiences and showtimes for this cinema
        updateStep2ForCinema(state.cinema);

        updateBottomBar();

        // Update step 2 subtitle
        var s2info = document.getElementById('bkStep2Cinema');
        if (s2info) s2info.textContent = 'Cinema: ' + state.cinema;
      });
    });

    // City pills filter
    cityPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        cityPills.forEach(function (p) {
          p.classList.remove('is-active');
        });
        pill.classList.add('is-active');
        filterCinemas(pill.getAttribute('data-city'), searchInput ? searchInput.value : '');
      });
    });

    // Search filter
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var activeCity = document.querySelector('.bk-city-pill.is-active');
        var city = activeCity ? activeCity.getAttribute('data-city') : 'all';
        filterCinemas(city, searchInput.value);
      });
    }

    function filterCinemas(city, query) {
      var visible = 0;
      cards.forEach(function (card) {
        var cardCity = card.getAttribute('data-city') || '';
        var cardName = (card.getAttribute('data-cinema') || '').toLowerCase();
        var cardAddr = (card.getAttribute('data-addr') || '').toLowerCase();
        var q = (query || '').toLowerCase();

        var cityMatch = city === 'all' || cardCity === city;
        var queryMatch = !q || cardName.indexOf(q) > -1 || cardAddr.indexOf(q) > -1 || cardCity.toLowerCase().indexOf(q) > -1;

        var show = cityMatch && queryMatch;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = visible + ' cinema' + (visible !== 1 ? 's' : '');
    }
  }

  /* =========================================================
     STEP 2 — Date & Time
     ========================================================= */
  function updateFormatGlider(activeBtn) {
    var track = document.querySelector('.bk-dt-format-track');
    var glider = document.getElementById('bkFmtGlider');
    if (!track || !glider) return;

    if (!activeBtn) {
      activeBtn = track.querySelector('.bk-dt-fmt-btn.is-active') || track.querySelector('.bk-dt-fmt-btn');
    }
    if (!activeBtn) return;

    var left = activeBtn.offsetLeft;
    var width = activeBtn.offsetWidth;

    glider.style.width = width + 'px';
    glider.style.transform = 'translate3d(' + left + 'px, 0, 0)';
  }

  // Update Step 2 dynamic experiences tabs and showtimes per cinema & movie
  function updateStep2ForCinema(cinemaName, preselectedFormat, preselectedTime) {
    var cinemaKey = (typeof getCinemaKey === 'function') ? getCinemaKey(cinemaName) : 'glorietta';
    var movieKey = window._bkMovieKey || DEFAULT_MOVIE;
    var cinemaInfo = (typeof TIGERTIX_DATA !== 'undefined' && TIGERTIX_DATA.cinemas) ? TIGERTIX_DATA.cinemas[cinemaKey] : null;

    if (!cinemaInfo || !cinemaInfo.movies) return;

    var movieShowtimes = cinemaInfo.movies[movieKey];
    // If this specific movie isn't in this cinema's list, fall back to first movie or default
    if (!movieShowtimes) {
      var availableMovieKeys = Object.keys(cinemaInfo.movies);
      if (availableMovieKeys.length > 0) {
        movieShowtimes = cinemaInfo.movies[availableMovieKeys[0]];
      } else {
        movieShowtimes = { 'Regular': ['11:30 AM', '2:30 PM', '5:30 PM'] };
      }
    }

    var availableFormats = Object.keys(movieShowtimes);

    // 1. Re-render experience filter track
    var track = document.querySelector('.bk-dt-format-track');
    if (track) {
      var trackHtml = ['<div class="bk-dt-fmt-glider" id="bkFmtGlider" aria-hidden="true"></div>'];
      trackHtml.push('<button type="button" class="bk-dt-fmt-btn is-active" data-format="all">');
      trackHtml.push('  <span class="bk-dt-fmt-label">All Experience</span>');
      trackHtml.push('  <span class="bk-dt-fmt-count">' + availableFormats.length + '</span>');
      trackHtml.push('</button>');

      var allPossibleFormats = ['Regular', 'IMAX', 'ScreenX', "Director's Club"];
      allPossibleFormats.forEach(function (fmt) {
        if (movieShowtimes[fmt]) {
          var count = movieShowtimes[fmt].length;
          trackHtml.push('<button type="button" class="bk-dt-fmt-btn" data-format="' + escapeHtml(fmt) + '">');
          trackHtml.push('  <span class="bk-dt-fmt-label">' + escapeHtml(fmt) + '</span>');
          trackHtml.push('  <span class="bk-dt-fmt-count">' + count + '</span>');
          trackHtml.push('</button>');
        }
      });

      track.innerHTML = trackHtml.join('');

      // Re-attach listeners to new filter buttons
      var newFmtBtns = track.querySelectorAll('.bk-dt-fmt-btn');
      newFmtBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          newFmtBtns.forEach(function (b) {
            b.classList.remove('is-active');
          });
          btn.classList.add('is-active');
          updateFormatGlider(btn);

          var selectedFormat = btn.getAttribute('data-format') || 'all';
          var showtimeGroups = document.querySelectorAll('.bk-dt-showtime-group');
          showtimeGroups.forEach(function (group) {
            var grpFormat = group.getAttribute('data-group-format');
            if (selectedFormat === 'all' || grpFormat === selectedFormat) {
              group.classList.remove('is-hidden');
            } else {
              group.classList.add('is-hidden');
            }
          });

          // If a specific experience tab is selected and current format does not match it,
          // automatically select the first available showtime in that experience group
          if (selectedFormat !== 'all' && state.format !== selectedFormat) {
            var firstTimeInFmt = container.querySelector('.bk-dt-showtime-group[data-group-format="' + selectedFormat + '"] .bk-dt-time-btn');
            if (firstTimeInFmt) {
              firstTimeInFmt.click();
            }
          }
        });
      });
      setTimeout(function () { updateFormatGlider(); }, 40);
    }

    // 2. Re-render showtimes container
    var container = document.getElementById('bkTimeSlotsContainer');
    if (container) {
      var groupsHtml = [];
      var targetFormat = preselectedFormat || state.format;
      var targetTime = preselectedTime || state.time;

      // Determine initial selection
      var firstFormat = availableFormats[0] || 'Regular';
      var firstTimes = movieShowtimes[firstFormat] || ['11:30 AM'];
      var chosenFormat = (targetFormat && movieShowtimes[targetFormat]) ? targetFormat : firstFormat;
      var chosenTimes = movieShowtimes[chosenFormat] || firstTimes;
      var chosenTime = (targetTime && chosenTimes.indexOf(targetTime) !== -1) ? targetTime : chosenTimes[0];

      state.format = chosenFormat;
      state.time = chosenTime;

      var movieObj = window._bkMovie || {};
      if (state.format === "Director's Club") {
        state.ticketPrice = movieObj.priceDirectors || 600;
      } else if (state.format === 'IMAX') {
        state.ticketPrice = movieObj.priceIMAX || 500;
      } else if (state.format === 'ScreenX') {
        state.ticketPrice = movieObj.priceScreenX || 450;
      } else {
        state.ticketPrice = movieObj.priceRegular || 350;
      }

      availableFormats.forEach(function (fmt, idx) {
        var times = movieShowtimes[fmt] || [];
        var marginTop = idx > 0 ? ' style="margin-top: 1.4rem;"' : '';

        groupsHtml.push('<div class="bk-dt-showtime-group" data-group-format="' + escapeHtml(fmt) + '"' + marginTop + '>');
        groupsHtml.push('  <div class="bk-dt-cat-header">');
        groupsHtml.push('    <span class="bk-dt-cat-name">' + escapeHtml(fmt) + '</span>');
        groupsHtml.push('    <span class="bk-dt-cat-count">' + times.length + ' showtime' + (times.length === 1 ? '' : 's') + '</span>');
        groupsHtml.push('  </div>');
        groupsHtml.push('  <div class="bk-dt-time-row">');

        times.forEach(function (t) {
          var isAct = (fmt === chosenFormat && t === chosenTime) ? ' is-active' : '';
          groupsHtml.push('    <button type="button" class="bk-dt-time-btn' + isAct + '" data-format="' + escapeHtml(fmt) + '" data-time="' + escapeHtml(t) + '">');
          groupsHtml.push('      <svg class="bk-time-check-ico" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">');
          groupsHtml.push('        <polyline points="20 6 9 17 4 12"></polyline>');
          groupsHtml.push('      </svg>');
          groupsHtml.push('      ' + escapeHtml(t));
          groupsHtml.push('    </button>');
        });

        groupsHtml.push('  </div>');
        groupsHtml.push('</div>');
      });

      container.innerHTML = groupsHtml.join('');

      // Wire time buttons
      var newTimeBtns = container.querySelectorAll('.bk-dt-time-btn');
      newTimeBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          newTimeBtns.forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          state.format = btn.getAttribute('data-format') || 'Regular';
          state.time = btn.getAttribute('data-time') || btn.textContent.trim();
          state.seats = [];

          var movie = window._bkMovie || {};
          if (state.format === "Director's Club") {
            state.ticketPrice = movie.priceDirectors || 600;
          } else if (state.format === 'IMAX') {
            state.ticketPrice = movie.priceIMAX || 500;
          } else if (state.format === 'ScreenX') {
            state.ticketPrice = movie.priceScreenX || 450;
          } else {
            state.ticketPrice = movie.priceRegular || 350;
          }

          updateSeatSummary();
          updateBottomBar();
        });
      });
    }

    updateBottomBar();
  }

  function initStep2() {
    var dateCards = document.querySelectorAll('.bk-dt-date-card');
    var formatBtns = document.querySelectorAll('.bk-dt-fmt-btn');
    var timeBtns  = document.querySelectorAll('.bk-dt-time-btn');
    var showtimeGroups = document.querySelectorAll('.bk-dt-showtime-group');

    // Date Cards
    dateCards.forEach(function (card) {
      card.addEventListener('click', function () {
        dateCards.forEach(function (c) { c.classList.remove('is-active'); });
        card.classList.add('is-active');
        state.date = card.getAttribute('data-date') || '';
        state.day  = card.getAttribute('data-day')  || '';
        state.month = card.getAttribute('data-month') || 'Nov';
        state.dayName = card.getAttribute('data-day-name') || '';
        updateBottomBar();
      });
    });

    // Format Filter Capsule with Smooth Glider Animation
    formatBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        formatBtns.forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');

        // Smoothly glide moving yellow container
        updateFormatGlider(btn);

        var selectedFormat = btn.getAttribute('data-format') || 'all';

        showtimeGroups.forEach(function (group) {
          var grpFormat = group.getAttribute('data-group-format');
          if (selectedFormat === 'all' || grpFormat === selectedFormat) {
            group.classList.remove('is-hidden');
          } else {
            group.classList.add('is-hidden');
          }
        });

        if (selectedFormat !== 'all' && state.format !== selectedFormat) {
          var timeContainer = document.getElementById('bkTimeSlotsContainer');
          var firstTimeInFmt = timeContainer ? timeContainer.querySelector('.bk-dt-showtime-group[data-group-format="' + selectedFormat + '"] .bk-dt-time-btn') : null;
          if (firstTimeInFmt) {
            firstTimeInFmt.click();
          }
        }
      });
    });

    // Initial positioning of glider and on window resize
    setTimeout(function () {
      updateFormatGlider();
    }, 50);

    window.addEventListener('resize', function () {
      updateFormatGlider();
    });

    // Showtime Buttons
    timeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        timeBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        state.format = btn.getAttribute('data-format') || 'Regular';
        state.time   = btn.getAttribute('data-time') || btn.textContent.trim();
        state.seats  = [];

        // Set ticket price based on format
        var movie = window._bkMovie || {};
        if (state.format === "Director's Club") {
          state.ticketPrice = movie.priceDirectors || 600;
        } else if (state.format === 'IMAX') {
          state.ticketPrice = movie.priceIMAX || 500;
        } else if (state.format === 'ScreenX') {
          state.ticketPrice = movie.priceScreenX || 450;
        } else {
          state.ticketPrice = movie.priceRegular || 350;
        }

        updateSeatSummary();
        updateBottomBar();
      });
    });
  }

  /* =========================================================
     STEP 3 — Seat Map
     ========================================================= */
  var ROWS = ['A','B','C','D','E','F'];
  var COLS = 10;
  // Fallback reserved seats
  var DEFAULT_RESERVED = [
    'A3',
    'B5', 'B6',
    'D1', 'D2',
    'F4'
  ];

  function getReservedSeatsForMovie(movieTitle) {
    var title = movieTitle || window._bkMovieKey || DEFAULT_MOVIE;
    if (window.TIGERTIX_DATA && window.TIGERTIX_DATA.movies && window.TIGERTIX_DATA.movies[title] && window.TIGERTIX_DATA.movies[title].reservedSeats) {
      return window.TIGERTIX_DATA.movies[title].reservedSeats;
    }
    // Per-movie distinct fallback maps if not in TIGERTIX_DATA
    if (title === 'The Odyssey') {
      return ['C3', 'C4', 'C5', 'D5', 'D6', 'E7', 'E8', 'F9', 'F10'];
    } else if (title === 'Toy Story 5') {
      return ['A1', 'A2', 'B3', 'B4', 'C7', 'C8', 'D4', 'E2', 'E3', 'F5'];
    } else if (title === 'Wicked: For Good') {
      return ['A5', 'A6', 'B1', 'B2', 'C9', 'C10', 'D7', 'D8'];
    } else if (title === 'Moana') {
      return ['B7', 'B8', 'C1', 'C2', 'D9', 'D10', 'E4', 'E5'];
    } else if (title === 'Spider-Man: Brand New Day') {
      return ['A7', 'A8', 'B9', 'B10', 'C5', 'C6', 'D3', 'D4', 'F1', 'F2'];
    }
    return DEFAULT_RESERVED;
  }

  function buildSeatMap() {
    var map = document.getElementById('bkSeatMap');
    if (!map) return;
    map.innerHTML = '';

    var reservedList = getReservedSeatsForMovie(window._bkMovieKey || DEFAULT_MOVIE);

    ROWS.forEach(function (row) {
      var rowEl = document.createElement('div');
      rowEl.className = 'bk-seat-row';

      // Row label
      var label = document.createElement('span');
      label.className = 'bk-row-label';
      label.textContent = row;
      rowEl.appendChild(label);

      // Left block (cols 1-5)
      var leftGroup = document.createElement('div');
      leftGroup.className = 'bk-seats-group';
      for (var c = 1; c <= 5; c++) {
        leftGroup.appendChild(makeSeatBtn(row, c, reservedList));
      }
      rowEl.appendChild(leftGroup);

      // Aisle gap
      var aisle = document.createElement('div');
      aisle.className = 'bk-aisle';
      rowEl.appendChild(aisle);

      // Right block (cols 6-10)
      var rightGroup = document.createElement('div');
      rightGroup.className = 'bk-seats-group';
      for (var c = 6; c <= 10; c++) {
        rightGroup.appendChild(makeSeatBtn(row, c, reservedList));
      }
      rowEl.appendChild(rightGroup);

      map.appendChild(rowEl);
    });
  }

  function makeSeatBtn(row, col, reservedList) {
    var seatId = row + col;
    var btn = document.createElement('button');
    btn.className = 'bk-seat';
    btn.setAttribute('type', 'button');
    btn.setAttribute('data-seat', seatId);
    btn.setAttribute('aria-label', 'Seat ' + seatId);
    btn.textContent = col;

    var list = reservedList || DEFAULT_RESERVED;
    if (list.indexOf(seatId) > -1) {
      btn.classList.add('reserved');
      btn.setAttribute('aria-disabled', 'true');
      btn.addEventListener('click', function () {
        showSeatAlertModal(seatId);
      });
    } else {
      if (state.seats.indexOf(seatId) > -1) {
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.setAttribute('aria-pressed', 'false');
      }

      btn.addEventListener('click', function () {
        toggleSeat(seatId, btn);
      });
    }

    return btn;
  }

  function toggleSeat(seatId, btn) {
    var idx = state.seats.indexOf(seatId);
    if (idx > -1) {
      state.seats.splice(idx, 1);
      btn.classList.remove('selected');
      btn.setAttribute('aria-pressed', 'false');
    } else {
      if (state.seats.length >= 8) {
        alert('You can select a maximum of 8 seats per booking.');
        return;
      }
      state.seats.push(seatId);
      btn.classList.add('selected');
      btn.setAttribute('aria-pressed', 'true');
    }
    updateSeatSummary();
    updateOrderSummary();
    updateBottomBar();
  }

  function updateSeatSummary() {
    var sumSeats = document.getElementById('sumSeats');
    var sumTotal = document.getElementById('sumTotal');

    if (sumSeats) {
      sumSeats.textContent = state.seats.length > 0 ? state.seats.slice().sort().join(', ') : 'None';
    }
    if (sumTotal) {
      sumTotal.textContent = formatCurrency(state.seats.length * state.ticketPrice);
    }
  }

  function initStep3() {
    updateSeatSummary();
  }

  /* =========================================================
     CHANGE MODE — navigate back from Step 4 to edit a section
     ========================================================= */
  var changeMode = false;
  var changeSectionNames = { '1': 'Cinema', '2': 'Date & Time', '3': 'Seats' };

  function enterChangeMode(targetStep, sectionName) {
    changeMode = true;

    var nameEl = document.getElementById('bkChangeSectionName');
    if (nameEl) nameEl.textContent = sectionName;

    // Swap bar layers: hide normal, show change
    var normal = document.getElementById('bkBarNormal');
    var change = document.getElementById('bkBarChange');
    if (normal) normal.style.display = 'none';
    if (change) change.style.display = 'flex';

    // Keep bottom bar visible (it now shows change-mode controls)
    var bar = document.getElementById('bkBottomBar');
    if (bar) bar.style.display = 'flex';

    goToStep(targetStep);
  }

  function exitChangeMode(returnStep) {
    changeMode = false;

    // Swap bar layers back: show normal, hide change
    var normal = document.getElementById('bkBarNormal');
    var change = document.getElementById('bkBarChange');
    if (normal) normal.style.display = 'flex';
    if (change) change.style.display = 'none';

    // Always return to Step 4
    goToStep(returnStep || 4);
  }

  function initChangeBanner() {
    var cancelBtn = document.getElementById('bkChangeCancelBtn');
    var doneBtn   = document.getElementById('bkChangeDoneBtn');

    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        // "Back" = discard changes and return to Step 4 without saving new state
        exitChangeMode(4);
      });
    }

    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        // "Done" = keep current selections and return to Step 4
        exitChangeMode(4);
      });
    }
  }

  /* =========================================================
     STEP 4 — Payment / Details (Redesigned matching reference)
     ========================================================= */
  function initStep4() {
    var payBoxes = document.querySelectorAll('.bk-pay-box');
    var changeBtns = document.querySelectorAll('.bk-ts-change-btn');

    // Accordion / selection for payment methods
    payBoxes.forEach(function (box) {
      var header = box.querySelector('.bk-pay-header');
      if (header) {
        header.addEventListener('click', function () {
          payBoxes.forEach(function (b) {
            b.classList.remove('is-active');
            var fields = b.querySelector('.bk-pay-fields');
            if (fields) fields.style.display = 'none';
          });

          box.classList.add('is-active');
          var myFields = box.querySelector('.bk-pay-fields');
          if (myFields) myFields.style.display = 'flex';

          state.payMethod = box.getAttribute('data-method') || 'card';
          updateBottomBar();
        });
      }
    });

    // "Change" buttons inside Ticket Summary — enter change mode
    changeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var stepTarget = parseInt(btn.getAttribute('data-goto'), 10);
        if (stepTarget >= 1 && stepTarget <= 3) {
          var sectionName = changeSectionNames[String(stepTarget)] || 'selection';
          enterChangeMode(stepTarget, sectionName);
        }
      });
    });

    updateOrderSummary();

    // Card Input Auto-formatting & constraints
    var cardNumInput = document.getElementById('cardNum');
    var cardExpInput = document.getElementById('cardExp');
    var cardCvcInput = document.getElementById('cardCvc');

    if (cardNumInput) {
      cardNumInput.addEventListener('input', function () {
        var rawVal = cardNumInput.value.replace(/\D/g, '').substring(0, 16);
        var parts = rawVal.match(/.{1,4}/g);
        cardNumInput.value = parts ? parts.join(' ') : rawVal;
        clearFieldErr(cardNumInput, 'cardNumError');
      });
    }

    if (cardExpInput) {
      cardExpInput.addEventListener('input', function (e) {
        var rawVal = cardExpInput.value.replace(/\D/g, '').substring(0, 4);
        if (rawVal.length >= 3) {
          cardExpInput.value = rawVal.substring(0, 2) + '/' + rawVal.substring(2, 4);
        } else if (rawVal.length === 2 && e.inputType !== 'deleteContentBackward') {
          cardExpInput.value = rawVal + '/';
        } else {
          cardExpInput.value = rawVal;
        }
        clearFieldErr(cardExpInput, 'cardExpError');
      });

      cardExpInput.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && cardExpInput.value.length === 3 && cardExpInput.value.endsWith('/')) {
          cardExpInput.value = cardExpInput.value.substring(0, 2);
        }
      });
    }

    if (cardCvcInput) {
      cardCvcInput.addEventListener('input', function () {
        cardCvcInput.value = cardCvcInput.value.replace(/\D/g, '').substring(0, 3);
        clearFieldErr(cardCvcInput, 'cardCvcError');
      });
    }

    var cardNameInput = document.getElementById('cardName');
    if (cardNameInput) {
      cardNameInput.addEventListener('input', function () {
        clearFieldErr(cardNameInput, 'cardNameError');
      });
    }

    var payEmailInput = document.getElementById('payEmail');
    if (payEmailInput) {
      payEmailInput.addEventListener('input', function () {
        clearFieldErr(payEmailInput, 'payEmailError');
      });
    }
  }

  function updateOrderSummary() {
    var key = window._bkMovieKey || DEFAULT_MOVIE;
    var el = function (id) { return document.getElementById(id); };

    // Update Ticket Summary card in Step 4
    if (el('tsMovie')) el('tsMovie').textContent = key;
    if (el('tsCinema')) el('tsCinema').textContent = state.cinema;
    if (el('tsCinemaAddr')) el('tsCinemaAddr').textContent = state.cinemaAddr;

    var dayName = state.dayName || 'Sun';
    var day = state.day || '29';
    var month = state.month || 'Nov';
    var time = state.time || '7:30 PM';
    if (el('tsDateTime')) el('tsDateTime').textContent = dayName + ' ' + day + ' ' + month + ' \u2022 ' + time;
    if (el('tsFormat')) el('tsFormat').textContent = (state.format || 'Regular') + ' \u2022 2D';

    var seatCount = state.seats.length;
    var seatsText = state.seats.length > 0 ? state.seats.slice().sort().join(', ') : 'None selected';
    if (el('tsSeats')) el('tsSeats').textContent = seatsText;
    if (el('tsSeatCalc')) el('tsSeatCalc').textContent = seatCount + ' ticket' + (seatCount !== 1 ? 's' : '') + ' x ' + formatCurrency(state.ticketPrice);

    var total = calcTotal();
    if (el('tsTotal')) el('tsTotal').textContent = formatCurrency(total);

    // Update amounts in wallet payment boxes
    var totalStr = formatCurrency(total);
    ['gcash', 'maya', 'grabpay'].forEach(function(method) {
      if (el(method + 'AmountVal')) el(method + 'AmountVal').textContent = totalStr;
      if (el(method + 'StepAmt')) el(method + 'StepAmt').textContent = totalStr;
    });
  }

  function calcTotal() {
    var seatCount = state.seats.length;
    return seatCount * state.ticketPrice;
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function showFieldErr(input, errId, message) {
    if (input) input.classList.add('is-invalid');
    var errEl = document.getElementById(errId);
    if (!errEl && input) {
      errEl = input.parentElement ? input.parentElement.querySelector('.bk-field-error') : null;
    }
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add('is-visible');
    }
  }

  function clearFieldErr(input, errId) {
    if (input) input.classList.remove('is-invalid');
    var errEl = document.getElementById(errId);
    if (!errEl && input) {
      errEl = input.parentElement ? input.parentElement.querySelector('.bk-field-error') : null;
    }
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.remove('is-visible');
    }
  }

  /* =========================================================
     STEP 4 — Validation
     ========================================================= */
  function validateStep4() {
    var payMethod = state.payMethod || 'card';

    if (payMethod === 'card') {
      var numInput = document.getElementById('cardNum');
      var expInput = document.getElementById('cardExp');
      var cvcInput = document.getElementById('cardCvc');
      var nameInput = document.getElementById('cardName');
      var emailInput = document.getElementById('payEmail');

      var numVal = numInput ? numInput.value.replace(/\D/g, '') : '';
      var expVal = expInput ? expInput.value.trim() : '';
      var cvcVal = cvcInput ? cvcInput.value.trim() : '';
      var nameVal = nameInput ? nameInput.value.trim() : '';
      var emailVal = emailInput ? emailInput.value.trim() : '';

      clearFieldErr(numInput, 'cardNumError');
      clearFieldErr(expInput, 'cardExpError');
      clearFieldErr(cvcInput, 'cardCvcError');
      clearFieldErr(nameInput, 'cardNameError');
      clearFieldErr(emailInput, 'payEmailError');

      var firstErrorInput = null;

      if (!numVal) {
        showFieldErr(numInput, 'cardNumError', 'Card number is required.');
        if (!firstErrorInput) firstErrorInput = numInput;
      } else if (numVal.length !== 16) {
        showFieldErr(numInput, 'cardNumError', 'Please enter a valid 16-digit card number.');
        if (!firstErrorInput) firstErrorInput = numInput;
      }

      if (!expVal) {
        showFieldErr(expInput, 'cardExpError', 'Expiration date is required.');
        if (!firstErrorInput) firstErrorInput = expInput;
      } else if (!/^\d{2}\/\d{2}$/.test(expVal)) {
        showFieldErr(expInput, 'cardExpError', 'Enter expiration date in MM/YY format.');
        if (!firstErrorInput) firstErrorInput = expInput;
      }

      if (!cvcVal) {
        showFieldErr(cvcInput, 'cardCvcError', 'CVV/CVC is required.');
        if (!firstErrorInput) firstErrorInput = cvcInput;
      } else if (cvcVal.length !== 3) {
        showFieldErr(cvcInput, 'cardCvcError', 'CVV/CVC must be 3 digits.');
        if (!firstErrorInput) firstErrorInput = cvcInput;
      }

      if (!nameVal) {
        showFieldErr(nameInput, 'cardNameError', 'Name on card is required.');
        if (!firstErrorInput) firstErrorInput = nameInput;
      }

      if (!emailVal) {
        showFieldErr(emailInput, 'payEmailError', 'Email address is required.');
        if (!firstErrorInput) firstErrorInput = emailInput;
      } else if (!isValidEmail(emailVal)) {
        showFieldErr(emailInput, 'payEmailError', 'Please enter a valid email address (e.g., user@example.com).');
        if (!firstErrorInput) firstErrorInput = emailInput;
      }

      if (firstErrorInput) {
        firstErrorInput.focus();
        return false;
      }

      state.name = nameVal;
      state.email = emailVal;
    } else {
      state.name = 'Juan dela Cruz';
      state.email = 'juan@email.com';
      state.phone = '09171234567';
    }
    return true;
  }

  /* =========================================================
     STEP 5 — Populate E-Ticket
     ========================================================= */
  function populateEticket() {
    var key = window._bkMovieKey || DEFAULT_MOVIE;
    var movieObj = MOVIES[key] || MOVIES[DEFAULT_MOVIE] || {};

    // Generate booking reference in 5 digits format like TIX-00000
    var refNum = Math.floor(10000 + Math.random() * 90000);
    var ref = 'TIX-' + refNum;
    state.refCode = ref;

    var el = function (id) { return document.getElementById(id); };

    if (el('eTicketRef'))   el('eTicketRef').textContent   = ref;
    if (el('etTitle'))      el('etTitle').textContent      = key;
    if (el('etCinema'))     el('etCinema').textContent     = state.cinema;
    if (el('etAddr'))       el('etAddr').textContent       = state.cinemaAddr;

    var dayName = state.dayName || 'Sun';
    var day = state.day || '29';
    var month = state.month || 'Nov';
    var time = state.time || '7:30 PM';
    if (el('etDate'))       el('etDate').textContent       = dayName + ' ' + day + ' ' + month;
    if (el('etTime'))       el('etTime').textContent       = time;

    var seatsText = state.seats.length > 0 ? state.seats.slice().sort().join(', ') : '-';
    if (el('etSeats'))      el('etSeats').textContent      = seatsText;

    var formatText = (state.format || 'Regular') + ' \u2022 2D';
    if (el('etFormat'))     el('etFormat').textContent     = formatText;

    var total = calcTotal();
    var orderNum = Math.floor(1000 + Math.random() * 9000);
    if (el('etOrderSub'))   el('etOrderSub').textContent   = 'Order #' + orderNum + ' \u2022 ' + formatCurrency(total) + ' paid';

    if (el('confirmEmail')) el('confirmEmail').textContent = state.email || 'your email';

    // Save this confirmed ticket to user bookings in localStorage
    try {
      var authUser = window.TigerAuth && window.TigerAuth.getUser ? window.TigerAuth.getUser() : null;
      var bookingUserEmail = (authUser && authUser.email ? authUser.email : (state.email || '')).toLowerCase().trim();

      var existing = [];
      var userKey = bookingUserEmail ? 'tigertix_user_bookings_' + bookingUserEmail : 'tigertix_user_bookings';
      var stored = localStorage.getItem(userKey);
      if (stored) {
        existing = JSON.parse(stored);
      }
      var monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var now = new Date();
      var purchaseDateStr = monthNames[now.getMonth()] + ' ' + now.getDate() + ', ' + now.getFullYear();

      var newBooking = {
        id: ref.replace(/\s+/g, ''),
        userEmail: bookingUserEmail,
        movie: key,
        cinema: state.cinema || 'Glorietta 4',
        format: (state.format || 'Regular') + ' 2D',
        showtime: month + ' ' + day + ', 2026 \u2022 ' + time,
        purchaseDate: purchaseDateStr,
        seats: seatsText,
        total: formatCurrency(total),
        reference: ref,
        poster: movieObj.poster || 'images/toystory-5.jpg',
        status: 'upcoming',
        btnText: 'View e-ticket',
        btnAction: 'ticket'
      };

      if (state.pendingRef) {
        existing = existing.filter(function (b) {
          return b.reference !== state.pendingRef && b.id !== state.pendingRef.replace(/\s+/g, '');
        });
      }
      existing.unshift(newBooking);
      localStorage.setItem(userKey, JSON.stringify(existing));

      // Also mirror to global tigertix_user_bookings
      try {
        var globalExisting = [];
        var globalStored = localStorage.getItem('tigertix_user_bookings');
        if (globalStored) globalExisting = JSON.parse(globalStored);
        if (state.pendingRef) {
          globalExisting = globalExisting.filter(function (b) {
            return b.reference !== state.pendingRef && b.id !== state.pendingRef.replace(/\s+/g, '');
          });
        }
        globalExisting.unshift(newBooking);
        localStorage.setItem('tigertix_user_bookings', JSON.stringify(globalExisting));
      } catch (ge) {}
    } catch (e) {}
  }

  function initTicketCopyAndPrint() {
    var copyBtn = document.getElementById('bkCopyRefBtn');
    var copyTxt = document.getElementById('bkCopyBtnTxt');
    var printBtn = document.getElementById('bkPrintTicketBtn');

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var ref = state.refCode || 'TIX-00001';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ref).then(function () {
            if (copyTxt) copyTxt.textContent = 'Copied!';
            setTimeout(function () {
              if (copyTxt) copyTxt.textContent = 'Copy';
            }, 2000);
          }).catch(function () {
            if (copyTxt) copyTxt.textContent = 'Copied!';
            setTimeout(function () {
              if (copyTxt) copyTxt.textContent = 'Copy';
            }, 2000);
          });
        } else {
          if (copyTxt) copyTxt.textContent = 'Copied!';
          setTimeout(function () {
            if (copyTxt) copyTxt.textContent = 'Copy';
          }, 2000);
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        var ticketPanel = document.getElementById('bkPanel5');
        if (!ticketPanel || !ticketPanel.classList.contains('is-active')) return;
        document.body.classList.add('bk-is-ticket-step');

        var prevTitle = document.title;
        var refEl = document.getElementById('eTicketRef');
        var refText = state.refCode || (refEl ? refEl.textContent.trim() : '');
        if (refText) {
          document.title = 'TigerTix E-Ticket - ' + refText;
        }

        window.addEventListener('afterprint', function () {
          document.title = prevTitle;
        }, { once: true });

        window.print();
      });
    }
  }

  /* =========================================================
     WATCH TRAILER MODAL (YouTube Iframe)
     ========================================================= */
  function initTrailerModal() {
    var openBtn  = document.getElementById('bkOpenTrailerBtn');
    var modal    = document.getElementById('bkTrailerModal');
    var closeBtn = document.getElementById('bkTrailerCloseBtn');
    var titleEl  = document.getElementById('bkTrailerModalTitle');
    var iframe   = document.getElementById('bkTrailerIframe');

    if (!modal) return;

    function openModal() {
      var movie = window._bkMovie || MOVIES[DEFAULT_MOVIE];
      if (titleEl) {
        titleEl.textContent = (movie.trailerTitle || (movie.title + ' \u2022 Official Trailer'));
      }
      if (iframe && movie.youtubeId) {
        iframe.title = movie.title + ' Official Trailer';
        iframe.src = getYouTubeEmbedUrl(movie.youtubeId, true);
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (iframe) iframe.src = '';
    }

    if (openBtn)  openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* =========================================================
     CONTINUE / BACK buttons
     ========================================================= */
  function initNavigation() {
    var backBtn     = document.getElementById('bkBackBtn');
    var continueBtn = document.getElementById('bkContinueBtn');
    var scrollBtn   = document.getElementById('bkScrollToBook');

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (currentStep > 1) goToStep(currentStep - 1);
      });
    }

    if (continueBtn) {
      continueBtn.addEventListener('click', function () {
        if (!canProceed()) return;

        // Step 3 (Seats) -> Proceed to Payment: Must be logged in
        if (currentStep === 3) {
          var user = window.TigerAuth && window.TigerAuth.getUser ? window.TigerAuth.getUser() : null;
          if (!user) {
            try {
              var raw = localStorage.getItem('tigertix_user');
              if (raw) user = JSON.parse(raw);
            } catch (e) {}
          }

          if (!user) {
            // Show custom "Log in to continue" modal matching reference photo
            var movieKey = window._bkMovieKey || DEFAULT_MOVIE;
            var cinemaName = state.cinema || 'Cinema';
            var experienceName = state.format || 'Regular';
            var dayName = state.dayName || 'Sun';
            var day = state.day || '29';
            var month = state.month || 'Nov';
            var time = state.time || '7:30 PM';
            var seatsText = state.seats && state.seats.length > 0 ? state.seats.slice().sort().join(', ') : 'Seats';

            var detailsSummary = movieKey + ' \u2022 ' + cinemaName + ' \u2022 ' + experienceName + ' \u2022 ' + dayName + ', ' + month + ' ' + day + ' \u2022 ' + time + ' \u2022 ' + seatsText;

            var loginModal = document.getElementById('bkLoginModal');
            var loginDesc = document.getElementById('bkLoginModalDesc');
            if (loginDesc) {
              loginDesc.textContent = 'Your selection is saved: ' + detailsSummary + '. Log in or create an account to pay and receive your e-ticket.';
            }

            if (loginModal) {
              loginModal.classList.add('is-active');
              loginModal.setAttribute('aria-hidden', 'false');
            } else {
              if (window.TigerAuth && typeof window.TigerAuth.open === 'function') {
                window.TigerAuth.open('login');
              }
            }
            return;
          }
        }

        if (currentStep === 4) {
          if (!validateStep4()) return;
          if (window.stopPaymentTimer) window.stopPaymentTimer();
          populateEticket();
        }

        if (currentStep < TOTAL_STEPS) goToStep(currentStep + 1);
      });
    }

    if (scrollBtn) {
      scrollBtn.addEventListener('click', function () {
        var flowSection = document.getElementById('bkFlowSection');
        if (flowSection) flowSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Login modal button actions
    var loginModal = document.getElementById('bkLoginModal');
    var modalLoginBtn = document.getElementById('bkLoginModalLoginBtn');
    var modalSignupBtn = document.getElementById('bkLoginModalSignupBtn');

    function hideLoginModal() {
      if (loginModal) {
        loginModal.classList.remove('is-active');
        loginModal.setAttribute('aria-hidden', 'true');
      }
    }

    if (modalLoginBtn) {
      modalLoginBtn.addEventListener('click', function () {
        hideLoginModal();
        if (window.TigerAuth && typeof window.TigerAuth.open === 'function') {
          window.TigerAuth.open('login');
        }
      });
    }

    if (modalSignupBtn) {
      modalSignupBtn.addEventListener('click', function () {
        hideLoginModal();
        if (window.TigerAuth && typeof window.TigerAuth.open === 'function') {
          window.TigerAuth.open('signup');
        }
      });
    }

    if (loginModal) {
      loginModal.addEventListener('click', function (e) {
        if (e.target === loginModal) {
          hideLoginModal();
        }
      });
    }

    // Seat Alert Modal Wireup
    var seatAlertModal = document.getElementById('bkSeatAlertModal');
    var seatAlertChooseBtn = document.getElementById('bkSeatAlertChooseBtn');
    var seatAlertChangeTimeBtn = document.getElementById('bkSeatAlertChangeTimeBtn');

    if (seatAlertChooseBtn) {
      seatAlertChooseBtn.addEventListener('click', function () {
        hideSeatAlertModal();
        var mapCard = document.querySelector('.bk-seats-card') || document.getElementById('bkSeatMap');
        if (mapCard) {
          mapCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }

    if (seatAlertChangeTimeBtn) {
      seatAlertChangeTimeBtn.addEventListener('click', function () {
        hideSeatAlertModal();
        goToStep(2);
      });
    }

    if (seatAlertModal) {
      seatAlertModal.addEventListener('click', function (e) {
        if (e.target === seatAlertModal) {
          hideSeatAlertModal();
        }
      });
    }
  }

  function showSeatAlertModal(seatName) {
    var modal = document.getElementById('bkSeatAlertModal');
    var titleEl = document.getElementById('bkSeatAlertTitle');
    var descEl = document.getElementById('bkSeatAlertDesc');
    var chooseBtn = document.getElementById('bkSeatAlertChooseBtn');

    if (seatName) {
      if (titleEl) titleEl.textContent = 'Seat ' + seatName + ' was just taken';
      if (descEl) descEl.textContent = 'Another customer booked it a moment ago. Your showtime is unchanged — choose different seats to continue.';
      if (chooseBtn) chooseBtn.textContent = 'Choose new seats';
    } else {
      if (titleEl) titleEl.textContent = 'Choose a seat';
      if (descEl) descEl.textContent = 'Please choose a seat from the seat map to continue with your booking.';
      if (chooseBtn) chooseBtn.textContent = 'Choose a seat';
    }

    if (modal) {
      modal.classList.add('is-active');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function hideSeatAlertModal() {
    var modal = document.getElementById('bkSeatAlertModal');
    if (modal) {
      modal.classList.remove('is-active');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  function canProceed() {
    if (currentStep === 1) {
      return !!state.cinema;
    }
    if (currentStep === 2) {
      if (!state.time) {
        alert('Please select a showtime to continue.');
        return false;
      }
      return true;
    }
    if (currentStep === 3) {
      if (state.seats.length === 0) {
        showSeatAlertModal();
        return false;
      }
      return true;
    }
    return true;
  }

  /* =========================================================
     HELPERS
     ========================================================= */
  function formatCurrency(n) {
    return '\u20b1' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* =========================================================
     BOOT
     ========================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    populateMovieHero();
    initPasswordToggles();
    initStep1();
    initStep2();
    buildSeatMap();
    initStep3();
    initStep4();
    initChangeBanner();
    initTrailerModal();
    initTicketCopyAndPrint();
    initNavigation();

    // Check if directly viewing an existing ticket from account bookings or jumping from cinema showtimes
    var viewParam = getUrlParam('view');
    var refParam = getUrlParam('ref');
    var stepParam = parseInt(getUrlParam('step'), 10);
    var cinemaParam = getUrlParam('cinema');
    var formatParam = getUrlParam('format');
    var timeParam = getUrlParam('time');
    var dateParam = getUrlParam('date');
    var dayParam = getUrlParam('day');
    var monthParam = getUrlParam('month');
    var dayNameParam = getUrlParam('dayName');
    var seatsParam = getUrlParam('seats');
    var pendingRefParam = getUrlParam('pendingRef');
    if (pendingRefParam) {
      state.pendingRef = pendingRefParam;
    }

    if (cinemaParam) {
      // Find matching cinema card in Step 1
      var cinemaCards = document.querySelectorAll('.bk-cinema-card');
      cinemaCards.forEach(function (card) {
        var cardCinema = card.getAttribute('data-cinema') || '';
        if (cardCinema.toLowerCase() === cinemaParam.toLowerCase() || 
            cardCinema.toLowerCase().indexOf(cinemaParam.toLowerCase()) !== -1 ||
            cinemaParam.toLowerCase().indexOf(cardCinema.toLowerCase()) !== -1) {
          cinemaCards.forEach(function (c) { c.classList.remove('is-selected'); });
          card.classList.add('is-selected');
          var radio = card.querySelector('input[type="radio"]');
          if (radio) radio.checked = true;
          state.cinema = card.getAttribute('data-cinema') || cinemaParam;
          state.cinemaAddr = card.getAttribute('data-addr') || '';
        }
      });
      if (!state.cinema) {
        state.cinema = cinemaParam;
      }
      var s2info = document.getElementById('bkStep2Cinema');
      if (s2info) s2info.textContent = 'Cinema: ' + state.cinema;
    }

    // Initialize or update Step 2 showtimes and experiences for current cinema and pre-selected format/time
    updateStep2ForCinema(state.cinema, formatParam, timeParam);

    if (formatParam) {
      state.format = formatParam;
    }

    if (timeParam) {
      state.time = timeParam;
      // Pre-select matching time button in Step 2
      var tBtns = document.querySelectorAll('.bk-dt-time-btn');
      tBtns.forEach(function (tb) {
        if (tb.getAttribute('data-time') === timeParam) {
          tBtns.forEach(function (b) { b.classList.remove('is-active'); });
          tb.classList.add('is-active');
        }
      });
    }

    if (dateParam) {
      // e.g. "Today 29", "Dec 1", "Tomorrow 30"
      var dtCards = document.querySelectorAll('.bk-dt-date-card');
      var matchedDate = false;
      dtCards.forEach(function (dc) {
        var dcDay = dc.getAttribute('data-day') || '';
        var dcDate = dc.getAttribute('data-date') || '';
        if (dateParam.indexOf(dcDay) !== -1 || dateParam.toLowerCase().indexOf(dcDate.toLowerCase()) !== -1) {
          dtCards.forEach(function (c) { c.classList.remove('is-active'); });
          dc.classList.add('is-active');
          state.date = dc.getAttribute('data-date') || '';
          state.day = dc.getAttribute('data-day') || '';
          state.month = dc.getAttribute('data-month') || 'Nov';
          state.dayName = dc.getAttribute('data-day-name') || '';
          matchedDate = true;
        }
      });
      if (!matchedDate) {
        state.date = dateParam;
        if (dayParam) state.day = dayParam;
        if (monthParam) state.month = monthParam;
        if (dayNameParam) state.dayName = dayNameParam;
      }
    } else {
      if (dayParam) state.day = dayParam;
      if (monthParam) state.month = monthParam;
      if (dayNameParam) state.dayName = dayNameParam;
    }

    if (seatsParam) {
      // seatsParam can be comma-separated like "E4,E5"
      var seatList = seatsParam.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      if (seatList.length > 0) {
        state.seats = seatList;
      }
    }

    updateBottomBar();

    if (viewParam === 'ticket') {
      var key = window._bkMovieKey || DEFAULT_MOVIE;
      var el = function (id) { return document.getElementById(id); };
      if (el('eTicketRef') && refParam) el('eTicketRef').textContent = refParam;
      if (el('etTitle')) el('etTitle').textContent = key;
      goToStep(5);
    } else if (!window._bkIsComingSoonMode) {
      if (stepParam && stepParam >= 1 && stepParam <= TOTAL_STEPS) {
        goToStep(stepParam);
      } else {
        goToStep(1);
      }
    }
  });

})();

/* =========================================================
   PAYMENT TIMER MODULE — 10-minute countdown for Step 4
   ========================================================= */
(function () {
  'use strict';

  var TIMER_DURATION = 300; // 10 minutes (600 seconds)
  var _secondsLeft   = TIMER_DURATION;
  var _interval      = null;
  var _active        = false;

  /* --- helpers --- */
  function fmt(secs) {
    var m = Math.floor(secs / 60);
    var s = secs % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function refreshDisplay() {
    var disp   = document.getElementById('bkPayTimerDisplay');
    var banner = document.getElementById('bkPayTimerBanner');
    if (!disp || !banner) return;
    disp.textContent = fmt(_secondsLeft);
    banner.classList.remove('is-warning', 'is-danger');
    if (_secondsLeft <= 59)       banner.classList.add('is-danger');
    else if (_secondsLeft <= 120) banner.classList.add('is-warning');
  }

  function showExpiredModal() {
    var m = document.getElementById('bkTimeoutModal');
    if (!m) return;
    m.classList.add('is-active');
    m.setAttribute('aria-hidden', 'false');
  }

  function clearTick() {
    _active = false;
    if (_interval) { clearInterval(_interval); _interval = null; }
  }

  function startTick() {
    _interval = setInterval(function () {
      if (!_active) return;
      _secondsLeft -= 1;
      refreshDisplay();
      if (_secondsLeft <= 0) {
        clearTick();
        var d = document.getElementById('bkPayTimerDisplay');
        if (d) d.textContent = '00:00';
        saveExpiredBooking();
        showExpiredModal();
      }
    }, 1000);
  }

  /* --- Save an expired reservation to localStorage --- */
  function saveExpiredBooking() {
    try {
      var auth  = window.TigerAuth && window.TigerAuth.getUser ? window.TigerAuth.getUser() : null;
      var email = (auth && auth.email ? auth.email : '').toLowerCase().trim();
      if (!email) return;

      var key      = window._bkMovieKey || '';
      var movieObj = window._bkMovie    || {};
      var state    = window._bkState    || {};

      var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var now    = new Date();
      var dateStr = months[now.getMonth()] + ' ' + now.getDate() + ', ' + now.getFullYear();

      // Persist the reference code in state so multiple calls within the session reuse the same ID
      if (!state.sessionRef) {
        state.sessionRef = state.pendingRef || ('TIX-' + Math.floor(10000 + Math.random() * 90000));
      }
      var ref = state.sessionRef;
      var bookingId = ref.replace(/s+/g, '');

      var seats = Array.isArray(state.seats) ? state.seats : [];
      var total = seats.length * (state.ticketPrice || 350);

      function toCurrency(n) {
        return '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      var booking = {
        id:           bookingId,
        userEmail:    email,
        movie:        key,
        cinema:       state.cinema  || '',
        cinemaAddr:   state.cinemaAddr || '',
        format:       (state.format || 'Regular') + ' 2D',
        showtime:     (state.month || 'Nov') + ' ' + (state.day || '') + ', 2026 • ' + (state.time || ''),
        date:         state.date || '',
        day:          state.day || '',
        month:        state.month || 'Nov',
        dayName:      state.dayName || '',
        time:         state.time || '',
        rawSeats:     seats,
        purchaseDate: dateStr,
        seats:        seats.length ? seats.slice().sort().join(', ') : '-',
        total:        toCurrency(total),
        reference:    ref,
        poster:       movieObj.poster || 'images/logo.png',
        status:       'expired',
        btnText:      'Book Again',
        btnAction:    'book'
      };

      var userKey = 'tigertix_user_bookings_' + email;
      var existing = [];
      try {
        var s = localStorage.getItem(userKey);
        if (s) existing = JSON.parse(s);
      } catch(e){}

      // Ensure no duplicates by reference or ID
      existing = existing.filter(function (b) {
        return b.reference !== ref && b.id !== bookingId;
      });
      existing.unshift(booking);
      localStorage.setItem(userKey, JSON.stringify(existing));

      // Mirror to global tigertix_user_bookings deduplicated
      try {
        var g = [];
        var gs = localStorage.getItem('tigertix_user_bookings');
        if (gs) g = JSON.parse(gs);
        g = g.filter(function (b) {
          return b.reference !== ref && b.id !== bookingId;
        });
        g.unshift(booking);
        localStorage.setItem('tigertix_user_bookings', JSON.stringify(g));
      } catch(e){}
    } catch(e){}
  }

  /* --- Public API --- */
  window.startPaymentTimer = function () {
    clearTick();
    _secondsLeft = TIMER_DURATION;
    _active      = true;
    refreshDisplay();
    var banner = document.getElementById('bkPayTimerBanner');
    if (banner) banner.style.display = '';
    startTick();
  };

  window.stopPaymentTimer = function () { clearTick(); };

})();


/* =========================================================
   MOBILE SEAT MAP ZOOM & RESET CONTROLS
   ========================================================= */
(function initMobileSeatZoom() {
  var viewport = document.getElementById('bkSeatMapViewport');
  var seatMap  = document.getElementById('bkSeatMap');
  var zoomIn   = document.getElementById('bkZoomInBtn');
  var zoomOut  = document.getElementById('bkZoomOutBtn');
  var resetBtn = document.getElementById('bkZoomResetBtn');

  if (!viewport || !seatMap || !zoomIn || !zoomOut || !resetBtn) return;

  var scale = 1;
  var MIN_SCALE = 0.75;
  var MAX_SCALE = 1.65;
  var STEP = 0.15;

  function applyZoom() {
    seatMap.style.transform = 'scale(' + scale.toFixed(2) + ')';
    seatMap.style.transformOrigin = scale > 1 ? 'top left' : 'top center';
  }

  zoomIn.addEventListener('click', function () {
    scale = Math.min(MAX_SCALE, +(scale + STEP).toFixed(2));
    applyZoom();
  });

  zoomOut.addEventListener('click', function () {
    scale = Math.max(MIN_SCALE, +(scale - STEP).toFixed(2));
    applyZoom();
  });

  resetBtn.addEventListener('click', function () {
    scale = 1;
    applyZoom();
    viewport.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
  });
})();


/* =========================================================
   MOBILE SEAT MAP ZOOM & RESET CONTROLS
   ========================================================= */
(function initMobileSeatZoom() {
  var viewport = document.getElementById('bkSeatMapViewport');
  var seatMap  = document.getElementById('bkSeatMap');
  var zoomIn   = document.getElementById('bkZoomInBtn');
  var zoomOut  = document.getElementById('bkZoomOutBtn');
  var resetBtn = document.getElementById('bkZoomResetBtn');

  if (!viewport || !seatMap || !zoomIn || !zoomOut || !resetBtn) return;

  var scale = 1;
  var MIN_SCALE = 0.75;
  var MAX_SCALE = 1.65;
  var STEP = 0.15;

  function applyZoom() {
    seatMap.style.transform = 'scale(' + scale.toFixed(2) + ')';
    seatMap.style.transformOrigin = scale > 1 ? 'top left' : 'top center';
  }

  zoomIn.addEventListener('click', function () {
    scale = Math.min(MAX_SCALE, +(scale + STEP).toFixed(2));
    applyZoom();
  });

  zoomOut.addEventListener('click', function () {
    scale = Math.max(MIN_SCALE, +(scale - STEP).toFixed(2));
    applyZoom();
  });

  resetBtn.addEventListener('click', function () {
    scale = 1;
    applyZoom();
    viewport.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
  });
})();


/* =========================================================
   DYNAMIC PRESENT-TIME DATES FOR STEP 2
   ========================================================= */
(function initDynamicBookingDates() {
  var dateRow = document.getElementById('bkDateRow');
  if (!dateRow) return;

  var cards = dateRow.querySelectorAll('.bk-dt-date-card');
  if (!cards.length) return;

  var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var today = new Date();

  cards.forEach(function (card, idx) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + idx);
    var dayNum = String(d.getDate());
    var monthStr = monthNames[d.getMonth()];
    var dayShort = dayNames[d.getDay()];
    var labelStr = idx === 0 ? 'Today' : (idx === 1 ? 'Tomorrow' : dayShort);

    card.setAttribute('data-date', labelStr);
    card.setAttribute('data-day', dayNum);
    card.setAttribute('data-month', monthStr);
    card.setAttribute('data-day-name', dayShort);

    var nameEl = card.querySelector('.bk-dt-day-name');
    var numEl = card.querySelector('.bk-dt-num');
    var monthEl = card.querySelector('.bk-dt-month');

    if (nameEl) nameEl.textContent = labelStr;
    if (numEl) numEl.textContent = dayNum;
    if (monthEl) monthEl.textContent = monthStr;
  });
})();
