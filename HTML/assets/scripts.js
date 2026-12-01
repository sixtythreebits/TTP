/* Todd's Test Prep: page behaviour (jQuery + Bootstrap). */
$(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 575.98px)').matches;
  const $win = $(window);

  /* ---------- menu: a link or Escape closes it ---------- */
  const $menu = $('#main-nav');
  // a block body: a handler that returns false would cancel the link in jQuery
  const closeMenu = () => {
    if ($menu.hasClass('show')) bootstrap.Collapse.getOrCreateInstance($menu[0], { toggle: false }).hide();
  };
  $menu.on('click', 'a', closeMenu);
  $(document).on('keydown', e => {
    if (e.key === 'Escape' && $menu.hasClass('show')) { closeMenu(); $('.navbar-toggler').trigger('focus'); }
  });

  /* ---------- hero heading: lines rise on load ---------- */
  const $h1 = $('.hero h1');
  if ($h1.length && !reduced) {
    const text = $h1.text();
    $h1.attr('aria-label', text).empty();
    text.split(' ').forEach((word, i) => {
      $h1.append(i ? ' ' : '', $('<span class="w" aria-hidden="true">').append($('<span>').text(word)));
    });
    let line = -1, top = null;
    $h1.find('.w').each((i, el) => {
      if (top === null || Math.abs(el.offsetTop - top) > 3) { line++; top = el.offsetTop; }
      $(el).children().css('animation-delay', `${80 + line * 80}ms`);
    });
    // plain text again once the lines are in
    setTimeout(() => $h1.text(text).removeAttr('aria-label'), 1500);
  }

  /* ---------- statement: letters fly into line on scroll ---------- */
  const $line = $('.statement');
  if ($line.length && !reduced && !phone) {
    const text = $line.text();
    $line.attr('aria-label', text).empty();
    text.split(' ').forEach((word, i) => {
      const $word = $('<span class="word" aria-hidden="true">');
      [...word].forEach(c => $('<span class="char">').text(c).appendTo($word));
      $line.append(i ? ' ' : '', $word);
    });
    const clamp = v => Math.min(1, Math.max(0, v));
    // seeded, so the line scatters the same way every time
    let seed = 20050165;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const $chars = $line.find('.char');
    const from = $chars.map(() => ({ x: rnd() * 3 - 1.5, y: (0.5 + rnd() * 1.3) * (rnd() < 0.55 ? 1 : -1), r: (rnd() * 2 - 1) * 46 })).get();
    let frame = 0;
    const draw = () => {
      frame = 0;
      const vh = $win.height();
      const t = clamp((vh - $line[0].getBoundingClientRect().top) / (vh * 0.5));
      $chars.each((i, el) => {
        const u = Math.pow(1 - clamp((t - (i / ($chars.length - 1)) * 0.3) / 0.4), 5);
        const s = from[i];
        $(el).css(u < 0.002
          ? { transform: '', opacity: '' }
          : { transform: `translate(${s.x * u}em, ${s.y * u}em) rotate(${s.r * u}deg)`, opacity: 1 - 0.92 * u });
      });
    };
    $win.on('scroll resize', () => { frame ||= requestAnimationFrame(draw); });
    draw();
  }

  /* ---------- phone action bar: hidden in the hero and while the same link is on screen ---------- */
  const $nav = $('header.navbar');
  const $bar = $('.actionbar');
  const own = $bar.find('a')[0];
  const $twins = $('a').filter((i, a) => a !== own && a.href === own.href);
  const $lead = $('.hero .btn').first();
  const updateBar = () => {
    const pastHero = !$lead.length || $lead[0].getBoundingClientRect().bottom < 0;
    const onScreen = $twins.get().some(el => {
      const r = el.getBoundingClientRect();
      return r.height && r.bottom > $nav.outerHeight() + 16 && r.top < $win.height() - 64;
    });
    const hide = !pastHero || onScreen;
    if (hide && !$bar.hasClass('is-hidden') && $bar[0].contains(document.activeElement)) return;
    $bar.toggleClass('is-hidden', hide).prop('inert', hide);
  };
  $win.on('scroll resize', updateBar);
  $bar.on('focusout', () => setTimeout(updateBar));
  updateBar();
});
