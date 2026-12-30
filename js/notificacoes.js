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

  isIOSSafari() {
    if (typeof navigator === 'undefined') return false;
    const ua = String(navigator.userAgent || '');
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
    return isIOS;
  },

  gerarICS(hora) {
    const cleanHora = (hora && /^\d{2}:\d{2}$/.test(hora)) ? hora : this.getHora();
    const [hh, mm] = cleanHora.split(':').map(n => String(n).padStart(2, '0'));
    const agora = new Date();
    const y = agora.getFullYear();
    const m = String(agora.getMonth() + 1).padStart(2, '0');
    const d = String(agora.getDate()).padStart(2, '0');
    const stamp = `${y}${m}${d}T${hh}${mm}00`;
    const endDate = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), Number(hh), Number(mm) + 5, 0);
    const endStamp = `${endDate.getFullYear()}${String(endDate.getMonth() + 1).padStart(2, '0')}${String(endDate.getDate()).padStart(2, '0')}T${String(endDate.getHours()).padStart(2, '0')}${String(endDate.getMinutes()).padStart(2, '0')}00`;
    const summary = this._isEn()
      ? 'English Autentico — 3-min session'
      : 'English Autentico — Sessao de 3 min';
    const desc = this._isEn()
      ? 'Quick offline review: https://bruno-felipe-conte.github.io/english-autentico/'
      : 'Revisao rapida offline: https://bruno-felipe-conte.github.io/english-autentico/';

    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//English Autentico//PWA v3//PT',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:english-autentico-daily-${hh}${mm}@pwa`,
      `DTSTAMP:${stamp}Z`,
      `DTSTART:${stamp}`,
      `DTEND:${endStamp}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'URL:https://bruno-felipe-conte.github.io/english-autentico/',
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  },

  baixarLembreteICS(hora) {
    const ics = this.gerarICS(hora);
    try {
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'english-autentico-lembrete.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (typeof App !== 'undefined' && typeof App.notificar === 'function') {
        App.notificar(this._isEn() ? '📅 Calendar reminder downloaded (.ics)!' : '📅 Lembrete salvo! Abra o arquivo .ics para adicionar ao Calendário.', 'sucesso');
      }
    } catch (_) {}
    return ics;
  },

  renderGuiaIOS() {
    const isEn = this._isEn();
    const hora = this.getHora();
    return `<div class="notif-ios-guide" style="margin-top:0.65rem;padding:0.65rem 0.75rem;border-radius:10px;background:rgba(200,138,30,0.1);border:1px solid rgba(200,138,30,0.32);font-size:0.78rem;line-height:1.45;color:var(--cor-inchiostro);">
      <strong>📱 ${isEn ? 'iPhone / iPad Safari Notice' : 'Aviso honesto para iPhone / iPad (Safari)'}</strong>
      <p style="margin:0.25rem 0 0.45rem;color:var(--cor-pietra);">
        ${isEn
          ? 'Safari pauses browser notifications when closed. To avoid missing your habit: tap <strong>Share (⬆️) → Add to Home Screen</strong>, and use the native Calendar alarm below (works even offline).'
          : 'O Safari congela alertas web quando o site fecha. Para não perder o ritmo: toque em <strong>Compartilhar (⬆️) → Adicionar à Tela de Início</strong> e adicione o alarme nativo ao Calendário abaixo (toca mesmo sem aba aberta).'}
      </p>
      <button type="button" class="btn-secondario" onclick="Notificacoes.baixarLembreteICS('${hora}')" style="width:100%;font-size:0.78rem;min-height:38px;">
        📅 ${isEn ? 'Add daily alarm to Calendar (.ics)' : 'Adicionar alarme diário ao Calendário (.ics)'}
      </button>
    </div>`;
  },

  renderizarCard() {
    const suporta = typeof window !== 'undefined' && 'Notification' in window;
    const perm = suporta ? Notification.permission : 'unsupported';
    const hora = this.getHora();
    const isEn = this._isEn();
    const isIOS = this.isIOSSafari();

    const { devidas, novas } = this._contarCartas();
    const cartasTexto = devidas + novas > 0
      ? (isEn
        ? `📚 ${devidas} to review · ${novas} new today`
        : `📚 ${devidas} para revisar · ${novas} novas hoje`)
      : (isEn ? '✅ No cards due today' : '✅ Nenhum card pendente hoje');

    const titulo = isEn ? '🔔 Study Reminders' : '🔔 Lembretes de Estudo';
    const icsBtn = `<button type="button" class="btn-secondario" onclick="Notificacoes.baixarLembreteICS(Notificacoes.getHora())" style="margin-top:0.45rem;width:100%;font-size:0.78rem;min-height:38px;">
      📅 ${isEn ? 'Save daily reminder (.ics Calendar)' : 'Salvar alarme diário no Calendário (.ics)'}
    </button>`;
    const iosBlock = isIOS
      ? this.renderGuiaIOS()
      : `<details style="margin-top:0.55rem;font-size:0.76rem;color:var(--cor-pietra);">
          <summary style="cursor:pointer;font-weight:600;">📱 ${isEn ? 'Using iPhone / Safari?' : 'Usa iPhone / Safari? Veja como receber alertas'}</summary>
          ${this.renderGuiaIOS()}
        </details>`;

    if (!suporta) {
      return `<div class="notif-card">
        <div class="notif-titulo">${titulo}</div>
        <div class="notif-status pendente">${isEn ? '📱 Browser push unavailable here' : '📱 Push web indisponível neste navegador'}</div>
        <div class="notif-hora-row" style="margin-top:0.4rem;">
          <label class="notif-hora-label">${isEn ? '⏰ Preferred time:' : '⏰ Horário preferido:'}</label>
          <input type="time" class="notif-hora-input" value="${hora}" onchange="Notificacoes.setHora(this.value)">
        </div>
        ${this.renderGuiaIOS()}
      </div>`;
    }

    if (perm === 'granted') {
      return `<div class="notif-card">
        <div class="notif-titulo">${titulo}</div>
        <div class="notif-status ativo">${isEn ? '✅ Reminders active (web)' : '✅ Lembretes web ativos'}</div>
        <div class="notif-cartas">${cartasTexto}</div>
        <div class="notif-hora-row">
          <label class="notif-hora-label">${isEn ? '⏰ Remind me at:' : '⏰ Lembrar às:'}</label>
          <input type="time" class="notif-hora-input" value="${hora}" onchange="Notificacoes.setHora(this.value)">
        </div>
        ${icsBtn}
        ${iosBlock}
      </div>`;
    }
    if (perm === 'denied') {
      return `<div class="notif-card">
        <div class="notif-titulo">${titulo}</div>
        <div class="notif-status negado">${isEn ? '🚫 Permission denied in browser' : '🚫 Permissão bloqueada no navegador'}</div>
        <p class="notif-dica">${isEn
          ? 'To enable: Browser settings → Notifications → Allow for this site — or use the .ics Calendar alarm below.'
          : 'Ative nas configurações do navegador ou use o alarme nativo do Calendário (.ics) abaixo.'}</p>
        ${icsBtn}
        ${iosBlock}
      </div>`;
    }
    return `<div class="notif-card">
      <div class="notif-titulo">${titulo}</div>
      <div class="notif-status pendente">${isEn ? '💤 Reminders disabled' : '💤 Lembretes desativados'}</div>
      <p class="notif-dica">${isEn
        ? 'Enable a gentle daily reminder — or add an alarm directly to your Calendar (recommended on iOS).'
        : 'Ative um lembrete diário suave — ou adicione o alarme direto ao seu Calendário (recomendado no iPhone).'}</p>
      <button class="btn-primario" onclick="Notificacoes.pedirPermissao()" style="margin-top:0.5rem;width:100%">
        ${isEn ? '🔔 Enable Web Reminders' : '🔔 Ativar Lembretes Web'}
      </button>
      ${icsBtn}
      ${iosBlock}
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
