/* SwiftSewa — main.js */

/* ===== LOG MANAGER ===== */
class LogManager {
  static STORAGE_KEY = 'swiftsewa_logs';

  static getLogs() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Could not load logs", e);
      return [];
    }
  }

  static saveOrder(order) {
    const logs = this.getLogs();
    order.type = 'order';
    order.id = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    order.date = new Date().toISOString();
    order.status = 'pending';
    logs.unshift(order);
    this._save(logs);
    return order;
  }

  static saveMessage(source) {
    const logs = this.getLogs();
    const msg = {
      type: 'message',
      id: 'MSG-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toISOString(),
      source: source || 'WhatsApp Button'
    };
    logs.unshift(msg);
    this._save(logs);
    return msg;
  }
  
  static updateOrderStatus(orderId, newStatus) {
    const logs = this.getLogs();
    const orderIndex = logs.findIndex(log => log.id === orderId);
    if (orderIndex !== -1) {
      logs[orderIndex].status = newStatus;
      this._save(logs);
      return true;
    }
    return false;
  }

  static deleteOrder(orderId) {
    let logs = this.getLogs();
    logs = logs.filter(log => log.id !== orderId);
    this._save(logs);
    return true;
  }

  static clearLogs() {
    this._save([]);
    return true;
  }

  static _save(logs) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
      console.error("Could not save logs", e);
    }
  }
}

// Ensure global availability
window.LogManager = LogManager;

/* ===== NAV SCROLL ===== */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

/* ===== HAMBURGER MENU ===== */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileMenu.setAttribute('aria-hidden', !isOpen);
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
}

function closeMenu() {
  if (mobileMenu) {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', true);
  }
  if (hamburger) {
    hamburger.setAttribute('aria-expanded', false);
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
}

/* ===== SCROLL REVEAL ===== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ===== PRICING TABS ===== */
function switchTab(id, btn) {
  const container = btn.parentElement;
  container.querySelectorAll('.ptab').forEach(t => {
    t.classList.remove('active');
    t.setAttribute('aria-selected', false);
  });
  
  // Handle both pricing panels and dashboard sections
  const panelPrefix = container.classList.contains('dashboard-tabs') ? 'db-' : 'pt-';
  const panels = document.querySelectorAll('.pricing-panel, .tab-content');
  panels.forEach(p => p.classList.remove('active'));
  
  const target = document.getElementById(panelPrefix + id);
  if (target) target.classList.add('active');
  
  btn.classList.add('active');
  btn.setAttribute('aria-selected', true);
}

// Alias for backward compatibility
window.switchPTab = switchTab;
window.switchDashboardTab = switchTab;

/* ===== SMOOTH ANCHOR OFFSET for fixed nav ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ===== ACTIVE NAV LINK on scroll ===== */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.style.color = 'var(--accent)';
        }
      });
    }
  });
}, { threshold: 0.5 });

sections.forEach(s => sectionObserver.observe(s));

/* ===== TIME DISPLAY ===== */
function updateTime() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  
  const currentTime = `${displayHours}:${minutes} ${ampm}`;
  const heroTime = document.getElementById('heroTime');
  if (heroTime) {
    const isOpen = hours >= 8 && hours < 20;
    heroTime.textContent = `${currentTime} ${isOpen ? '✓ Open' : '✗ Closed'}`;
    heroTime.style.color = isOpen ? 'var(--accent)' : 'var(--text3)';
  }
}

updateTime();
setInterval(updateTime, 60000); // Update every minute

/* ===== MOUSE TRACKING FOR SERVICE CARDS ===== */
const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mouse-x', `${x}%`);
    card.style.setProperty('--mouse-y', `${y}%`);
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.setProperty('--mouse-x', '50%');
    card.style.setProperty('--mouse-y', '50%');
  });
});

/* ===== PERFORMANCE: defer non-critical ===== */
document.addEventListener('DOMContentLoaded', () => {
  /* Ensure all reveal elements trigger for above-fold content */
  setTimeout(() => {
    document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) el.classList.add('visible');
    });
  }, 100);
  
  /* Add parallax effect to hero shapes */
  const heroShapes = document.querySelectorAll('.hero-shape');
  if (heroShapes.length > 0) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      heroShapes.forEach((shape, index) => {
        const speed = 0.5 + (index * 0.2);
        shape.style.transform = `translateY(${scrolled * speed}px)`;
      });
    }, { passive: true });
  }
  
  /* Add typing effect to hero title */
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    const originalText = heroTitle.innerHTML;
    heroTitle.innerHTML = '';
    heroTitle.style.opacity = '1';
    
    let charIndex = 0;
    const typeWriter = () => {
      if (charIndex < originalText.length) {
        heroTitle.innerHTML = originalText.substring(0, charIndex + 1);
        charIndex++;
        setTimeout(typeWriter, 30);
      }
    };
    
    setTimeout(typeWriter, 500);
  }
  
  /* Add floating animation to trust items */
  const trustItems = document.querySelectorAll('.trust-item');
  trustItems.forEach((item, index) => {
    item.style.animation = `float 3s ease-in-out infinite ${index * 0.5}s`;
  });
  
  /* Add smooth number counter animation */
  const animateNumbers = () => {
    const numbers = document.querySelectorAll('[data-count]');
    numbers.forEach(num => {
      const target = parseInt(num.getAttribute('data-count'));
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;
      
      const updateNumber = () => {
        current += increment;
        if (current < target) {
          num.textContent = Math.floor(current);
          requestAnimationFrame(updateNumber);
        } else {
          num.textContent = target;
        }
      };
      
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            updateNumber();
            observer.unobserve(entry.target);
          }
        });
      });
      
      observer.observe(num);
    });
  };
  
  animateNumbers();
  
  /* Add interactive service card hover sound effect (visual feedback) */
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-8px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0) scale(1)';
    });
  });
  
  /* Add smooth scroll indicator */
  const scrollIndicator = document.createElement('div');
  scrollIndicator.className = 'scroll-progress';
  scrollIndicator.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0%;
    height: 3px;
    background: var(--gradient-accent);
    z-index: 1000;
    transition: width 0.1s ease;
  `;
  document.body.appendChild(scrollIndicator);
  
  window.addEventListener('scroll', () => {
    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    scrollIndicator.style.width = scrollPercent + '%';
  });
  
  /* Add keyboard navigation support */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
    }
    
    // Arrow key navigation for pricing tabs
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const tabs = document.querySelectorAll('.ptab');
      const activeTab = document.querySelector('.ptab.active');
      const currentIndex = Array.from(tabs).indexOf(activeTab);
      
      let newIndex;
      if (e.key === 'ArrowLeft') {
        newIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
      } else {
        newIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
      }
      
      tabs[newIndex].click();
    }
  });

  /* ===== FAQ ACCORDION ===== */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other FAQs
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.setAttribute('aria-expanded', 'false');
      });
      
      // Toggle current FAQ
      if (!isActive) {
        item.classList.add('active');
        item.setAttribute('aria-expanded', 'true');
      }
    });
  });
});
