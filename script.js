// Page transition animation
window.addEventListener('DOMContentLoaded', () => {
  const transition = document.getElementById('page-transition');
  if (transition) {
    transition.classList.add('active');
    setTimeout(() => {
      transition.classList.remove('active');
    }, 700);
  }

  // Animate nav links on hover
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('mouseenter', () => {
      anime({
        targets: link,
        scale: 1.12,
        duration: 300,
        easing: 'easeOutBack'
      });
    });
    link.addEventListener('mouseleave', () => {
      anime({
        targets: link,
        scale: 1.0,
        duration: 250,
        easing: 'easeInOutQuad'
      });
    });
  });

  // Animate hero section
  const heroTitle = document.querySelector('.hero .title');
  if (heroTitle) {
    anime({
      targets: heroTitle,
      opacity: [0, 1],
      translateY: [-30, 0],
      duration: 800,
      delay: 200,
      easing: 'easeOutExpo'
    });
  }

  const heroSubtitle = document.querySelector('.hero .subtitle');
  if (heroSubtitle) {
    anime({
      targets: heroSubtitle,
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 800,
      delay: 400,
      easing: 'easeOutExpo'
    });
  }

  const heroButtons = document.querySelectorAll('.hero .btn');
  if (heroButtons.length > 0) {
    anime({
      targets: heroButtons,
      opacity: [0, 1],
      translateY: [20, 0],
      delay: anime.stagger(200, {start: 600}),
      duration: 600,
      easing: 'easeOutExpo'
    });
  }

  // Animate stats cards
  const statCards = document.querySelectorAll('.stat-card');
  if (statCards.length > 0) {
    anime({
      targets: statCards,
      opacity: [0, 1],
      translateY: [40, 0],
      delay: anime.stagger(150, {start: 800}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animated stat counters
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  statNumbers.forEach(numEl => {
    const target = parseInt(numEl.getAttribute('data-target') || '0', 10);
    const isPercent = numEl.closest('.stat-card')?.textContent.includes('%');
    const isStages = numEl.closest('.stat-card')?.textContent.includes('Stages');
    const duration = 1500;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(progress * target);
      if (isStages) {
        numEl.textContent = 'F0-F' + (value === 0 ? 0 : value - 1);
      } else if (isPercent) {
        numEl.textContent = value + '%';
      } else {
        numEl.textContent = value;
      }
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  });

  // Animate feature cards
  const featureCards = document.querySelectorAll('.feature-card');
  if (featureCards.length > 0) {
    anime({
      targets: featureCards,
      opacity: [0, 1],
      translateY: [40, 0],
      delay: anime.stagger(200, {start: 1200}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animate technology stack
  const techItems = document.querySelectorAll('.tech-item');
  if (techItems.length > 0) {
    anime({
      targets: techItems,
      opacity: [0, 1],
      translateY: [40, 0],
      delay: anime.stagger(150, {start: 1600}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animate research highlights
  const researchCards = document.querySelectorAll('.research-card');
  if (researchCards.length > 0) {
    anime({
      targets: researchCards,
      opacity: [0, 1],
      translateY: [40, 0],
      delay: anime.stagger(150, {start: 2000}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animate timeline items
  const timelineItems = document.querySelectorAll('.timeline-item');
  if (timelineItems.length > 0) {
    anime({
      targets: timelineItems,
      opacity: [0, 1],
      translateX: [50, 0],
      delay: anime.stagger(200, {start: 2400}),
      duration: 800,
      easing: 'easeOutCubic'
    });
  }

  // Animate testimonials
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  if (testimonialCards.length > 0) {
    anime({
      targets: testimonialCards,
      opacity: [0, 1],
      translateY: [40, 0],
      delay: anime.stagger(200, {start: 2800}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animate clinical applications
  const applicationCards = document.querySelectorAll('.application-card');
  if (applicationCards.length > 0) {
    anime({
      targets: applicationCards,
      opacity: [0, 1],
      translateY: [40, 0],
      delay: anime.stagger(150, {start: 3200}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animate cards on load
  anime({
    targets: '.card',
    opacity: [0, 1],
    translateY: [40, 0],
    delay: anime.stagger(120, {start: 3600}),
    duration: 700,
    easing: 'easeOutCubic'
  });

  // Animate results table rows if present
  if (document.querySelector('.results-table')) {
    anime({
      targets: '.results-table tbody tr',
      opacity: [0, 1],
      translateY: [20, 0],
      delay: anime.stagger(120, {start: 400}),
      duration: 700,
      easing: 'easeOutCubic'
    });
  }

  // Animate graph cards
  anime({
    targets: '.graph-card',
    opacity: [0, 1],
    scale: [0.95, 1],
    delay: anime.stagger(120, {start: 300}),
    duration: 700,
    easing: 'easeOutCubic'
  });

  // Live activity feed
  const feed = document.getElementById('activity-feed');
  if (feed) {
    const events = [
      'New ultrasound image uploaded',
      'ResNet50 model completed inference',
      'Ensemble prediction generated',
      'CoAtNet-0 model weights reloaded',
      'Swin Transformer optimized batch',
      'ConvNeXt-Base validated prediction',
      'DenseNet121 calibrated probabilities'
    ];

    function formatTime() {
      const now = new Date();
      return now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    }

    function addEvent() {
      const li = document.createElement('li');
      li.className = 'activity-item';
      li.innerHTML = `
        <span class="activity-label">${events[Math.floor(Math.random() * events.length)]}</span>
        <span class="activity-time">${formatTime()}</span>
      `;
      feed.prepend(li);
      // Trigger animation
      requestAnimationFrame(() => li.classList.add('visible'));
      // Limit number of items
      const items = feed.querySelectorAll('.activity-item');
      if (items.length > 6) {
        items[items.length - 1].remove();
      }
    }

    // Seed with a few events
    for (let i = 0; i < 3; i++) {
      addEvent();
    }
    // Add new events periodically
    setInterval(addEvent, 5000);
  }

  // Update live status timestamp
  const statusTs = document.getElementById('status-timestamp');
  if (statusTs) {
    const started = Date.now();
    setInterval(() => {
      const diff = Math.floor((Date.now() - started) / 1000);
      if (diff < 10) statusTs.textContent = 'Just now';
      else if (diff < 60) statusTs.textContent = diff + ' seconds ago';
      else {
        const mins = Math.floor(diff / 60);
        statusTs.textContent = mins + (mins === 1 ? ' minute ago' : ' minutes ago');
      }
    }, 4000);
  }

  // Add interactive hover effects for feature cards
  featureCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      anime({
        targets: card.querySelector('.feature-icon'),
        scale: 1.2,
        rotate: 5,
        duration: 300,
        easing: 'easeOutBack'
      });
    });
    
    card.addEventListener('mouseleave', () => {
      anime({
        targets: card.querySelector('.feature-icon'),
        scale: 1,
        rotate: 0,
        duration: 300,
        easing: 'easeOutQuad'
      });
    });
  });

  // Add interactive hover effects for stat cards
  statCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      anime({
        targets: card.querySelector('.stat-number'),
        scale: 1.1,
        duration: 300,
        easing: 'easeOutBack'
      });
    });
    
    card.addEventListener('mouseleave', () => {
      anime({
        targets: card.querySelector('.stat-number'),
        scale: 1,
        duration: 300,
        easing: 'easeOutQuad'
      });
    });
  });

  // Add interactive hover effects for tech items
  techItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      anime({
        targets: item.querySelector('.tech-icon'),
        scale: 1.2,
        rotate: 5,
        duration: 300,
        easing: 'easeOutBack'
      });
    });
    
    item.addEventListener('mouseleave', () => {
      anime({
        targets: item.querySelector('.tech-icon'),
        scale: 1,
        rotate: 0,
        duration: 300,
        easing: 'easeOutQuad'
      });
    });
  });

  // Add interactive hover effects for research cards
  researchCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      anime({
        targets: card.querySelector('.research-icon'),
        scale: 1.2,
        rotate: 5,
        duration: 300,
        easing: 'easeOutBack'
      });
    });
    
    card.addEventListener('mouseleave', () => {
      anime({
        targets: card.querySelector('.research-icon'),
        scale: 1,
        rotate: 0,
        duration: 300,
        easing: 'easeOutQuad'
      });
    });
  });

  // Add interactive hover effects for application cards
  applicationCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      anime({
        targets: card.querySelector('.app-icon'),
        scale: 1.2,
        rotate: 5,
        duration: 300,
        easing: 'easeOutBack'
      });
    });
    
    card.addEventListener('mouseleave', () => {
      anime({
        targets: card.querySelector('.app-icon'),
        scale: 1,
        rotate: 0,
        duration: 300,
        easing: 'easeOutQuad'
      });
    });
  });

  // Add scroll-triggered animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        if (target.classList.contains('section-title')) {
          anime({
            targets: target,
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 800,
            easing: 'easeOutCubic'
          });
        }
        if (target.classList.contains('card') ||
            target.classList.contains('feature-card') ||
            target.classList.contains('stat-card') ||
            target.classList.contains('tech-item') ||
            target.classList.contains('research-card') ||
            target.classList.contains('testimonial-card') ||
            target.classList.contains('activity-panel')) {
          anime({
            targets: target,
            opacity: [0, 1],
            translateY: [40, 0],
            duration: 700,
            easing: 'easeOutCubic'
          });
        }
      }
    });
  }, observerOptions);

  // Observe section titles for scroll animations
  document.querySelectorAll('.section-title').forEach(title => {
    observer.observe(title);
  });

  document.querySelectorAll('.card, .feature-card, .stat-card, .tech-item, .research-card, .testimonial-card, .activity-panel')
    .forEach(el => observer.observe(el));

  // Theme toggle (light / dark)
  const body = document.body;
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
      body.setAttribute('data-theme', 'dark');
      toggle.textContent = 'Light mode';
    }

    toggle.addEventListener('click', () => {
      const isDark = body.getAttribute('data-theme') === 'dark';
      if (isDark) {
        body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        toggle.textContent = 'Dark mode';
      } else {
        body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        toggle.textContent = 'Light mode';
      }
    });
  }
});

// Smooth page transition on navigation
window.addEventListener('load', () => {
  document.querySelectorAll('a.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
      if (this.href && this.target !== '_blank') {
        const transition = document.getElementById('page-transition');
        if (transition) {
          e.preventDefault();
          transition.classList.add('active');
          setTimeout(() => {
            window.location = this.href;
          }, 500);
        }
      }
    });
  });
});

// Cursor glow and hero parallax
window.addEventListener('mousemove', (e) => {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;
  glow.style.opacity = 1;
  glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;

  const hero = document.querySelector('.hero');
  if (hero) {
    const rect = hero.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    const content = hero.querySelector('.hero-content');
    if (content) {
      content.style.transform = `translate3d(${relX * 20}px, ${relY * 14}px, 0)`;
    }
  }
});
