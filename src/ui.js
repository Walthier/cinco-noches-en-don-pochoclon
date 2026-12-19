/**
 * Controlador de interfaz: aviso inicial, menú principal, Noche personalizada,
 * ajustes, minimapa de cámaras, subtítulos, 6 AM, Game Over y toasts.
 */

import { ANIMATRONICS, ANIMATRONIC_IDS, CAMERA_MAP_VIEWBOX, CUSTOM_NIGHT_PRESETS, ROOMS, ROOM_BY_ID } from './data.js';

export class UIController {
  constructor(actions) {
    this.actions = actions;
    this.toastTimer = null;
    this.camButtons = {};
    this.customLevels = { pollo: 8, cono: 8, cheddar: 6, cascaron: 6 };
    this.customSliders = {};
    this.winTimer = null;

    this.el = {
      screenWarning: document.getElementById('screen-warning'),
      screenMenu: document.getElementById('screen-menu'),
      screenIntro: document.getElementById('screen-intro'),
      screenWin: document.getElementById('screen-win'),
      screenGameOver: document.getElementById('screen-gameover'),
      modalCustom: document.getElementById('modal-custom'),
      modalSettings: document.getElementById('modal-settings'),
      gameHud: document.getElementById('game-hud'),
      toast: document.getElementById('toast-msg'),

      warnFlicker: document.getElementById('warn-reduce-flicker'),
      warnSubs: document.getElementById('warn-subtitles'),
      btnAcceptWarn: document.getElementById('btn-accept-warning'),

      menuStars: document.getElementById('menu-stars'),
      btnMenuMute: document.getElementById('btn-menu-mute'),
      btnMenuFs: document.getElementById('btn-menu-fullscreen'),
      btnNewGame: document.getElementById('btn-new-game'),
      btnContinue: document.getElementById('btn-continue'),
      continueLabel: document.getElementById('continue-label'),
      btnCustomNight: document.getElementById('btn-custom-night'),
      customLockLabel: document.getElementById('custom-lock-label'),
      btnOpenSettings: document.getElementById('btn-open-settings'),

      btnCloseCustom: document.getElementById('btn-close-custom'),
      customPresets: document.getElementById('custom-presets'),
      customSlidersWrap: document.getElementById('custom-sliders'),
      btnStartCustom: document.getElementById('btn-start-custom'),

      btnCloseSettings: document.getElementById('btn-close-settings'),
      btnSettingsDone: document.getElementById('btn-settings-done'),
      btnResetSave: document.getElementById('btn-reset-save'),
      setMaster: document.getElementById('set-master'),
      setSfx: document.getElementById('set-sfx'),
      setVoice: document.getElementById('set-voice'),
      outMaster: document.getElementById('out-master'),
      outSfx: document.getElementById('out-sfx'),
      outVoice: document.getElementById('out-voice'),
      setMuted: document.getElementById('set-muted'),
      setFlicker: document.getElementById('set-flicker'),
      setSubtitles: document.getElementById('set-subtitles'),
      setExplicitSubtitles: document.getElementById('set-explicit-subtitles'),

      btnHudMute: document.getElementById('btn-hud-mute'),
      btnHudFs: document.getElementById('btn-hud-fs'),
      hudHour: document.getElementById('hud-hour'),
      hudNight: document.getElementById('hud-night'),
      btnHangup: document.getElementById('btn-hangup'),
      audioCue: document.getElementById('audio-cue'),
      subtitleBox: document.getElementById('subtitle-box'),
      touchLeft: document.getElementById('touch-left'),
      touchRight: document.getElementById('touch-right'),
      hudPower: document.getElementById('hud-power'),
      hudPowerVal: document.getElementById('hud-power-val'),
      hudUsageBars: document.getElementById('hud-usage-bars'),
      camOverlay: document.getElementById('camera-overlay'),
      camTitle: document.getElementById('cam-title'),
      camMapSvg: document.getElementById('cam-map-svg'),
      camMapButtons: document.getElementById('cam-map-buttons'),
      btnTabletStrip: document.getElementById('btn-tablet-strip'),
      tabletStripLabel: document.getElementById('tablet-strip-label'),

      introNight: document.getElementById('intro-night'),
      introSub: document.getElementById('intro-sub'),

      winClock: document.querySelector('.win-clock'),
      winTitle: document.getElementById('win-title'),
      winText: document.getElementById('win-text'),
      btnWinNext: document.getElementById('btn-win-next'),
      btnWinMenu: document.getElementById('btn-win-menu'),

      goWho: document.getElementById('go-who'),
      goTip: document.getElementById('go-tip'),
      btnRetry: document.getElementById('btn-retry'),
      btnGoMenu: document.getElementById('btn-go-menu'),
    };

    this._buildCameraMap();
    this._buildCustomNight();
    this._bindEvents();
  }

  _buildCameraMap() {
    const vbW = CAMERA_MAP_VIEWBOX.width;
    const vbH = CAMERA_MAP_VIEWBOX.height;
    const office = CAMERA_MAP_VIEWBOX.office;

    if (this.el.camMapSvg) {
      this.el.camMapSvg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
      const roomRects = ROOMS.map(
        (r) => `<rect x="${r.map.x}" y="${r.map.y}" width="${r.map.w}" height="${r.map.h}" rx="3"/>`
      ).join('');
      this.el.camMapSvg.innerHTML = `
        <path d="${CAMERA_MAP_VIEWBOX.connectionsPath}" stroke="#64748b" stroke-width="2" fill="none"/>
        ${roomRects}
        <rect x="${office.x}" y="${office.y}" width="${office.w}" height="${office.h}" rx="3" class="map-office"/>
        <text x="${office.x + office.w / 2}" y="${office.y + office.h / 2 + 3.5}" text-anchor="middle" class="map-office-txt">${office.label}</text>
      `;
    }

    this.el.camMapButtons.innerHTML = '';
    ROOMS.forEach((room) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cam-btn';
      btn.dataset.cam = room.id;
      btn.style.left = `${(room.map.x / vbW) * 100}%`;
      btn.style.top = `${(room.map.y / vbH) * 100}%`;
      btn.style.width = `${(room.map.w / vbW) * 100}%`;
      btn.style.height = `${(room.map.h / vbH) * 100}%`;
      btn.setAttribute('aria-label', `${room.code}: ${room.name}`);
      btn.innerHTML = `<span class="cam-btn-code">${room.code}</span><span class="cam-btn-short">${room.short}</span>`;
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.actions.onSelectCamera(room.id);
      });
      this.el.camMapButtons.appendChild(btn);
      this.camButtons[room.id] = btn;
    });
  }

  _buildCustomNight() {
    this.el.customPresets.innerHTML = '';
    CUSTOM_NIGHT_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn';
      btn.textContent = preset.name;
      btn.addEventListener('click', () => {
        this.customLevels = { ...preset.levels };
        this._syncCustomSliders();
        this.actions.onUiClick();
      });
      this.el.customPresets.appendChild(btn);
    });

    this.el.customSlidersWrap.innerHTML = '';
    ANIMATRONIC_IDS.forEach((id) => {
      const a = ANIMATRONICS[id];
      const card = document.createElement('div');
      card.className = 'slider-card';
      card.innerHTML = `
        <div class="slider-card-head">
          <span style="color:${a.accent}">${a.name}</span>
          <output id="custom-out-${id}">${this.customLevels[id]}</output>
        </div>
        <p class="slider-role">${a.role}</p>
        <input type="range" id="custom-rng-${id}" min="0" max="20" value="${this.customLevels[id]}" aria-label="Nivel de ${a.name}">
      `;
      this.el.customSlidersWrap.appendChild(card);
      const input = card.querySelector('input');
      const output = card.querySelector('output');
      input.addEventListener('input', () => {
        this.customLevels[id] = Number(input.value);
        output.textContent = input.value;
      });
      this.customSliders[id] = { input, output };
    });
  }

  _syncCustomSliders() {
    ANIMATRONIC_IDS.forEach((id) => {
      const s = this.customSliders[id];
      if (!s) return;
      s.input.value = String(this.customLevels[id]);
      s.output.textContent = String(this.customLevels[id]);
    });
  }

  _bindEvents() {
    const e = this.el;

    e.btnAcceptWarn.addEventListener('click', () => {
      this.actions.onAcceptWarning({
        reduceFlicker: e.warnFlicker.checked,
        subtitles: e.warnSubs.checked,
      });
    });

    e.btnMenuMute.addEventListener('click', () => this.actions.onToggleMute());
    e.btnHudMute.addEventListener('click', () => this.actions.onToggleMute());
    e.btnMenuFs.addEventListener('click', () => this.actions.onToggleFullscreen());
    e.btnHudFs.addEventListener('click', () => this.actions.onToggleFullscreen());

    e.btnNewGame.addEventListener('click', () => this.actions.onNewGame());
    e.btnContinue.addEventListener('click', () => this.actions.onContinue());
    e.btnCustomNight.addEventListener('click', () => {
      this.actions.onUiClick();
      e.modalCustom.hidden = false;
    });
    e.btnCloseCustom.addEventListener('click', () => {
      this.actions.onUiClick();
      e.modalCustom.hidden = true;
    });
    e.btnStartCustom.addEventListener('click', () => {
      e.modalCustom.hidden = true;
      this.actions.onStartCustom({ ...this.customLevels });
    });

    e.btnOpenSettings.addEventListener('click', () => {
      this.actions.onUiClick();
      e.modalSettings.hidden = false;
    });
    const closeSettings = () => {
      this.actions.onUiClick();
      e.modalSettings.hidden = true;
    };
    e.btnCloseSettings.addEventListener('click', closeSettings);
    e.btnSettingsDone.addEventListener('click', closeSettings);
    e.btnResetSave.addEventListener('click', () => {
      if (window.confirm('¿Seguro que querés borrar el progreso guardado?')) {
        this.actions.onResetSave();
      }
    });

    const emitSettings = () => {
      e.outMaster.textContent = `${e.setMaster.value}%`;
      e.outSfx.textContent = `${e.setSfx.value}%`;
      e.outVoice.textContent = `${e.setVoice.value}%`;
      this.actions.onSettingsChange({
        masterVolume: Number(e.setMaster.value) / 100,
        sfxVolume: Number(e.setSfx.value) / 100,
        voiceVolume: Number(e.setVoice.value) / 100,
        muted: e.setMuted.checked,
        reduceFlicker: e.setFlicker.checked,
        subtitles: e.setSubtitles.checked,
        explicitSubtitles: e.setExplicitSubtitles.checked,
      });
    };
    [
      e.setMaster,
      e.setSfx,
      e.setVoice,
      e.setMuted,
      e.setFlicker,
      e.setSubtitles,
      e.setExplicitSubtitles,
    ].forEach((ctrl) => {
      ctrl.addEventListener('input', emitSettings);
      ctrl.addEventListener('change', emitSettings);
    });

    // Barra de tablet: toque, clic, Enter o gesto vertical
    let stripStartY = null;
    let stripDidSwipe = false;
    e.btnTabletStrip.addEventListener('pointerdown', (ev) => {
      stripStartY = ev.clientY;
      stripDidSwipe = false;
    });
    e.btnTabletStrip.addEventListener('pointerup', (ev) => {
      if (stripStartY !== null) {
        const dy = ev.clientY - stripStartY;
        stripStartY = null;
        if (dy < -25) {
          stripDidSwipe = true;
          this.actions.onToggleTablet(true);
        } else if (dy > 25) {
          stripDidSwipe = true;
          this.actions.onToggleTablet(false);
        }
      }
    });
    e.btnTabletStrip.addEventListener('click', () => {
      if (stripDidSwipe) {
        stripDidSwipe = false;
        return;
      }
      this.actions.onToggleTablet();
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (!e.modalCustom.hidden) e.modalCustom.hidden = true;
        if (!e.modalSettings.hidden) e.modalSettings.hidden = true;
      }
    });

    // Deslizar hacia abajo sobre la pantalla de cámaras para bajarla
    let camStartY = null;
    e.camOverlay.addEventListener('pointerdown', (ev) => {
      camStartY = ev.clientY;
    });
    e.camOverlay.addEventListener('pointermove', (ev) => {
      if (camStartY !== null && ev.clientY - camStartY > 75) {
        camStartY = null;
        this.actions.onToggleTablet(false);
      }
    });
    e.camOverlay.addEventListener('pointerup', () => {
      camStartY = null;
    });

    // Flechas táctiles laterales
    const bindTurn = (btn, dir) => {
      btn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        this.actions.onEdgeTurn(dir);
      });
      const stop = () => this.actions.onEdgeTurn(0);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('pointerleave', stop);
    };
    bindTurn(e.touchLeft, -1);
    bindTurn(e.touchRight, 1);

    e.btnHangup.addEventListener('click', () => this.actions.onHangup());
    e.btnRetry.addEventListener('click', () => this.actions.onRetry());
    e.btnGoMenu.addEventListener('click', () => this.actions.onBackToMenu());
    e.btnWinMenu.addEventListener('click', () => this.actions.onBackToMenu());
    e.btnWinNext.addEventListener('click', () => this.actions.onNextNight());
  }

  syncSettings(settings) {
    const e = this.el;
    document.body.classList.toggle('reduce-flicker', Boolean(settings.reduceFlicker));
    e.warnFlicker.checked = Boolean(settings.reduceFlicker);
    e.warnSubs.checked = Boolean(settings.subtitles);

    e.setMaster.value = String(Math.round(settings.masterVolume * 100));
    e.setSfx.value = String(Math.round(settings.sfxVolume * 100));
    e.setVoice.value = String(Math.round(settings.voiceVolume * 100));
    e.outMaster.textContent = `${e.setMaster.value}%`;
    e.outSfx.textContent = `${e.setSfx.value}%`;
    e.outVoice.textContent = `${e.setVoice.value}%`;
    e.setMuted.checked = Boolean(settings.muted);
    e.setFlicker.checked = Boolean(settings.reduceFlicker);
    e.setSubtitles.checked = Boolean(settings.subtitles);
    e.setExplicitSubtitles.checked = Boolean(settings.explicitSubtitles);

    e.btnMenuMute.setAttribute('aria-pressed', String(settings.muted));
    e.btnMenuMute.textContent = settings.muted ? '🔇 Silencio' : '🔊 Audio';
    e.btnHudMute.setAttribute('aria-pressed', String(settings.muted));
    e.btnHudMute.textContent = settings.muted ? '🔇' : '🔊';
  }

  syncSave(save) {
    const e = this.el;
    e.btnContinue.disabled = !save.hasStarted;
    e.continueLabel.textContent = save.hasStarted ? `(Noche ${save.currentNight})` : '';

    e.btnCustomNight.disabled = !save.customUnlocked;
    e.customLockLabel.textContent = save.customUnlocked
      ? ''
      : '(bloqueada — ganá la Noche 5)';

    let stars = '';
    if (save.highestCompleted >= 5) stars += '★';
    if (save.beat2020) stars += ' ★';
    e.menuStars.textContent = stars;
    e.menuStars.title = save.beat2020
      ? 'Noche 5 y modo 20/20 completados'
      : save.highestCompleted >= 5
      ? '5 noches completadas'
      : '';
  }

  setMode(mode, info = {}) {
    const e = this.el;
    window.clearTimeout(this.winTimer);

    // Permitir zoom en aviso y menú; bloquear solo durante la pantalla de juego
    const vp = document.getElementById('viewport-meta');
    if (vp) {
      const inGame = mode === 'intro' || mode === 'playing' || mode === 'blackout' || mode === 'jumpscare';
      vp.setAttribute(
        'content',
        inGame
          ? 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
          : 'width=device-width, initial-scale=1.0, viewport-fit=cover'
      );
    }

    e.screenWarning.hidden = mode !== 'warning';
    e.screenMenu.hidden = mode !== 'menu';
    e.screenIntro.hidden = mode !== 'intro';
    e.screenWin.hidden = mode !== 'win';
    e.screenGameOver.hidden = mode !== 'gameover';
    e.gameHud.hidden = mode !== 'playing' && mode !== 'blackout';
    e.modalCustom.hidden = true;
    e.modalSettings.hidden = true;

    if (mode === 'blackout') {
      e.hudPower.hidden = true;
      e.btnTabletStrip.hidden = true;
      e.touchLeft.classList.add('is-hidden');
      e.touchRight.classList.add('is-hidden');
    } else if (mode === 'playing') {
      e.hudPower.hidden = false;
      e.btnTabletStrip.hidden = false;
      e.touchLeft.classList.remove('is-hidden');
      e.touchRight.classList.remove('is-hidden');
    }

    if (mode === 'intro') {
      e.introNight.textContent = info.label || 'Noche 1';
      e.introSub.textContent = info.subtitle || '';
    } else if (mode === 'win') {
      e.winClock.classList.remove('is-six');
      this.winTimer = window.setTimeout(() => e.winClock.classList.add('is-six'), 350);

      if (info.isCustom) {
        e.winTitle.textContent = '¡Noche personalizada superada!';
        e.winText.textContent = 'Sobreviviste hasta el amanecer con tu propia configuración.';
        e.btnWinNext.hidden = true;
      } else if (info.nightNumber >= 5) {
        e.winTitle.textContent = '¡Completaste las 5 noches!';
        e.winText.textContent = '¡Lograste salir de Don Pochoclón! Se desbloqueó la Noche personalizada en el menú principal.';
        e.btnWinNext.hidden = true;
      } else {
        e.winTitle.textContent = `¡Noche ${info.nightNumber} superada!`;
        e.winText.textContent = `Tu progreso se guardó. Preparate para la Noche ${info.nightNumber + 1}.`;
        e.btnWinNext.hidden = false;
        e.btnWinNext.textContent = `Continuar a Noche ${info.nightNumber + 1} →`;
      }
    } else if (mode === 'gameover') {
      e.goWho.textContent = `Te atrapó ${info.name || 'una mascota'} · ${info.nightLabel || ''} (${info.hourText || '12 AM'})`;
      e.goTip.textContent = info.tip || '';
    }
  }

  updateHud({ hourText, nightLabel, power, usageBars, camInfo, cam3Down }) {
    const e = this.el;
    e.hudHour.textContent = hourText;
    e.hudNight.textContent = nightLabel;
    e.hudPowerVal.textContent = `${power}%`;
    e.hudPower.classList.toggle('is-low', power <= 20);

    const bars = e.hudUsageBars.children;
    for (let i = 0; i < bars.length; i++) {
      const b = bars[i];
      b.className = '';
      if (i < usageBars) {
        b.classList.add(i <= 1 ? 'on-green' : i === 2 ? 'on-yellow' : i === 3 ? 'on-orange' : 'on-red');
      }
    }

    if (camInfo && !e.camOverlay.hidden) {
      e.camTitle.textContent = `${camInfo.code} — ${camInfo.name}${camInfo.id === 'cam3' && cam3Down ? ' [SIN SEÑAL]' : ''}`;
    }
  }

  updateTablet(isOpen, activeCam, cam3Down) {
    const e = this.el;
    e.camOverlay.hidden = !isOpen;
    e.btnTabletStrip.setAttribute('aria-pressed', String(isOpen));
    e.tabletStripLabel.textContent = isOpen ? '▼ BAJAR CÁMARAS ▼' : '▲ CÁMARAS ▲';
    e.touchLeft.classList.toggle('is-hidden', isOpen);
    e.touchRight.classList.toggle('is-hidden', isOpen);

    const info = ROOM_BY_ID[activeCam];
    if (info) {
      e.camTitle.textContent = `${info.code} — ${info.name}${info.id === 'cam3' && cam3Down ? ' [SIN SEÑAL]' : ''}`;
    }
    Object.entries(this.camButtons).forEach(([id, btn]) => {
      btn.classList.toggle('is-active', id === activeCam);
      btn.classList.toggle('is-glitch', id === 'cam3' && Boolean(cam3Down));
    });
  }

  setPhoneState(visible, ringing) {
    this.el.btnHangup.hidden = !visible;
    this.el.btnHangup.textContent = ringing ? '📞 Colgar (sonando...)' : '📞 Silenciar llamada';
  }

  setSubtitle(text) {
    this.el.subtitleBox.hidden = !text;
    this.el.subtitleBox.textContent = text;
  }

  setAudioCue(text) {
    this.el.audioCue.hidden = !text;
    this.el.audioCue.textContent = text;
  }

  showToast(message, durationMs = 5200) {
    window.clearTimeout(this.toastTimer);
    this.el.toast.textContent = message;
    this.el.toast.hidden = false;
    this.toastTimer = window.setTimeout(() => {
      this.el.toast.hidden = true;
    }, durationMs);
  }
}
