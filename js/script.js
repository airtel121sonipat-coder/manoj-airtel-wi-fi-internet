// ===== Helper: fetch JSON safely (path-aware for subfolders like /blog/) =====
const DATA_BASE = window.location.pathname.includes('/blog/') ? '../' : '';

// ===== Meta Pixel + WhatsApp page-tag helpers =====
const PAGE_TAG = (() => {
  const path = window.location.pathname;
  let base = path.split('/').filter(Boolean).pop() || 'index';
  base = base.replace(/\.html$/, '');
  const cap = (a) => a.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-');
  if (path.includes('/blog/')) return 'Website-Blog-' + cap(base.split('-').slice(0, 3));
  if (base === 'index') return 'Website-Home';
  if (base.indexOf('airtel-fiber-') === 0) base = base.slice('airtel-fiber-'.length);
  return 'Website-' + cap(base.split('-'));
})();
function tagMsg(m) { return String(m).indexOf('[Website-') > -1 ? String(m) : m + ' [' + PAGE_TAG + ']'; }
function fbContact() { try { if (typeof fbq === 'function') fbq('track', 'Contact'); } catch (e) {} }
async function loadJSON(path) {
  const fullPath = DATA_BASE + path;
  try {
    const res = await fetch(fullPath);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    console.error('[loadJSON] FAILED:', fullPath, '—', e.message);
    return null;
  }
}

// ===== Lead form → WhatsApp =====
const leadForm = document.getElementById('leadForm');
if (leadForm) {
  leadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('leadName').value.trim();
    const phone = document.getElementById('leadPhone').value.trim();
    const service = document.getElementById('leadService').value;
    const msg = `Hello, my name is ${name} (${phone}). I'm interested in ${service}. Please call me back.`;
    fbContact(); window.open(`https://wa.me/919255820000?text=${encodeURIComponent(tagMsg(msg))}`, '_blank');
  });
}

// ===== OTT brand colors =====
const OTT_COLORS = {
  "Netflix": "#E50914",
  "Amazon Prime Video": "#0A6EA8",
  "JioHotstar": "#0F142D",
  "Apple TV": "#1C1C1E",
  "Airtel Xstream Play": "#D4121A"
};

function renderPlanCard(p) {
  const ottHtml = p.ottBadges ? `<div class="ott-badges">${p.ottBadges.map(o =>
    `<span class="ott-badge" style="background:${OTT_COLORS[o] || '#333'}">${o}</span>`).join('')}</div>` : '';
  const msg = `Hi, I am interested in booking the ${p.price}${p.period} ${p.speed} ${p.unit} Broadband Plan`;
  return `
    <div class="plan-card ${p.badge ? 'featured' : ''}">
      ${p.badge ? `<span class="plan-badge">${p.badge}</span>` : ''}
      <div class="plan-speed">${p.speed}<small> ${p.unit}</small></div>
      <div class="plan-price">${p.price}<small>${p.period}</small></div>
      <ul class="plan-features">${p.features.map(f => `<li>✔️ ${f}</li>`).join('')}</ul>
      ${ottHtml}
      <a href="https://wa.me/919255820000?text=${encodeURIComponent(tagMsg(msg))}" class="btn btn-primary" style="width:100%;text-align:center;display:block" target="_blank" rel="noopener">Book This Plan</a>
    </div>`;
}

function loadPlansInto(containerId, dataFile) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  loadJSON(dataFile).then(data => {
    const items = data && data.items;
    if (!items) return;
    grid.innerHTML = items.map(renderPlanCard).join('');
  });
}

// Fiber/AirFiber tab toggle (homepage + plans.html)
const tabFiber = document.getElementById('tabFiber');
const tabAirFiber = document.getElementById('tabAirFiber');
if (tabFiber && tabAirFiber) {
  loadPlansInto('plansGridFiber', 'data/fiber-plans.json');
  loadPlansInto('plansGridAirFiber', 'data/airfiber-plans.json');
  tabFiber.addEventListener('click', () => {
    tabFiber.classList.add('active'); tabAirFiber.classList.remove('active');
    document.getElementById('plansGridFiber').style.display = '';
    document.getElementById('plansGridAirFiber').style.display = 'none';
    document.getElementById('airfiberNote').style.display = 'none';
  });
  tabAirFiber.addEventListener('click', () => {
    tabAirFiber.classList.add('active'); tabFiber.classList.remove('active');
    document.getElementById('plansGridAirFiber').style.display = '';
    document.getElementById('plansGridFiber').style.display = 'none';
    document.getElementById('airfiberNote').style.display = '';
  });
}
// Single-type pages (fiber.html / airfiber.html)
loadPlansInto('plansGridOnlyFiber', 'data/fiber-plans.json');
loadPlansInto('plansGridOnlyAirFiber', 'data/airfiber-plans.json');

// ===== Local area search hub =====
const areaSearchInput = document.getElementById('areaSearchInput');
if (areaSearchInput) {
  const chipButtons = document.querySelectorAll('.micro-area-chips button');
  areaSearchInput.addEventListener('input', () => {
    const q = areaSearchInput.value.toLowerCase().trim();
    chipButtons.forEach(btn => {
      const matches = btn.textContent.toLowerCase().includes(q);
      btn.classList.toggle('hide', q.length > 0 && !matches);
    });
  });
  chipButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const area = btn.dataset.area;
      const msg = `Hi Manoj Airtel, please check Airtel Fiber/AirFiber availability in ${area}.`;
      fbContact(); window.open(`https://wa.me/919255820000?text=${encodeURIComponent(tagMsg(msg))}`, '_blank');
    });
  });
}

// ===== Mobile nav toggle =====
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

// ===== Footer year =====
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Animated counters =====
function animateCounters() {
  document.querySelectorAll('.readout-num').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const tick = () => {
      current += step;
      if (current >= target) { el.textContent = target; return; }
      el.textContent = current;
      requestAnimationFrame(tick);
    };
    tick();
  });
}
animateCounters();

// ===== Shared gallery data (used by Services cards + Gallery section) =====
const galleryDataPromise = loadJSON('data/gallery.json');

function findCmsImage(galleryItems, cmsTitle) {
  if (!galleryItems || !cmsTitle) return null;
  const target = cmsTitle.toLowerCase().trim();
  const match = galleryItems.find(g => g.title && g.title.toLowerCase().trim() === target);
  return match || null;
}

// ===== Services =====
loadJSON('data/services.json').then(data => {
  const items = data && data.items;
  if (!items) return;
  const grid = document.getElementById('servicesGrid');
  if (!grid) return;
  galleryDataPromise.then(galleryData => {
    const galleryItems = galleryData && galleryData.items;
    grid.innerHTML = items.map(s => {
      const imgItem = findCmsImage(galleryItems, s.cmsTitle);
      const msg = encodeURIComponent(tagMsg(s.whatsappMsg || `Hi Manoj Airtel, I'm interested in ${s.title}.`));
      const fitClass = imgItem && imgItem.fit === 'contain' ? ' fit-contain' : '';
      return `
      <div class="service-card">
        <div class="service-card-img">
          ${imgItem ? `<img src="${imgItem.image}" alt="${s.title}" loading="lazy" class="${fitClass.trim()}">` : `<span class="service-card-img-fallback">${s.icon || '📶'}</span>`}
          <span class="service-badge">${s.badge || s.tag || ''}</span>
        </div>
        <div class="service-card-body">
          <h3>${s.title}</h3>
          <p class="service-price-tag">${s.priceTag || ''}</p>
          <ul class="service-features">${(s.features || [s.desc]).map(f => `<li>✔️ ${f}</li>`).join('')}</ul>
          <a href="https://wa.me/919255820000?text=${msg}" class="btn btn-whatsapp" style="width:100%;text-align:center;display:block" target="_blank" rel="noopener">${s.ctaText || 'Enquire on WhatsApp'}</a>
          <a href="${s.link}" class="service-more-link">Learn more →</a>
        </div>
      </div>`;
    }).join('');
  });
});


// ===== OTT =====
loadJSON('data/ott.json').then(items => {
  if (!items) return;
  (document.getElementById('ottList') || {}).innerHTML = items.map(o => `<li>${o}</li>`).join('');
});

// ===== Gallery =====
galleryDataPromise.then(data => {
  const allItems = data && data.items;
  if (!allItems) return;
  const items = allItems.filter(g => !g.hideInGallery);
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  grid.innerHTML = items.map(g => `
    <figure>
      <img src="${g.image}" alt="${g.title}" loading="lazy" class="${g.fit === 'contain' ? 'fit-contain' : ''}" onerror="this.closest('figure').style.display='none'">
      <figcaption>${g.description || ''}</figcaption>
    </figure>`
  ).join('');
  // Simple lightbox on click
  let overlay = document.querySelector('.lightbox-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.innerHTML = '<button class="lightbox-close" aria-label="Close">×</button><img alt="">';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', () => overlay.classList.remove('open'));
  }
  grid.querySelectorAll('figure img').forEach(img => {
    img.addEventListener('click', () => {
      overlay.querySelector('img').src = img.src;
      overlay.querySelector('img').alt = img.alt;
      overlay.classList.add('open');
    });
  });
});

// ===== Back to top =====
(function(){
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.textContent = '↑';
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  });
  btn.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
})();

// ===== Reviews =====
loadJSON('data/reviews.json').then(data => {
  const items = data && data.items;
  if (!items) return;
  const grid = document.getElementById('reviewGrid');
  if (!grid) return;
  grid.innerHTML = items.map(r => `
    <div class="review-card">
      <div class="stars">★★★★★</div>
      <p>${r.text}</p>
      <div class="review-name">${r.name} · Google Review</div>
    </div>`).join('');
});

// ===== FAQ =====
loadJSON('data/faq.json').then(data => {
  const items = data && data.items;
  if (!items) return;
  const list = document.getElementById('faqList');
  if (!list) return;
  list.innerHTML = items.map((f, i) => `
    <div class="faq-item ${i === 0 ? 'open' : ''}">
      <button class="faq-q" aria-expanded="${i === 0 ? 'true' : 'false'}">${f.q}<span class="faq-icon">${i === 0 ? '−' : '+'}</span></button>
      <div class="faq-a">${f.a}</div>
    </div>`).join('');
  list.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-q').addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      list.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-icon').textContent = '+';
        i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        item.querySelector('.faq-icon').textContent = '−';
        item.querySelector('.faq-q').setAttribute('aria-expanded', 'true');
      }
    });
  });
  // Inject FAQ schema for Google rich results
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": items.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": { "@type": "Answer", "text": f.a }
    }))
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
});

// ===== Postpaid comparison table =====
loadJSON('data/postpaid-plans.json').then(data => {
  if (!data) return;
  const noteEl = document.getElementById('offerNote');
  if (noteEl) noteEl.textContent = data.offer;
  const table = document.getElementById('postpaidTable');
  if (!table) return;
  const headHtml = `<tr><th>Plan Details</th>${data.headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
  const bodyHtml = data.rows.map(r => `
    <tr class="${r.label === 'Monthly Rental' ? 'rent-row' : ''}">
      <td>${r.label}</td>${r.values.map(v => `<td>${v}</td>`).join('')}
    </tr>`).join('');
  table.innerHTML = headHtml + bodyHtml;
});

// ===== Social links + business name in footer/header =====
loadJSON('data/settings.json').then(s => {
  if (!s) return;
  if (s.businessNameHtml) {
    document.querySelectorAll('.js-logo').forEach(el => { el.innerHTML = s.businessNameHtml; });
  }

  // Rating only (no review counts) — single source of truth from settings.json
  const rating = s.reviewRating || '4.9';
  const kRating = s.kundliRating || '4.9';
  const setT = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  setT('trustReviewBadge', `⭐ ${rating} Google Rating`);
  setT('aboutReviewHeading', `Rated ${rating}★ on Google`);
  setT('reviewsHeading', `Rated ${rating}★ on Google by Sonipat customers`);
  setT('whyReviewHeading', `${rating}★ Google Rating`);
  setT('whyReviewSub', 'Trusted by local customers');
  setT('storeReviewSonipat', `${rating}★`);
  setT('storeReviewKundli', `${kRating}★`);
  setT('kundliReviewHeading', `Rated ${kRating}★ on Google at our Kundli office`);
  setT('kundliReviewLine', `Our Kundli office is rated ${kRating}★ on Google by local customers.`);

  const row = document.getElementById('socialRow');
  const links = {
    facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn',
    x: 'X', gbp: 'Google Reviews',
    apple: 'Apple Maps', sulekha: 'Sulekha', youtube: 'YouTube'
  };
  row.innerHTML = Object.entries(links)
    .filter(([key]) => s.social[key])
    .map(([key, label]) => `<a href="${s.social[key]}" target="_blank" rel="noopener">${label}</a>`)
    .join('') || '<span style="font-size:.8rem;color:#8B8894">Add links in data/settings.json</span>';

  // Visible icon row on homepage (near hero)
  const iconRow = document.getElementById('socialIconRow');
  if (iconRow) {
    const icons = {
      gbp: 'G', facebook: 'f', instagram: '📷', x: '𝕏',
      linkedin: 'in', apple: '<svg viewBox="0 0 384 512" width="18" height="18" fill="#fff"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>', youtube: '▶'
    };
    const iconLabels = { gbp: 'Google Reviews', facebook: 'Facebook', instagram: 'Instagram', x: 'X', linkedin: 'LinkedIn', apple: 'Apple Maps', youtube: 'YouTube' };
    iconRow.innerHTML = Object.entries(icons)
      .filter(([key]) => s.social[key])
      .map(([key, glyph]) => `<a href="${s.social[key]}" target="_blank" rel="noopener" class="social-icon social-icon-${key}" aria-label="${iconLabels[key]}" title="${iconLabels[key]}">${glyph}</a>`)
      .join('');
  }
});

// ===== Lazy-load YouTube embed (click-to-play, saves bandwidth) =====
document.querySelectorAll('.yt-embed[data-yt-id]').forEach(box => {
  const id = box.getAttribute('data-yt-id');
  const img = document.createElement('img');
  img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  img.alt = box.getAttribute('data-yt-alt') || 'YouTube video';
  img.loading = 'lazy';
  img.onerror = () => { img.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`; };
  const playBtn = document.createElement('span');
  playBtn.className = 'yt-play-btn';
  box.appendChild(img);
  box.appendChild(playBtn);
  box.addEventListener('click', () => {
    box.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1" title="${img.alt}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
  }, { once: true });
});

// ===== Check Your Area - lead capture form (WhatsApp handoff) =====
(function () {
  const form = document.getElementById('areaCheckForm');
  if (!form) return;
  const locBtn = document.getElementById('acLocationBtn');
  const locStatus = document.getElementById('acLocationStatus');
  let locationText = '';

  locBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      locStatus.textContent = 'Location support nahi hai is device par — WhatsApp par area ka naam likh dein.';
      return;
    }
    locBtn.textContent = '📍 Location le rahe hain...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        locationText = `https://maps.google.com/?q=${latitude},${longitude}`;
        locBtn.textContent = '✅ Location Add Ho Gayi';
        locBtn.classList.add('is-active');
        locStatus.textContent = 'Location mil gayi — ab form submit karein.';
      },
      () => {
        locBtn.textContent = '📍 Share My Location / Apni Location Bhejein';
        locStatus.textContent = 'Location share nahi hui — koi baat nahi, WhatsApp par area ka naam likh dein.';
      }
    );
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('acName').value.trim();
    const phone = document.getElementById('acPhone').value.trim();
    if (!name || !phone) return;
    let msg = `Hello, main ${name} hoon. Mera number ${phone} hai. Please check karein ki mere area mein Airtel Fiber/AirFiber connection available hai ya nahi.`;
    if (locationText) msg += `\nMeri location: ${locationText}`;
    fbContact(); window.open(`https://wa.me/919255820000?text=${encodeURIComponent(tagMsg(msg))}`, '_blank', 'noopener');
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'Lead Form', event_label: 'Check Your Area Form' });
  });
})();

// ===== GA4 conversion event tracking =====
// Covers: Call clicks, WhatsApp clicks, main Check-Availability CTAs, and plan "Book This Plan" CTAs
// (plan cards + lead form are already tracked above / separately — this delegated listener
// catches every tel:/wa.me link site-wide, including ones rendered later from JSON data).
document.addEventListener('click', (e) => {
  const fbLink = e.target.closest('a');
  if (fbLink && fbLink.href && (fbLink.href.startsWith('tel:') || fbLink.href.includes('wa.me'))) fbContact();
  if (typeof gtag !== 'function') return;
  const link = e.target.closest('a');
  if (!link || !link.href) return;

  if (link.href.startsWith('tel:')) {
    gtag('event', 'phone_call_click', { event_category: 'Contact', event_label: link.href });
  } else if (link.href.includes('wa.me')) {
    gtag('event', 'whatsapp_click', { event_category: 'Contact', event_label: link.closest('.plan-card') ? 'Plan CTA' : (link.id || link.className || 'WhatsApp Link') });
  } else if (/maps\.app\.goo\.gl|google\.[a-z.]+\/maps|maps\.apple|maps\.google/.test(link.href)) {
    gtag('event', 'directions_click', { event_category: 'Contact', event_label: link.href });
  }
});

// leadForm (WhatsApp callback form) submit tracking
if (leadForm) {
  leadForm.addEventListener('submit', () => {
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'Lead Form', event_label: 'Get a Callback Form' });
  });
}
