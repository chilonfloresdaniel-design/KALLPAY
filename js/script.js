window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.classList.add('fade-out');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 1000);
    }, 2400);
  }
});

const header = document.querySelector('header');
const botonArriba = document.getElementById('arriba');
const elementos = document.querySelectorAll('.reveal');
const observar = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');

      const counters = entrada.target.querySelectorAll('.count-up');
      counters.forEach((counter) => {
        const targetValue = Number(counter.dataset.target) || 0;
        const duration = 1400;
        const startTime = performance.now();

        const update = (time) => {
          const progress = Math.min((time - startTime) / duration, 1);
          const currentValue = Math.floor(progress * targetValue);
          counter.textContent = currentValue;
          if (progress < 1) {
            requestAnimationFrame(update);
          } else {
            counter.textContent = targetValue;
          }
        };

        requestAnimationFrame(update);
      });

      observar.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });

elementos.forEach((el) => observar.observe(el));

const handleScroll = () => {
  const scrollY = window.scrollY;
  if (scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  const imagen = document.querySelector('.hero-imagen img');
  if (imagen) {
    imagen.style.transform = `translateY(${scrollY * 0.06}px)`;
  }

  if (scrollY > 500) {
    botonArriba.classList.add('show');
  } else {
    botonArriba.classList.remove('show');
  }
};

window.addEventListener('scroll', handleScroll);
handleScroll();

const botones = document.querySelectorAll('.boton');
botones.forEach((boton) => {
  boton.addEventListener('mouseenter', () => {
    boton.style.transform = 'translateY(-4px) scale(1.02)';
  });
  boton.addEventListener('mouseleave', () => {
    boton.style.transform = 'translateY(0px) scale(1)';
  });
});

botonArriba.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.querySelectorAll('a[href^="#"]').forEach((ancla) => {
  ancla.addEventListener('click', function (e) {
    e.preventDefault();
    const destino = document.querySelector(this.getAttribute('href'));
    if (destino) {
      destino.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const themeToggle = document.getElementById('themeToggle');

const setTheme = (theme) => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('kallpay-theme', theme);
};

const savedTheme = localStorage.getItem('kallpay-theme');
if (savedTheme) {
  setTheme(savedTheme);
} else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
  setTheme('dark');
} else {
  setTheme('light');
}

themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  setTheme(nextTheme);
});

const updateMenuButton = () => {
  const isOpen = navMenu.classList.contains('show');
  menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  navMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
};

menuToggle.addEventListener('click', () => {
  navMenu.classList.toggle('show');
  updateMenuButton();
});

document.querySelectorAll('#navMenu a').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('show');
    updateMenuButton();
  });
});

updateMenuButton();

// Comprueba si existe la versión PDF del informe y actualiza enlaces dinámicamente
(async function checkPdfAndSwapLinks() {
  const pdfUrl = 'docs/trabajo%20de%20investigacion.pdf';
  try {
    const resp = await fetch(pdfUrl, { method: 'HEAD' });
    if (resp.ok) {
      document.querySelectorAll('a[href*="trabajokallpay.docx"]').forEach((a) => {
        a.href = pdfUrl;
        a.setAttribute('download', 'trabajo de investigacion.pdf');
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        if (/informe/i.test(a.textContent)) {
          a.textContent = a.textContent.replace(/informe/ig, 'informe (PDF)');
        }
      });
    }
  } catch (e) {
    // Silencioso: fetch puede fallar en file:// o sin red; no interrumpe la página
  }
})();