/**
 * TigerTix Movie Reservation System - script.js
 *
 * Handles:
 *  1. Header Search Pill, Live Dropdown & Grid Filtering
 *  2. Cinema Directory Filtering & Dynamic Showtimes
 *  3. Clickable Movie Cards
 *  4. Landing Page Hero Carousel (arrows, dots, keyboard, drag/swipe)
 *  5. Trailer Modal (hero + cinema showtimes)
 *  6. Experience Cards & Contact Form
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /* ===================================================================
     1. HEADER SEARCH PILL & MOVIE INDEXING
     =================================================================== */
  var searchWidget = document.getElementById('searchWidget');
  var searchPill = document.getElementById('searchPill');
  var searchBtn = document.getElementById('searchBtn');
  var searchInput = document.getElementById('searchInput');
  var searchClear = document.getElementById('searchClear');
  var searchDropdown = document.getElementById('searchDropdown');
  var searchResultsList = document.getElementById('searchResultsList');
  var searchCountBadge = document.getElementById('searchCountBadge');
  var tabNow = document.getElementById('tab-now');
  var tabSoon = document.getElementById('tab-soon');
  var panelNow = document.querySelector('.panel-now');
  var panelSoon = document.querySelector('.panel-soon');

  if (!searchWidget || !searchBtn || !searchInput) return;

  var movies = [];

  var FALLBACK_MOVIES = [
    {
      title: '2 Valid IDs',
      badge: 'PG',
      meta: 'Drama \u2022 1hr 33m',
      tabType: 'now',
      tabId: 'tab-now',
      posterSrc: 'images/2-valid-ids.jpeg',
      actionText: 'Book Now',
      bookingUrl: 'booking.html?movie=2+Valid+IDs'
    },
    {
      title: 'The Odyssey',
      badge: 'PG',
      meta: 'Fantasy \u2022 1hr 52m',
      tabType: 'now',
      tabId: 'tab-now',
      posterSrc: 'images/the-odyssey.jpg',
      actionText: 'Book Now',
      bookingUrl: 'booking.html?movie=The+Odyssey'
    },
    {
      title: 'Toy Story 5',
      badge: 'PG',
      meta: 'Adventure \u2022 1hr 42m',
      tabType: 'now',
      tabId: 'tab-now',
      posterSrc: 'images/toystory-5.jpg',
      actionText: 'Book Now',
      bookingUrl: 'booking.html?movie=Toy+Story+5'
    },
    {
      title: 'Wicked: For Good',
      badge: 'PG',
      meta: 'Fantasy \u2022 2hr 18m',
      tabType: 'soon',
      tabId: 'tab-soon',
      posterSrc: 'images/wicked.jpeg',
      actionText: 'View Details',
      bookingUrl: 'booking.html?movie=Wicked%3A%20For%20Good&mode=coming-soon'
    },
    {
      title: 'Moana',
      badge: 'PG',
      meta: 'Animation \u2022 1hr 55m',
      tabType: 'soon',
      tabId: 'tab-soon',
      posterSrc: 'images/moana.jpeg',
      actionText: 'View Details',
      bookingUrl: 'booking.html?movie=Moana&mode=coming-soon'
    },
    {
      title: 'Spider-Man: Brand New Day',
      badge: 'PG',
      meta: 'Action \u2022 2hr 55m',
      tabType: 'soon',
      tabId: 'tab-soon',
      posterSrc: 'images/spiderman.jpeg',
      actionText: 'View Details',
      bookingUrl: 'booking.html?movie=Spider-Man%3A%20Brand%20New%20Day&mode=coming-soon'
    }
  ];

  function cleanMovieTitle(titleEl, badgeEl) {
    var fullTitle = titleEl ? titleEl.textContent : '';
    var badgeText = badgeEl ? badgeEl.textContent.trim() : '';
    if (badgeText) {
      return fullTitle.replace(badgeText, '').trim();
    }
    return fullTitle.trim();
  }

  // Read title, badge, meta and poster from a movie card element
  function readMovieCard(card, titleSelector, metaSelector) {
    var titleEl = card.querySelector(titleSelector);
    var metaEl = card.querySelector(metaSelector);
    var badgeEl = card.querySelector('.badge');
    var imgEl = card.querySelector('img');

    return {
      id: 'movie-' + movies.length,
      title: cleanMovieTitle(titleEl, badgeEl),
      badge: badgeEl ? badgeEl.textContent.trim() : '',
      meta: metaEl ? metaEl.textContent.trim() : '',
      card: card,
      posterSrc: imgEl ? imgEl.getAttribute('src') : null
    };
  }

  function indexTabPanel(panel, tabType, tabId) {
    if (!panel) return;

    panel.querySelectorAll('.movie-card').forEach(function (card) {
      var movie = readMovieCard(card, '.movie-title', '.movie-meta');
      var actionEl = card.querySelector('.btn');

      movie.tabType = tabType;
      movie.tabId = tabId;
      movie.actionText = actionEl ? actionEl.textContent.trim() : (tabType === 'now' ? 'Book Now' : 'Remind Me');
      movie.bookingUrl = actionEl ? actionEl.getAttribute('href') : null;
      movies.push(movie);
    });
  }

  function indexMovies() {
    movies = [];
    indexTabPanel(panelNow, 'now', 'tab-now');
    indexTabPanel(panelSoon, 'soon', 'tab-soon');

    // Index cinema page movie items if present
    document.querySelectorAll('.cinema-movies-list .cinema-movie-item').forEach(function (item) {
      var movie = readMovieCard(item, '.cinema-movie-title', '.cinema-movie-meta');

      movie.tabType = 'cinema';
      movie.tabId = null;
      movie.actionText = 'View Showtimes';
      movie.bookingUrl = null;
      movies.push(movie);
    });

    // Fallback to shared catalog on pages without movie cards
    if (movies.length === 0) {
      FALLBACK_MOVIES.forEach(function (m) {
        m.id = 'movie-' + movies.length;
        m.card = null;
        movies.push(m);
      });
    }
  }

  indexMovies();
  window.MOVIE_DATA = movies;

  function openSearch() {
    searchWidget.classList.add('is-open');
    searchBtn.setAttribute('aria-expanded', 'true');
    searchInput.focus();

    var query = searchInput.value.trim();
    if (query.length > 0) {
      performSearch(query);
    }
  }

  function closeSearch() {
    searchWidget.classList.remove('is-open');
    searchBtn.setAttribute('aria-expanded', 'false');
    closeDropdown();
    if (searchInput.value.trim() === '') {
      resetGridFilters();
      searchClear.classList.remove('is-visible');
    }
  }

  function toggleSearch() {
    if (!searchWidget.classList.contains('is-open')) {
      openSearch();
    } else if (searchInput.value.trim() === '') {
      closeSearch();
    } else {
      searchInput.focus();
      performSearch(searchInput.value.trim());
    }
  }

  function isMobileViewport() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  searchBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (isMobileViewport() && window.TigerMobileSearch) {
      closeSearch();
      window.TigerMobileSearch.toggle();
      return;
    }
    toggleSearch();
  });

  window.addEventListener('resize', function () {
    if (isMobileViewport() && searchWidget.classList.contains('is-open')) {
      closeSearch();
    }
  });

  searchPill.addEventListener('click', function (e) {
    e.stopPropagation();
  });

  searchClear.addEventListener('click', function (e) {
    e.stopPropagation();
    searchInput.value = '';
    searchClear.classList.remove('is-visible');
    closeDropdown();
    resetGridFilters();
    searchInput.focus();
  });

  document.addEventListener('click', function (e) {
    if (!searchWidget.contains(e.target)) {
      closeDropdown();
      if (searchInput.value.trim() === '') {
        closeSearch();
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!searchDropdown.hasAttribute('hidden')) {
      closeDropdown();
    } else if (searchWidget.classList.contains('is-open')) {
      searchInput.value = '';
      searchClear.classList.remove('is-visible');
      resetGridFilters();
      closeSearch();
    }
  });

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

  function highlightMatches(text, query) {
    if (!text)
      return '';
    if (!query)
      return escapeHtml(text);

    var lowerText = text.toLowerCase();
    var lowerQuery = query.toLowerCase();
    var result = '';
    var start = 0;
    var index = lowerText.indexOf(lowerQuery, start);

    while (index !== -1) {
      result += escapeHtml(text.slice(start, index));
      result += '<mark class="search-highlight">' + escapeHtml(text.slice(index, index + query.length)) + '</mark>';
      start = index + query.length;
      index = lowerText.indexOf(lowerQuery, start);
    }

    result += escapeHtml(text.slice(start));
    return result;
  }

  function closeDropdown() {
    searchDropdown.setAttribute('hidden', '');
  }

  function openDropdown() {
    searchDropdown.removeAttribute('hidden');
  }

  function findMovieById(movieId) {
    for (var i = 0; i < movies.length; i++) {
      if (movies[i].id === movieId) return movies[i];
    }
    return null;
  }

  // True when the movie title or genre/meta text contains the (lowercase) query
  function matchesQuery(movie, q) {
    return movie.title.toLowerCase().indexOf(q) !== -1 || movie.meta.toLowerCase().indexOf(q) !== -1;
  }

  function findFirstMatchingMovie(query) {
    for (var i = 0; i < movies.length; i++) {
      if (matchesQuery(movies[i], query)) return movies[i];
    }
    return null;
  }

  function performSearch(query) {
    var q = query.toLowerCase().trim();
    if (!q) {
      closeDropdown();
      searchClear.classList.remove('is-visible');
      resetGridFilters();
      return;
    }

    searchClear.classList.add('is-visible');

    var matched = movies.filter(function (m) {
      return matchesQuery(m, q);
    });

    // Prioritize titles that start with the query
    matched.sort(function (a, b) {
      var aStarts = a.title.toLowerCase().indexOf(q) === 0;
      var bStarts = b.title.toLowerCase().indexOf(q) === 0;
      if (aStarts && !bStarts)
        return -1;
      if (!aStarts && bStarts)
        return 1;
      return 0;
    });

    if (searchCountBadge) {
      searchCountBadge.textContent = matched.length + (matched.length === 1 ? ' movie' : ' movies');
    }

    if (matched.length === 0) {
      searchResultsList.innerHTML =
        '<div class="search-empty">' +
          '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            '<circle cx="11" cy="11" r="7"></circle>' +
            '<line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
            '<line x1="8" y1="11" x2="14" y2="11"></line>' +
          '</svg>' +
          '<p class="search-empty-text">No movies found</p>' +
          '<p class="search-empty-sub">No results for "' + escapeHtml(query) + '"</p>' +
        '</div>';
    } else {
      var html = '';
      matched.forEach(function (m) {
        var tagClass = m.tabType === 'now' ? 'search-item-tag--now' : 'search-item-tag--soon';
        var tagLabel = m.tabType === 'now' ? 'Now Showing' : 'Coming Soon';
        var thumbContent = m.posterSrc
          ? '<img src="' + escapeHtml(m.posterSrc) + '" alt="' + escapeHtml(m.title) + '">'
          : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2.18"></rect><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"></path></svg>';

        html +=
          '<div class="search-item" data-tab-id="' + m.tabId + '" data-movie-id="' + m.id + '" role="option" tabindex="0">' +
            '<div class="search-item-thumb">' + thumbContent + '</div>' +
            '<div class="search-item-body">' +
              '<div class="search-item-title">' +
                '<span>' + highlightMatches(m.title, query) + '</span>' +
                (m.badge ? '<span class="badge">' + escapeHtml(m.badge) + '</span>' : '') +
              '</div>' +
              '<div class="search-item-meta">' + highlightMatches(m.meta, query) + '</div>' +
              '<span class="search-item-tag ' + tagClass + '">' + tagLabel + '</span>' +
            '</div>' +
            '<button class="search-item-action" type="button">' + escapeHtml(m.actionText) + '</button>' +
          '</div>';
      });
      searchResultsList.innerHTML = html;

      searchResultsList.querySelectorAll('.search-item').forEach(function (el) {
        function activate() {
          var targetMovie = findMovieById(el.getAttribute('data-movie-id'));
          if (targetMovie) selectMovie(targetMovie);
        }

        el.addEventListener('click', activate);
        el.addEventListener('keydown', function (evt) {
          if (evt.key === 'Enter' || evt.key === ' ') {
            evt.preventDefault();
            activate();
          }
        });
      });
    }

    openDropdown();
    filterGridCards(q);
  }

  function filterGridCards(q) {
    if (!panelNow && !panelSoon) return;
    var nowMatches = 0;
    var soonMatches = 0;

    movies.forEach(function (m) {
      if (!m.card) return;
      if (matchesQuery(m, q)) {
        m.card.classList.remove('is-search-hidden');
        if (m.tabType === 'now') nowMatches++;
        else soonMatches++;
      } else {
        m.card.classList.add('is-search-hidden');
      }
    });

    updateGridEmptyState(panelNow, nowMatches, q, 'Now Showing', 'tab-soon', 'Coming Soon', soonMatches);
    updateGridEmptyState(panelSoon, soonMatches, q, 'Coming Soon', 'tab-now', 'Now Showing', nowMatches);
  }

  function resetGridFilters() {
    movies.forEach(function (m) {
      if (m.card) m.card.classList.remove('is-search-hidden');
    });

    var existingNowEmpty = panelNow ? panelNow.querySelector('.grid-search-empty') : null;
    if (existingNowEmpty) existingNowEmpty.remove();

    var existingSoonEmpty = panelSoon ? panelSoon.querySelector('.grid-search-empty') : null;
    if (existingSoonEmpty) existingSoonEmpty.remove();
  }

  function updateGridEmptyState(panel, matchCount, query, currentTabName, otherTabId, otherTabName, otherCount) {
    if (!panel) return;
    var existing = panel.querySelector('.grid-search-empty');

    if (matchCount === 0 && query) {
      if (!existing) {
        existing = document.createElement('div');
        existing.className = 'grid-search-empty';
        panel.appendChild(existing);
      }

      var switchButtonHtml = otherCount > 0
        ? '<button type="button" class="btn btn-outline btn-xs btn-switch-tab" data-tab="' + otherTabId + '">View in ' + otherTabName + ' (' + otherCount + ')</button>'
        : '';

      existing.innerHTML =
        '<h3>No movies found</h3>' +
        '<p>No titles or genres matching "' + escapeHtml(query) + '" in ' + currentTabName + '.</p>' +
        switchButtonHtml;

      var switchBtn = existing.querySelector('.btn-switch-tab');
      if (switchBtn) {
        switchBtn.addEventListener('click', function () {
          var targetTab = document.getElementById(otherTabId);
          if (targetTab) targetTab.checked = true;
        });
      }
    } else if (existing) {
      existing.remove();
    }
  }

  function selectMovie(movie) {
    closeDropdown();

    if (movie.card) {
      var tabRadio = document.getElementById(movie.tabId);
      if (tabRadio) tabRadio.checked = true;

      movie.card.classList.remove('is-search-hidden');

      setTimeout(function () {
        movie.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        movie.card.classList.remove('search-highlighted');
        movie.card.getBoundingClientRect(); // Force layout refresh so highlight animation restarts
        movie.card.classList.add('search-highlighted');

        setTimeout(function () {
          movie.card.classList.remove('search-highlighted');
        }, 2500);
      }, 120);
    } else if (movie.bookingUrl) {
      window.location.href = movie.bookingUrl;
    } else {
      window.location.href = 'index.html?search=' + encodeURIComponent(movie.title);
    }
  }

  searchInput.addEventListener('input', function () {
    performSearch(searchInput.value);
  });

  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      var q = searchInput.value.trim().toLowerCase();
      if (!q) return;

      var match = findFirstMatchingMovie(q);
      if (match) selectMovie(match);
    } else if (e.key === 'ArrowDown') {
      var firstItem = searchResultsList.querySelector('.search-item');
      if (firstItem) {
        e.preventDefault();
        firstItem.focus();
      }
    }
  });

  searchResultsList.addEventListener('keydown', function (e) {
    var currentItem = document.activeElement;
    if (!currentItem || !currentItem.classList.contains('search-item')) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      var next = currentItem.nextElementSibling;
      if (next && next.classList.contains('search-item')) next.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      var prev = currentItem.previousElementSibling;
      if (prev && prev.classList.contains('search-item')) {
        prev.focus();
      } else {
        searchInput.focus();
      }
    }
  });

  function handleUrlSearch() {
    try {
      var params = new URLSearchParams(window.location.search);
      var searchParam = params.get('search');
      if (searchParam && searchInput) {
        openSearch();
        searchInput.value = searchParam;
        performSearch(searchParam);
        var match = findFirstMatchingMovie(searchParam.trim().toLowerCase());
        if (match && match.card) selectMovie(match);
      }
    } catch (e) {}
  }
  handleUrlSearch();

  /* ===================================================================
     2. CINEMA DIRECTORY & SHOWTIMES PAGE LOGIC
     =================================================================== */
  var dateCards = document.querySelectorAll('.date-card');
  var cinemaFmtBtns = document.querySelectorAll('.cinema-fmt-btn');
  var timeBtns = document.querySelectorAll('.time-btn');
  var cinemaMovieItems = document.querySelectorAll('.cinema-movie-item');

  var CINEMA_DATA = {
    glorietta: {
      title: 'Glorietta 4',
      location: '5th Level Glorietta 4<br>Ayala Center, Makati City',
      desc: 'Glorietta Cinemas in Makati offers a modern moviegoing experience with stylish interiors and advanced technology. Its spacious lobby features one of the largest immersive LED screens in the country, creating an exciting atmosphere as soon as you enter. Inside the theaters, Dolby Atmos sound and laser projection provide stunning visuals and clear audio, while the A-Luxe cinemas feature comfortable motorized recliners for a more luxurious viewing experience.',
      bg: "linear-gradient(to right, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 45%, rgba(0, 0, 0, 0.25) 100%), linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.55) 40%, transparent 80%), url('images/glorietta-4-cinema.avif')",
      pos: 'center 55%'
    },
    moa: {
      title: 'SM Mall of Asia',
      location: 'Entertainment Mall, SM Mall of Asia<br>Pasay City',
      desc: 'SM Mall of Asia Cinemas is home to one of the largest IMAX laser projection screens in Southeast Asia. Boasting cutting-edge stadium seating, crystal clear digital audio, and comfortable spacious lounges, it is the premier destination for massive Hollywood blockbusters.',
      bg: "linear-gradient(to right, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 45%, rgba(0, 0, 0, 0.25) 100%), linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.55) 40%, transparent 80%), url('images/moa-cinema.jpg')",
      pos: 'center 50%'
    },
    galleria: {
      title: 'Robinsons Galleria',
      location: 'Level 3, Robinsons Galleria<br>Ortigas Avenue, Quezon City',
      desc: 'Robinsons Galleria Cinemas in Ortigas provides a premium cinematic haven in the heart of Quezon City. Featuring plush comfortable seating, state-of-the-art Christie Laser Projection, and multi-channel surround sound, moviegoers can experience Hollywood blockbusters and local favorites in maximum fidelity and comfort.',
      bg: "linear-gradient(to right, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 45%, rgba(0, 0, 0, 0.25) 100%), linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.55) 40%, transparent 80%), url('images/robinsons-cinema.jpeg')",
      pos: 'center 50%'
    },
    newport: {
      title: 'Newport Mall',
      location: '4th Level Newport Mall, Newport World Resorts<br>Newport Blvd, Pasay City',
      desc: 'Newport Mall Cinemas at Newport World Resorts offers an upscale entertainment experience with stadium-configured theaters, luxurious VIP Director\u2019s Club recliners, and precision Dolby Atmos sound.',
      bg: "linear-gradient(to right, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 45%, rgba(0, 0, 0, 0.25) 100%), linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.55) 40%, transparent 80%), url('images/newport-cinema.jpg')",
      pos: 'center 50%'
    },
    uptown: {
      title: 'Uptown Mall',
      location: '3rd Floor, Uptown Mall<br>9th Ave, Taguig City',
      desc: 'Uptown Mall Cinemas at Bonifacio Global City delivers an ultra-luxurious movie entertainment destination. Boasting VIP Cinema lounges with motorized leather recliners, gourmet snack delivery directly to your seat, and Dolby Atmos audio systems for true acoustic perfection.',
      bg: "linear-gradient(to right, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 45%, rgba(0, 0, 0, 0.25) 100%), linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.55) 40%, transparent 80%), url('images/uptown-cinema.jpg')",
      pos: 'center 50%'
    },
    'north-edsa': {
      title: 'SM City North Edsa',
      location: '4th Floor, The Block, SM City North Edsa<br>North Avenue, Quezon City',
      desc: 'SM City North EDSA Cinema is one of the busiest and most iconic cinema complexes in Metro Manila, offering IMAX with Laser, regular digital cinemas, and top-tier stadium seating.',
      bg: "linear-gradient(to right, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 45%, rgba(0, 0, 0, 0.25) 100%), linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.55) 40%, transparent 80%), url('images/sm-north-cinema.jpg')",
      pos: 'center 50%'
    }
  };

  var currentSelectedCinema = 'glorietta';

  var directoryView = document.getElementById('cinemaDirectoryView');
  var detailView = document.getElementById('cinemaDetailView');
  var backToDirectoryBtn = document.getElementById('cinemaBackBtn');
  var cinemaCards = document.querySelectorAll('.cinema-card');
  var viewShowtimesBtns = document.querySelectorAll('.cinema-view-showtimes-btn');

  var locationSearchInput = document.getElementById('cinemaLocationSearch');
  var searchClearBtn = document.getElementById('cinemaSearchClear');
  var cityPills = document.querySelectorAll('#cityFilterPills .cinema-pill');
  var expPills = document.querySelectorAll('#expFilterPills .cinema-pill');
  var citySelect = document.getElementById('cityFilterSelect');
  var expSelect = document.getElementById('expFilterSelect');
  var countTextEl = document.getElementById('cinemaCountText');
  var emptyStateEl = document.getElementById('cinemaEmptyState');
  var resetFiltersBtn = document.getElementById('cinemaResetFiltersBtn');

  var activeCityFilter = 'all';
  var activeExpFilter = 'all';

  function formatToSlug(formatName) {
    var slug = formatName.toLowerCase().split("'").join('-').split(' ').join('-');
    if (slug === 'director-s-club') {
      slug = 'directors-club';
    }
    return slug;
  }

  function wireFormatButtons(buttons, movieItemsList) {
    if (!buttons || buttons.length === 0) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        var selectedFormat = btn.getAttribute('data-format');

        movieItemsList.forEach(function (movieItem) {
          var rows = movieItem.querySelectorAll('.showtime-row');
          var visibleRowsCount = 0;

          rows.forEach(function (row) {
            var isMatch = (selectedFormat === 'all' || row.getAttribute('data-format') === selectedFormat);
            row.classList.toggle('is-hidden', !isMatch);
            if (isMatch) visibleRowsCount++;
          });

          movieItem.style.opacity = (visibleRowsCount === 0) ? '0.35' : '1';
        });
      });
    });
  }

  function openCinemaDetail(cinemaId) {
    var data = CINEMA_DATA[cinemaId];
    if (!data) return;

    currentSelectedCinema = cinemaId;

    var titleEl = document.getElementById('cinemaTitle');
    var locEl = document.getElementById('cinemaLocation');
    var descEl = document.getElementById('cinemaDesc');
    var heroEl = document.getElementById('cinemaHero');

    if (titleEl) titleEl.textContent = data.title;
    if (locEl) locEl.innerHTML = data.location;
    if (descEl) descEl.textContent = data.desc;
    if (heroEl && data.bg) {
      heroEl.style.backgroundImage = data.bg;
      heroEl.style.backgroundPosition = data.pos || 'center 50%';
    }

    if (directoryView) directoryView.hidden = true;
    if (detailView) {
      detailView.hidden = false;
      renderCinemaDetailShowtimes(cinemaId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function renderCinemaDetailShowtimes(cinemaId) {
    var moviesContainer = document.getElementById('cinemaMoviesList');
    var formatTrack = document.getElementById('cinemaFormatTrack');
    if (!moviesContainer) return;

    var cinemaKey = (typeof getCinemaKey === 'function') ? getCinemaKey(cinemaId) : cinemaId;
    var cinemaInfo = (typeof TIGERTIX_DATA !== 'undefined' && TIGERTIX_DATA.cinemas) ? TIGERTIX_DATA.cinemas[cinemaKey] : null;

    if (!cinemaInfo || !cinemaInfo.movies) {
      moviesContainer.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:2rem;">No showtimes available for this location.</p>';
      return;
    }

    var cinemaFormatsSet = {};
    var moviesData = cinemaInfo.movies;

    Object.keys(moviesData).forEach(function (movieTitle) {
      Object.keys(moviesData[movieTitle]).forEach(function (fmt) {
        cinemaFormatsSet[fmt] = true;
      });
    });

    if (formatTrack) {
      var trackHtml =
        '<button type="button" class="cinema-fmt-btn is-active" data-format="all">' +
          '<span class="cinema-fmt-txt">Experience</span>' +
          '<span class="cinema-fmt-count">' + Object.keys(cinemaFormatsSet).length + '</span>' +
        '</button>';

      ['Regular', 'IMAX', 'ScreenX', "Director's Club"].forEach(function (fmt) {
        if (cinemaFormatsSet[fmt]) {
          trackHtml +=
            '<button type="button" class="cinema-fmt-btn" data-format="' + formatToSlug(fmt) + '">' +
              '<span class="cinema-fmt-txt">' + escapeHtml(fmt) + '</span>' +
            '</button>';
        }
      });

      formatTrack.innerHTML = trackHtml;
    }

    var cardsHtml = '';

    Object.keys(moviesData).forEach(function (movieTitle) {
      var movieMeta = (TIGERTIX_DATA.movies && TIGERTIX_DATA.movies[movieTitle]) ? TIGERTIX_DATA.movies[movieTitle] : {
        title: movieTitle,
        badge: 'PG',
        meta: 'Now Showing',
        cast: '',
        poster: 'images/2-valid-ids.jpeg'
      };

      var fmtsObj = moviesData[movieTitle];
      var rowsHtml = '';

      Object.keys(fmtsObj).forEach(function (fmt) {
        var fSlug = formatToSlug(fmt);
        var times = fmtsObj[fmt] || [];
        var timesHtml = '';

        times.forEach(function (t) {
          timesHtml += '<button type="button" class="time-btn" data-movie="' + escapeHtml(movieTitle) + '" data-format="' + escapeHtml(fmt) + '" data-time="' + escapeHtml(t) + '">' + escapeHtml(t) + '</button>';
        });

        rowsHtml +=
          '<div class="showtime-row" data-format="' + fSlug + '">' +
            '<span class="format-label format-label--' + fSlug + '">' + escapeHtml(fmt.toUpperCase()) + '</span>' +
            '<div class="time-slots">' + timesHtml + '</div>' +
          '</div>';
      });

      var castHtml = movieMeta.cast ? '<p class="cinema-movie-cast">' + escapeHtml(movieMeta.cast) + '</p>' : '';
      var trailerBtnHtml = '';
      if (movieMeta.youtubeId) {
        trailerBtnHtml =
          '<div class="cinema-movie-actions">' +
            '<button type="button" class="btn btn-outline btn-xs cinema-watch-trailer-btn" data-trailer-id="' + escapeHtml(movieMeta.youtubeId) + '" data-trailer-title="' + escapeHtml(movieTitle + ' \u2022 Official Trailer') + '">' +
              '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
              'Watch Trailer' +
            '</button>' +
          '</div>';
      }

      cardsHtml +=
        '<article class="cinema-movie-item" data-movie="' + escapeHtml(movieTitle) + '">' +
          '<div class="cinema-movie-poster">' +
            '<img src="' + escapeHtml(movieMeta.poster) + '" alt="' + escapeHtml(movieTitle) + ' poster">' +
          '</div>' +
          '<div class="cinema-movie-info">' +
            '<h3 class="cinema-movie-title">' +
              escapeHtml(movieTitle) +
              '<span class="badge badge-pg">' + escapeHtml(movieMeta.badge || 'PG') + '</span>' +
            '</h3>' +
            '<p class="cinema-movie-meta">' + escapeHtml(movieMeta.meta) + '</p>' +
            castHtml +
            trailerBtnHtml +
            '<div class="showtime-rows">' + rowsHtml + '</div>' +
          '</div>' +
        '</article>';
    });

    moviesContainer.innerHTML = cardsHtml;

    if (formatTrack) {
      wireFormatButtons(
        formatTrack.querySelectorAll('.cinema-fmt-btn'),
        moviesContainer.querySelectorAll('.cinema-movie-item')
      );
    }

    moviesContainer.querySelectorAll('.time-btn').forEach(wireTimeButton);
  }

  // Clicking a showtime opens the booking toast
  function wireTimeButton(btn) {
    btn.addEventListener('click', function () {
      var movie = btn.getAttribute('data-movie') || 'Movie';
      var format = btn.getAttribute('data-format') || 'Regular';
      var time = btn.getAttribute('data-time') || btn.textContent.trim();
      showBookingToast(movie, format, time);
    });
  }

  if (backToDirectoryBtn) {
    backToDirectoryBtn.addEventListener('click', function () {
      if (detailView) detailView.hidden = true;
      if (directoryView) {
        directoryView.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  viewShowtimesBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      openCinemaDetail(btn.getAttribute('data-cinema'));
    });
  });

  cinemaCards.forEach(function (card) {
    card.addEventListener('click', function () {
      openCinemaDetail(card.getAttribute('data-id'));
    });
  });

  function setActivePill(pills, attrName, value) {
    pills.forEach(function (p) {
      p.classList.toggle('is-active', p.getAttribute(attrName) === value);
    });
  }

  function filterCinemas() {
    var query = locationSearchInput ? locationSearchInput.value.trim().toLowerCase() : '';
    var visibleCount = 0;

    cinemaCards.forEach(function (card) {
      var nameEl = card.querySelector('.cinema-card-name');
      var addrEl = card.querySelector('.cinema-card-address');
      var name = nameEl ? nameEl.textContent.toLowerCase() : '';
      var addr = addrEl ? addrEl.textContent.toLowerCase() : '';
      var city = (card.getAttribute('data-city') || '').toLowerCase();
      var formats = (card.getAttribute('data-formats') || '').toLowerCase();

      var matchesQuery = !query || name.indexOf(query) !== -1 || addr.indexOf(query) !== -1 || city.indexOf(query) !== -1;
      var matchesCity = activeCityFilter === 'all' || city === activeCityFilter.toLowerCase();
      var matchesExp = activeExpFilter === 'all' || formats.indexOf(activeExpFilter.toLowerCase()) !== -1;

      if (matchesQuery && matchesCity && matchesExp) {
        card.classList.remove('is-filtered-out');
        visibleCount++;
      } else {
        card.classList.add('is-filtered-out');
      }
    });

    if (countTextEl) {
      countTextEl.textContent = 'Showing ' + visibleCount + ' cinema' + (visibleCount === 1 ? '' : 's');
    }
    if (emptyStateEl) {
      emptyStateEl.hidden = visibleCount > 0;
    }
  }

  if (locationSearchInput) {
    locationSearchInput.addEventListener('input', function () {
      if (searchClearBtn) searchClearBtn.hidden = !locationSearchInput.value;
      filterCinemas();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', function () {
      locationSearchInput.value = '';
      searchClearBtn.hidden = true;
      locationSearchInput.focus();
      filterCinemas();
    });
  }

  cityPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      activeCityFilter = pill.getAttribute('data-city');
      setActivePill(cityPills, 'data-city', activeCityFilter);
      if (citySelect) citySelect.value = activeCityFilter;
      filterCinemas();
    });
  });

  if (citySelect) {
    citySelect.addEventListener('change', function () {
      activeCityFilter = citySelect.value;
      setActivePill(cityPills, 'data-city', activeCityFilter);
      filterCinemas();
    });
  }

  expPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      activeExpFilter = pill.getAttribute('data-exp');
      setActivePill(expPills, 'data-exp', activeExpFilter);
      if (expSelect) expSelect.value = activeExpFilter;
      filterCinemas();
    });
  });

  if (expSelect) {
    expSelect.addEventListener('change', function () {
      activeExpFilter = expSelect.value;
      setActivePill(expPills, 'data-exp', activeExpFilter);
      filterCinemas();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', function () {
      if (locationSearchInput) locationSearchInput.value = '';
      if (searchClearBtn) searchClearBtn.hidden = true;
      activeCityFilter = 'all';
      activeExpFilter = 'all';
      if (citySelect) citySelect.value = 'all';
      if (expSelect) expSelect.value = 'all';
      setActivePill(cityPills, 'data-city', 'all');
      setActivePill(expPills, 'data-exp', 'all');
      filterCinemas();
    });
  }

  function initUrlExpFilter() {
    try {
      var params = new URLSearchParams(window.location.search);
      var expParam = params.get('exp');
      if (!expParam) return;

      expParam = expParam.toLowerCase().trim();
      if (expParam === "director's club" || expParam === 'directors club' || expParam === 'director-s-club') {
        expParam = 'directors-club';
      }

      var matchedPill = null;
      expPills.forEach(function (p) {
        if ((p.getAttribute('data-exp') || '').toLowerCase() === expParam) {
          matchedPill = p;
        }
      });

      if (matchedPill) {
        activeExpFilter = matchedPill.getAttribute('data-exp');
        setActivePill(expPills, 'data-exp', activeExpFilter);
        if (expSelect) expSelect.value = activeExpFilter;
        filterCinemas();

        var gridSec = document.querySelector('.cinema-grid-section');
        if (gridSec) {
          setTimeout(function () {
            gridSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }
      }
    } catch (e) {}
  }
  initUrlExpFilter();

  dateCards.forEach(function (card) {
    card.addEventListener('click', function () {
      dateCards.forEach(function (c) { c.classList.remove('is-active'); });
      card.classList.add('is-active');
    });
  });

  wireFormatButtons(cinemaFmtBtns, cinemaMovieItems);

  var activeToastTimer = null;

  function showBookingToast(movieTitle, formatName, showTime) {
    var existingToast = document.querySelector('.booking-toast');
    if (existingToast) existingToast.remove();
    if (activeToastTimer) clearTimeout(activeToastTimer);

    var mallTitle = CINEMA_DATA[currentSelectedCinema] ? CINEMA_DATA[currentSelectedCinema].title : 'Glorietta 4';
    var activeDateCard = document.querySelector('.date-card.is-active');
    var selectedDateText = activeDateCard ? (activeDateCard.getAttribute('data-date') || '') : 'Today 29';

    var toast = document.createElement('div');
    toast.className = 'booking-toast';
    toast.setAttribute('role', 'alert');
    toast.innerHTML =
      '<div class="booking-toast-info">' +
        '<h3>' + escapeHtml(movieTitle) + '</h3>' +
        '<p><span>' + escapeHtml(formatName) + '</span> &bull; ' + escapeHtml(showTime) + ' &bull; ' + escapeHtml(mallTitle) + '</p>' +
      '</div>' +
      '<button type="button" class="booking-toast-btn">Select Seats</button>' +
      '<button type="button" class="booking-toast-close" aria-label="Close notification">&times;</button>';

    document.body.appendChild(toast);

    toast.querySelector('.booking-toast-close').addEventListener('click', function () {
      toast.remove();
    });

    var selectSeatsBtn = toast.querySelector('.booking-toast-btn');
    selectSeatsBtn.addEventListener('click', function () {
      selectSeatsBtn.textContent = 'Redirecting...';
      selectSeatsBtn.style.opacity = '0.8';
      setTimeout(function () {
        window.location.href = 'booking.html?movie=' + encodeURIComponent(movieTitle) +
          '&cinema=' + encodeURIComponent(mallTitle) +
          '&format=' + encodeURIComponent(formatName) +
          '&time=' + encodeURIComponent(showTime) +
          '&date=' + encodeURIComponent(selectedDateText) +
          '&step=3';
        toast.remove();
      }, 300);
    });

    activeToastTimer = setTimeout(function () {
      if (toast && toast.parentNode) toast.remove();
    }, 7000);
  }

  timeBtns.forEach(wireTimeButton);

  /* ===================================================================
     3. CLICKABLE MOVIE CARDS (NOW SHOWING & COMING SOON)
     =================================================================== */
  document.querySelectorAll('.movie-grid .movie-card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a') || e.target.closest('button')) return;
      var link = card.querySelector('a.btn');
      if (link && link.href) link.click();
    });
  });
});

/* =====================================================================
   4. LANDING PAGE HERO CAROUSEL
   ===================================================================== */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  if (!hero) return;

  var slides = hero.querySelectorAll('.hero-slide');
  var dots = hero.querySelectorAll('.hero-dot');
  var stage = hero.querySelector('.hero-stage');
  var n = slides.length;
  if (!n) return;

  var half = Math.floor(n / 2);
  var current = 0;
  var isTransitioning = false;
  var TRANSITION_COOLDOWN = 1000;

  function render() {
    slides.forEach(function (slide, i) {
      var d = ((i - current + n + half) % n) - half;
      var active = d === 0;

      slide.style.setProperty('--d', d);
      slide.classList.toggle('is-active', active);
      slide.classList.toggle('is-prev', d === -1);
      slide.classList.toggle('is-next', d === 1);
      slide.classList.toggle('is-hidden', Math.abs(d) > 1);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');

      slide.querySelectorAll('a, button').forEach(function (el) {
        el.tabIndex = active ? 0 : -1;
      });
    });

    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === current);
      dot.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  }

  function go(i) {
    if (isTransitioning) return;
    var next = (i + n) % n;
    if (next === current) return;

    isTransitioning = true;
    current = next;
    render();

    setTimeout(function () {
      isTransitioning = false;
    }, TRANSITION_COOLDOWN);
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      go(i);
    });
  });

  slides.forEach(function (slide, i) {
    slide.addEventListener('click', function () {
      if (i !== current && !slide.classList.contains('is-hidden')) go(i);
    });
  });

  var prevBtn = hero.querySelector('.hero-arrow--prev');
  var nextBtn = hero.querySelector('.hero-arrow--next');

  if (prevBtn) {
    prevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      go(current - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      go(current + 1);
    });
  }

  /* ---- Touch swipe support (mobile) ---- */
  var isDragging = false;
  var dragStartX = 0;
  var dragDiffX = 0;
  var hasMoved = false;

  function onDragStart(clientX) {
    isDragging = true;
    hasMoved = false;
    dragStartX = clientX;
    dragDiffX = 0;
    stage.classList.add('is-dragging');
  }

  function onDragMove(clientX) {
    if (!isDragging) return;
    dragDiffX = clientX - dragStartX;
    if (Math.abs(dragDiffX) > 6) hasMoved = true;
    stage.style.setProperty('--drag-x', dragDiffX + 'px');
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove('is-dragging');
    stage.style.removeProperty('--drag-x');

    if (Math.abs(dragDiffX) > 40) {
      go(current + (dragDiffX < 0 ? 1 : -1));
    }
    dragDiffX = 0;
  }

  stage.addEventListener('touchstart', function (e) {
    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('.hero-controls')) {
      return;
    }
    if (!e.touches || !e.touches.length) return;
    onDragStart(e.touches[0].clientX);
  }, { passive: true });

  stage.addEventListener('touchmove', function (e) {
    if (!isDragging || !e.touches || !e.touches.length) return;
    onDragMove(e.touches[0].clientX);
  }, { passive: true });

  stage.addEventListener('touchend', function () {
    onDragEnd();
  });

  // Capture phase: block accidental link/button click right after swiping
  stage.addEventListener('click', function (e) {
    if (hasMoved) {
      e.preventDefault();
      e.stopPropagation();
      hasMoved = false;
    }
  }, true);

  hero.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(current - 1);
    else if (e.key === 'ArrowRight') go(current + 1);
  });

  render();
})();

/* =====================================================================
   5. TRAILER MODAL (landing page hero + cinema showtimes)
   ===================================================================== */
(function () {
  'use strict';

  var modal = document.getElementById('bkTrailerModal');
  if (!modal) return;

  var closeBtn = document.getElementById('bkTrailerCloseBtn');
  var titleEl = document.getElementById('bkTrailerModalTitle');
  var iframe = document.getElementById('bkTrailerIframe');

  // YouTube video id for each movie shown in the hero
  var TRAILERS = {
    'Toy Story 5': 'c51ND9Hdbw0',
    '2 Valid IDs': 'TbJXOHeBfWw',
    'The Odyssey': 'Mzw2ttJD2qQ',
    'Wicked: For Good': 'vt98AlBDI9Y',
    'Spider-Man: Brand New Day': '62bIsvRcPv0',
    'Moana': 'n7f6hlKsxxo'
  };

  // Match the movie name ignoring upper/lower case
  function findTrailerName(movieName) {
    var target = movieName.trim().toLowerCase();
    var names = Object.keys(TRAILERS);

    for (var i = 0; i < names.length; i++) {
      if (names[i].toLowerCase() === target) return names[i];
    }
    return movieName;
  }

  function openTrailer(title, youtubeId) {
    titleEl.textContent = title;
    if (youtubeId) {
      iframe.title = title;
      iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(youtubeId) + '?autoplay=1&rel=0';
    }
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeTrailer() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    iframe.src = '';
  }

  // Landing page hero "Watch Trailer" buttons
  document.querySelectorAll('.hero-trailer-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var name = findTrailerName(btn.getAttribute('data-movie') || 'Movie');
      openTrailer(name + ' \u2022 Official Trailer', TRAILERS[name]);
    });
  });

  // Cinema page buttons are created by JS, so listen on the whole document
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.cinema-watch-trailer-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var videoId = btn.getAttribute('data-trailer-id');
    if (videoId) openTrailer(btn.getAttribute('data-trailer-title') || 'Official Trailer', videoId);
  });

  closeBtn.addEventListener('click', closeTrailer);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeTrailer();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeTrailer();
  });
})();

/* =====================================================================
   6. EXPERIENCE CARDS & CONTACT FORM
   ===================================================================== */
(function initExperienceCards() {
  'use strict';

  var cards = document.querySelectorAll('.exp-card');
  if (!cards.length) return;

  cards.forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a') || e.target.closest('button')) return;
      var exp = card.getAttribute('data-exp-type') || card.id;
      if (exp) {
        window.location.href = 'cinema.html?exp=' + encodeURIComponent(exp);
      }
    });
  });
})();

(function initContactForm() {
  'use strict';

  var form = document.getElementById('contactForm');
  if (!form) return;

  var alertBox = document.getElementById('contactSuccessAlert');
  var nameInput = document.getElementById('contactName');
  var emailInput = document.getElementById('contactEmail');
  var msgInput = document.getElementById('contactMessage');
  var nameError = document.getElementById('contactNameError');
  var emailError = document.getElementById('contactEmailError');
  var msgError = document.getElementById('contactMessageError');

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Autofill name and email when the user is logged in
  var user = window.TigerAuth ? window.TigerAuth.getUser() : null;
  if (user) {
    if (user.name) nameInput.value = user.name;
    if (user.email) emailInput.value = user.email;
  }

  function clearError(input, errorEl) {
    input.classList.remove('is-invalid');
    errorEl.classList.remove('is-visible');
    errorEl.textContent = '';
  }

  function setError(input, errorEl, msg) {
    input.classList.add('is-invalid');
    errorEl.textContent = msg;
    errorEl.classList.add('is-visible');
  }

  // Clear the error as soon as the user fixes the field
  nameInput.addEventListener('input', function () {
    if (nameInput.value.trim()) clearError(nameInput, nameError);
  });

  msgInput.addEventListener('input', function () {
    if (msgInput.value.trim()) clearError(msgInput, msgError);
  });

  emailInput.addEventListener('input', function () {
    var email = emailInput.value.trim();
    if (!email || emailRegex.test(email)) {
      clearError(emailInput, emailError);
    } else {
      setError(emailInput, emailError, 'Please enter a valid email address');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    var msg = msgInput.value.trim();
    var hasError = false;

    if (!name) {
      setError(nameInput, nameError, 'Please enter your full name');
      hasError = true;
    } else {
      clearError(nameInput, nameError);
    }

    if (!email) {
      setError(emailInput, emailError, 'Please enter your email address');
      hasError = true;
    } else if (!emailRegex.test(email)) {
      setError(emailInput, emailError, 'Please enter a valid email address');
      hasError = true;
    } else {
      clearError(emailInput, emailError);
    }

    if (!msg) {
      setError(msgInput, msgError, 'Please enter your message');
      hasError = true;
    } else {
      clearError(msgInput, msgError);
    }

    if (hasError) {
      form.querySelector('.is-invalid').focus();
      return;
    }

    alertBox.classList.add('is-visible');
    alertBox.style.display = 'block';
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.reset();
  });
})();
