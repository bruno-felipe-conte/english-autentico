// ============================================================
// onboarding.js — Behavioral Onboarding (B=MAP + Se–Então + 3 Lenses)
// v2-E2: Preserva API pública existente com calibração de hábito
// ============================================================

const Onboarding = {
  STORAGE_KEY: 'en_onboarding_done',
  slideAtual: 0,
  plano: {
    lens: 'iniciante',
    metaMinutos: 5,
    ancoraId: 'noite',
    ancoraHora: '21:30'
  },

  deveExibir() {
    try {
      if (window.location.search.includes('no_onb')) return false;
      return !localStorage.getItem(this.STORAGE_KEY);
    } catch (e) {
      return true;
    }
  },

  selecionarLente(lens, btn) {
    this.plano.lens = lens;
    if (btn && btn.parentElement) {
      btn.parentElement.querySelectorAll('.onb-choice-btn').forEach(b => b.classList.remove('selecionado'));
      btn.classList.add('selecionado');
    }
  },

  selecionarMeta(min, btn) {
    this.plano.metaMinutos = Number(min) || 5;
    if (btn && btn.parentElement) {
      btn.parentElement.querySelectorAll('.onb-choice-btn').forEach(b => b.classList.remove('selecionado'));
      btn.classList.add('selecionado');
    }
  },

  selecionarAncora(ancoraId, hora, btn) {
    this.plano.ancoraId = ancoraId;
    if (hora) {
      this.plano.ancoraHora = hora;
      const inp = document.getElementById('onb-ancora-hora');
      if (inp) inp.value = hora;
    }
    if (btn && btn.parentElement) {
      btn.parentElement.querySelectorAll('.onb-choice-btn').forEach(b => b.classList.remove('selecionado'));
      btn.classList.add('selecionado');
    }
  },

  atualizarHoraCustom(hora) {
    if (hora && /^\d{2}:\d{2}$/.test(hora)) {
      this.plano.ancoraHora = hora;
    }
  },

  mostrar() {
    const modal = document.getElementById('onboarding-modal');
    if (modal) {
      modal.style.display = 'flex';
      this.slideAtual = 0;
      this.atualizarSlides();
    }
  },

  concluir() {
    try {
      localStorage.setItem(this.STORAGE_KEY, '1');
    } catch (e) {}
    if (typeof BackupReminder !== 'undefined' && typeof BackupReminder.registrarTimestamp === 'function') {
      try {
        const temAviso = localStorage.getItem(BackupReminder.CHAVE_STORAGE) || localStorage.getItem(BackupReminder.CHAVE_FALLBACK);
        if (!temAviso) BackupReminder.registrarTimestamp();
      } catch (_) {}
    }
    if (typeof HabitEngine !== 'undefined' && typeof HabitEngine.setHabitPlan === 'function') {
      HabitEngine.setHabitPlan(this.plano);
    }
    const modal = document.getElementById('onboarding-modal');
    if (modal) modal.style.display = 'none';
  },

  pularTudo() {
    this.concluir();
  },

  proximoSlide() {
    const slides = document.querySelectorAll('.onb-slide');
    if (this.slideAtual < slides.length - 1) {
      this.slideAtual++;
      this.atualizarSlides();
    } else {
      this.concluir();
    }
  },

  anteriorSlide() {
    if (this.slideAtual > 0) {
      this.slideAtual--;
      this.atualizarSlides();
    }
  },

  irParaSlide(index) {
    this.slideAtual = index;
    this.atualizarSlides();
  },

  atualizarSlides() {
    const slides = document.querySelectorAll('.onb-slide');
    const dots = document.querySelectorAll('.onb-dot');

    slides.forEach((slide, idx) => {
      slide.classList.toggle('active', idx === this.slideAtual);
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === this.slideAtual);
    });

    const btnPrev = document.getElementById('onb-btn-prev');
    const btnNext = document.getElementById('onb-btn-next');

    if (btnPrev) {
      btnPrev.style.visibility = this.slideAtual === 0 ? 'hidden' : 'visible';
    }

    if (btnNext) {
      if (this.slideAtual === slides.length - 1) {
        btnNext.textContent = (typeof I18n !== 'undefined' && I18n.t) ? I18n.t('ob_get_started') : 'Começar! 🚀';
      } else {
        btnNext.textContent = (typeof I18n !== 'undefined' && I18n.t) ? I18n.t('tour_next_btn') : 'Próximo →';
      }
    }
  }
};

window.Onboarding = Onboarding;
