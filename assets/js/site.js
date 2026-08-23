(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.nav');

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      if (open) closeMobileToc();
      menuButton.setAttribute('aria-expanded', String(open));
      navigation.classList.toggle('is-open', open);
    });
    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  const mobileToc = document.querySelector('[data-mobile-toc]');
  const tocButton = mobileToc?.querySelector('[data-toc-toggle]');
  const tocPanel = mobileToc?.querySelector('[data-toc-panel]');

  const closeMobileToc = () => {
    if (!tocButton || !tocPanel) return;
    tocButton.setAttribute('aria-expanded', 'false');
    tocButton.setAttribute('aria-label', tocButton.dataset.openLabel);
    tocPanel.setAttribute('aria-hidden', 'true');
    tocPanel.classList.remove('is-open');
  };

  if (mobileToc && tocButton && tocPanel) {
    tocButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const open = tocButton.getAttribute('aria-expanded') !== 'true';
      if (open) closeMenu();
      tocButton.setAttribute('aria-expanded', String(open));
      tocButton.setAttribute('aria-label', open ? tocButton.dataset.closeLabel : tocButton.dataset.openLabel);
      tocPanel.setAttribute('aria-hidden', String(!open));
      tocPanel.classList.toggle('is-open', open);
    });
    tocPanel.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMobileToc();
    });
    document.addEventListener('click', (event) => {
      if (!mobileToc.contains(event.target)) closeMobileToc();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMobileToc();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 560) closeMobileToc();
    });
  }

  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    const updateVisibility = () => {
      const visible = window.scrollY > 120;
      backToTop.classList.toggle('is-visible', visible);
      backToTop.setAttribute('aria-hidden', visible ? 'false' : 'true');
    };
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
  }

  const faqDetails = [...document.querySelectorAll('.faq-list details')];
  let bulkFaqChange = false;

  const getTocTop = () => {
    const sidebar = document.querySelector('.faq-sidebar, .version-sidebar');
    if (!sidebar || window.getComputedStyle(sidebar).display === 'none') return 16;
    return Math.max(0, Number.parseFloat(window.getComputedStyle(sidebar).top) || 0);
  };

  const desktopFaqTocIsVisible = () => {
    const sidebar = document.querySelector('.faq-sidebar');
    return Boolean(sidebar && window.getComputedStyle(sidebar).display !== 'none');
  };

  faqDetails.forEach((details) => {
    details.addEventListener('toggle', () => {
      if (!details.open || bulkFaqChange) return;
      window.requestAnimationFrame(() => {
        const top = details.getBoundingClientRect().top + window.scrollY - getTocTop();
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      });
    });
  });

  const setAllFaqDetails = (open) => {
    if (!faqDetails.length) return;
    bulkFaqChange = true;
    faqDetails.forEach((details) => { details.open = open; });
    closeMobileToc();
    window.setTimeout(() => {
      bulkFaqChange = false;
      window.dispatchEvent(new Event('scroll'));
    }, 100);
  };

  document.querySelectorAll('[data-faq-expand-all]').forEach((button) => {
    button.addEventListener('click', () => setAllFaqDetails(true));
  });
  document.querySelectorAll('[data-faq-collapse-all]').forEach((button) => {
    button.addEventListener('click', () => setAllFaqDetails(false));
  });

  const scrollSections = [...document.querySelectorAll('[data-scroll-section]')];
  const scrollLinks = [...document.querySelectorAll('[data-scroll-nav] a')];
  if (scrollSections.length) {
    let scheduled = false;
    let pinnedSectionId = null;

    const setActiveSection = (id) => {
      scrollLinks.forEach((link) => link.classList.toggle('is-active', link.hash === `#${id}`));
    };

    const updateActiveSection = () => {
      scheduled = false;
      if (pinnedSectionId) {
        setActiveSection(pinnedSectionId);
        return;
      }
      let active = scrollSections[0];
      const trackingLine = Math.max(getTocTop(), window.innerHeight * 0.55);
      scrollSections.forEach((section) => {
        const trackingTarget = section.matches('.faq-group')
          ? section.querySelector('.faq-list details') || section
          : section;
        if (trackingTarget.getBoundingClientRect().top <= trackingLine) active = section;
      });

      setActiveSection(active.id);
    };

    const scheduleActiveSectionUpdate = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(updateActiveSection);
    };

    const scrollToSection = (id) => {
      const target = document.getElementById(id);
      if (!target) return;
      pinnedSectionId = id;
      const alignmentTarget = target.matches('.faq-group') && desktopFaqTocIsVisible()
        ? target.querySelector('.faq-list details') || target
        : target;
      const top = alignmentTarget.getBoundingClientRect().top + window.scrollY - getTocTop();
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      setActiveSection(id);
    };

    scrollLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const id = link.hash.slice(1);
        window.history.replaceState(null, '', `#${id}`);
        scrollToSection(id);
      });
    });

    window.addEventListener('scroll', scheduleActiveSectionUpdate, { passive: true });
    window.addEventListener('resize', scheduleActiveSectionUpdate);
    window.addEventListener('hashchange', scheduleActiveSectionUpdate);
    const releasePinnedSection = () => {
      if (!pinnedSectionId) return;
      pinnedSectionId = null;
      scheduleActiveSectionUpdate();
    };
    window.addEventListener('wheel', releasePinnedSection, { passive: true });
    window.addEventListener('touchstart', releasePinnedSection, { passive: true });
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        releasePinnedSection();
      }
    });
    updateActiveSection();
  }

  const demos = [...document.querySelectorAll('[data-calc-demo]')];
  if (!demos.length) return;

  const examples = [
    { expression: '100 + 10%', result: '110' },
    { expression: '2^(3^2)', result: '512' },
    { expression: '25 MPa * 300 mm^2', result: '7,5 kN' },
    { expression: 'log2(1024)', result: '10' }
  ];

  const render = (expression, result = '', confirmed = false) => {
    demos.forEach((demo) => {
      const expressionNode = demo.querySelector('[data-demo-expression]');
      const resultNode = demo.querySelector('[data-demo-result]');
      if (expressionNode) expressionNode.textContent = expression;
      if (resultNode) {
        resultNode.textContent = result ? `= ${result}` : '';
        resultNode.classList.toggle('is-confirmed', confirmed);
      }
    });
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    render(examples[2].expression, examples[2].result, false);
    return;
  }

  const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  const waitForVisiblePage = async () => {
    while (document.hidden) await wait(250);
  };

  const animate = async () => {
    let index = 0;
    while (true) {
      await waitForVisiblePage();
      const example = examples[index];
      render('');
      await wait(360);

      for (let length = 1; length <= example.expression.length; length += 1) {
        await waitForVisiblePage();
        render(example.expression.slice(0, length));
        await wait(64 + Math.random() * 28);
      }

      render(example.expression, example.result, false);
      await wait(720);
      render(example.expression, example.result, true);
      await wait(1450);
      index = (index + 1) % examples.length;
    }
  };

  animate();
})();
