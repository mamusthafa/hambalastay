/* Hambala Stay – Minimal vanilla JS for shared header/footer on GitHub Pages
   plus progressive helpers (mobile menu, stay calculator, WhatsApp enquiry, gallery lightbox) */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '918660537601';

  function getCurrentPage() {
    var path = window.location.pathname.split('/').pop();
    return path === '' ? 'index.html' : path;
  }

  function loadPartial(targetId, url, onDone) {
    var el = document.getElementById(targetId);
    if (!el) return;

    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to load ' + url);
        return res.text();
      })
      .then(function (html) {
        el.innerHTML = html;
        if (typeof onDone === 'function') onDone(el);
      })
      .catch(function (err) {
        console.warn('[Hambala Stay]', err.message, '— Serve via HTTP (MAMP / GitHub Pages / python3 -m http.server) to load shared header.html and footer.html.');
      });
  }

  function initHeader(container) {
    var currentPage = getCurrentPage();
    var links = container.querySelectorAll('[data-page]');
    links.forEach(function (link) {
      if (link.getAttribute('data-page') === currentPage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });

    var header = container.querySelector('.site-header');
    if (header) {
      var onScroll = function () {
        if (window.scrollY > 12) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    var toggle = container.querySelector('#menu-toggle');
    var mobileNav = container.querySelector('#mobile-nav');
    if (toggle && mobileNav) {
      toggle.addEventListener('click', function () {
        var isOpen = !mobileNav.hasAttribute('hidden');
        if (isOpen) {
          mobileNav.setAttribute('hidden', '');
          toggle.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.setAttribute('aria-label', 'Open menu');
        } else {
          mobileNav.removeAttribute('hidden');
          toggle.classList.add('open');
          toggle.setAttribute('aria-expanded', 'true');
          toggle.setAttribute('aria-label', 'Close menu');
        }
      });

      mobileNav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          mobileNav.setAttribute('hidden', '');
          toggle.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !mobileNav.hasAttribute('hidden')) {
          mobileNav.setAttribute('hidden', '');
          toggle.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function initFooter(container) {
    var yearEl = container.querySelector('#current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function formatINR(num) {
    return '₹' + Number(num).toLocaleString('en-IN');
  }

  function initCalculator() {
    var form = document.querySelector('[data-stay-calculator]');
    if (!form) return;

    var guestsEl = form.querySelector('#calc-guests');
    var nightsEl = form.querySelector('#calc-nights');
    var packageEl = form.querySelector('#calc-package');
    var totalEl = form.querySelector('#calc-total');
    var breakdownEl = form.querySelector('#calc-breakdown');
    var waBtn = form.querySelector('#calc-wa-btn');

    function update() {
      var guests = Math.max(1, parseInt(guestsEl.value, 10) || 1);
      var nights = Math.max(1, parseInt(nightsEl.value, 10) || 1);
      var rate = parseInt(packageEl.value, 10) || 1800;
      var pkgLabel = packageEl.options[packageEl.selectedIndex].getAttribute('data-label') || 'Stay with breakfast & dinner';
      var total = guests * nights * rate;

      if (totalEl) totalEl.textContent = formatINR(total);
      if (breakdownEl) {
        breakdownEl.textContent =
          guests + (guests === 1 ? ' guest' : ' guests') +
          ' × ' + nights + (nights === 1 ? ' night' : ' nights') +
          ' × ' + formatINR(rate);
      }

      if (waBtn) {
        var msg =
          'Hi Hambala Stay,\n\n' +
          'I used the stay cost calculator on your website and would like to enquire.\n' +
          'Guests: ' + guests + '\n' +
          'Nights: ' + nights + '\n' +
          'Package: ' + pkgLabel + ' (' + formatINR(rate) + '/person)\n' +
          'Estimated Cost: ' + formatINR(total) + '\n\n' +
          'Please confirm availability and final tariff.';
        waBtn.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
      }
    }

    guestsEl.addEventListener('change', update);
    nightsEl.addEventListener('change', update);
    packageEl.addEventListener('change', update);
    update();
  }

  function initEnquiryForms() {
    var forms = document.querySelectorAll('[data-whatsapp-form]');
    forms.forEach(function (form) {
      var checkin = form.querySelector('[name="checkin"]');
      var checkout = form.querySelector('[name="checkout"]');
      var today = new Date().toISOString().split('T')[0];

      if (checkin) {
        checkin.min = today;
        checkin.addEventListener('change', function () {
          if (checkout && checkin.value) {
            checkout.min = checkin.value;
            if (checkout.value && checkout.value < checkin.value) {
              checkout.value = checkin.value;
            }
          }
        });
      }
      if (checkout) checkout.min = today;

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = new FormData(form);
        var name = (data.get('name') || '').toString().trim();
        var phone = (data.get('phone') || '').toString().trim();
        var ci = (data.get('checkin') || '').toString();
        var co = (data.get('checkout') || '').toString();
        var adults = (data.get('adults') || '2').toString();
        var children = (data.get('children') || '0').toString();
        var acc = (data.get('accommodation') || 'Any Available Accommodation').toString();
        var pkg = (data.get('package') || 'Breakfast and Dinner').toString();
        var notes = (data.get('notes') || '').toString().trim();

        var lines = [
          'Hi Hambala Stay,',
          '',
          'I would like to enquire about accommodation.',
          'Name: ' + name,
          phone ? 'Mobile: ' + phone : '',
          ci ? 'Check-in: ' + ci : '',
          co ? 'Check-out: ' + co : '',
          'Adults: ' + adults,
          'Children: ' + children,
          'Accommodation: ' + acc,
          'Package: ' + pkg,
          notes ? 'Additional requirements: ' + notes : '',
          '',
          'Please confirm availability and total booking cost.'
        ].filter(function (line, i, arr) {
          return line !== '' || (arr[i - 1] !== '' && i > 0);
        });

        var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
        var status = form.querySelector('.form-status');
        if (status) {
          status.hidden = false;
          status.innerHTML = 'Opening WhatsApp with your enquiry details. If it did not open, <a href="' + url + '" target="_blank" rel="noopener">click here to send on WhatsApp</a>.';
        }
        window.open(url, '_blank', 'noopener');
      });
    });
  }

  function initGallery() {
    var filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
    var items = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
    if (!items.length) return;

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        items.forEach(function (item) {
          var cats = (item.getAttribute('data-category') || '').split(/\s+/);
          if (filter === 'all' || cats.indexOf(filter) !== -1) {
            item.removeAttribute('hidden');
          } else {
            item.setAttribute('hidden', '');
          }
        });
      });
    });

    // Lightbox
    var lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    var lbImg = lightbox.querySelector('.lightbox-img');
    var lbCap = lightbox.querySelector('.lightbox-caption');
    var lbClose = lightbox.querySelector('.lightbox-close');
    var lbPrev = lightbox.querySelector('.lightbox-prev');
    var lbNext = lightbox.querySelector('.lightbox-next');
    var activeList = [];
    var currentIndex = 0;

    function showAt(idx) {
      if (!activeList.length) return;
      currentIndex = (idx + activeList.length) % activeList.length;
      var target = activeList[currentIndex];
      var img = target.querySelector('img');
      if (!img) return;
      lbImg.src = img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
      lbCap.textContent = target.getAttribute('data-caption') || img.getAttribute('alt') || '';
    }

    function openLightbox(item) {
      activeList = items.filter(function (el) { return !el.hasAttribute('hidden'); });
      var idx = activeList.indexOf(item);
      showAt(idx === -1 ? 0 : idx);
      lightbox.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.setAttribute('hidden', '');
      document.body.style.overflow = '';
    }

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        openLightbox(item);
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { showAt(currentIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { showAt(currentIndex + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hasAttribute('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
      if (e.key === 'ArrowRight') showAt(currentIndex + 1);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadPartial('site-header', 'header.html', initHeader);
    loadPartial('site-footer', 'footer.html', initFooter);
    initCalculator();
    initEnquiryForms();
    initGallery();
  });
})();
