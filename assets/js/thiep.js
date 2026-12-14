/*
 * Thiệp cưới online – mẫu "Chiều Nâu Điện Ảnh".
 * Dựng toàn bộ nội dung từ window.THIEP_CONFIG (assets/js/config.js) theo đúng cấu trúc DOM của bản gốc,
 * rồi gắn hành vi: màn mở đầu, nhạc nền, tự cuộn, hiện dần khi cuộn tới, câu chuyện, đếm ngược,
 * popup xác nhận tham dự, bản đồ, mừng cưới.
 */
(function () {
  'use strict';

  var C = applyVersion(window.THIEP_CONFIG);
  var ICONS = window.THIEP_ICONS;
  var doc = document;
  var preview = doc.querySelector('.mcard-preview');
  var phone = preview.querySelector('.phone');
  var sv = phone.querySelector('.scroll-view');
  var root = sv.querySelector('.container');

  /* ============================================================
     Tiện ích
     ============================================================ */
  function h(tag, props, children) {
    var node = doc.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'style') node.setAttribute('style', v);
        else if (typeof v === 'function') node.addEventListener(k.replace(/^on/, ''), v);
        else node.setAttribute(k, v === true ? '' : v);
      });
    }
    return add(node, children);
  }

  function add(node, children) {
    if (children === null || children === undefined) return node;
    [].concat(children).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return node;
  }

  // Biểu tượng SVG lấy nguyên từ bản gốc (assets/js/icons.js)
  function icon(name, id) {
    var t = doc.createElement('template');
    t.innerHTML = id ? ICONS[name].split('{{ID}}').join(id) : ICONS[name];
    return t.content.firstChild;
  }

  // Chuỗi có "\n" → các dòng ngăn bằng <br>
  function lines(text) {
    var out = [];
    String(text || '').split('\n').forEach(function (line, i) {
      if (i) out.push(h('br'));
      if (line) out.push(line);
    });
    return out;
  }

  var WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  var WEEKDAY_NUM = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  var WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var VN_OFFSET = 7 * 3600 * 1000; // giờ Việt Nam UTC+7

  function parseDate(s) {
    var p = String(s).split('-');
    return { y: +p[0], m: +p[1], d: +p[2] };
  }
  function weekdayOf(dt) { return new Date(Date.UTC(dt.y, dt.m - 1, dt.d)).getUTCDay(); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayVN() {
    var t = new Date(Date.now() + VN_OFFSET);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }
  function daysBetween(a, b) {
    return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
  }
  function lunarText(dt) {
    var l = window.AmLich.fromSolar(dt.d, dt.m, dt.y);
    return '(Tức ngày ' + l.day + ' tháng ' + l.month + (l.leap ? ' nhuận' : '') + ' năm ' + l.yearName + ')';
  }

  // Mã khách trên link riêng (?k=TAB3D): chữ in hoa, chỉ giữ chữ và số
  function guestCode() {
    try {
      return (new URLSearchParams(location.search).get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    } catch (e) {
      return '';
    }
  }

  // Nhiều bản thiệp trong một trang: link có ?ban=PH7 thì lấy phần versions.PH7 trong config đè lên phần chung.
  // Link riêng có mã (?k=TAB3D): chữ đầu của mã chọn bản thiệp theo guestCodes trong config.
  // Không có gì (hoặc mã bản không có trong versions) thì dùng phần chung.
  function applyVersion(cfg) {
    var key = '';
    try { key = (new URLSearchParams(location.search).get('ban') || '').trim().toUpperCase(); } catch (e) { /* trình duyệt cũ */ }
    var code = guestCode();
    if (code && cfg.guestCodes && cfg.guestCodes[code.charAt(0)] != null) key = cfg.guestCodes[code.charAt(0)];
    var v = cfg.versions && key ? cfg.versions[key] : null;
    return v ? mergeConfig(cfg, v) : cfg;
  }

  // Gộp sâu: object gộp từng khoá, mảng và giá trị thường thì thay hẳn
  function mergeConfig(base, over) {
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    Object.keys(over).forEach(function (k) {
      var a = out[k], b = over[k];
      var bothObjects = a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b);
      out[k] = bothObjects ? mergeConfig(a, b) : b;
    });
    return out;
  }

  // Phần nào đặt show: false trong config thì không dựng
  function shown(key) { return !!C[key] && C[key].show !== false; }

  function guestName() {
    try {
      var q = new URLSearchParams(location.search);
      var name = (q.get('khach') || q.get('to') || '').trim();
      return name.slice(0, 60);
    } catch (e) {
      return '';
    }
  }

  var groomName = C.couple.groom.short;
  var brideName = C.couple.bride.short;
  var wedding = parseDate(C.wedding.date);
  var weddingTime = (C.wedding.time || '00:00').split(':');
  var weddingAt = Date.UTC(wedding.y, wedding.m - 1, wedding.d, +weddingTime[0] || 0, +weddingTime[1] || 0) - VN_OFFSET;

  function sectionHead(title) {
    return h('div', { class: 'mc-section-head' },
      h('div', { class: 'mc-vi-title theme_emp_color_black ft-noto-serif', text: title }));
  }

  // Khung một phần có hiệu ứng hiện dần
  function revealSection(id, content) {
    return h('div', { id: id, class: 'mc-section mc-reveal' }, content);
  }

  /* ============================================================
     1. Màn chính
     ============================================================ */
  function buildMain() {
    var names = C.couple.mainNames || (groomName + ' ⋅ ' + brideName);
    var dateText = wedding.d + ' THÁNG ' + wedding.m + ', ' + wedding.y + ' · ' +
      WEEKDAY_SHORT[weekdayOf(wedding)] + ' ' + C.wedding.time;
    return h('div', { id: 'section-main', class: 'main-screen-section mc-section' }, [
      h('div', { id: 'background-effect-anchor' }),
      h('div', { class: 'main-design-v38', style: 'position: relative;' },
        h('div', { class: 'container' }, [
          h('img', { class: 'bg-photo', src: C.main.photo, alt: 'photo' }),
          h('div', { class: 'content' }, [
            h('div', { class: 'speech-bubble' }, [
              h('div', { class: 'bubble-body' }, icon('forever')),
              h('div', { class: 'bubble-tail' })
            ]),
            h('div', { class: 'name-section' },
              h('div', { class: 'name-wrap' },
                h('div', { class: 'name-highlight' }, [
                  h('div', { class: 'bracket left-bracket' }, icon('bracketLeft')),
                  h('span', { class: 'names', text: names }),
                  h('div', { class: 'bracket right-bracket' }, icon('bracketRight'))
                ]))),
            h('p', { class: 'date', text: dateText })
          ])
        ]))
    ]);
  }

  /* ============================================================
     2. Lời mời
     ============================================================ */
  function buildIntro() {
    var inv = C.invitation;
    return revealSection('section-intro', h('section', { class: 'mc-intro ft-noto-serif' }, [
      sectionHead(inv.title),
      guestNameEl = h('div', { class: 'guest-name', text: guest.data && guest.data.ten ? guest.data.ten : guestName() || inv.defaultGuest }),
      h('div', { class: 'section-body' },
        h('div', { class: 'description-wrapper' }, inv.paragraphs.map(function (p) {
          return h('p', null, p === '' ? h('br') : p);
        })))
    ]));
  }

  /* ============================================================
     3. Thông tin lễ cưới
     ============================================================ */
  function buildCeremony() {
    var cer = C.ceremonies;
    return revealSection('section-wedding-ceremony-info', h('section', { class: 'mc-ceremony-info ft-noto-serif' }, [
      sectionHead(cer.title),
      h('div', { class: 'ceremony-list' }, cer.items.map(function (it) {
        var dt = parseDate(it.date);
        return h('div', { class: 'ceremony-item' }, [
          h('div', { class: 'ceremony-name', text: it.name }),
          it.place ? h('div', { class: 'ceremony-place', text: it.place }) : null,
          h('div', { class: 'ceremony-date-block' }, [
            h('div', { class: 'ceremony-time', text: it.time }),
            h('div', { class: 'ceremony-date-core' }, [
              h('span', { class: 'ceremony-weekday', text: WEEKDAY[weekdayOf(dt)] }),
              h('span', { class: 'ceremony-vrule', 'aria-hidden': 'true' }),
              h('span', { class: 'ceremony-day', text: String(dt.d) }),
              h('span', { class: 'ceremony-vrule', 'aria-hidden': 'true' }),
              h('span', { class: 'ceremony-month', text: 'Tháng ' + dt.m })
            ]),
            h('div', { class: 'ceremony-year', text: String(dt.y) })
          ]),
          h('div', { class: 'ceremony-lunar', text: it.lunar || lunarText(dt) })
        ]);
      }))
    ]));
  }

  /* ============================================================
     4. Trân trọng báo tin
     ============================================================ */
  function buildFamilies() {
    var f = C.families;
    function column(side) {
      return h('div', { class: 'family-column' }, [
        h('p', { class: 'family-parent-title', text: f.parentLabel }),
        side.father ? h('p', { class: 'family-parent-name', text: side.father }) : null,
        side.mother ? h('p', { class: 'family-parent-name', text: side.mother }) : null,
        side.address ? h('p', { class: 'family-address', text: side.address }) : null
      ]);
    }
    function person(p) {
      return h('div', { class: 'couple-person' }, [
        h('p', {
          class: 'couple-name',
          style: 'font-family: "Qalogre Regular"; font-size: 35px; color: rgb(0, 0, 0); letter-spacing: 0px; line-height: 1.5;',
          text: p.short
        }),
        h('p', { class: 'couple-label', text: p.role })
      ]);
    }
    // leftSide: 'bride' thì nhà gái bên trái (thiệp nhà gái), tên cô dâu chú rể đổi chỗ theo
    var brideLeft = f.leftSide === 'bride';
    var sides = brideLeft ? [f.brideSide, f.groomSide] : [f.groomSide, f.brideSide];
    var people = brideLeft ? [C.couple.bride, C.couple.groom] : [C.couple.groom, C.couple.bride];
    return revealSection('section-wedding-invitation', h('section', { class: 'mc-wedding-invitation ft-noto-serif' }, [
      sectionHead(f.title),
      h('div', { class: 'family-columns' }, [
        column(sides[0]),
        h('span', { class: 'family-divider', 'aria-hidden': 'true' }),
        column(sides[1])
      ]),
      h('div', { class: 'description', text: f.announcement }),
      h('div', { class: 'couple-names' }, [
        person(people[0]),
        h('span', { class: 'couple-amp', text: '&' }),
        person(people[1])
      ])
    ]));
  }

  /* ============================================================
     5. Câu chuyện tình yêu
     ============================================================ */
  function buildStory() {
    var s = C.story;
    var expanded = false;
    var body = null;
    var label = h('span', { class: 'toggle-label', text: s.openLabel });
    var arrow = h('span', { class: 'toggle-arrow', 'aria-hidden': 'true' }, icon('toggleArrow'));
    var button = h('button', { class: 'toggle-button', type: 'button' }, [label, arrow]);
    var v3 = h('div', { class: 'mc-timeline-v3' }, [
      h('div', { class: 'cover' }, [
        icon('coverLine'),
        h('p', { class: 'cover-title', text: s.title }),
        h('p', { class: 'cover-subtitle', text: s.subtitle }),
        h('div', { class: 'cover-image' }, h('img', { src: s.cover, alt: '' })),
        h('div', { class: 'cover-years', style: 'visibility: visible;' }, [
          h('span', { text: s.yearFrom }),
          h('span', { text: s.yearTo })
        ])
      ]),
      button
    ]);

    button.addEventListener('click', function () {
      expanded = !expanded;
      label.textContent = expanded ? s.closeLabel : s.openLabel;
      arrow.classList.toggle('expanded', expanded);
      if (expanded) {
        body = body || buildTimelineBody(s);
        v3.appendChild(body);
      } else if (body && body.parentNode) {
        body.parentNode.removeChild(body);
      }
    });

    return revealSection('section-timeline', h('section', { class: 'mc-timeline ft-noto-serif' }, v3));
  }

  // Các năm xen kẽ trái – phải
  function buildTimelineBody(s) {
    return h('div', { class: 'timeline-body', style: 'background-color: rgba(211, 211, 211, 0.12);' },
      s.years.map(function (yr, i) {
        var side = i % 2 === 0 ? 'left' : 'right';
        return h('div', null, [
          h('div', { class: 'year-header ' + side }, h('span', { class: 'year-text', text: yr.year })),
          h('div', { class: 'year-group ' + side }, [
            h('div', { class: 'group-line' }),
            h('div', { class: 'group-items' }, yr.items.map(function (it) {
              return h('div', { class: 'timeline-item' }, [
                h('p', { class: 'item-date', text: it.date }),
                h('p', { class: 'item-title', text: it.title }),
                h('p', { class: 'item-desc', text: it.desc })
              ]);
            }))
          ])
        ]);
      }));
  }

  /* ============================================================
     6. Lịch trình ngày cưới (mốc lẻ bên phải, mốc chẵn bên trái)
     ============================================================ */
  function buildSchedule() {
    var sc = C.schedule;
    return revealSection('section-wedding-timeline', h('section', { class: 'mc-wedding-timeline wt-type-1 ft-noto-serif' }, [
      sectionHead(sc.title),
      h('ul', { class: 'timeline-vertical' }, sc.items.map(function (it, i) {
        return h('li', { class: 'v-item ' + (i % 2 === 0 ? 'right' : 'left') }, [
          h('span', { class: 'v-cell empty-cell' }),
          h('span', { class: 'v-cell main-cell' }, [
            h('span', { class: 'item-icon' }, h('img', { src: it.icon, alt: '' })),
            h('span', { class: 'item-text' }, [
              h('span', { class: 'item-time', text: it.time }),
              h('span', { class: 'item-title', text: it.title })
            ])
          ])
        ]);
      }))
    ]));
  }

  /* ============================================================
     7. Lịch tháng + đếm ngược
     ============================================================ */
  var countdownEls = null;

  function buildCalendar() {
    var cells = [];
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7'].forEach(function (t) {
      cells.push(h('div', { class: 'day-header', text: t }));
    });
    cells.push(h('div', { class: 'day-header sunday theme_emp_color_black', text: 'CN' }));
    var offset = (weekdayOf({ y: wedding.y, m: wedding.m, d: 1 }) + 6) % 7; // cột đầu là thứ Hai
    var daysInMonth = new Date(Date.UTC(wedding.y, wedding.m, 0)).getUTCDate();
    for (var i = 0; i < offset; i++) cells.push(h('div', { class: 'day-cell theme_emp_color_black' }));
    for (var d = 1; d <= daysInMonth; d++) {
      var cls = 'day-cell theme_emp_color_black';
      if ((offset + d - 1) % 7 === 6) cls += ' sunday';
      if (d === wedding.d) cls += ' dday';
      cells.push(h('div', { class: cls, text: String(d) }));
    }

    var cards = {
      d: h('span', { class: 'card days-card' }),
      h: h('span', { class: 'card' }),
      m: h('span', { class: 'card' }),
      s: h('span', { class: 'card' })
    };
    function unit(label, card) { return h('div', { class: 'item' }, [h('div', { class: 'desc', text: label }), card]); }
    function sep() { return h('div', { class: 'item' }, [h('div', { class: 'desc', text: ' ' }), h('span', { class: 'separate', text: ':' })]); }
    var sentence = h('p');
    countdownEls = { cards: cards, sentence: sentence, key: '' };

    var section = revealSection('section-calendar-dday', h('section', { class: 'mc-calendar ft-noto-serif' }, [
      h('div', { class: 'calendar-wrap' }, [
        h('div', { class: 'title' }, [
          h('div', { class: 'date-num', text: pad2(wedding.d) + '.' + pad2(wedding.m) + '.' + wedding.y }),
          h('div', { class: 'date-ko', text: WEEKDAY_NUM[weekdayOf(wedding)] + ', ' + C.wedding.time })
        ]),
        h('div', { class: 'calendar' }, h('div', { class: 'calendar-grid' }, cells))
      ]),
      h('div', { class: 'dday-wrap' }, [
        h('div', { class: 'countdown' }, [
          unit('Ngày', cards.d), sep(), unit('Giờ', cards.h), sep(), unit('Phút', cards.m), sep(), unit('Giây', cards.s)
        ]),
        h('div', { class: 'dday-text' }, sentence)
      ])
    ]));
    updateCountdown();
    return section;
  }

  function updateCountdown() {
    if (!countdownEls) return;
    var left = Math.max(0, Math.floor((weddingAt - Date.now()) / 1000));
    var c = countdownEls.cards;
    c.d.textContent = String(Math.floor(left / 86400));
    c.h.textContent = pad2(Math.floor(left % 86400 / 3600));
    c.m.textContent = pad2(Math.floor(left % 3600 / 60));
    c.s.textContent = pad2(left % 60);

    // Câu đếm ngày tính theo ngày lịch (giờ Việt Nam)
    var delta = daysBetween(todayVN(), wedding);
    var tpl = delta > 0 ? C.countdown.before : delta === 0 ? C.countdown.today : C.countdown.after;
    var n = Math.abs(delta);
    var key = tpl + '|' + n;
    if (key === countdownEls.key) return;
    countdownEls.key = key;
    var p = countdownEls.sentence;
    p.textContent = '';
    tpl.split(/(\(D-Day\)|\(chú rể\)|\(cô dâu\))/).forEach(function (part) {
      if (part === '(D-Day)') p.appendChild(h('strong', null, h('span', { text: String(n) })));
      else if (part === '(chú rể)') p.appendChild(doc.createTextNode(groomName));
      else if (part === '(cô dâu)') p.appendChild(doc.createTextNode(brideName));
      else if (part) p.appendChild(doc.createTextNode(part));
    });
  }

  function startCountdownTimer() {
    setTimeout(function tick() {
      updateCountdown();
      setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    }, 1000 - (Date.now() % 1000) + 5);
  }

  /* ============================================================
     8. Xác nhận tham dự (nút mở popup)
     ============================================================ */
  function buildRsvp() {
    var r = C.rsvp;
    var desc = h('div', { class: 'description', text: r.description });
    var label = h('span', { class: 'text theme_emp_color_black', text: r.buttonText });
    var section = revealSection('section-rsvp', h('section', { class: 'mc-rsvp ft-noto-serif' }, [
      sectionHead(r.title),
      desc,
      h('button', { class: 'mc-icon-button theme_emp_color_black', type: 'button', onclick: function () { openRsvp(false); } }, [
        h('span', { class: 'icon theme_emp_color_black' }, icon('rsvpChair')),
        label
      ])
    ]));
    rsvpUi = { section: section, desc: desc, label: label };
    refreshRsvpSection();
    return section;
  }

  /* ============================================================
     9. Địa điểm tổ chức
     ============================================================ */
  function buildLocation() {
    var loc = C.location;
    var q = encodeURIComponent(loc.mapQuery || loc.address);
    var mapSrc = 'https://maps.google.com/maps?q=' + q + '&t=&z=' + (loc.zoom || 16) + '&ie=UTF8&iwloc=&output=embed';
    function openTab(url) { window.open(url, '_blank', 'noopener,noreferrer'); }
    return revealSection('section-location', h('section', { class: 'mc-location ft-noto-serif' },
      h('div', { class: 'location-map' }, [
        sectionHead(loc.title),
        h('div', { class: 'location-wrapper' }, [
          h('div', { class: 'hall-name', text: loc.name }),
          h('div', { class: 'location', text: loc.address })
        ]),
        h('div', { class: 'map-wrapper' },
          h('div', { class: 'google-map', style: 'width: 100%; height: 300px;' },
            h('iframe', {
              title: 'Google Map',
              src: mapSrc,
              loading: 'lazy',
              referrerpolicy: 'no-referrer-when-downgrade',
              style: 'width: 100%; height: 100%; border: 0px; display: block; border-radius: inherit; pointer-events: none;'
            }))),
        h('div', { class: 'transportation' },
          h('div', { class: 'navigation' },
            h('div', { class: 'navi-button-wrap' }, [
              h('button', { type: 'button', onclick: function () { openTab(loc.googleMapUrl || 'https://www.google.com/maps/dir/?api=1&destination=' + q); } },
                [icon('mapPin'), h('span', { text: 'Google Map' })]),
              h('button', { type: 'button', onclick: function () { openTab(loc.appleMapUrl || 'https://maps.apple.com/?q=' + q); } },
                [icon('apple'), h('span', { text: 'Apple Map' })])
            ])))
      ])));
  }

  /* ============================================================
     10. Thư viện ảnh cưới
     ============================================================ */
  function buildGallery() {
    var g = C.gallery;
    var items = g.photos.map(function () {
      return h('div', { class: 'mc-gallery-grid-item', 'data-is-span': 'false' },
        h('img', { alt: 'Ảnh trong album', style: 'display: none;' }));
    });
    // Ảnh thư viện tải sau khi trang tải xong, để ảnh màn mở đầu và màn chính không phải chờ
    function loadPhotos() {
      items.forEach(function (el, i) {
        var src = g.photos[i];
        el.style.backgroundImage = 'url("' + String(src).replace(/"/g, '%22') + '")';
        el.firstChild.src = src;
      });
    }
    if (document.readyState === 'complete') setTimeout(loadPhotos, 0);
    else window.addEventListener('load', loadPhotos);
    return revealSection('section-gallery', h('section', { class: 'mc-gallery ft-noto-serif' }, [
      sectionHead(g.title),
      h('div', { class: 'mc-gallery-grid-wrap' },
        h('div', { class: 'mc-gallery-grid two-row ratio' }, items))
    ]));
  }

  /* ============================================================
     11. Băng chữ giữa trang
     ============================================================ */
  function buildBanner() {
    var b = C.banner;
    return revealSection('section-middle-photo-1', h('section', { class: 'mid-banner-v25' },
      h('div', { class: 'banner-container' },
        h('div', { class: 'circle-design' },
          h('div', { class: 'content-overlay' }, [
            icon('bannerLine'),
            h('p', { class: 'label', text: b.label }),
            h('p', { class: 'name', text: b.groom }),
            h('p', { class: 'and', text: b.and }),
            h('p', { class: 'name', text: b.bride })
          ])))));
  }

  /* ============================================================
     12. Thông tin mừng cưới
     ============================================================ */
  function copyText(text) {
    function fallback() {
      var ta = h('textarea', { readonly: true, style: 'position: fixed; top: 0; left: 0; opacity: 0;' });
      ta.value = text;
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand('copy'); } catch (e) { console.error(e); }
      doc.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(function (e) { console.error(e); fallback(); });
    } else {
      fallback();
    }
  }

  function accountSlide(acc) {
    return h('div', { class: 'swiper-slide item', style: 'margin-right: 16px;' },
      h('div', { class: 'item-inner' }, [
        h('div', { class: 'name', text: acc.name }),
        h('button', {
          class: 'account', type: 'button',
          onclick: function () { copyText(acc.bank + ' ' + acc.number); }
        }, [
          h('div', { class: 'description' }, [
            h('span', { class: 'bank', text: acc.bank }),
            h('span', { class: 'number', text: acc.number })
          ]),
          h('span', { class: 'copy' }, icon('copy'))
        ])
      ]));
  }

  // Dải thẻ trượt như Swiper của bản gốc: thẻ rộng 70%, đang chọn nằm giữa, cách nhau 16px, chuyển 300ms, không quay vòng
  function createSlider(box, wrapper) {
    var GAP = 16;
    var slides = [];
    var index = 0;
    var x = 0;
    var drag = null;
    var suppressClick = false;

    function slideWidth() { return slides.length ? slides[0].getBoundingClientRect().width : 0; }
    function posFor(i) { return (box.clientWidth - slideWidth()) / 2 - i * (slideWidth() + GAP); }
    function setX(v, ms) {
      x = v;
      wrapper.style.transitionDuration = (ms || 0) + 'ms';
      wrapper.style.transform = 'translate3d(' + v + 'px, 0px, 0px)';
    }
    function update(ms) {
      index = Math.max(0, Math.min(slides.length - 1, index));
      slides.forEach(function (s, i) {
        s.classList.toggle('swiper-slide-active', i === index);
        s.classList.toggle('swiper-slide-next', i === index + 1);
        s.classList.toggle('swiper-slide-prev', i === index - 1);
      });
      setX(posFor(index), ms);
    }

    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: x, t: Date.now(), active: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx;
      var dy = e.clientY - drag.sy;
      if (!drag.active) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // vuốt dọc: để trang cuộn
        drag.active = true;
        box.classList.add('is-dragging');
        if (window.getSelection) window.getSelection().removeAllRanges();
      }
      var nx = drag.x0 + dx;
      var max = posFor(0);
      var min = posFor(slides.length - 1);
      if (nx > max) nx = max + (nx - max) * 0.15;
      if (nx < min) nx = min + (nx - min) * 0.15;
      setX(nx, 0);
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      if (!d.active) return;
      box.classList.remove('is-dragging');
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 0);
      var dx = e.clientX - d.sx;
      if (Date.now() - d.t < 300 && Math.abs(dx) > 10) index += dx < 0 ? 1 : -1; // vuốt nhanh
      else index = Math.round((posFor(0) - x) / (slideWidth() + GAP));
      update(300);
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var active = drag.active;
      drag = null;
      box.classList.remove('is-dragging');
      if (active) update(300);
    });
    // Kéo xong thì không tính là bấm (không chép số, không bật/tắt tự cuộn)
    box.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
    window.addEventListener('resize', function () { update(0); });

    return {
      setSlides: function (accounts) {
        wrapper.textContent = '';
        slides = accounts.map(accountSlide);
        add(wrapper, slides);
        index = 0;
        update(0);
      },
      refresh: function () { update(0); }
    };
  }

  var giftSlider = null;

  function buildGift() {
    var g = C.gift;
    var wrapper = h('div', { class: 'swiper-wrapper', style: 'transition-duration: 0ms; transition-delay: 0ms;' });
    var box = h('div', { class: 'swiper swiper-initialized swiper-horizontal account-wrapper swiper-backface-hidden' }, wrapper);
    giftSlider = createSlider(box, wrapper);
    var list = h('ul', { class: 'group', style: 'grid-template-columns: repeat(' + g.groups.length + ', 1fr);' },
      g.groups.map(function (group, i) {
        var input = h('input', { id: 'account_group_' + i, type: 'radio', name: 'account_group' });
        input.checked = i === 0;
        input.addEventListener('change', function () {
          if (input.checked) giftSlider.setSlides(group.accounts);
        });
        return h('li', null, [input, h('label', { for: 'account_group_' + i, text: group.label })]);
      }));
    var section = revealSection('section-account', h('section', { class: 'mc-account ft-noto-serif' }, [
      h('div', { class: 'top' }, [
        sectionHead(g.title),
        h('div', { class: 'description', text: g.description })
      ]),
      h('div', { class: 'mc-account-swipe' }, [
        h('div', { class: 'group-wrapper' }, list),
        box
      ])
    ]));
    giftSlider.setSlides(g.groups[0].accounts);
    return section;
  }

  /* ============================================================
     13. Phần kết + dòng thương hiệu
     ============================================================ */
  function buildEnding() {
    var e = C.ending;
    var children = [
      h('div', { class: 'mc-reveal' },
        h('section', { class: 'mc-ending-v1 ft-noto-serif wave' }, [
          h('div', { class: 'wave top' }, icon('wave', 'gentle-wave-ending-top')),
          h('div', { class: 'image-wrap auto' }, [
            h('img', { src: e.photo, alt: 'Ảnh kết thúc' }),
            h('div', { class: 'text-container' }, h('div', { class: 'text-wrap' }, h('p', { text: e.message })))
          ]),
          h('div', { class: 'wave bottom' }, icon('wave', 'gentle-wave-ending-bottom'))
        ]))
    ];
    if (C.footer && C.footer.show) {
      children.push(h('div', { class: 'mc-copyright' },
        h('a', { target: '_blank', rel: 'noopener noreferrer', class: 'flex items-center flex-col', href: C.footer.href }, [
          icon('heart'),
          h('span', { class: 'brand', text: C.footer.text })
        ])));
    }
    return h('div', { id: 'section-ending', class: 'ending-v2-area mc-section' }, children);
  }

  /* ============================================================
     Popup Xác nhận tham dự
     Các câu hỏi dạng thẻ giống Google Form. Gửi về Google Sheet qua web app
     Apps Script (rsvp.endpoint), cùng bảng tính nhận câu trả lời của Google Form.
     ============================================================ */
  var popup = null; // { stack, wrapper, inner, body, closing }
  var RSVP_KEY = 'thiep-xac-nhan';

  function lockScroll(lock) {
    sv.style.overflowY = lock ? 'hidden' : 'auto';
    // Nút bật tự cuộn không nổi lên trên bảng xác nhận
    var play = doc.getElementById('auto-scroll-play');
    if (play) play.style.visibility = lock ? 'hidden' : '';
  }

  // Câu trả lời đã gửi từ máy này với cùng link mời: mở lại thì điền sẵn để sửa
  function loadRsvp() {
    try {
      var s = JSON.parse(window.localStorage.getItem(RSVP_KEY) || 'null');
      return s && s.khach === guestName() ? s : null;
    } catch (e) {
      return null;
    }
  }

  function saveRsvp(rec) {
    try { window.localStorage.setItem(RSVP_KEY, JSON.stringify(rec)); } catch (e) { /* trình duyệt không cho lưu */ }
  }

  function timeLabel(ms) {
    var d = new Date(ms);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' ngày ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1);
  }

  // auto: true khi thiệp tự mở bảng xác nhận sau màn mở đầu (đóng lại thì tự cuộn tiếp)
  // gate: true khi bắt buộc xác nhận (rsvp.required): bảng khoá, không có nút đóng cho tới khi gửi xong
  function openRsvp(auto, gate) {
    if (popup) return;
    autoOpenDone = true;
    var r = C.rsvp;
    var mode = rsvpMode();
    // Link chung, chưa có web app nhưng có Google Form: mở thẳng Google Form
    if (mode === 'form' && !r.endpoint && r.formUrl) {
      window.open(r.formUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    autoScroll.stop();

    var closeBtn = h('button', { class: 'close-button', type: 'button', 'aria-label': 'Close' }, icon('close'));
    var body = h('div', { class: 'rsvp-body' });
    var inner = h('div', { class: 'inner', style: 'gap: 24px;' }, [
      h('div', { class: 'header' }, [
        h('div', { class: 'header-spacer' }),
        h('h2', { class: 'header-title', text: r.popupTitle }),
        closeBtn
      ]),
      body
    ]);
    var wrapper = h('section', { class: 'popup-wrapper animated', style: 'background: rgba(235, 235, 235, 0.9);' }, inner);
    var stack = h('div', { class: 'popup-stack bg_theme_stone ft-noto-serif' }, wrapper);
    closeBtn.addEventListener('click', closeRsvp);

    popup = { stack: stack, wrapper: wrapper, inner: inner, body: body, closing: false, auto: auto === true, gate: gate === true, locked: false, closeBtn: closeBtn };
    setLocked(gate === true);
    if (mode === 'khach') {
      showGuestScreen();
    } else if (mode === 'phuHuynh') {
      var daGui = readStore(parentKey());
      if (daGui) renderParentThanks(daGui, false);
      else renderParentForm(null);
    } else {
      var saved = loadRsvp();
      renderRsvpForm(saved, saved);
    }
    lockScroll(true);
    phone.appendChild(stack);
  }

  function closeRsvp() {
    if (!popup || popup.closing || popup.locked) return;
    var p = popup;
    p.closing = true;
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      if (p.stack.parentNode) p.stack.parentNode.removeChild(p.stack);
      popup = null;
      lockScroll(false);
      refreshRsvpSection();
      if (p.auto) autoScroll.schedule();
    }
    p.wrapper.classList.add('is-closing');
    p.wrapper.addEventListener('animationend', finish);
    setTimeout(finish, 450);
  }

  // Khoá bảng xác nhận bắt buộc: ẩn nút đóng. Mở khoá khi khách đã gửi xong, hoặc khi không gửi được
  // (lỗi mạng, link sai) để khách không bị kẹt ngoài thiệp.
  function setLocked(on) {
    if (!popup) return;
    popup.locked = !!on;
    popup.closeBtn.style.visibility = on ? 'hidden' : '';
    popup.closeBtn.disabled = !!on;
  }

  // Dòng nhắc trên bảng đang khoá: xác nhận xong mới xem được thiệp
  function gateNote(p, parent) {
    if (!p.locked) return null;
    var r = C.rsvp;
    var text = parent ? (r.parentScreen || {}).requiredNote || r.requiredNote : r.requiredNote;
    return text ? h('p', { class: 'rsvp-gate-note' }, lines(text)) : null;
  }

  // Các thẻ câu hỏi. start: câu trả lời điền sẵn. saved: lần gửi trước, để báo "gửi lại sẽ thay câu trả lời cũ".
  // errText: lời báo khi lần gửi trước không thành công.
  function renderRsvpForm(start, saved, errText) {
    var p = popup;
    var r = C.rsvp;
    var Q = r.questions;
    var carGroups = Q.nhom.carGroups || [];
    var s = start || {};
    var st = {
      ten: s.ten || guestName(),
      nhom: Q.nhom.options.indexOf(s.nhom) >= 0 ? s.nhom : '',
      thamDu: s.thamDu === 'co' || s.thamDu === 'khong' ? s.thamDu : '',
      xeThue: s.xeThue || '',
      diKem: s.diKem === undefined || s.diKem === null ? '' : String(s.diKem),
      donDau: s.donDau || ''
    };
    var tried = false;   // đã bấm gửi: từ đó mới báo câu còn thiếu
    var sending = false;
    var first = true;

    // Câu xe thuê luôn hiện khi khách sẽ đến; chỉ nhóm trong carGroups chọn được, nhóm khác chỉ xem
    function carAllowed() { return carGroups.indexOf(st.nhom) >= 0; }
    function needsCar() { return st.thamDu === 'co' && carAllowed(); }
    function joinGroups(list) {
      return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' và ' + list[list.length - 1];
    }
    var carGroupText = (Q.xeThue.groupNote || 'Xe chỉ dành cho {nhom}.').split('{nhom}').join(joinGroups(carGroups));
    var carNote = h('p', { class: 'rsvp-card-hint rsvp-car-groups' });

    function card(key, q, control, opts) {
      opts = opts || {};
      var err = h('p', { class: 'rsvp-card-error', 'aria-live': 'polite' });
      var hint = q.hint ? h('p', { class: opts.note ? 'rsvp-card-note' : 'rsvp-card-hint' }, lines(q.hint)) : null;
      var el = h('div', { class: 'rsvp-card' }, [
        h(opts.forId ? 'label' : 'p', { class: 'rsvp-card-title', id: 'rsvp-q-' + key, for: opts.forId || null }, [
          q.label, h('span', { class: 'rsvp-required', text: ' *' })
        ]),
        opts.sub || null,
        hint,
        control,
        err
      ]);
      return { el: el, err: err, hint: hint };
    }

    // Nhóm lựa chọn: radio thật (bàn phím, trình đọc màn hình dùng được), vẽ lại bằng biểu tượng của mẫu
    function choices(key, items) {
      var list = h('div', { class: 'rsvp-options', role: 'radiogroup', 'aria-labelledby': 'rsvp-q-' + key });
      var rows = items.map(function (it) {
        var input = h('input', { class: 'rsvp-option-input', type: 'radio', name: 'rsvp-' + key, value: it.value });
        var mark = h('span', { class: 'rsvp-option-mark' });
        var row = h('label', { class: 'rsvp-option' }, [input, mark, h('span', { class: 'rsvp-option-text', text: it.text })]);
        input.addEventListener('change', function () {
          if (input.checked) { st[key] = it.value; update(); }
        });
        list.appendChild(row);
        return { row: row, input: input, mark: mark, value: it.value };
      });
      return { el: list, rows: rows };
    }
    function yesNo(q) { return [{ value: 'co', text: q.yes }, { value: 'khong', text: q.no }]; }

    var tenInput = h('input', {
      id: 'rsvp-ten', class: 'rsvp-input', type: 'text', maxlength: '60',
      autocomplete: 'off', enterkeyhint: 'done', placeholder: Q.ten.placeholder || ''
    });
    tenInput.value = st.ten;
    tenInput.addEventListener('input', function () { st.ten = tenInput.value; update(); });
    // Enter chỉ đóng bàn phím, chưa gửi khi còn câu chưa trả lời
    tenInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tenInput.blur(); }
    });

    var groups = {
      nhom: choices('nhom', Q.nhom.options.map(function (o) { return { value: o, text: o }; })),
      thamDu: choices('thamDu', yesNo(Q.thamDu)),
      xeThue: choices('xeThue', yesNo(Q.xeThue)),
      diKem: choices('diKem', Q.diKem.options.map(function (o, i) { return { value: String(i), text: o }; })),
      donDau: choices('donDau', yesNo(Q.donDau))
    };
    var cards = {
      ten: card('ten', Q.ten, tenInput, { forId: 'rsvp-ten' }),
      nhom: card('nhom', Q.nhom, groups.nhom.el),
      thamDu: card('thamDu', Q.thamDu, groups.thamDu.el),
      xeThue: card('xeThue', Q.xeThue, groups.xeThue.el, { note: true, sub: carNote }),
      diKem: card('diKem', Q.diKem, groups.diKem.el),
      donDau: card('donDau', Q.donDau, groups.donDau.el, { note: true })
    };
    // Chỉ hiện khi khách chọn sẽ đến. Không có nhóm nào đi xe thì bỏ hẳn câu xe thuê.
    var more = h('div', { class: 'rsvp-more', hidden: true }, [
      h('p', { class: 'rsvp-section-title', text: r.moreTitle }),
      carGroups.length ? cards.xeThue.el : null, cards.diKem.el, cards.donDau.el
    ]);
    // Ô bẫy máy tự điền form; người thật không thấy, không bấm tới được
    var trap = h('input', { class: 'rsvp-trap', type: 'text', name: 'web', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    var submit = h('button', { class: 'rsvp-submit-button', type: 'submit', text: r.submitText });
    var formError = h('p', { class: 'rsvp-form-error', role: 'alert' });
    var form = h('form', { class: 'rsvp-form', novalidate: true, autocomplete: 'off' }, [
      h('div', { class: 'rsvp-card rsvp-card-intro' }, [
        h('p', { class: 'rsvp-intro-text' }, lines(r.popupSubtitle)),
        gateNote(p, false),
        saved && saved.luc ? h('p', {
          class: 'rsvp-intro-saved',
          text: 'Bạn đã gửi xác nhận lúc ' + timeLabel(saved.luc) + '. Gửi lại sẽ thay câu trả lời cũ.'
        }) : null,
        h('p', { class: 'rsvp-intro-required' }, [h('span', { class: 'rsvp-required', text: '*' }), ' Câu bắt buộc'])
      ]),
      cards.ten.el, cards.nhom.el, cards.thamDu.el, more,
      trap, formError, submit,
      r.formUrl && !p.gate ? h('a', { class: 'rsvp-form-link', href: r.formUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Hoặc điền bằng Google Form' }) : null
    ]);

    function missing() {
      var out = [];
      if (!st.ten.trim()) out.push('ten');
      if (!st.nhom) out.push('nhom');
      if (!st.thamDu) out.push('thamDu');
      if (st.thamDu === 'co') {
        if (needsCar() && !st.xeThue) out.push('xeThue');
        if (st.diKem === '') out.push('diKem');
        if (!st.donDau) out.push('donDau');
      }
      return out;
    }

    function reveal(el, show) {
      if (el.hidden === !show) return;
      el.hidden = !show;
      if (show && !first) {
        el.classList.remove('rsvp-appear');
        void el.offsetWidth;
        el.classList.add('rsvp-appear');
      }
    }

    function update() {
      var carOpen = carAllowed();
      cards.xeThue.el.classList.toggle('is-locked', !carOpen);
      groups.xeThue.el.setAttribute('aria-disabled', carOpen ? 'false' : 'true');
      groups.xeThue.rows.forEach(function (o) { o.input.disabled = !carOpen; });
      carNote.textContent = carGroupText + (carOpen ? '' :
        ' ' + (st.nhom ? Q.xeThue.lockedNote || 'Bạn không cần trả lời câu này.' : Q.xeThue.pickGroupNote || 'Chọn Mối thân tình ở trên trước nhé.'));
      if (cards.xeThue.hint) setLines(cards.xeThue.hint, carHint(carOpen ? st.nhom : ''));
      Object.keys(groups).forEach(function (key) {
        groups[key].rows.forEach(function (o) {
          // Câu xe đang khoá thì không hiện lựa chọn cũ, chọn lại nhóm có xe thì lựa chọn quay lại
          var on = o.value === st[key] && (key !== 'xeThue' || carOpen);
          o.input.checked = on;
          if (o.mark.firstChild && o.row.classList.contains('active') === on) return;
          o.row.classList.toggle('active', on);
          o.mark.textContent = '';
          o.mark.appendChild(on ? icon('check20') : h('span', { class: 'rsvp-empty-circle' }));
        });
      });
      reveal(more, st.thamDu === 'co');
      var miss = missing();
      Object.keys(cards).forEach(function (key) {
        var bad = tried && miss.indexOf(key) >= 0;
        cards[key].el.classList.toggle('has-error', bad);
        cards[key].err.textContent = bad ? (key === 'ten' ? 'Bạn chưa ghi tên.' : 'Bạn chưa trả lời câu này.') : '';
      });
      submit.classList.toggle('ready', miss.length === 0);
      first = false;
      return miss;
    }

    function scrollToCard(key) {
      var box = p.inner;
      var top = box.scrollTop + cards[key].el.getBoundingClientRect().top - box.getBoundingClientRect().top - 16;
      if (typeof box.scrollTo === 'function') box.scrollTo({ top: top, behavior: 'smooth' });
      else box.scrollTop = top;
      if (key === 'ten') {
        try { tenInput.focus({ preventScroll: true }); } catch (e) { tenInput.focus(); }
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      tried = true;
      var miss = update();
      if (miss.length) { scrollToCard(miss[0]); return; }
      if (!r.endpoint) {
        formError.textContent = 'Không thể gửi xác nhận trong chế độ xem mẫu thiệp.';
        return;
      }
      var den = st.thamDu === 'co';
      var data = {
        ten: st.ten.replace(/\s+/g, ' ').trim(),
        nhom: st.nhom,
        thamDu: st.thamDu,
        xeThue: needsCar() ? st.xeThue : '',
        diKem: den ? st.diKem : '',
        donDau: den ? st.donDau : '',
        khachLink: guestName(),
        web: trap.value
      };
      var rec = {
        ten: data.ten, nhom: data.nhom, thamDu: data.thamDu, xeThue: data.xeThue,
        diKem: data.diKem, donDau: data.donDau, khach: data.khachLink, luc: Date.now()
      };
      sending = true;
      sendQuiet(data, {
        thanks: function (status) { if (popup === p) renderRsvpThanks(rec, status); },
        saved: function () { saveRsvp(rec); refreshRsvpSection(); },
        failed: function () {},
        retry: function () {
          renderRsvpForm(rec, saved, 'Chưa gửi được xác nhận, vui lòng bấm Gửi lại.' +
            (r.formUrl && !popup.gate ? ' Hoặc điền bằng Google Form ở dưới.' : ''));
        }
      });
    });

    p.body.textContent = '';
    p.body.appendChild(form);
    p.inner.scrollTop = 0;
    update();
    showSendError(p, formError, submit, errText);
  }

  // Sau khi gửi: lời cảm ơn, tóm tắt câu trả lời, nút sửa
  function renderRsvpThanks(rec, status) {
    var p = popup;
    var r = C.rsvp;
    var den = rec.thamDu === 'co';
    var soKem = parseInt(rec.diKem, 10) || 0;
    function coKhong(v) { return v === 'co' ? 'Có' : 'Không'; }
    var rows = [['Tên', rec.ten], ['Mối thân tình', rec.nhom], ['Đến dự', coKhong(rec.thamDu)]];
    if (den) {
      if (rec.xeThue) rows.push(['Đi xe thuê', coKhong(rec.xeThue)]);
      rows.push(['Người đi kèm', soKem ? 'Thêm ' + soKem + ' người' : 'Không']);
      rows.push(['Đi đón dâu', coKhong(rec.donDau)]);
    }
    renderSummary(p, {
      title: 'Đã gửi xác nhận tham dự!',
      desc: (den ? r.thanksYes : r.thanksNo).split('{ten}').join(rec.ten),
      rows: rows,
      note: 'Muốn đổi ý, bạn bấm Sửa câu trả lời rồi gửi lại nhé.',
      onEdit: function () { renderRsvpForm(rec, rec); },
      closeText: p.gate ? 'Xem thiệp' : null,
      status: status
    });
  }

  // Khung sau khi gửi: dấu tích, lời cảm ơn, bảng tóm tắt, nút Sửa câu trả lời và nút đóng
  function renderSummary(p, o) {
    if (p === popup) setLocked(false);
    p.body.textContent = '';
    add(p.body, [
      h('div', { class: 'rsvp-thanks' }, [
        h('div', { class: 'rsvp-status-icon' }, icon('check20')),
        h('p', { class: 'rsvp-thanks-title', text: o.title }),
        h('p', { class: 'rsvp-thanks-desc' }, lines(o.desc)),
        o.status || null
      ]),
      h('div', { class: 'rsvp-card rsvp-summary' }, o.rows.map(function (row) {
        return h('div', { class: 'rsvp-summary-row' }, [
          h('span', { class: 'rsvp-summary-label', text: row[0] }),
          h('span', { class: 'rsvp-summary-value', text: row[1] })
        ]);
      })),
      h('p', { class: 'rsvp-summary-note', text: o.note }),
      h('div', { class: 'rsvp-actions' }, [
        h('button', { class: 'rsvp-confirm-submit-button rsvp-button-light', type: 'button', text: 'Sửa câu trả lời', onclick: o.onEdit }),
        h('button', { class: 'rsvp-confirm-submit-button', type: 'button', text: o.closeText || 'Đóng', onclick: function () { closeRsvp(); } })
      ])
    ]);
    p.inner.scrollTop = 0;
  }

  /* ============================================================
     Bảng xác nhận một chạm
     - Link riêng có mã (?k=TAB3D): tên khách, mối thân tình, số người mời lấy từ tab Nhà trai / Nhà gái qua web app
       (tải trong lúc chạy màn mở đầu). Khách chỉ bấm Sẽ đến / Không đến được, rồi trả lời nhanh xe thuê
       (nếu nhóm được đi xe) và đón dâu (nếu bản thiệp có hỏi). Trả lời lưu ở bảng tính nên mở máy khác vẫn thấy.
     - Thiệp phụ huynh (rsvp.mode = 'phuHuynh'): khách gõ tên, chọn đến hay không và số người.
     Chưa trả lời thì bảng tự hiện ngay sau màn mở đầu.
     ============================================================ */
  var GUEST_CODE = guestCode();
  var GUEST_KEY = 'thiep-khach:' + GUEST_CODE.slice(-4);
  // state: none | loading | ok | missing (mã không có trong bảng tính) | error (lỗi mạng)
  var guest = { state: 'none', data: null, fresh: false, waiters: [] };
  var guestNameEl = null;
  var rsvpUi = null;
  var openingDoneAt = 0;
  var autoOpenDone = false;

  // Kiểu xác nhận của trang:
  //   khach     link riêng có mã: bảng một chạm
  //   phuHuynh  thiệp phụ huynh: gõ tên, chọn số người
  //   form      link chung: form đầy đủ (hoặc Google Form khi chưa có web app)
  //   none      không có phần xác nhận
  function rsvpMode() {
    var r = C.rsvp || {};
    if (r.mode === 'phuHuynh') return 'phuHuynh';
    if (r.mode === 'khach' && GUEST_CODE && r.endpoint && guest.state !== 'missing') return 'khach';
    return r.withoutCode === 'none' ? 'none' : 'form';
  }

  function readStore(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function writeStore(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* trình duyệt không cho lưu */ }
  }
  function dropStore(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* bỏ qua */ }
  }

  // Đọc JSON từ web app. Trình duyệt không cho đọc chéo trang thì thử lại kiểu JSONP.
  function getJson(url, ms) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () { finish(reject, new Error('Hết thời gian chờ web app')); }, ms || 15000);
      function finish(fn, v) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        fn(v);
      }
      fetch(url).then(function (res) { return res.json(); }).then(function (j) { finish(resolve, j); }, function () {
        jsonp(url).then(function (j) { finish(resolve, j); }, function (e) { finish(reject, e); });
      });
    });
  }

  function jsonp(url) {
    return new Promise(function (resolve, reject) {
      var name = '__thiepCb' + Date.now() + Math.floor(Math.random() * 1000);
      var tag = doc.createElement('script');
      function clean() {
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (tag.parentNode) tag.parentNode.removeChild(tag);
      }
      window[name] = function (j) { clean(); resolve(j); };
      tag.onerror = function () { clean(); reject(new Error('Không tải được web app')); };
      tag.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'callback=' + name;
      doc.head.appendChild(tag);
    });
  }

  function loadGuest() {
    if (guest.state === 'loading') return;
    guest.state = 'loading';
    var ep = C.rsvp.endpoint;
    getJson(ep + (ep.indexOf('?') >= 0 ? '&' : '?') + 'k=' + encodeURIComponent(GUEST_CODE), 15000).then(function (out) {
      if (out && out.ok && out.khach) {
        if (switchVersion(out.khach.ban)) return;
        var mine = guest.mine;
        if (mine && !(out.khach.traLoi && out.khach.traLoi.luc >= mine.luc)) out.khach.traLoi = mine;
        guest.data = out.khach;
        guest.state = 'ok';
        writeStore(GUEST_KEY, out.khach);
      } else if (out && out.khongThay) {
        guest.data = null;
        guest.state = 'missing';
        dropStore(GUEST_KEY);
      } else {
        guest.state = 'error';
      }
      guestChanged();
    }, function (err) {
      console.error(err);
      guest.state = 'error';
      guestChanged();
    });
  }

  function guestChanged() {
    guest.fresh = true;
    if (guestNameEl) guestNameEl.textContent = guest.data && guest.data.ten ? guest.data.ten : guestName() || C.invitation.defaultGuest;
    refreshRsvpSection();
    if (popup && popup.locked && rsvpMode() === 'khach' && guest.data && guest.data.traLoi) {
      guest.waiters = [];
      setLocked(false);
      closeRsvp();
    }
    var w = guest.waiters;
    guest.waiters = [];
    w.forEach(function (fn) { fn(); });
    maybeAutoOpen();
  }

  // Khách đã được chuyển sang buổi khác trong bảng tính sau khi gửi link: mở lại đúng bản thiệp (chỉ một lần)
  function switchVersion(ban) {
    var codes = C.guestCodes || {};
    if (!ban || GUEST_CODE.length !== 5 || GUEST_CODE.charAt(0) === ban || codes[ban] == null) return false;
    try {
      if (window.sessionStorage.getItem('thiep-doi-ban') === GUEST_CODE) return false;
      window.sessionStorage.setItem('thiep-doi-ban', GUEST_CODE);
      var q = new URLSearchParams(location.search);
      q.set('k', ban + GUEST_CODE.slice(1));
      location.replace(location.pathname + '?' + q.toString() + location.hash);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Kiểu xác nhận này có bắt buộc không (rsvp.required). Cần web app thì mới gửi được.
  function gateOn(mode) {
    var r = C.rsvp || {};
    return !!(r.required && r.required[mode] && r.endpoint && shown('rsvp'));
  }

  // Sau màn mở đầu: khách chưa trả lời thì tự mở bảng xác nhận.
  // Bắt buộc xác nhận (rsvp.required) thì bảng khoá, gửi xong mới xem tiếp thiệp được.
  function maybeAutoOpen() {
    if (autoOpenDone || !openingDoneAt) return;
    if (popup) { autoOpenDone = true; return; }
    var r = C.rsvp || {};
    var mode = rsvpMode();
    if (!shown('rsvp') || mode === 'none') { autoOpenDone = true; return; }
    var gate = gateOn(mode);
    if (!gate && (r.autoOpen === false || mode === 'form')) { autoOpenDone = true; return; }
    if (mode === 'form') {
      autoOpenDone = true;
      if (!loadRsvp()) openRsvp(true, true);
      return;
    }
    if (mode === 'phuHuynh') {
      autoOpenDone = true;
      if (!readStore(parentKey())) openRsvp(true, gate);
      return;
    }
    if (gate) {
      // Đã trả lời (theo bảng tính, hoặc lần trước trên máy này) thì thôi. Link sai, lỗi mạng thì không bắt.
      // Web app chưa trả lời thì bảng hiện "Đang mở thiệp của bạn..." và khoá luôn, để khách không cuộn xem trước.
      autoOpenDone = true;
      if (guest.data && guest.data.traLoi) return;
      if (guest.fresh && !guest.data) return;
      openRsvp(true, true);
      return;
    }
    if (!guest.fresh) return;                              // chờ web app trả lời, guestChanged gọi lại
    autoOpenDone = true;
    if (Date.now() - openingDoneAt > 15000) return;        // trả lời quá chậm: khách đang xem thiệp, không chen ngang
    if (guest.data && !guest.data.traLoi) openRsvp(true);
  }

  function parentKey() { return 'thiep-phu-huynh:' + (C.rsvp.buoi || ''); }

  // Thiệp phụ huynh: máy này đã trả lời thì hỏi lại bảng tính mỗi lần mở thiệp. Dòng của máy này đã bị xóa
  // trong bảng tính thì quên câu trả lời trên máy (phần Xác nhận tham dự trở lại như chưa trả lời);
  // dòng bị sửa tay thì hiện theo bảng tính. Mất mạng, hay web app bản cũ chưa biết câu hỏi này thì giữ nguyên.
  function checkParent() {
    var r = C.rsvp;
    var local = readStore(parentKey());
    if (!local || !r.endpoint) return;
    var seq = sendSeq || 0;
    var ep = r.endpoint;
    getJson(ep + (ep.indexOf('?') >= 0 ? '&' : '?') + 'ph=' + encodeURIComponent(deviceId()) +
      '&buoi=' + encodeURIComponent(r.buoi || ''), 15000).then(function (out) {
      if (!out || !out.ok || !('phuHuynh' in out)) return;
      if ((sendSeq || 0) !== seq) return;                  // khách vừa gửi câu trả lời mới trong lúc chờ
      var now = readStore(parentKey());
      if (!now || now.luc !== local.luc) return;
      var sv = out.phuHuynh;
      var rec = sv ? { ten: sv.ten || now.ten, thamDu: sv.thamDu, so: sv.so, luc: sv.luc || now.luc } : null;
      if (rec) writeStore(parentKey(), rec);
      else dropStore(parentKey());
      refreshRsvpSection();
      // Bảng đang mở và đang hiện câu trả lời cũ thì hiện lại theo bảng tính
      if (popup && !popup.closing && rsvpMode() === 'phuHuynh' && popup.body.querySelector('.rsvp-thanks')) {
        if (rec) renderParentThanks(rec, false);
        else renderParentForm(null);
      }
    }, function () { /* mất mạng: giữ câu trả lời trên máy */ });
  }

  // Mã ngẫu nhiên của máy: gửi lại từ cùng máy thì bảng tính thay dòng cũ, không đếm trùng
  function deviceId() {
    var id = readStore('thiep-may');
    if (!id) {
      id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      writeStore('thiep-may', id);
    }
    return id;
  }

  // Dòng trạng thái ở phần Xác nhận tham dự trên trang (trống nếu chưa trả lời)
  function answerStatus() {
    var r = C.rsvp;
    var mode = rsvpMode();
    if (mode === 'khach' && guest.data && guest.data.traLoi) {
      var S = r.screen || {};
      var soDen = guest.data.traLoi.soNguoi || guest.data.soNguoi;
      return guest.data.traLoi.thamDu === 'co'
        ? (S.statusYes || 'Bạn đã xác nhận sẽ đến{so}.').split('{so}').join(soDen > 1 ? ' (' + soDen + ' người)' : '')
        : S.statusNo || 'Bạn đã báo không đến được.';
    }
    if (mode === 'phuHuynh') {
      var P = r.parentScreen || {};
      var s = readStore(parentKey());
      if (s) {
        return s.thamDu === 'co'
          ? (P.statusYes || 'Quý khách đã xác nhận sẽ đến{so}.').split('{so}').join(' (' + s.so + ' người)')
          : P.statusNo || 'Quý khách đã báo không đến được.';
      }
    }
    return '';
  }

  function refreshRsvpSection() {
    if (!rsvpUi) return;
    var r = C.rsvp;
    rsvpUi.section.style.display = rsvpMode() === 'none' ? 'none' : '';
    var status = answerStatus();
    rsvpUi.desc.textContent = status || r.description;
    rsvpUi.label.textContent = status ? r.changeText || 'Xem hoặc đổi câu trả lời' : r.buttonText;
  }

  // "10:00 · Chủ nhật, 03.01.2027" và tên nơi tổ chức
  function eventLine() {
    return C.wedding.time + ' · ' + WEEKDAY[weekdayOf(wedding)] + ', ' + pad2(wedding.d) + '.' + pad2(wedding.m) + '.' + wedding.y +
      (C.location && C.location.name ? '\n' + C.location.name : '');
  }

  // Nhóm nút chọn một. kind: 'answer' (2 nút to cạnh nhau), 'option' (hàng dọc), 'chip' (lưới số người).
  // Bấm lại nút đang chọn vẫn được, nên mở lại để sửa không cần đổi gì cũng gửi được.
  function pickGroup(items, kind, onPick, labelId) {
    var box = h('div', {
      class: kind === 'answer' ? 'rsvp-answer' : kind === 'chip' ? 'rsvp-count' : 'rsvp-options',
      role: 'group', 'aria-labelledby': labelId || null
    });
    var btns = items.map(function (it) {
      var mark = kind === 'chip' ? null : h('span', { class: 'rsvp-option-mark' });
      var b = h('button', {
        type: 'button', 'aria-pressed': 'false',
        class: kind === 'answer' ? 'rsvp-answer-btn' : 'rsvp-option rsvp-option-btn' + (kind === 'chip' ? ' rsvp-chip' : '')
      }, [mark, h('span', { class: kind === 'answer' ? 'rsvp-answer-text' : 'rsvp-option-text', text: it.text })]);
      b.addEventListener('click', function () { onPick(it.value); });
      box.appendChild(b);
      return { el: b, mark: mark, value: it.value };
    });
    return {
      el: box,
      set: function (value) {
        btns.forEach(function (o) {
          var on = o.value === value;
          if (o.mark && o.mark.firstChild && o.el.classList.contains('active') === on) return;
          o.el.classList.toggle('active', on);
          o.el.setAttribute('aria-pressed', on ? 'true' : 'false');
          if (!o.mark) return;
          o.mark.textContent = '';
          o.mark.appendChild(on ? icon('check20') : h('span', { class: 'rsvp-empty-circle' }));
        });
      }
    };
  }

  // Mô tả xe: khách đã có nhóm chỉ thấy điểm đón của nhóm mình (rsvp.questions.xeThue.pickup)
  function carHint(nhom) {
    var X = C.rsvp.questions.xeThue;
    var diem = X.pickup && nhom ? X.pickup[nhom] : '';
    return diem && X.pickupHint ? X.pickupHint.split('{diem}').join(diem) : X.hint;
  }

  // Thay chữ trong một thẻ, giữ xuống dòng; chữ không đổi thì không đụng tới
  function setLines(el, text) {
    if (el.getAttribute('data-text') === text) return;
    el.setAttribute('data-text', text);
    while (el.firstChild) el.removeChild(el.firstChild);
    lines(text).forEach(function (n) { el.appendChild(typeof n === 'string' ? doc.createTextNode(n) : n); });
  }

  function qCard(key, title, hint, control, opts) {
    opts = opts || {};
    var err = h('p', { class: 'rsvp-card-error', 'aria-live': 'polite' });
    var el = h('div', { class: 'rsvp-card' }, [
      title ? h(opts.forId ? 'label' : 'p', { class: 'rsvp-card-title', id: 'rsvp-q-' + key, for: opts.forId || null, text: title }) : null,
      hint ? h('p', { class: opts.note ? 'rsvp-card-note' : 'rsvp-card-hint' }, lines(hint)) : null,
      control,
      err
    ]);
    return { el: el, err: err };
  }

  function revealBox(el, show, animate) {
    if (el.hidden === !show) return;
    el.hidden = !show;
    if (show && animate) {
      el.classList.remove('rsvp-appear');
      void el.offsetWidth;
      el.classList.add('rsvp-appear');
    }
  }

  function scrollToEl(p, el) {
    var box = p.inner;
    var top = box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 16;
    if (typeof box.scrollTo === 'function') box.scrollTo({ top: top, behavior: 'smooth' });
    else box.scrollTop = top;
  }

  function renderMessage(text, retry) {
    var p = popup;
    p.body.textContent = '';
    add(p.body, [
      h('p', { class: 'rsvp-loading' }, lines(text)),
      retry ? h('div', { class: 'rsvp-actions' }, [
        h('button', { class: 'rsvp-confirm-submit-button', type: 'button', text: 'Thử lại', onclick: retry })
      ]) : null
    ]);
  }

  // Link riêng: chưa tải xong thì báo đang tải, tải xong hiện bảng chọn hoặc câu trả lời đã gửi
  function showGuestScreen() {
    var S = C.rsvp.screen || {};
    // Bảng tự mở để bắt buộc xác nhận mà không tải được khách (link sai, lỗi mạng): đóng lặng lẽ, thiệp hiện như bình thường
    if (popup && popup.gate && (guest.state === 'missing' || (!guest.data && guest.state === 'error'))) {
      setLocked(false);
      closeRsvp();
      return;
    }
    if (guest.state === 'missing') {
      setLocked(false);
      renderMessage(S.notFound || 'Không tìm thấy thông tin khách mời của link này.', null);
      return;
    }
    if (!guest.data) {
      if (guest.state === 'error') {
        setLocked(false);
        renderMessage(S.loadError || 'Chưa tải được thông tin. Bạn kiểm tra mạng rồi thử lại nhé.', function () {
          guest.state = 'none';
          showGuestScreen();
        });
        return;
      }
      renderMessage(S.loading || 'Đang tải...', null);
      guest.waiters.push(function () { if (popup) showGuestScreen(); });
      loadGuest();
      return;
    }
    if (guest.data.traLoi) renderGuestThanks(guest.data.traLoi, false);
    else renderGuestForm(null);
  }

  // errText: lời báo khi lần gửi trước không thành công
  function renderGuestForm(start, errText) {
    var p = popup;
    var r = C.rsvp;
    var S = r.screen || {};
    var Q = r.questions;
    var g = guest.data;
    var quick = r.quick || {};
    var asks = { xe: !!(quick.xe && g.coXe), donDau: !!(quick.donDau && g.donDau) };
    var s = start || {};
    // Số người: chọn sẵn theo cột Số người mời (hoặc câu trả lời cũ), khách đổi được
    var soMoi = Math.max(1, parseInt(g.soNguoi, 10) || 1);
    var st = { thamDu: s.thamDu || '', so: String(s.soNguoi || soMoi), xe: s.xe || '', donDau: s.donDau || '' };
    var tried = false;
    var sending = false;
    var first = true;

    function pick(key) { return function (v) { st[key] = v; update(); }; }
    function yesNo(q) { return [{ value: 'co', text: q.yes }, { value: 'khong', text: q.no }]; }
    var counts = [];
    for (var i = 1; i <= Math.max(S.countMax || 6, soMoi, +st.so); i++) counts.push({ value: String(i), text: i + ' người' });
    var groups = {
      thamDu: pickGroup([{ value: 'co', text: S.yes || 'Sẽ đến' }, { value: 'khong', text: S.no || 'Không đến được' }], 'answer', pick('thamDu'), 'rsvp-q-thamDu'),
      so: pickGroup(counts, 'chip', pick('so'), 'rsvp-q-so'),
      xe: pickGroup(yesNo(Q.xeThue), 'option', pick('xe'), 'rsvp-q-xe'),
      donDau: pickGroup(yesNo(Q.donDau), 'option', pick('donDau'), 'rsvp-q-donDau')
    };
    var cards = {
      thamDu: qCard('thamDu', S.question || Q.thamDu.label, null, groups.thamDu.el),
      so: qCard('so', S.countLabel || 'Bạn đi mấy người?', S.countHint, groups.so.el),
      xe: qCard('xe', Q.xeThue.label, carHint(g.nhom), groups.xe.el, { note: true }),
      donDau: qCard('donDau', Q.donDau.label, Q.donDau.hint, groups.donDau.el, { note: true })
    };
    var more = h('div', { class: 'rsvp-more', hidden: true }, [
      h('p', { class: 'rsvp-section-title', text: r.moreTitle }),
      cards.so.el,
      asks.xe ? cards.xe.el : null,
      asks.donDau ? cards.donDau.el : null
    ]);
    var intro = h('div', { class: 'rsvp-card rsvp-card-intro rsvp-guest-intro' }, [
      h('p', { class: 'rsvp-guest-greeting', text: S.greeting || 'Thân mời' }),
      h('p', { class: 'rsvp-guest-name', text: g.ten || C.invitation.defaultGuest }),
      h('p', { class: 'rsvp-guest-event' }, lines(eventLine())),
      g.soNguoi > 1 ? h('p', { class: 'rsvp-guest-people', text: (S.people || 'Thiệp mời dành cho {so} người').split('{so}').join(g.soNguoi) }) : null,
      gateNote(p, false),
      S.intro ? h('p', { class: 'rsvp-intro-text', text: S.intro }) : null,
      s.luc ? h('p', { class: 'rsvp-intro-saved', text: 'Bạn đã gửi xác nhận lúc ' + timeLabel(s.luc) + '. Gửi lại sẽ thay câu trả lời cũ.' }) : null
    ]);
    var trap = h('input', { class: 'rsvp-trap', type: 'text', name: 'web', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    var submit = h('button', { class: 'rsvp-submit-button', type: 'button', text: S.submit || r.submitText });
    var formError = h('p', { class: 'rsvp-form-error', role: 'alert' });

    function missing() {
      var out = [];
      if (!st.thamDu) out.push('thamDu');
      if (st.thamDu === 'co') {
        if (!st.so) out.push('so');
        if (asks.xe && !st.xe) out.push('xe');
        if (asks.donDau && !st.donDau) out.push('donDau');
      }
      return out;
    }
    function update() {
      Object.keys(groups).forEach(function (k) { groups[k].set(st[k]); });
      revealBox(more, st.thamDu === 'co', !first);
      var miss = missing();
      Object.keys(cards).forEach(function (k) {
        var bad = tried && miss.indexOf(k) >= 0;
        cards[k].el.classList.toggle('has-error', bad);
        cards[k].err.textContent = bad ? 'Bạn chưa trả lời câu này.' : '';
      });
      submit.classList.toggle('ready', miss.length === 0);
      first = false;
      return miss;
    }

    submit.addEventListener('click', function () {
      if (sending) return;
      tried = true;
      var miss = update();
      if (miss.length) { scrollToEl(p, cards[miss[0]].el); return; }
      var den = st.thamDu === 'co';
      var data = {
        k: GUEST_CODE,
        thamDu: st.thamDu,
        soNguoi: den ? st.so : '',
        xeThue: den && asks.xe ? st.xe : '',
        donDau: den && asks.donDau ? st.donDau : '',
        web: trap.value
      };
      var prev = guest.data.traLoi || null;
      var rec = { thamDu: data.thamDu, soNguoi: den ? +data.soNguoi : '', xe: data.xeThue, donDau: data.donDau, luc: Date.now() };
      // guest.mine: câu trả lời vừa gửi ở lần mở trang này, để tên khách tải về muộn không đè mất
      function setAnswer(a) {
        guest.mine = a;
        if (guest.data) guest.data.traLoi = a;
        refreshRsvpSection();
      }
      sending = true;
      sendQuiet(data, {
        thanks: function (status) {
          setAnswer(rec);
          if (popup === p) renderGuestThanks(rec, true, status);
        },
        saved: function (out) {
          var got = out && out.traLoi ? out.traLoi : rec;
          if (den && !got.soNguoi) got.soNguoi = rec.soNguoi;
          setAnswer(got);
          if (guest.data) writeStore(GUEST_KEY, guest.data);
        },
        failed: function () {
          setAnswer(prev);
          guest.mine = null;
        },
        retry: function () {
          renderGuestForm({ thamDu: rec.thamDu, soNguoi: rec.soNguoi, xe: rec.xe, donDau: rec.donDau, luc: prev && prev.luc },
            'Chưa gửi được xác nhận, bạn bấm Gửi lại giúp nhé.');
        }
      });
    });

    p.body.textContent = '';
    add(p.body, h('div', { class: 'rsvp-form' }, [intro, cards.thamDu.el, more, trap, formError, submit]));
    p.inner.scrollTop = 0;
    update();
    showSendError(p, formError, submit, errText);
  }

  function renderGuestThanks(rec, justSent, status) {
    var r = C.rsvp;
    var g = guest.data;
    var den = rec.thamDu === 'co';
    function coKhong(v) { return v === 'co' ? 'Có' : 'Không'; }
    var rows = [['Đến dự', den ? 'Có' : 'Không']];
    if (den) {
      rows.push(['Số người', (rec.soNguoi || g.soNguoi) + ' người']);
      if (rec.xe) rows.push(['Đi xe thuê', coKhong(rec.xe)]);
      if (rec.donDau) rows.push(['Đi đón dâu', coKhong(rec.donDau)]);
    }
    renderSummary(popup, {
      title: justSent ? 'Đã gửi xác nhận!' : 'Bạn đã xác nhận' + (rec.luc ? ' lúc ' + timeLabel(rec.luc) : ''),
      desc: (den ? r.thanksYes : r.thanksNo).split('{ten}').join(g.ten || 'bạn'),
      rows: rows,
      note: 'Muốn đổi ý, bạn bấm Sửa câu trả lời rồi gửi lại nhé.',
      onEdit: function () { renderGuestForm(rec); },
      closeText: 'Xem thiệp',
      status: status
    });
  }

  // Thiệp phụ huynh: gõ tên, chọn đến hay không, chọn số người
  // errText: lời báo khi lần gửi trước không thành công
  function renderParentForm(start, errText) {
    var p = popup;
    var r = C.rsvp;
    var S = r.parentScreen || {};
    var s = start || {};
    var st = { ten: s.ten || '', thamDu: s.thamDu || '', so: s.so ? String(s.so) : '' };
    var tried = false;
    var sending = false;
    var first = true;

    var tenInput = h('input', {
      id: 'rsvp-ten', class: 'rsvp-input', type: 'text', maxlength: '60',
      autocomplete: 'name', enterkeyhint: 'done', placeholder: S.namePlaceholder || ''
    });
    tenInput.value = st.ten;
    tenInput.addEventListener('input', function () { st.ten = tenInput.value; update(); });
    tenInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tenInput.blur(); }
    });
    var counts = [];
    for (var i = 1; i <= Math.max(1, S.countMax || 6); i++) counts.push({ value: String(i), text: i + ' người' });
    var groups = {
      thamDu: pickGroup([{ value: 'co', text: S.yes || 'Sẽ đến' }, { value: 'khong', text: S.no || 'Không đến được' }], 'answer',
        function (v) { st.thamDu = v; update(); }, 'rsvp-q-thamDu'),
      so: pickGroup(counts, 'chip', function (v) { st.so = v; update(); }, 'rsvp-q-so')
    };
    var cards = {
      ten: qCard('ten', S.nameLabel || 'Tên Quý khách', S.nameHint, tenInput, { forId: 'rsvp-ten' }),
      thamDu: qCard('thamDu', S.question || 'Quý khách sẽ đến dự chứ?', null, groups.thamDu.el),
      so: qCard('so', S.countLabel || 'Đi mấy người?', S.countHint, groups.so.el)
    };
    var more = h('div', { class: 'rsvp-more', hidden: true }, cards.so.el);
    var intro = h('div', { class: 'rsvp-card rsvp-card-intro rsvp-guest-intro' }, [
      h('p', { class: 'rsvp-guest-greeting', text: S.greeting || 'Trân trọng kính mời' }),
      h('p', { class: 'rsvp-guest-name', text: groomName + ' & ' + brideName }),
      h('p', { class: 'rsvp-guest-event' }, lines(eventLine())),
      gateNote(p, true),
      S.intro ? h('p', { class: 'rsvp-intro-text', text: S.intro }) : null,
      s.luc ? h('p', { class: 'rsvp-intro-saved', text: 'Đã gửi xác nhận lúc ' + timeLabel(s.luc) + '. Gửi lại sẽ thay câu trả lời cũ.' }) : null
    ]);
    var trap = h('input', { class: 'rsvp-trap', type: 'text', name: 'web', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    var submit = h('button', { class: 'rsvp-submit-button', type: 'button', text: S.submit || r.submitText });
    var formError = h('p', { class: 'rsvp-form-error', role: 'alert' });

    function missing() {
      var out = [];
      if (!st.ten.trim()) out.push('ten');
      if (!st.thamDu) out.push('thamDu');
      if (st.thamDu === 'co' && !st.so) out.push('so');
      return out;
    }
    function update() {
      groups.thamDu.set(st.thamDu);
      groups.so.set(st.so);
      revealBox(more, st.thamDu === 'co', !first);
      var miss = missing();
      Object.keys(cards).forEach(function (k) {
        var bad = tried && miss.indexOf(k) >= 0;
        cards[k].el.classList.toggle('has-error', bad);
        cards[k].err.textContent = bad ? (k === 'ten' ? S.nameMissing || 'Quý khách chưa ghi tên.' : S.missing || 'Quý khách chưa trả lời câu này.') : '';
      });
      submit.classList.toggle('ready', miss.length === 0);
      first = false;
      return miss;
    }

    submit.addEventListener('click', function () {
      if (sending) return;
      tried = true;
      var miss = update();
      if (miss.length) {
        scrollToEl(p, cards[miss[0]].el);
        if (miss[0] === 'ten') {
          try { tenInput.focus({ preventScroll: true }); } catch (e) { tenInput.focus(); }
        }
        return;
      }
      if (!r.endpoint) {
        formError.textContent = 'Không thể gửi xác nhận trong chế độ xem mẫu thiệp.';
        return;
      }
      var den = st.thamDu === 'co';
      var data = {
        loai: 'phuHuynh', buoi: r.buoi || '', id: deviceId(),
        ten: st.ten.replace(/\s+/g, ' ').trim(), thamDu: st.thamDu, soNguoi: den ? st.so : '', web: trap.value
      };
      var prevLuc = s.luc;
      var rec = { ten: data.ten, thamDu: data.thamDu, so: den ? +st.so : 0, luc: Date.now() };
      sending = true;
      sendQuiet(data, {
        thanks: function (status) { if (popup === p) renderParentThanks(rec, true, status); },
        saved: function () { writeStore(parentKey(), rec); refreshRsvpSection(); },
        failed: function () {},
        retry: function () {
          renderParentForm({ ten: rec.ten, thamDu: rec.thamDu, so: rec.so, luc: prevLuc },
            'Chưa gửi được xác nhận, Quý khách vui lòng bấm Gửi lại.');
        }
      });
    });

    p.body.textContent = '';
    add(p.body, h('div', { class: 'rsvp-form' }, [intro, cards.ten.el, cards.thamDu.el, more, trap, formError, submit]));
    p.inner.scrollTop = 0;
    update();
    showSendError(p, formError, submit, errText);
  }

  function renderParentThanks(rec, justSent, status) {
    var S = C.rsvp.parentScreen || {};
    var den = rec.thamDu === 'co';
    var rows = [['Tên', rec.ten], ['Đến dự', den ? 'Có' : 'Không']];
    if (den) rows.push(['Số người', rec.so + ' người']);
    renderSummary(popup, {
      title: justSent ? 'Đã gửi xác nhận!' : 'Quý khách đã xác nhận' + (rec.luc ? ' lúc ' + timeLabel(rec.luc) : ''),
      desc: (den ? S.thanksYes || 'Trân trọng cảm ơn {ten}!' : S.thanksNo || 'Trân trọng cảm ơn {ten}.').split('{ten}').join(rec.ten),
      rows: rows,
      note: S.editNote || 'Muốn đổi ý, Quý khách bấm Sửa câu trả lời rồi gửi lại.',
      onEdit: function () { renderParentForm(rec); },
      closeText: 'Xem thiệp',
      status: status
    });
  }

  // Link riêng: tải tên khách ngay khi mở trang (trong lúc chạy màn mở đầu). Lần trước đã tải thì hiện tên ngay.
  if (rsvpMode() === 'khach') {
    guest.data = readStore(GUEST_KEY);
    loadGuest();
  } else if (rsvpMode() === 'phuHuynh') {
    checkParent();
  }

  // Gửi ngầm cho nhanh: web app cần vài giây mới trả lời, nên bấm Gửi là hiện ngay màn cảm ơn kèm dòng
  // "Đang lưu câu trả lời...", gửi xong đổi thành "Đã lưu câu trả lời". Gửi lỗi thì trả lại như trước khi gửi
  // và mở lại bảng hỏi (kể cả khi khách đã đóng bảng đi xem thiệp) với các lựa chọn vừa bấm để khách gửi lại.
  // o.thanks(status): vẽ màn cảm ơn, status là dòng trạng thái để đặt vào màn đó. o.saved(out): web app đã ghi.
  // o.failed(): trả lại như trước khi gửi. o.retry(): vẽ lại bảng hỏi kèm lời báo lỗi.
  // Khách gửi lại khi lần trước chưa xong: chỉ lần gửi mới nhất được cập nhật màn hình.
  var sendSeq = 0;
  function sendQuiet(data, o) {
    var seq = ++sendSeq;
    var text = h('span', { text: 'Đang lưu câu trả lời...' });
    var status = h('p', { class: 'rsvp-save-status', role: 'status' }, [h('span', { class: 'rsvp-save-dot', 'aria-hidden': 'true' }), text]);
    o.thanks(status);
    return sendRsvp(C.rsvp.endpoint, data).then(function (out) {
      if (seq !== sendSeq) return;
      o.saved(out);
      status.classList.add('is-saved');
      text.textContent = 'Đã lưu câu trả lời';
    }, function (err) {
      console.error(err);
      if (seq !== sendSeq) return;
      o.failed();
      (function reopen() {
        if (seq !== sendSeq) return;
        if (popup && popup.closing) { setTimeout(reopen, 500); return; }
        if (!popup) openRsvp(false, false);
        if (popup) o.retry();
      })();
    });
  }

  // Bảng hỏi vẽ lại sau lần gửi lỗi: hiện lời báo ngay trên nút Gửi và cuộn tới đó
  function showSendError(p, formError, submit, errText) {
    if (!errText) return;
    formError.textContent = errText;
    setTimeout(function () { if (submit.isConnected) scrollToEl(p, formError); }, 60);
  }

  // Gửi JSON dưới dạng text/plain để trình duyệt không phải hỏi trước (preflight): hợp với Google Apps Script.
  // Web app trả về {"ok": true}. Nếu trình duyệt không cho đọc phản hồi (chặn đọc chéo trang),
  // gửi lại một lần kiểu no-cors. Bảng tính chỉ tính câu trả lời mới nhất nên lỡ gửi trùng cũng không sao.
  function sendRsvp(url, data) {
    var body = JSON.stringify(data);
    var headers = { 'Content-Type': 'text/plain;charset=utf-8' };
    return fetch(url, { method: 'POST', headers: headers, body: body }).then(function (res) {
      return res.text().then(function (text) {
        var out = null;
        try { out = JSON.parse(text); } catch (e) { /* không phải JSON */ }
        if (out && out.ok) return out;
        throw new Error(out && out.loi ? out.loi : 'Web app trả về mã ' + res.status);
      });
    }, function () {
      return fetch(url, { method: 'POST', mode: 'no-cors', headers: headers, body: body });
    });
  }

  /* ============================================================
     Hiện dần khi cuộn tới
     ============================================================ */
  function setupReveal() {
    var items = [].slice.call(root.querySelectorAll('.mc-reveal'));
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('mc-reveal-done'); });
      return;
    }
    items.forEach(function (el) { el.classList.add('mc-reveal-armed'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('mc-reveal-visible');
        setTimeout(function () {
          el.classList.remove('mc-reveal-armed', 'mc-reveal-visible');
          el.classList.add('mc-reveal-done');
        }, 750);
      });
    }, { root: sv, rootMargin: '0px 0px -12% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ============================================================
     Tự cuộn
     ============================================================ */
  var autoScroll = (function () {
    var cfg = C.autoScroll || {};
    var speed = (cfg.speed || 60) / 1000; // px mỗi ms
    var playIcon = doc.getElementById('auto-scroll-play');
    var state = 'idle'; // idle (đang mở đầu) | pending (chờ) | running | stopped
    var timer = 0;
    var raf = 0;
    var last = 0;
    var carry = 0;
    var touchStoppedAt = 0;

    function setState(s) {
      state = s;
      sv.setAttribute('data-auto-scrolling', s === 'running' ? 'true' : 'false');
      if (playIcon) playIcon.hidden = s !== 'stopped';
    }
    function atBottom() { return sv.scrollTop + sv.clientHeight >= sv.scrollHeight - 1; }
    function frame(t) {
      if (state !== 'running') return;
      var dt = last ? Math.min(t - last, 100) : 16;
      last = t;
      carry += dt * speed;
      if (carry >= 1) {
        var step = Math.floor(carry);
        carry -= step;
        sv.scrollTop += step;
      }
      if (atBottom()) { stop(); return; }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      clearTimeout(timer);
      if (popup) return;
      if (atBottom()) { stop(); return; }
      setState('running');
      last = 0;
      carry = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (state === 'idle') return;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      setState('stopped');
    }
    function schedule() {
      if (cfg.enabled === false) { setState('stopped'); return; }
      setState('pending');
      timer = setTimeout(start, cfg.delay == null ? 2000 : cfg.delay);
    }
    function isInteractive(el) {
      for (var n = el; n && n !== sv && n.nodeType === 1; n = n.parentElement) {
        if (n.matches('a, button, input, textarea, select, label, iframe, summary, [role="button"], [contenteditable]')) return true;
        if (getComputedStyle(n).cursor === 'pointer') return true;
      }
      return false;
    }

    // Chỉ dừng khi đang cuộn. Như bản gốc: lăn chuột hay chạm trong 2 giây chờ không huỷ lần tự cuộn sắp tới.
    sv.addEventListener('wheel', function () { if (state === 'running') stop(); }, { passive: true });
    sv.addEventListener('touchstart', function () {
      if (state === 'running') { stop(); touchStoppedAt = Date.now(); }
    }, { passive: true });
    sv.addEventListener('touchmove', function () { if (state === 'running') stop(); }, { passive: true });

    // Bấm vùng trống = bật/tắt (không tính khi đang bôi chọn chữ hoặc bấm vào thứ bấm được)
    sv.addEventListener('click', function (e) {
      if (state === 'idle') return;
      if (playIcon && (e.target === playIcon)) return;
      if (Date.now() - touchStoppedAt < 800) { touchStoppedAt = 0; return; }
      if (isInteractive(e.target)) return;
      if (window.getSelection && String(window.getSelection())) return;
      if (state === 'running') stop();
      else start();
    });

    if (playIcon) {
      playIcon.addEventListener('click', function (e) {
        e.stopPropagation();
        start();
      });
    }

    setState('idle');
    return { schedule: schedule, start: start, stop: stop };
  })();

  /* ============================================================
     Nhạc nền
     ============================================================ */
  var music = (function () {
    var m = C.music || {};
    // Danh sách bài (music.tracks), phát lần lượt; cấu hình cũ chỉ có music.src thì là một bài
    var tracks = (m.tracks && m.tracks.length ? m.tracks : m.src ? [{ src: m.src, start: m.start, end: m.end }] : [])
      .map(function (t) { return typeof t === 'string' ? { src: t } : t; })
      .filter(function (t) { return t && t.src; });
    var box = phone.querySelector('.mc-bgm');
    if (!tracks.length) {
      if (box) box.parentNode.removeChild(box);
      return { enabled: false, autoplay: function () {}, start: function () {} };
    }
    var button = box.querySelector('.sound');
    var bars = [].slice.call(button.querySelectorAll('span'));
    // Một thẻ audio cho mọi bài: iPhone chỉ cho phát tiếp không cần chạm khi vẫn là thẻ đã được chạm mở
    var audio = new Audio();
    audio.preload = 'auto';
    var idx = 0;
    var from = 0;
    var to = 0;
    var started = false;
    var failed = 0;
    var userPaused = false;
    var waiting = false;

    function load(i) {
      idx = i;
      from = +tracks[i].start || 0;
      to = +tracks[i].end || 0;
      audio.src = tracks[i].src;
    }
    load(0);

    // Hết bài (hoặc tới giây end): sang bài sau, hết danh sách thì quay lại bài đầu
    function next() {
      if (tracks.length > 1) load((idx + 1) % tracks.length);
      else audio.currentTime = from;
      play().catch(function () {});
    }

    function setBars(playing) {
      bars.forEach(function (b) { b.classList.toggle('paused', !playing); });
    }
    setBars(false);
    audio.addEventListener('playing', function () { started = true; failed = 0; setBars(true); });
    audio.addEventListener('pause', function () { setBars(false); });
    audio.addEventListener('loadedmetadata', function () {
      if (from && audio.currentTime < from) {
        try { audio.currentTime = from; } catch (e) { /* bỏ qua */ }
      }
    });
    audio.addEventListener('timeupdate', function () {
      if (to > from && audio.currentTime >= to) next();
    });
    audio.addEventListener('ended', next);
    // Bài không tải được (thiếu file, mạng chập chờn): bỏ qua sang bài sau; cả danh sách lỗi thì thôi
    audio.addEventListener('error', function () {
      if (++failed >= tracks.length) return;
      load((idx + 1) % tracks.length);
      if (started && !userPaused) play().catch(function () {});
    });

    function play() {
      if (from && audio.currentTime < from) {
        try { audio.currentTime = from; } catch (e) { /* chưa tải xong metadata */ }
      }
      var p = audio.play();
      return p && p.then ? p : Promise.resolve();
    }

    button.addEventListener('click', function () {
      if (!audio.paused) {
        userPaused = true;
        audio.pause();
      } else {
        userPaused = false;
        play().then(stopWaiting, function (e) { console.error(e); });
      }
    });

    // Trình duyệt chặn tự phát: phát ở lần chạm, nhấn chuột hoặc nhấn phím đầu tiên
    var GESTURES = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'];
    function onGesture(e) {
      if (box.contains(e.target)) return;
      if (userPaused || !audio.paused) { stopWaiting(); return; }
      play().then(stopWaiting, function () {});
    }
    function startWaiting() {
      if (waiting) return;
      waiting = true;
      GESTURES.forEach(function (ev) { doc.addEventListener(ev, onGesture, true); });
    }
    function stopWaiting() {
      if (!waiting) return;
      waiting = false;
      GESTURES.forEach(function (ev) { doc.removeEventListener(ev, onGesture, true); });
    }

    if (m.autoplay) startWaiting();

    return {
      enabled: true,
      auto: !!m.autoplay,
      autoplay: function () {
        if (!m.autoplay || userPaused || !audio.paused) return;
        play().then(stopWaiting, startWaiting);
      },
      // Thử phát (màn mở đầu dùng để biết trình duyệt có cho tự phát không): thành công thì resolve, bị chặn thì reject
      tryPlay: function () {
        if (userPaused || !audio.paused) return Promise.resolve();
        return play().then(stopWaiting);
      },
      // Gọi trong lúc khách chạm (màn "Chạm để mở thiệp")
      start: function () {
        if (userPaused || !audio.paused) return;
        play().then(stopWaiting, function () {});
      }
    };
  })();

  /* ============================================================
     Màn mở đầu điện ảnh
     ============================================================ */
  function runOpening(onDone) {
    var o = C.opening;
    if (!o || !o.enabled) { onDone(); return; }

    var skip = h('button', { class: 'mc-opening-skip-btn', type: 'button' }, [h('span', { text: 'SKIP' }), icon('skipArrow')]);
    var img1 = h('img', { class: 'img01', src: o.image1, alt: '' });
    var img2 = h('img', { class: 'img02', src: o.image2, alt: '' });
    var textBox = h('div', { class: 'opening-text' });
    // Điện thoại chặn phát nhạc khi khách chưa chạm màn hình: dừng ở ảnh đầu, chạm một lần thì nhạc và hoạt hình cùng chạy
    var waitTap = o.tapToOpen !== false && music.enabled && music.auto;
    var tapBox = waitTap ? h('div', { class: 'opening-tap', 'aria-hidden': 'true' }, [
      h('span', { class: 'tap-ring' }, icon('musicNote')),
      h('span', { class: 'tap-text', text: o.tapText || 'Chạm để mở thiệp' })
    ]) : null;
    var overlay = h('div', { class: 'mc-opening-v2 overlay-color-purple' }, [
      skip,
      h('div', { class: 'opening-bg' },
        h('div', { class: 'bg-div' }, [h('div', { class: 'overlay-div' }), img2, img1])),
      textBox,
      tapBox
    ]);
    // Đang chờ chạm: ẩn chữ động của mở đầu để không đè dòng "Chạm để mở thiệp"
    if (waitTap) overlay.classList.add('cho-mo');
    preview.insertBefore(overlay, preview.firstChild);

    var anim = null;
    if (window.lottie && window.THIEP_OPENING_TEXT) {
      try {
        anim = window.lottie.loadAnimation({
          container: textBox,
          renderer: 'svg',
          loop: false,
          autoplay: false,
          animationData: window.THIEP_OPENING_TEXT,
          rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
        });
      } catch (e) {
        console.error(e);
      }
    }

    var started = false;
    var finished = false;
    var endTimer = 0;

    function begin() {
      if (started || finished) return;
      started = true;
      overlay.classList.remove('cho-cham', 'cho-mo');
      overlay.classList.add('keys');
      if (anim) anim.play();
      endTimer = setTimeout(finish, 5300); // hoạt hình dài 5s, gỡ lớp mở đầu ở khoảng 5,3s
    }
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(endTimer);
      if (anim) anim.destroy();
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      onDone();
    }

    // Chờ 2 ảnh tải xong mới chạy (tối đa 4 giây)
    function loaded(img) {
      return new Promise(function (resolve) {
        if (img.complete) { resolve(); return; }
        img.addEventListener('load', resolve);
        img.addEventListener('error', resolve);
      });
    }
    var ready = false;
    function onReady() {
      if (ready || started || finished) return;
      ready = true;
      if (!waitTap) { begin(); return; }
      // Trình duyệt cho tự phát nhạc thì chạy luôn; bị chặn (hoặc nhạc tải lâu) thì hiện "Chạm để mở thiệp"
      var hintTimer = setTimeout(showTap, 1200);
      music.tryPlay().then(function () { clearTimeout(hintTimer); begin(); }, function () { clearTimeout(hintTimer); showTap(); });
    }
    function showTap() {
      if (!started && !finished) overlay.classList.add('cho-cham');
    }
    Promise.all([loaded(img1), loaded(img2)]).then(onReady);
    setTimeout(onReady, 4000);
    skip.addEventListener('click', finish);
    if (waitTap) {
      overlay.addEventListener('click', function (e) {
        if (skip.contains(e.target)) return;
        music.start();
        begin();
      });
    }
  }

  /* ============================================================
     Dựng trang
     ============================================================ */
  function build() {
    add(root, [
      buildMain(),
      buildIntro(),
      buildCeremony(),
      buildFamilies(),
      shown('story') ? buildStory() : null,
      shown('schedule') ? buildSchedule() : null,
      buildCalendar(),
      shown('rsvp') && rsvpMode() !== 'none' ? buildRsvp() : null,
      buildLocation(),
      shown('gallery') ? buildGallery() : null,
      shown('banner') ? buildBanner() : null,
      shown('gift') ? buildGift() : null,
      // Bản gốc có sẵn 4 vị trí ảnh giữa trang để trống
      revealSection('section-middle-photo-2'),
      revealSection('section-middle-photo-3'),
      revealSection('section-middle-photo-4'),
      revealSection('section-middle-photo-5'),
      buildEnding()
    ]);
    if (giftSlider) giftSlider.refresh();

    var built = phone.querySelector('.mc-built-with');
    if (built) {
      if (C.builtWith && C.builtWith.show) {
        built.querySelector('span').textContent = C.builtWith.text;
        var link = built.querySelector('a');
        link.textContent = C.builtWith.linkText;
        link.href = C.builtWith.href;
        built.hidden = false;
      } else {
        built.parentNode.removeChild(built);
      }
    }

    setupReveal();
    startCountdownTimer();
    runOpening(function () {
      autoScroll.schedule();
      music.autoplay();
      openingDoneAt = Date.now();
      maybeAutoOpen();
    });
  }

  build();
})();
