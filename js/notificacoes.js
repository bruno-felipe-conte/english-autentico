// notificacoes.js — Study reminders via Push Notifications (PT/EN, ethical copy)

const Notificacoes = {
  STORAGE_KEY: 'en_notif_hora',
  STORAGE_PERM: 'en_notif_perm',

  _isEn() {
    return typeof I18n !== 'undefined' && I18n.idioma === 'en';
  },

  _montarCorpo(devidas, novas) {
    const isEn = this._isEn();
    const total = devidas + novas;
    const ancora = (typeof HabitEngine !== 'undefined' && typeof HabitEngine.formatAncoraPhrase === 'function')
      ? HabitEngine.formatAncoraPhrase()
      : '';
    const prefix = ancora ? `${ancora}: ` : '';
    if (total === 0) {
      return isEn
        ? `${prefix}✅ No cards due today — nice rhythm!`
        : `${prefix}✅ Nenhum card pendente hoje — ótimo ritmo!`;
    }
    if (devidas > 0 && novas > 0) {
      return isEn
        ? `${prefix}📚 ${devidas} review${devidas !== 1 ? 's' : ''} + ${novas} new word${novas !== 1 ? 's' : ''} ready for a quick 3-min session.`
        : `${prefix}📚 ${devidas} revis${devidas !== 1 ? 'ões' : 'ão'} + ${novas} palavra${novas !== 1 ? 's' : ''} nova${novas !== 1 ? 's' : ''} para uma sessão rápida de 3 min.`;
    }
    if (devidas > 0) {
      return isEn
        ? `${prefix}⏰ ${devidas} card${devidas !== 1 ? 's' : ''} ready for a gentle 2-min review.`
        : `${prefix}⏰ ${devidas} card${devidas !== 1 ? 's' : ''} pronto${devidas !== 1 ? 's' : ''} para uma revisão leve de 2 min.`;
    }
    return isEn
      ? `${prefix}🌱 ${novas} new word${novas !== 1 ? 's' : ''} ready when you are.`
      : `${prefix}🌱 ${novas} palavra${novas !== 1 ? 's' : ''} nova${novas !== 1 ? 's' : ''} pronta${novas !== 1 ? 's' : ''} quando você puder.`;
  },

  async pedirPermissao() {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';

    const result = await Notification.requestPermission();
    try { localStorage.setItem(this.STORAGE_PERM, result); } catch (_) {}

    if (result === 'granted') {
      if (typeof App !== 'undefined') {
        App.notificar(this._isEn() ? '🔔 Reminders enabled!' : '🔔 Lembretes ativados!', 'sucesso');
      }
      this.agendarHoje();
    }
    return result;
  },

  habilitado() {
    return ('Notification' in window) && Notification.permission === 'granted';
  },

  agendarHoje() {
    if (!this.habilitado()) return;
    if (!('serviceWorker' in navigator)) return;

    const horaStr = this.getHora();
    const [h, m] = horaStr.split(':').map(Number);
    const agora = new Date();
    const alvo = new Date();
    alvo.setHours(h, m, 0, 0);

    if (alvo <= agora) alvo.setDate(alvo.getDate() + 1);

    const delayMs = alvo.getTime() - agora.getTime();
    const { devidas, novas } = this._contarCartas();
    const corpo = this._montarCorpo(devidas, novas);

    navigator.serviceWorker.ready.then(reg => {
      reg.active?.postMessage({
        type: 'AGENDAR_LEMBRETE',
        delayMs,
        titulo: '🇺🇸 English Autentico',
        corpo,
        tag: 'english-review',
      });
    });
  },

  getHora() {
    try { return localStorage.getItem(this.STORAGE_KEY) || '20:00'; } catch (_) { return '20:00'; }
  },

  setHora(hora) {
    try { localStorage.setItem(this.STORAGE_KEY, hora); } catch (_) {}
    this.agendarHoje();
    if (typeof App !== 'undefined') {
      App.notificar(this._isEn() ? `🔔 Reminder set for ${hora}` : `🔔 Lembrete definido para ${hora}`, 'sucesso');
    }
  },

  _contarCartas() {
    const p = typeof App !== 'undefined' ? App.estado.progresso : null;
    if (!p) return { devidas: 0, novas: 0 };
    const agora = Date.now();
    let devidas = 0, novas = 0;
    p.templos_desbloqueados.forEach(num => {
      const data = App.estado.templosData[num];
      if (!data || !data.palavras) return;
      data.palavras.forEach(pw => {
        const f = App.estado.flashcardData[pw.id];
        if (!f || f.state === 'new') { novas++; }
        else if ((f.nextReview || 0) <= agora) { devidas++; }
      });
    });
    return { devidas, novas };
  },

  renderizarCard() {
    const suporta = 'Notification' in window;
    const perm = suporta ? Notification.permission : 'unsupported';
    const hora = this.getHora();
    const isEn = this._isEn();

    if (!suporta) return '';

    const { devidas, novas } = this._contarCartas();

    const cartasTexto = devidas + novas > 0
      ? (isEn
        ? `📚 ${devidas} to review · ${novas} new today`
        : `📚 ${devidas} para revisar · ${novas} novas hoje`)
      : (isEn ? '✅ No cards due today' : '✅ Nenhum card pendente hoje');

    const titulo = isEn ? '🔔 Study Reminders' : '🔔 Lembretes de Estudo';

    if (perm === 'granted') {
      return `<div class="notif-card">
        <div class="notif-titulo">${titulo}</div>
        <div class="notif-status ativo">${isEn ? '✅ Reminders active' : '✅ Lembretes ativos'}</div>
        <div class="notif-cartas">${cartasTexto}</div>
        <div class="notif-hora-row">
          <label class="notif-hora-label">${isEn ? '⏰ Remind me at:' : '⏰ Lembrar às:'}</label>
          <input type="time" class="notif-hora-input" value="${hora}" onchange="Notificacoes.setHora(this.value)">
        </div>
      </div>`;
    }
    if (perm === 'denied') {
      return `<div class="notif-card">
        <div class="notif-titulo">${titulo}</div>
        <div class="notif-status negado">${isEn ? '🚫 Permission denied in browser' : '🚫 Permissão bloqueada no navegador'}</div>
        <p class="notif-dica">${isEn
          ? 'To enable: Browser settings → Notifications → Allow for this site.'
          : 'Para ativar: Configurações do navegador → Notificações → Permitir para este site.'}</p>
      </div>`;
    }
    return `<div class="notif-card">
      <div class="notif-titulo">${titulo}</div>
      <div class="notif-status pendente">${isEn ? '💤 Reminders disabled' : '💤 Lembretes desativados'}</div>
      <p class="notif-dica">${isEn
        ? 'Enable a gentle daily reminder at your preferred time.'
        : 'Ative um lembrete diário suave no horário que melhor combina com sua rotina.'}</p>
      <button class="btn-primario" onclick="Notificacoes.pedirPermissao()" style="margin-top:0.5rem;width:100%">
        ${isEn ? '🔔 Enable Reminders' : '🔔 Ativar Lembretes'}
      </button>
    </div>`;
  },

  init() {
    if (this.habilitado()) {
      this.agendarHoje();
      this._agendarTimerLocal();
    }
  },

  _agendarTimerLocal() {
    if (!this.habilitado()) return;
    const horaStr = this.getHora();
    const [h, m] = horaStr.split(':').map(Number);
    const agora = new Date();
    const alvo = new Date();
    alvo.setHours(h, m, 0, 0);
    if (alvo <= agora) alvo.setDate(alvo.getDate() + 1);
    const delay = alvo.getTime() - agora.getTime();
    if (this._timer) clearTimeout(this._timer);
    this._timer = setTimeout(() => {
      const { devidas, novas } = this._contarCartas();
      const body = this._montarCorpo(devidas, novas);
      new Notification('🇺🇸 English Autentico', { body, icon: './icons/icon.svg', tag: 'english-review' });
      setTimeout(() => this._agendarTimerLocal(), 60000);
    }, delay);
  },

  _timer: null,
};
