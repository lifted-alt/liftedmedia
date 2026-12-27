document.addEventListener('DOMContentLoaded', () => {
  const intro = document.getElementById('intro-screen');
  const hero = document.getElementById('hero');
  const root = document.documentElement;
  const introWrap = document.querySelector('#intro-screen .logo-wrap');
  const introLogo = document.querySelector('#intro-screen .logo-wrap img');

  const applyLogoMask = () => {
    const src = introLogo?.currentSrc || introLogo?.getAttribute('src') || 'assets/logo.png';
    if (introWrap) {
      introWrap.style.setProperty('--logo-src', `url("${src}")`);
    }
  };
  applyLogoMask();
  introLogo?.addEventListener('load', applyLogoMask);

  // הדלקת זוהר התכלת על הלוגו לפני שהמסך עולה
  setTimeout(() => {
    intro?.classList.add('cyan-active');
  }, 2600);

  // סגירת מסך הפתיחה
  setTimeout(() => {
    intro?.classList.add('hide');
    document.body.classList.add('loaded');
    setTimeout(() => {
      intro?.remove();
      document.body.style.overflow = '';
    }, 1200);
  }, 5200);

  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.prepend(bar);

  // מסלול צבעים יוקרתי בגלילה: פחם/לילה עמוק עם מעברים עדינים
  // כל שלב: [עליון, אמצע, תחתון]
  const stops = [
    [[11, 14, 24], [18, 24, 42], [8, 10, 18]],
    [[14, 18, 32], [24, 30, 52], [9, 12, 22]],
    [[18, 16, 34], [30, 26, 54], [10, 10, 22]],
    [[12, 20, 34], [20, 32, 52], [8, 14, 24]],
    [[11, 14, 24], [18, 24, 42], [8, 10, 18]]
  ];

  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const ease = (t) => t * t * (3 - 2 * t);
  const rgb = (c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;

  const update = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    bar.style.width = `${p * 100}%`;

    const pos = p * (stops.length - 1);
    const i = Math.min(Math.floor(pos), stops.length - 2);
    const t = ease(pos - i);
    ['--bg-a', '--bg-b', '--bg-c'].forEach((name, k) =>
      root.style.setProperty(name, rgb(mix(stops[i][k], stops[i + 1][k], t))));
    root.style.setProperty('--glow-x', `${25 + p * 50}%`);
    root.style.setProperty('--glow-y', `${18 + p * 55}%`);

    // טשטוש עדין של ה-Hero רק כשיוצאים ממנו
    if (hero) {
      const bp = Math.min(Math.max((y - 260) / 520, 0), 1);
      hero.style.filter = bp ? `blur(${bp * 8}px)` : 'none';
      hero.style.opacity = 1 - bp * 0.7;
      hero.style.transform = `translateY(${bp * 40}px) scale(${1 - bp * 0.04})`;
    }
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  // כניסה חלקה של הסקשנים
  const items = document.querySelectorAll('.services, .section');
  items.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));

  // תיק עבודות: ניגון שקט במעבר עכבר, ולחיצה פותחת מסך צפייה
  const box = document.getElementById('lightbox');
  const boxVideo = box.querySelector('video');
  document.querySelectorAll('.video-card').forEach((card) => {
    const v = card.querySelector('video');
    card.addEventListener('mouseenter', () => v.play().catch(() => {}));
    card.addEventListener('mouseleave', () => { v.pause(); v.currentTime = 0; });
    card.addEventListener('click', () => {
boxVideo.pause();
boxVideo.muted = true;
boxVideo.src = card.dataset.src;
boxVideo.load();
box.showModal();
boxVideo.play().catch(() => {});
    });
  });
  const closeBox = () => { boxVideo.pause(); boxVideo.removeAttribute('src'); box.close(); };
  box.querySelector('.close').addEventListener('click', closeBox);
  box.addEventListener('click', (e) => { if (e.target === box) closeBox(); });
  box.addEventListener('close', () => boxVideo.pause());

  // נקודות ניווט בין המסכים
  const screens = [...document.querySelectorAll('#hero, .services, #portfolio, #pricing, #contact, #more')];
  const dots = document.createElement('nav');
  dots.className = 'dots';
  screens.forEach((s, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `מסך ${i + 1}`);
    b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth' }));
    dots.appendChild(b);
  });
  document.body.appendChild(dots);
  const dotEls = dots.querySelectorAll('button');
  const so = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const i = screens.indexOf(e.target);
        dotEls.forEach((d, k) => d.classList.toggle('active', k === i));
      }
    });
  }, { threshold: 0.55 });
  screens.forEach((s) => so.observe(s));
});

document.addEventListener('DOMContentLoaded', () => {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.id = 'bg-marks';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  // קשתות עדינות שמסתובבות
  const arcs = [
    { xRatio: 0.18, yRatio: 0.28, radius: 130, arcLength: Math.PI * 0.65, lineWidth: 1.5, speed: 0.002, scrollFactor: 0.0014, alpha: 0.14 },
    { xRatio: 0.82, yRatio: 0.35, radius: 185, arcLength: Math.PI * 0.5,  lineWidth: 1.25, speed: -0.0015, scrollFactor: -0.0011, alpha: 0.12 },
    { xRatio: 0.32, yRatio: 0.72, radius: 220, arcLength: Math.PI * 0.4,  lineWidth: 1.25, speed: 0.0012, scrollFactor: 0.001, alpha: 0.1 },
    { xRatio: 0.75, yRatio: 0.76, radius: 115, arcLength: Math.PI * 0.75, lineWidth: 1.5, speed: -0.0024, scrollFactor: 0.0016, alpha: 0.14 }
  ];

  // חלקיקי אור מרחפים בעומקים שונים
  const motes = Array.from({ length: 22 }, (_, idx) => ({
    xRatio: ((idx * 37) % 100) / 100,
    yRatio: ((idx * 53) % 100) / 100,
    radius: 1.2 + (idx % 3) * 0.8,
    driftX: ((idx % 2 === 0 ? 1 : -1)) * (0.08 + (idx % 4) * 0.04),
    driftY: -0.06 - (idx % 3) * 0.04,
    parallax: 0.08 + (idx % 4) * 0.06,
    phase: idx * 0.7,
    alpha: 0.12 + (idx % 4) * 0.06
  }));

  let tick = 0;
  let targetScroll = window.scrollY || 0;
  let smoothScroll = targetScroll;

  window.addEventListener('scroll', () => {
    targetScroll = window.scrollY || 0;
  }, { passive: true });

  const render = () => {
    smoothScroll += (targetScroll - smoothScroll) * 0.08;
    tick += 1;

    ctx.clearRect(0, 0, width, height);

    // ציור חלקיקי אור רכים
    for (const m of motes) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.025 + m.phase);
      let px = ((m.xRatio * width + tick * m.driftX) % width + width) % width;
      let py = ((m.yRatio * height + tick * m.driftY - smoothScroll * m.parallax) % height + height) % height;

      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, m.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 242, 255, ${m.alpha * pulse})`;
      ctx.fill();
      ctx.restore();
    }

    // ציור קשתות עדינות
    for (const arc of arcs) {
      const cx = width * arc.xRatio;
      const cy = height * arc.yRatio;
      const startAngle = tick * arc.speed + smoothScroll * arc.scrollFactor;
      const endAngle = startAngle + arc.arcLength;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, arc.radius, startAngle, endAngle);
      ctx.strokeStyle = `rgba(225, 235, 255, ${arc.alpha})`;
      ctx.lineWidth = arc.lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame(render);
  };

  render();
});
window.addEventListener("DOMContentLoaded", () => {
  const logo = document.querySelector(".logo-white-to-cyan");
  const stars = document.querySelectorAll(".star"); // שנה ל-.shooting-star-orbit או לכל class אחר שיש לכוכב ב-HTML

  if (logo) {
    requestAnimationFrame(() => {
      setTimeout(() => {
        logo.classList.add("is-cyan");

        if (stars.length > 0) {
          setTimeout(() => {
            stars.forEach((star) => star.classList.add("fly"));
          }, 2000);
        }
      }, 200);
    });
  }
});
window.addEventListener("DOMContentLoaded", () => {
  const spinningStar = document.querySelector(".spinning-star");

  if (spinningStar) {
    setTimeout(() => {
      spinningStar.classList.add("is-spinning");
    }, 300);

    setTimeout(() => {
      spinningStar.classList.add("fly");
    }, 2300);
  }
});
document.addEventListener('DOMContentLoaded', () => {
  const messagesEl = document.getElementById('chat-messages');
  const formEl = document.getElementById('chat-form');
  const inputEl = document.getElementById('chat-input');
  const rangeEl = document.getElementById('chat-range');
  const waEl = document.getElementById('chat-wa');

  if (!messagesEl || !formEl || !inputEl || !rangeEl || !waEl) return;

  const waPhone = '972507507507';
  const fmt = (n) => `₪${Math.round(n).toLocaleString('he-IL')}`;

  const services = {
    reels: { name: 'רילס / טיקטוק', min: 150, max: 250, pack: false },
    ytShort: { name: 'סרטון יוטיוב קצר / וולוג', min: 250, max: 400, pack: false },
    ytLong: { name: 'סרטון יוטיוב ארוך', min: 450, max: 750, pack: false },
    pack8: { name: 'חבילה חודשית — 8 סרטונים', min: 1100, max: 1800, pack: true },
    pack12: { name: 'חבילה חודשית — 12 סרטונים', min: 1500, max: 2500, pack: true }
  };

  const addonsCatalog = [
    {
      key: 'captions',
      label: 'כתוביות והוק פתיחה',
      min: 50,
      max: 100,
      words: ['כתוביות', 'הוק', 'פתיחה', 'כיתובים']
    },
    {
      key: 'fast',
      label: 'אספקה מהירה',
      min: 80,
      max: 150,
      words: ['מהיר', 'מהירה', 'דחוף', 'ביומיים', 'ביום']
    },
    {
      key: 'variants',
      label: 'גרסאות נוספות',
      min: 60,
      max: 120,
      words: ['גרסאות', 'גרסה', 'התאמה', 'אופציות']
    }
  ];

  const state = {
    serviceKey: null,
    qty: null,
    addons: new Set(),
    turns: 0,
    priceShown: false,
    lastTopic: null,
    transcript: []
  };

  const appendMsg = (text, sender) => {
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    state.transcript.push(`${sender === 'bot' ? 'עוזר' : 'לקוח'}: ${text}`);
  };

  const extractQty = (text) => {
    const numMatch = text.match(/\b([1-9]|[12]\d|30)\b/);
    if (numMatch) return Number(numMatch[1]);

    const wordMap = {
      שניים: 2,
      שתיים: 2,
      שלושה: 3,
      ארבעה: 4,
      חמישה: 5,
      שישה: 6,
      שבעה: 7,
      שמונה: 8,
      עשרה: 10,
      עשר: 10
    };
    for (const [word, count] of Object.entries(wordMap)) {
      if (new RegExp(`\\b${word}\\b`).test(text)) return count;
    }
    return null;
  };

  const detectService = (text) => {
    if (/\b12\b/.test(text) && /חבילה|חודש|סרטון|סרטונים/.test(text)) {
      return 'pack12';
    }
    if (/\b8\b/.test(text) && /חבילה|חודש|סרטון|סרטונים/.test(text)) {
      return 'pack8';
    }
    if (/חבילה|חודשי|חודשית|ליווי/.test(text)) {
      return 'pack8';
    }
    if (/יוטיוב.*ארוך|ארוך.*יוטיוב|פודקאסט|ראיון|מורכב|עריכה מורכבת/.test(text)) {
      return 'ytLong';
    }
    if (/וולוג|יוטיוב קצר|שורטס|shorts/.test(text)) {
      return 'ytShort';
    }
    if (/רילס|ריל|טיקטוק|סטורי|reels|tiktok/.test(text)) {
      return 'reels';
    }
    return null;
  };

  const computeRange = () => {
    if (!state.serviceKey) return null;
    const svc = services[state.serviceKey];
    const mult = svc.pack ? 1 : (state.qty || 1);

    let addMin = 0;
    let addMax = 0;
    const chosenLabels = [];
    for (const item of addonsCatalog) {
      if (state.addons.has(item.key)) {
        addMin += item.min;
        addMax += item.max;
        chosenLabels.push(item.label);
      }
    }

    const min = (svc.min + addMin) * mult;
    const max = (svc.max + addMax) * mult;
    return {
      svc,
      mult,
      chosenLabels,
      min,
      max,
      text: `${fmt(min)} – ${fmt(max)}`
    };
  };

  const updateWaLink = (computed) => {
    const recent = state.transcript.slice(-6).join('\n');
    if (!computed) {
      const msg = `היי, דיברתי עם העוזר ב-Lifted Media:\n${recent}`;
      waEl.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
      return;
    }

    const qtyText = computed.svc.pack
      ? 'חבילה חודשית'
      : state.qty
        ? `כמות משוערת: ${state.qty}`
        : 'כמות עדיין לא נקבעה';

    const addonsText = computed.chosenLabels.length
      ? `\nתוספות שצוינו: ${computed.chosenLabels.join(', ')}`
      : '';

    const priceText = state.priceShown
      ? `\nטווח ראשוני שהוצג: ${computed.text}`
      : '';

    const msg =
      `היי, דיברתי עם העוזר באתר Lifted Media:\n` +
      `סוג עבודה: ${computed.svc.name}\n` +
      `${qtyText}${addonsText}${priceText}\n\n` +
      `עיקרי השיחה:\n${recent}`;

    waEl.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
  };

  const updateSummaryBox = (computed) => {
    if (!computed) {
      rangeEl.textContent = 'יוצג כשתבחר שירות או תבקש הערכה';
      return;
    }
    if (!state.priceShown) {
      rangeEl.textContent = 'בבירור פרטים...';
      return;
    }
    rangeEl.textContent = computed.text;
  };
const answerGeneralQuestion = (lower) => {
    const normalized = lower.replace(/\s+/g, ' ').trim();
    const shouldOfferWhatsApp = (state.turns || 0) >= 5;
    const waNote = ' אם נוח לך לסגור פרטים מהר יותר, אפשר גם לעבור לוואטסאפ ב־050-7507507.';

    const pickVariant = (variants, topicKey) => {
      const prevIdx = state.lastVariantByTopic?.[topicKey] ?? -1;
      const nextIdx = (prevIdx + 1) % variants.length;
      state.lastVariantByTopic = {
        ...(state.lastVariantByTopic || {}),
        [topicKey]: nextIdx,
      };
      return variants[nextIdx];
    };

    const withOptionalWa = (text) =>
      shouldOfferWhatsApp && !text.includes('050-7507507') ? `${text}${waNote}` : text;

    if (/מה קורה|מה נשמע|היי|הי|שלום|אהלן|בוקר טוב|ערב טוב/.test(normalized) && normalized.length <= 22) {
      const greetings = [
        'היי! הכל מעולה. איך אפשר לעזור — יש לך שאלה על תוכן/עריכה, או שאתה בודק סרטונים לעסק או לערוץ?',
        'אהלן! זמין לגמרי. על איזה סגנון תוכן או פרויקט בא לך לבדוק כיוון?'
      ];
      return withOptionalWa(pickVariant(greetings, 'greeting'));
    }

    if (/תיקון|תיקונים|שינוי|לשנות כיוון|סקיצה|סבב|ריוויז/.test(normalized)) {
      if (/כיוון|לגמרי|אחר|מהתחלה|קונספט/.test(normalized)) {
        return withOptionalWa(
          'בעריכה כלולים 3 סבבי תיקונים. אם אחרי סקיצה רוצים לשנות כיוון לגמרי, צריך לדבר ולסכם מחדש את ההיקף והתנאים.'
        );
      }
      if (state.lastTopic === 'revisions') {
        return withOptionalWa(
          'כדי שסבבי התיקונים ירוצו חלק, הכי טוב לרכז הערות עם טיימקודים — ואם עולה רצון לשינוי כיוון מלא, נעצור ונסכם את זה יחד.'
        );
      }
      state.lastTopic = 'revisions';
      return withOptionalWa(
        'יש 3 סבבי תיקונים כלולים בעריכה. אם רוצים לשנות כיוון לגמרי אחרי סקיצה, צריך לדבר ולסכם משהו חדש.'
      );
    }

    if (/לשלוח|להעביר|חומרי גלם|דרייב|drive|ג׳מבו|גמבו|ווצאפ|וואטסאפ|איך שולחים/.test(normalized)) {
      if (state.lastTopic === 'delivery') {
        return withOptionalWa(
          'עדיף לסדר ב־Google Drive תיקייה מסודרת לפי סרטונים או ימי צילום — זה חוסך זמן לשני הצדדים.'
        );
      }
      state.lastTopic = 'delivery';
      return withOptionalWa(
        'אפשר להעביר חומרים בצורה שהכי נוחה לך, אבל עדיף ב־Google Drive.'
      );
    }

    if (/תיק עבודות|דוגמאות|פורטפוליו|עבודות|אינסטגרם|טיקטוק|ערוץ/.test(normalized)) {
      if (state.lastTopic === 'portfolio') {
        return withOptionalWa(
          'אפשר להתחיל מהעבודות למעלה בדף ואז לרדת לתחתית ל־Instagram, TikTok ו־YouTube כדי לראות את הקצב והסגנון.'
        );
      }
      state.lastTopic = 'portfolio';
      return withOptionalWa(
        'יש בדף למעלה תיק עבודות, ואם גוללים למטה יש קישורים לאינסטגרם, יוטיוב וטיקטוק שלנו.'
      );
    }

    if (/לפרוץ|לגדול|צמיחה|אלגוריתם|צפיות|עוקבים/.test(normalized) && /יוטיוב|youtube/.test(normalized)) {
      if (state.lastTopic === 'yt-growth') {
        return withOptionalWa(
          'עוד נקודה חשובה ליוטיוב: כותרת וטאמבנייל צריכים לעבוד יחד כרעיון אחד ברור, וב-30 השניות הראשונות להוכיח לצופה שהוא במקום הנכון. איזה נישה או נושא מעניין אותך ביוטיוב?'
        );
      }
      state.lastTopic = 'yt-growth';
      return withOptionalWa(
        'כדי להתקדם ביוטיוב היום, הכי חשוב לשלב בין שניים-שלושה מסלולים: סרטונים קצרים (Shorts) להבאת עיניים חדשות, וסרטונים ממוקדים עם פתיחה חזקה וקצב נקי שמחזיקים צפייה. על איזה סגנון תוכן חשבת?'
      );
    }

    if (/הוק|פתיחה|ריטנשן|למשוך צופים|להשאיר צופים|רילס|טיקטוק/.test(normalized) && /איך|מה|טיפ|המלצ|עדיף|כדאי/.test(normalized)) {
      if (state.lastTopic === 'short-hooks') {
        return withOptionalWa(
          'טיפ נוסף לרילסים וטיקטוק: אל תבזבז 4 שניות על "היי חברים היום נדבר על..." — תתחיל ישר מהתוצאה, מהטעות הנפוצה או מהשאלה הכי חדה. איזה תוכן אתה מצלם?'
        );
      }
      state.lastTopic = 'short-hooks';
      return withOptionalWa(
        'ברילסים וטיקטוק הכל מוכרע ב-2–3 השניות הראשונות: משפט פתיחה חד, תנועה או שינוי ויזואלי מיידי, וקאטים שמורידים "אוויר" מת. רוצה שנבדוק מה מתאים לסרטונים שלך?'
      );
    }

    if (/כמה זמן|זמן עבודה|מהר|אספקה|לוח זמנים|תוך כמה/.test(normalized)) {
      return withOptionalWa(
        'משך העריכה תלוי באורך חומרי הגלם וברמת המורכבות — סרטונים קצרים לרוב מוכנים מהר יחסית, ועריכה מורכבת או חבילה לוקחת יותר זמן לפי תיאום ציפיות. על איזה היקף עבודה חשבת?'
      );
    }

    if (/חבילה|חודשי|עדיף|מה ההבדל|בודד/.test(normalized)) {
      return withOptionalWa(
        'עבודה בחבילה חודשית מתאימה כשיש קצב פרסום קבוע ורוצים שפה אחידה לאורך זמן, בעוד שסרטון בודד מתאים לבדיקה או לפרויקט נקודתי. מה מתאים יותר לקצב שלך עכשיו?'
      );
    }

    if (/אין לי|אין חומרים|איך מתחילים|להתחיל/.test(normalized)) {
      return withOptionalWa(
        'אפשר להתחיל פשוט: מצלמים חומרי גלם נקיים (גם בטלפון איכותי בתאורה טובה), בוחרים כיוון ברור לסרטון, ובונים עריכה עם קצב והדגשות נכונות. איזה סוג סרטון הכי קרוב למה שתרצה לעשות?'
      );
    }

    const looksOffTopic =
      normalized.length > 2 &&
      !/עריכ|סרטון|וידאו|ריל|טיקטוק|יוטיוב|שורט|מחיר|הצעה|חבילה|תיקון|דרייב|פורטפוליו|תוכן|קול|כתוביות|מוזיק|צבע/.test(normalized);

    if (looksOffTopic) {
      const offTopicReplies = [
        'היוצר לא הגדיר לי לענות על השאלה הזאת — אני חזק בעיקר בעריכה, תוכן והערכת מחיר. תרצה שנבדוק סרטונים לעסק או לערוץ?',
        'נשמע מסקרן, אבל היוצר לא הגדיר לי לענות על השאלה הזאת. אם תרצה לחזור לעריכה, לתיק העבודות או למחשבון — אני פה.'
      ];
      return withOptionalWa(pickVariant(offTopicReplies, 'off-topic'));
    }

    const followUps = [
      'שאלה טובה. תן לי קצת יותר הקשר על מה שאתה מכוון אליו — ערוץ, עסק, או סגנון סרטונים מסוים — ונמשיך משם.',
      'אפשר להסתכל על זה מכמה כיוונים. מה המטרה המרכזית שלך כרגע — להביא צפיות חדשות, לבנות אמון, או להוציא תוכן באופן קבוע?'
    ];
    const nextIdx = (state.turns || 0) % followUps.length;
    return withOptionalWa(followUps[nextIdx]);
  };
  const buildBotReply = (rawText) => {
    state.turns += 1;
    const clean = rawText.trim();
    const lower = clean.toLowerCase();

    const foundService = detectService(lower);
    if (foundService) {
      state.serviceKey = foundService;
    }

    const foundQty = extractQty(lower);
    if (foundQty && !services[state.serviceKey || 'reels']?.pack) {
      state.qty = foundQty;
    }

    for (const item of addonsCatalog) {
      if (item.words.some((w) => lower.includes(w))) {
        state.addons.add(item.key);
      }
    }

    const wantsPriceOrEdit =
      Boolean(foundService) ||
      Boolean(foundQty) ||
      /מחיר|עולה|כמה|הצעה|עריכה|לערוך|תערוך|תסדר|תכין|תקציב|עלות/.test(lower);

    const computed = computeRange();
const prevComputed = state.lastComputed || null;
    const isSimpleTier = /פשוט|פשוטים|נקי|בסיסי|בלי אפקט|בלי אפטר|ללא אפקט|ללא אפטר/.test(lower);
    const isHeavyTier = /אפטר|after|אפקט|תלת|3d|אנימציה|מושקע|מורכב/.test(lower);

    if (computed && state.priceShown) {
      const tierNote = isSimpleTier
        ? 'עריכה פשוטה/נקייה בלי אפקטים כבדים מכוונת יותר לחלק התחתון של הטווח.'
        : isHeavyTier
          ? 'תוספות של אפטר/אפקטים מושכות את ההצעה לכיוון החלק העליון של הטווח.'
          : '';

      if (prevComputed && prevComputed.text === computed.text) {
        const hasNumbers =
          typeof computed.min === 'number' &&
          typeof computed.max === 'number' &&
          typeof prevComputed.min === 'number' &&
          typeof prevComputed.max === 'number';

        if (isSimpleTier || isHeavyTier || wantsPriceOrEdit) {
          state.lastComputed = computed;
          if (hasNumbers) {
            const diffMin = computed.min - prevComputed.min;
            const diffMax = computed.max - prevComputed.max;
            const diffText =
              diffMin === 0 && diffMax === 0
                ? 'אין שינוי מספרי בטווח לעומת ההצעה הקודמת'
                : `השינוי לעומת קודם הוא ${diffMin >= 0 ? '+' : ''}${diffMin}₪ עד ${diffMax >= 0 ? '+' : ''}${diffMax}₪`;
            return `${computed.serviceLabel || 'לפי מה שציינת'}: ${diffText} (${computed.min}₪ – ${computed.max}₪). ${tierNote} רוצה שאעדכן את הסיכום או נשלח את זה לוואטסאפ?`.trim();
          }
          return `הטווח נשאר אותו דבר כמו בהצעה הקודמת (${computed.text || ''}). ${tierNote} רוצה שאעדכן את הסיכום או נעבור לוואטסאפ?`.trim();
        }
      }
    }
    if (!wantsPriceOrEdit && !state.priceShown) {
      updateSummaryBox(computed);
      updateWaLink(computed);
      return answerGeneralQuestion(lower);
    }

    if (!computed) {
      updateSummaryBox(null);
      updateWaLink(null);
      return answerGeneralQuestion(lower);
    }

    if (!computed.svc.pack && !state.qty && state.turns === 1) {
      updateSummaryBox(computed);
      updateWaLink(computed);
      return `נשמע טוב, ${computed.svc.name}. על כמה סרטונים בערך מדובר, ואיך נראים חומרי הגלם שלך?`;
    }

    state.priceShown = true;
    updateSummaryBox(computed);
    updateWaLink(computed);

    const qtyPart = computed.svc.pack
      ? ''
      : state.qty
        ? ` עבור ${state.qty} סרטונים`
        : ' (הערכה ליחידה)';

    const addonPart = computed.chosenLabels.length
      ? ` כולל ${computed.chosenLabels.join(' ו-')}`
      : '';

    return `עבור ${computed.svc.name}${qtyPart}${addonPart}, הטווח הראשוני המשוער הוא ${computed.text}. המחיר הסופי תלוי בחומרי הגלם ובמורכבות העריכה — אפשר להמשיך כאן או ללחוץ למטה ולשלוח לוואטסאפ.`;
  };

  formEl.addEventListener('submit',async (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;

    appendMsg(text, 'user');
    inputEl.value = '';

    const reply = await liftedBotReply(text);
    appendMsg(reply, 'bot');
  });

  updateSummaryBox(null);
  updateWaLink(null);
});
const v = document.querySelector(".promo-video");
const b = document.getElementById("mute-btn");

function syncMuteUI() {
  if (b && v) b.textContent = v.muted ? "סאונד" : "השתק";
}

if (v && b) {
  b.onclick = () => {
    v.muted = !v.muted;
    syncMuteUI();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && !v.muted) {
          v.muted = true;
          syncMuteUI();
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(v);
}
function getWorkVideos() {
  return Array.from(document.querySelectorAll("video")).filter((vid) => {
    const src = vid.currentSrc || vid.getAttribute("src") || "";
    const sourceSrc = vid.querySelector("source")?.getAttribute("src") || "";
    return (
      src.includes("work1.mp4") ||
      src.includes("work2.mp4") ||
      sourceSrc.includes("work1.mp4") ||
      sourceSrc.includes("work2.mp4")
    );
  });
}

function unmuteWorkVideo(vid) {
  if (!vid) return;
  vid.muted = false;
  vid.volume = 1;
  vid.play().catch(() => {
    vid.muted = true;
  });
}

document.getElementById("portfolio")?.addEventListener("click", (e) => {
  const clickedCard = e.target.closest(".video-card, .videos-grid > div, [data-video], article, button, a");
  if (!clickedCard) return;

  setTimeout(() => {
    const targets = getWorkVideos();
    const active =
      targets.find((v) => v.closest(".modal, .lightbox, dialog, .active, .open")) ||
      targets.find((v) => clickedCard.contains(v)) ||
      targets[0];

    unmuteWorkVideo(active);
  }, 80);
});
document.addEventListener('DOMContentLoaded', () => {
  // 1. ביטול נעילת הגלילה (Scroll Snap)
  const style = document.createElement('style');
  style.innerHTML = `
    html, body, main, section {
      scroll-snap-type: none !important;
      scroll-snap-align: none !important;
      overflow-y: auto !important;
    }
    /* הסתרת נקודות הניווט בצד - לפי שמות קלאסים נפוצים */
    .dots, .side-dots, .dot-nav, .nav-dots, .pagination, .indicators, .section-dots {
      display: none !important;
    }
  `;
  document.head.appendChild(style);

  // 2. ביטול אירועי גלגלת שמנסים לקפוץ מסקשן לסקשן
  window.addEventListener('wheel', (e) => {
    e.stopImmediatePropagation();
  }, { capture: true, passive: true });
});
const LIFTED_SYSTEM_PROMPT = `
אתה עוזר התמחור של Lifted Media. ענה בעברית קצרה, טבעית וברורה.
שירותים: עריכת רילס/טיקטוק, עריכת וולוגים ליוטיוב, דפי נחיתה ואתרי תדמית.
כללים: תמיד תן טווח משוער ולא מחיר סופי, שאל שאלה אחת קצרה להבהרה, אל תציע עריכת ניסיון חינמית, והפנה ל-0507507507 או Saar507507@gmail.com כשרוצים לסגור.
`;

const liftedChatHistory = [];

async function liftedBotReply(userText) {
  liftedChatHistory.push({ role: "user", content: userText });

  try {
    const res = await fetch("/api/pricing-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system: LIFTED_SYSTEM_PROMPT,
        messages: liftedChatHistory
      })
    });

    if (!res.ok) throw new Error("API status " + res.status);

    const data = await res.json();
    const reply = data.reply || liftedFallbackReply(userText);
    liftedChatHistory.push({ role: "assistant", content: reply });
    return reply;
  } catch (err) {
    const fallback = liftedFallbackReply(userText);
    liftedChatHistory.push({ role: "assistant", content: fallback });
    return fallback;
  }
}
function liftedFallbackReply(text) {
  const historyText = liftedChatHistory.map((m) => m.content || "").join(" ").toLowerCase();
  const t = (text || "").toLowerCase();
  const combined = `${historyText} ${t}`;

  const isShortVideo =
    combined.includes("רילס") ||
    combined.includes("טיקטוק") ||
    combined.includes("תחקקטק") ||
    combined.includes("שורטס") ||
    combined.includes("ראיון רחוב");

  if (isShortVideo) {
    if (t.includes("ראיון") || t.includes("רחוב")) {
      return "סרטון ראיון רחוב דורש יותר עבודה על קצב, סאונד וכתוביות מרילס רגיל. כמה סרטונים כאלה תצטרך, והאם יש כבר חומר גלם? להצעה מסודרת: 0507507507 או Saar507507@gmail.com.";
    }
    return "עריכת רילס/טיקטוק היא בטווח משוער ותלויה באורך, בקצב ובכתוביות. כמה סרטונים בחודש אתה צריך?";
  }

  if (combined.includes("יוטיוב") || combined.includes("וולוג")) {
    return "עריכת יוטיוב נקבעת לפי אורך חומר הגלם וסגנון העריכה. מה האורך הממוצע של סרטון וכמה עולים בחודש?";
  }

  if (combined.includes("אתר") || combined.includes("דף נחיתה")) {
    return "דפי נחיתה ואתרי תדמית מתומחרים לפי היקף העמודים והפיצ'רים. צריך דף אחד ממוקד או אתר מלא?";
  }

  return "כדי שאכוון אותך — זה לרילס/טיקטוק, יוטיוב או אתר? לשיחה ישירה: 0507507507.";
}