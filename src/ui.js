/**
 * Controlador de interfaz: aviso inicial, menú principal, Noche personalizada,
 * ajustes, minimapa de cámaras, subtítulos, 6 AM, Game Over y toasts.
 */

import {
  ALL_ANIMATRONIC_IDS,
  ANIMATRONICS,
  CAMERA_MAP_VIEWBOX,
  CUSTOM_NIGHT_PRESETS,
  ROOMS,
  ROOM_BY_ID,
  SALERITO_CONFIG,
} from './data.js';
import { AVISO_CONTENIDO } from './data/aviso.js';
import {
  MENU_ANIMATION_CONFIG,
  MENU_BACKGROUND,
  MENU_CHARACTERS,
  MENU_STYLE_CONFIG,
} from './data/menu.js';
import { getMenuSilhouetteSvg } from './art/menuSilhouettes.js';

export class UIController {
  constructor(actions) {
    this.actions = actions;
    this.toastTimer = null;
    this.camButtons = {};
    this.customLevels = { pollo: 8, cono: 8, cheddar: 6, cascaron: 6, salerito: 6, fundador: 6 };
    this.customSaleritoDrain = SALERITO_CONFIG.customDrainDefault;
    this.customSliders = {};
    this.customDrainCtrl = null;
    this.winTimer = null;
    this.finalDiarioTimer = null;
    this.crankDrag = null;
    this.diarioState = null;

    // Estado de la portada grupal y navegación por teclado del menú principal
    this.currentMode = 'warning';
    this.menuItems = [];
    this.selectedMenuIndex = 0;
    this.menuCharLayers = {};
    this.menuBlinkTimer = null;
    this.menuBlinkEndTimer = null;
    this.menuRareTimer = null;
    this.menuRareEndTimer = null;
    this.lastBlinkCharId = null;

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

      warnHeader: document.getElementById('warn-header'),
      warnStamp: document.getElementById('warn-stamp'),
      warnTitle: document.getElementById('warn-title'),
      warnAlertTitle: document.getElementById('warn-alert-title'),
      warnAlertList: document.getElementById('warn-alert-list'),
      warnRecommendation: document.getElementById('warn-recommendation'),
      warnSettingsNote: document.getElementById('warn-settings-note'),
      warnReducedMotionNote: document.getElementById('warn-reduced-motion-note'),
      btnAcceptWarn: document.getElementById('btn-accept-warning'),
      btnWarningSettings: document.getElementById('btn-warning-settings'),

      menuBgLayer: document.getElementById('menu-bg-layer'),
      menuBandGroup: document.getElementById('menu-band-group'),
      menuNav: document.getElementById('menu-nav'),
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
      customExtraWrap: document.getElementById('custom-extra'),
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
      setCallSubtitles: document.getElementById('set-call-subtitles'),
      setSubtitles: document.getElementById('set-subtitles'),
      setSaleritoHold: document.getElementById('set-salerito-hold'),
      setRelaxedMode: document.getElementById('set-relaxed-mode'),
      setShowNewspapers: document.getElementById('set-show-newspapers'),
      btnViewNewspapers: document.getElementById('btn-view-newspapers'),
      btnViewWarning: document.getElementById('btn-view-warning'),

      screenDiarios: document.getElementById('screen-diarios'),
      diarioLive: document.getElementById('diario-live'),
      diarioPaper: document.getElementById('diario-paper'),
      diarioCabecera: document.getElementById('diario-cabecera'),
      diarioFecha: document.getElementById('diario-fecha'),
      diarioTitular: document.getElementById('diario-titular'),
      diarioCuerpo: document.getElementById('diario-cuerpo'),
      diarioTapHint: document.getElementById('diario-tap-hint'),
      diarioCounter: document.getElementById('diario-counter'),
      btnDiarioNext: document.getElementById('btn-diario-next'),
      btnDiarioSkip: document.getElementById('btn-diario-skip'),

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
      btnOrderBell: document.getElementById('btn-order-bell'),
      bellPips: document.getElementById('bell-pips'),
      bellMeta: document.getElementById('bell-meta'),
      btnFryerReset: document.getElementById('btn-fryer-reset'),
      fryerLabel: document.getElementById('fryer-label'),
      btnReplayCall: document.getElementById('btn-replay-call'),
      replayCallLabel: document.getElementById('replay-call-label'),

      saleritoTutorial: document.getElementById('salerito-tutorial'),
      saleritoTutorialText: document.getElementById('salerito-tutorial-text'),
      btnSkipTutorial: document.getElementById('btn-skip-tutorial'),
      saleritoPanel: document.getElementById('salerito-panel'),
      saleritoPopFx: document.getElementById('salerito-pop-fx'),
      saleritoPopcornGroup: document.getElementById('salerito-popcorn-group'),
      saleritoPct: document.getElementById('salerito-pct'),
      saleritoStatus: document.getElementById('salerito-status'),
      saleritoCrankWrap: document.getElementById('salerito-crank-wrap'),
      saleritoCrank: document.getElementById('salerito-crank'),
      saleritoCrankArm: document.getElementById('salerito-crank-arm'),
      saleritoHoldWrap: document.getElementById('salerito-hold-wrap'),
      btnSaleritoHold: document.getElementById('btn-salerito-hold'),

      introNight: document.getElementById('intro-night'),
      introSub: document.getElementById('intro-sub'),

      winClock: document.querySelector('.win-clock'),
      winTitle: document.getElementById('win-title'),
      winText: document.getElementById('win-text'),
      winActions: document.querySelector('.win-actions'),
      btnWinNext: document.getElementById('btn-win-next'),
      btnWinMenu: document.getElementById('btn-win-menu'),

      goWho: document.getElementById('go-who'),
      goTip: document.getElementById('go-tip'),
      btnRetry: document.getElementById('btn-retry'),
      btnGoMenu: document.getElementById('btn-go-menu'),
    };

    this._populateWarningForm();
    this._buildMenuPortrait();
    this._buildCameraMap();
    this._buildCustomNight();
    this._applySaleritoTheme();
    this._bindEvents();
  }

  _buildMenuPortrait() {
    const e = this.el;
    if (e.screenMenu && MENU_STYLE_CONFIG) {
      e.screenMenu.style.setProperty('--menu-static-opacity', String(MENU_STYLE_CONFIG.staticOverlayOpacity ?? 0.42));
      e.screenMenu.style.setProperty('--menu-left-vignette', String(MENU_STYLE_CONFIG.leftVignetteOpacity ?? 0.94));
      e.screenMenu.style.setProperty('--menu-spotlight-tint', MENU_STYLE_CONFIG.spotlightTint || 'rgba(210, 140, 82, 0.09)');
    }

    if (e.menuBgLayer && MENU_BACKGROUND.src) {
      const bgImg = document.createElement('img');
      bgImg.className = 'menu-bg-img';
      bgImg.src = MENU_BACKGROUND.src;
      bgImg.alt = MENU_BACKGROUND.alt || '';
      bgImg.loading = 'lazy';
      bgImg.decoding = 'async';
      e.menuBgLayer.appendChild(bgImg);
    }

    if (!e.menuBandGroup) return;
    e.menuBandGroup.innerHTML = '';
    this.menuCharLayers = {};

    MENU_CHARACTERS.filter((char) => char.enabled !== false).forEach((char) => {
      const wrap = document.createElement('div');
      wrap.className = `menu-char ${char.layerClass}`;
      wrap.dataset.charId = char.id;
      if (char.aspectRatio) {
        wrap.style.aspectRatio = char.aspectRatio;
      }
      if (char.layout) {
        if (char.layout.left !== undefined) wrap.style.left = `${char.layout.left}%`;
        if (char.layout.bottom !== undefined) wrap.style.bottom = `${char.layout.bottom}%`;
        if (char.layout.width !== undefined) wrap.style.width = `${char.layout.width}%`;
        if (char.layout.zIndex !== undefined) wrap.style.zIndex = String(char.layout.zIndex);
        if (char.layout.rotateDeg) {
          wrap.style.setProperty('--char-rot', `${char.layout.rotateDeg}deg`);
        }
      }

      if (char.src) {
        const img = document.createElement('img');
        img.className = 'menu-char-img';
        img.src = char.src;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        wrap.appendChild(img);
      } else {
        const media = document.createElement('div');
        media.className = 'menu-char-media';
        media.innerHTML = getMenuSilhouetteSvg(char.id);
        wrap.appendChild(media);
      }

      let eyesLayer = null;
      const eyeNodes = [];
      if (char.hasGlowingEyes && Array.isArray(char.eyes) && char.eyes.length > 0) {
        eyesLayer = document.createElement('div');
        eyesLayer.className = 'menu-char-eyes';
        eyesLayer.setAttribute('aria-hidden', 'true');
        char.eyes.forEach((eye) => {
          const dot = document.createElement('span');
          dot.className = `menu-eye menu-eye-${eye.side}`;
          dot.style.left = `${eye.x}%`;
          dot.style.top = `${eye.y}%`;
          dot.style.width = `${eye.size}%`;
          dot.style.aspectRatio = '1 / 1';
          dot.style.setProperty('--eye-color', char.eyeColor);
          dot.style.setProperty('--eye-glow', char.eyeGlow);
          dot.style.setProperty('--eye-base-opacity', String(eye.opacity ?? 0.96));
          eyesLayer.appendChild(dot);
          eyeNodes.push(dot);
        });
        wrap.appendChild(eyesLayer);
      }

      e.menuBandGroup.appendChild(wrap);
      this.menuCharLayers[char.id] = { config: char, root: wrap, eyesLayer, eyeNodes };
    });

    this.menuItems = [e.btnNewGame, e.btnContinue, e.btnCustomNight, e.btnOpenSettings].filter(Boolean);
    this._selectMenuIndex(0, false);
  }

  _isReducedMotionActive() {
    if (document.body.classList.contains('reduce-flicker')) return true;
    try {
      return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    } catch {
      return false;
    }
  }

  _stopMenuAnimations() {
    window.clearTimeout(this.menuBlinkTimer);
    window.clearTimeout(this.menuBlinkEndTimer);
    window.clearTimeout(this.menuRareTimer);
    window.clearTimeout(this.menuRareEndTimer);
    this.menuBlinkTimer = null;
    this.menuBlinkEndTimer = null;
    this.menuRareTimer = null;
    this.menuRareEndTimer = null;

    Object.values(this.menuCharLayers).forEach(({ root, eyesLayer, eyeNodes }) => {
      root.classList.remove('is-fading');
      eyesLayer?.classList.remove('is-blinking');
      eyeNodes.forEach((dot) => dot.classList.remove('is-eye-out'));
    });
  }

  _syncMenuAnimations() {
    this._stopMenuAnimations();
    if (this.currentMode !== 'menu' || this._isReducedMotionActive()) return;
    this._scheduleMenuBlink();
    this._scheduleMenuRareEvent();
  }

  _scheduleMenuBlink() {
    const cfg = MENU_ANIMATION_CONFIG;
    const delay = cfg.eyeBlinkMinMs + Math.random() * (cfg.eyeBlinkMaxMs - cfg.eyeBlinkMinMs);
    this.menuBlinkTimer = window.setTimeout(() => {
      if (this.currentMode !== 'menu' || this._isReducedMotionActive()) return;
      const candidates = Object.values(this.menuCharLayers).filter(
        (c) => c.config.hasGlowingEyes && c.eyesLayer && c.config.id !== this.lastBlinkCharId
      );
      if (candidates.length === 0) return;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      this.lastBlinkCharId = chosen.config.id;
      chosen.eyesLayer.classList.add('is-blinking');
      this.menuBlinkEndTimer = window.setTimeout(() => {
        chosen.eyesLayer?.classList.remove('is-blinking');
        if (this.currentMode === 'menu' && !this._isReducedMotionActive()) {
          this._scheduleMenuBlink();
        }
      }, cfg.eyeBlinkDurationMs);
    }, delay);
  }

  _scheduleMenuRareEvent() {
    const cfg = MENU_ANIMATION_CONFIG;
    const delay = cfg.rareEventMinMs + Math.random() * (cfg.rareEventMaxMs - cfg.rareEventMinMs);
    this.menuRareTimer = window.setTimeout(() => {
      if (this.currentMode !== 'menu' || this._isReducedMotionActive()) return;
      const fundadorLayer = this.menuCharLayers.fundador;
      const eyeCandidates = Object.values(this.menuCharLayers)
        .filter((c) => c.config.hasGlowingEyes && c.eyeNodes.length > 0)
        .flatMap((c) => c.eyeNodes);

      const fadeFundador = Boolean(fundadorLayer) && (eyeCandidates.length === 0 || Math.random() < 0.5);
      if (fadeFundador) {
        fundadorLayer.root.classList.add('is-fading');
        this.menuRareEndTimer = window.setTimeout(() => {
          fundadorLayer.root.classList.remove('is-fading');
          if (this.currentMode === 'menu' && !this._isReducedMotionActive()) {
            this._scheduleMenuRareEvent();
          }
        }, cfg.rareFundadorFadeMs);
      } else if (eyeCandidates.length > 0) {
        const chosenEye = eyeCandidates[Math.floor(Math.random() * eyeCandidates.length)];
        chosenEye.classList.add('is-eye-out');
        this.menuRareEndTimer = window.setTimeout(() => {
          chosenEye.classList.remove('is-eye-out');
          if (this.currentMode === 'menu' && !this._isReducedMotionActive()) {
            this._scheduleMenuRareEvent();
          }
        }, cfg.rareEyeOutDurationMs);
      }
    }, delay);
  }

  _selectMenuIndex(index, playTick = false, focusBtn = false) {
    if (!this.menuItems.length) return;
    const target = this.menuItems[index];
    if (!target || target.disabled) return;
    const changed = index !== this.selectedMenuIndex;
    this.selectedMenuIndex = index;
    this.menuItems.forEach((btn, i) => {
      btn.classList.toggle('is-selected', i === index && !btn.disabled);
    });
    if (focusBtn) {
      target.focus();
    }
    if (playTick && changed) {
      this.actions.onMenuTick?.();
    }
  }

  _stepMenuSelection(dir) {
    const total = this.menuItems.length;
    if (!total) return;
    let next = this.selectedMenuIndex;
    for (let i = 0; i < total; i++) {
      next = (next + dir + total) % total;
      if (!this.menuItems[next].disabled) {
        this._selectMenuIndex(next, true, true);
        return;
      }
    }
  }

  _populateWarningForm() {
    const e = this.el;
    if (e.warnHeader) e.warnHeader.textContent = AVISO_CONTENIDO.cabecera;
    if (e.warnStamp) e.warnStamp.textContent = AVISO_CONTENIDO.sello;
    if (e.warnTitle) e.warnTitle.textContent = AVISO_CONTENIDO.titulo;
    if (e.warnAlertTitle) e.warnAlertTitle.textContent = AVISO_CONTENIDO.alertaTitulo;
    if (e.warnAlertList) {
      e.warnAlertList.innerHTML = AVISO_CONTENIDO.alertaItems.map((t) => `<li>${t}</li>`).join('');
    }
    if (e.warnRecommendation) e.warnRecommendation.textContent = AVISO_CONTENIDO.recomendacion;
    if (e.warnSettingsNote) e.warnSettingsNote.textContent = AVISO_CONTENIDO.notaAjustes;
    if (e.warnReducedMotionNote) e.warnReducedMotionNote.textContent = AVISO_CONTENIDO.notaReducedMotion;
    if (e.btnAcceptWarn) e.btnAcceptWarn.textContent = AVISO_CONTENIDO.botonEntrar;
    if (e.btnWarningSettings) e.btnWarningSettings.textContent = AVISO_CONTENIDO.enlaceAjustes;
  }

  setReducedMotionNotice(visible) {
    if (this.el.warnReducedMotionNote) {
      this.el.warnReducedMotionNote.hidden = !visible;
    }
  }

  _applySaleritoTheme() {
    const p = this.el.saleritoPanel;
    const c = SALERITO_CONFIG.bucketColors;
    if (!p || !c) return;
    p.style.setProperty('--sal-stripe-a', c.stripeA);
    p.style.setProperty('--sal-stripe-b', c.stripeB);
    p.style.setProperty('--sal-rim', c.rim);
    p.style.setProperty('--sal-pop-a', c.popcornA);
    p.style.setProperty('--sal-pop-b', c.popcornB);
    p.style.setProperty('--sal-warn', c.warning);
    p.style.setProperty('--sal-danger', c.danger);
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
        this.customSaleritoDrain = preset.saleritoDrain ?? SALERITO_CONFIG.customDrainDefault;
        this._syncCustomSliders();
        this.actions.onUiClick();
      });
      this.el.customPresets.appendChild(btn);
    });

    this.el.customSlidersWrap.innerHTML = '';
    ALL_ANIMATRONIC_IDS.forEach((id) => {
      const a = ANIMATRONICS[id];
      const val = this.customLevels[id] ?? 0;
      const card = document.createElement('div');
      card.className = 'slider-card';
      card.innerHTML = `
        <div class="slider-card-head">
          <span style="color:${a.accent}">${a.name}</span>
          <output id="custom-out-${id}">${val}</output>
        </div>
        <p class="slider-role">${a.role}</p>
        <input type="range" id="custom-rng-${id}" min="0" max="20" value="${val}" aria-label="Nivel de ${a.name}">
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

    // Slider dedicado para velocidad de desgaste de Salerito en Noche personalizada
    if (this.el.customExtraWrap) {
      this.el.customExtraWrap.innerHTML = `
        <div class="slider-card">
          <div class="slider-card-head">
            <span style="color:${SALERITO_CONFIG.accent}">Velocidad de desgaste (${SALERITO_CONFIG.name})</span>
            <output id="custom-out-salerito-drain">${this.customSaleritoDrain.toFixed(1)}x</output>
          </div>
          <p class="slider-role">Controla qué tan rápido se vacía el balde de pochoclos en CAM 07</p>
          <input
            type="range"
            id="custom-rng-salerito-drain"
            min="${SALERITO_CONFIG.customDrainMin}"
            max="${SALERITO_CONFIG.customDrainMax}"
            step="${SALERITO_CONFIG.customDrainStep}"
            value="${this.customSaleritoDrain}"
            aria-label="Velocidad de desgaste de ${SALERITO_CONFIG.name}"
          >
        </div>
      `;
      const input = this.el.customExtraWrap.querySelector('input');
      const output = this.el.customExtraWrap.querySelector('output');
      input.addEventListener('input', () => {
        this.customSaleritoDrain = Number(input.value);
        output.textContent = `${this.customSaleritoDrain.toFixed(1)}x`;
      });
      this.customDrainCtrl = { input, output };
    }
  }

  _syncCustomSliders() {
    ALL_ANIMATRONIC_IDS.forEach((id) => {
      const s = this.customSliders[id];
      if (!s) return;
      const val = this.customLevels[id] ?? 0;
      s.input.value = String(val);
      s.output.textContent = String(val);
    });
    if (this.customDrainCtrl) {
      this.customDrainCtrl.input.value = String(this.customSaleritoDrain);
      this.customDrainCtrl.output.textContent = `${this.customSaleritoDrain.toFixed(1)}x`;
    }
  }

  _bindEvents() {
    const e = this.el;

    e.btnAcceptWarn.addEventListener('click', () => {
      this.actions.onAcceptWarning();
    });
    e.btnWarningSettings?.addEventListener('click', () => {
      this.actions.onUiClick();
      e.modalSettings.hidden = false;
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

    // Cursor ">" y tick sonoro al pasar el mouse o enfocar opciones del menú principal
    this.menuItems.forEach((btn, idx) => {
      btn.addEventListener('pointerenter', (ev) => {
        if (ev.pointerType === 'touch' || btn.disabled) return;
        this._selectMenuIndex(idx, true, false);
      });
      btn.addEventListener('focus', () => {
        if (btn.disabled) return;
        this._selectMenuIndex(idx, false, false);
      });
    });
    e.btnCloseCustom.addEventListener('click', () => {
      this.actions.onUiClick();
      e.modalCustom.hidden = true;
    });
    e.btnStartCustom.addEventListener('click', () => {
      e.modalCustom.hidden = true;
      this.actions.onStartCustom({ ...this.customLevels }, { saleritoDrain: this.customSaleritoDrain });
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
    e.btnViewNewspapers?.addEventListener('click', () => {
      this.actions.onViewNewspapers?.();
    });
    e.btnViewWarning?.addEventListener('click', () => {
      this.actions.onUiClick();
      e.modalSettings.hidden = true;
      this.actions.onViewWarning?.();
    });

    // Pantalla de recortes de diario: clic/toque en el papel, botones y teclado accesible
    if (e.btnDiarioNext) {
      e.btnDiarioNext.addEventListener('click', () => this._advanceDiario());
    }
    if (e.btnDiarioSkip) {
      e.btnDiarioSkip.addEventListener('click', () => this._closeDiario(true));
    }
    if (e.diarioPaper) {
      let paperDownY = 0;
      let paperDownX = 0;
      e.diarioPaper.addEventListener('pointerdown', (ev) => {
        paperDownX = ev.clientX;
        paperDownY = ev.clientY;
      });
      e.diarioPaper.addEventListener('click', (ev) => {
        if (Math.hypot(ev.clientX - paperDownX, ev.clientY - paperDownY) > 10) return;
        const sel = window.getSelection?.()?.toString();
        if (sel && sel.trim().length > 0) return;
        this._advanceDiario();
      });
    }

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
        callSubtitles: e.setCallSubtitles ? e.setCallSubtitles.checked : true,
        soundCues: e.setSubtitles.checked,
        saleritoHoldMode: e.setSaleritoHold.checked,
        relaxedMode: e.setRelaxedMode?.checked || false,
        showNewspapers: e.setShowNewspapers ? e.setShowNewspapers.checked : true,
      });
    };
    [
      e.setMaster,
      e.setSfx,
      e.setVoice,
      e.setMuted,
      e.setFlicker,
      e.setCallSubtitles,
      e.setSubtitles,
      e.setSaleritoHold,
      e.setRelaxedMode,
      e.setShowNewspapers,
    ]
      .filter(Boolean)
      .forEach((ctrl) => {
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

    window.addEventListener(
      'keydown',
      (ev) => {
        if (this.diarioState) {
          if (ev.repeat) {
            if (ev.key === 'Enter' || ev.code === 'Space') ev.preventDefault();
            return;
          }
          if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            this._closeDiario(true);
            return;
          }
          if (ev.key === 'Enter' || ev.code === 'Space') {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            if (document.activeElement === e.btnDiarioSkip) {
              this._closeDiario(true);
            } else {
              this._advanceDiario();
            }
            return;
          }
          if (ev.key === 'Tab') {
            const focusables = [e.btnDiarioSkip, e.btnDiarioNext].filter(
              (el) => el && !el.hidden && !el.disabled
            );
            if (focusables.length >= 2) {
              const first = focusables[0];
              const last = focusables[focusables.length - 1];
              if (ev.shiftKey && document.activeElement === first) {
                ev.preventDefault();
                last.focus();
              } else if (!ev.shiftKey && document.activeElement === last) {
                ev.preventDefault();
                first.focus();
              }
            }
          }
          return;
        }
        if (ev.key === 'Escape') {
          if (!e.modalCustom.hidden) e.modalCustom.hidden = true;
          if (!e.modalSettings.hidden) e.modalSettings.hidden = true;
          return;
        }

        // Navegación del menú principal con flechas Arriba/Abajo y Enter
        if (!e.screenMenu.hidden && e.modalCustom.hidden && e.modalSettings.hidden) {
          if (ev.key === 'ArrowDown') {
            ev.preventDefault();
            this._stepMenuSelection(1);
            return;
          }
          if (ev.key === 'ArrowUp') {
            ev.preventDefault();
            this._stepMenuSelection(-1);
            return;
          }
          if (ev.key === 'Enter' && !ev.repeat) {
            const active = document.activeElement;
            const isButtonFocused = active instanceof HTMLButtonElement;
            if (!isButtonFocused) {
              const selectedBtn = this.menuItems[this.selectedMenuIndex];
              if (selectedBtn && !selectedBtn.disabled) {
                ev.preventDefault();
                selectedBtn.click();
              }
            }
          }
        }
      },
      true
    );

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

    // Salerito: saltar tutorial
    e.btnSkipTutorial?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.actions.onSkipSaleritoTutorial?.();
    });

    // Campana de pedidos y mantenimiento de freidora en la tablet
    if (e.btnOrderBell) {
      e.btnOrderBell.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      e.btnOrderBell.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.actions.onRingOrderBell?.();
      });
    }
    if (e.btnFryerReset) {
      e.btnFryerReset.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      e.btnFryerReset.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.actions.onResetFryer?.();
      });
    }
    if (e.btnReplayCall) {
      e.btnReplayCall.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      e.btnReplayCall.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.actions.onReplayCall?.();
      });
    }

    // Salerito: manivela circular (arrastrar mouse o dedo en círculos sin cerrar la tablet)
    if (e.saleritoPanel) {
      e.saleritoPanel.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    }
    if (e.saleritoCrank) {
      const getAngle = (ev) => {
        const rect = e.saleritoCrank.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        return Math.atan2(ev.clientY - cy, ev.clientX - cx);
      };
      e.saleritoCrank.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        this.crankDrag = { id: ev.pointerId, lastAngle: getAngle(ev) };
        e.saleritoCrank.setPointerCapture?.(ev.pointerId);
      });
      e.saleritoCrank.addEventListener('pointermove', (ev) => {
        if (!this.crankDrag || ev.pointerId !== this.crankDrag.id) return;
        ev.stopPropagation();
        const angle = getAngle(ev);
        const raw = angle - this.crankDrag.lastAngle;
        const delta = Math.atan2(Math.sin(raw), Math.cos(raw));
        this.crankDrag.lastAngle = angle;
        if (Math.abs(delta) > 0.015) {
          this.actions.onSaleritoCrank?.(delta);
        }
      });
      const endCrank = (ev) => {
        if (this.crankDrag && ev.pointerId === this.crankDrag.id) {
          this.crankDrag = null;
        }
      };
      e.saleritoCrank.addEventListener('pointerup', endCrank);
      e.saleritoCrank.addEventListener('pointercancel', endCrank);
      e.saleritoCrank.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          this.actions.onSaleritoCrank?.(0.75);
        } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
          ev.preventDefault();
          this.actions.onSaleritoCrank?.(-0.75);
        }
      });
    }

    // Salerito: botón alternativo de accesibilidad (mantener presionado)
    if (e.btnSaleritoHold) {
      e.btnSaleritoHold.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        e.btnSaleritoHold.setPointerCapture?.(ev.pointerId);
        this.actions.onSaleritoHold?.(true);
      });
      const stopHold = (ev) => {
        ev.stopPropagation();
        this.actions.onSaleritoHold?.(false);
      };
      e.btnSaleritoHold.addEventListener('pointerup', stopHold);
      e.btnSaleritoHold.addEventListener('pointercancel', stopHold);
      e.btnSaleritoHold.addEventListener('pointerleave', stopHold);
    }
  }

  syncSettings(settings) {
    const e = this.el;
    document.body.classList.toggle('reduce-flicker', Boolean(settings.reduceFlicker));

    e.setMaster.value = String(Math.round(settings.masterVolume * 100));
    e.setSfx.value = String(Math.round(settings.sfxVolume * 100));
    e.setVoice.value = String(Math.round(settings.voiceVolume * 100));
    e.outMaster.textContent = `${e.setMaster.value}%`;
    e.outSfx.textContent = `${e.setSfx.value}%`;
    e.outVoice.textContent = `${e.setVoice.value}%`;
    e.setMuted.checked = Boolean(settings.muted);
    e.setFlicker.checked = Boolean(settings.reduceFlicker);
    if (e.setCallSubtitles) {
      e.setCallSubtitles.checked = Boolean(settings.callSubtitles);
    }
    e.setSubtitles.checked = Boolean(settings.soundCues);
    if (e.setSaleritoHold) {
      e.setSaleritoHold.checked = Boolean(settings.saleritoHoldMode);
    }
    if (e.setRelaxedMode) {
      e.setRelaxedMode.checked = Boolean(settings.relaxedMode);
    }
    if (e.setShowNewspapers) {
      e.setShowNewspapers.checked =
        settings.showNewspapers === undefined ? true : Boolean(settings.showNewspapers);
    }

    e.btnMenuMute.setAttribute('aria-pressed', String(settings.muted));
    e.btnMenuMute.textContent = settings.muted ? '🔇 Silencio' : '🔊 Audio';
    e.btnHudMute.setAttribute('aria-pressed', String(settings.muted));
    e.btnHudMute.textContent = settings.muted ? '🔇' : '🔊';

    this._syncMenuAnimations();
  }

  syncSave(save) {
    const e = this.el;
    e.btnContinue.disabled = !save.hasStarted;
    e.continueLabel.textContent = save.hasStarted ? `Noche ${save.currentNight}` : '';

    e.btnCustomNight.disabled = !save.customUnlocked;
    e.customLockLabel.textContent = save.customUnlocked
      ? ''
      : 'Se desbloquea al ganar la Noche 5';

    // Si la opción seleccionada quedó deshabilitada (ej. al reiniciar progreso), volver a "Nueva noche"
    const currentBtn = this.menuItems[this.selectedMenuIndex];
    if (!currentBtn || currentBtn.disabled) {
      this._selectMenuIndex(0, false, false);
    }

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
    this.currentMode = mode;
    window.clearTimeout(this.winTimer);
    window.clearTimeout(this.finalDiarioTimer);
    if (this.diarioState) {
      this.diarioState = null;
      if (e.screenDiarios) e.screenDiarios.hidden = true;
    }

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

    this._syncMenuAnimations();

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

      // Al ganar la Noche 5 por primera vez: primero se muestra "6 AM", luego el recorte final
      // y recién después el mensaje de desbloqueo de la Noche personalizada.
      if (info.deferUnlockReveal && typeof info.onAfterSixAM === 'function') {
        e.winTitle.hidden = true;
        e.winText.hidden = true;
        if (e.winActions) e.winActions.hidden = true;
        this.finalDiarioTimer = window.setTimeout(() => {
          info.onAfterSixAM();
        }, 2150);
      } else {
        this.revealWinSummary();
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

  setPhoneState(visible, ringing, hasCall = false) {
    this.el.btnHangup.hidden = !visible;
    this.el.btnHangup.textContent = ringing ? '📞 Colgar (sonando...)' : '📞 Cortar llamada';
    if (this.el.btnReplayCall) {
      this.el.btnReplayCall.hidden = !hasCall;
      if (this.el.replayCallLabel) {
        this.el.replayCallLabel.textContent = visible ? '📞 Reiniciar llamada' : '📞 Escuchar llamada';
      }
    }
  }

  setSubtitle(text) {
    this.el.subtitleBox.hidden = !text;
    this.el.subtitleBox.textContent = text;
  }

  setAudioCue(text) {
    this.el.audioCue.hidden = !text;
    this.el.audioCue.textContent = text;
  }

  updateSalerito(snap, { isTabletOpen = false, activeCam = 'cam1', holdMode = false, tutorialActive = false } = {}) {
    const e = this.el;
    const isCam7 = activeCam === SALERITO_CONFIG.cameraId;
    const showPanel = Boolean(snap?.active && isTabletOpen && isCam7);

    if (e.saleritoPanel) {
      e.saleritoPanel.hidden = !showPanel;
      e.saleritoPanel.classList.toggle('is-warning', Boolean(snap?.isLow));
      e.saleritoPanel.classList.toggle('is-danger', Boolean(snap?.isDanger));
    }

    if (snap?.active) {
      const pct = Math.round(snap.meter);
      if (e.saleritoPct) e.saleritoPct.textContent = `${pct}%`;
      if (e.saleritoPopcornGroup) {
        // Sube el montón de pochoclos desde el fondo del balde (68px) hasta rebosar (0px)
        const offsetY = (1 - snap.meter / 100) * 68;
        e.saleritoPopcornGroup.setAttribute('transform', `translate(0, ${offsetY.toFixed(1)})`);
      }
      if (e.saleritoStatus) {
        if (snap.pausedByCall) {
          e.saleritoStatus.textContent = 'En pausa (llamada)';
        } else if (snap.state === 'walking') {
          e.saleritoStatus.textContent = `¡Salió! Dale cuerda (~${Math.ceil(snap.walkRemaining)}s)`;
        } else if (snap.isLow) {
          e.saleritoStatus.textContent = '¡Casi vacío!';
        } else {
          e.saleritoStatus.textContent = 'En la pochoclera';
        }
      }
      if (e.saleritoCrankArm) {
        e.saleritoCrankArm.style.transform = `rotate(${snap.crankAngle.toFixed(3)}rad)`;
      }
      if (e.saleritoCrank) {
        e.saleritoCrank.setAttribute('aria-valuenow', String(pct));
        e.saleritoCrank.classList.toggle('is-tutorial-focus', Boolean(tutorialActive && showPanel && !holdMode));
      }
      if (e.saleritoCrankWrap) e.saleritoCrankWrap.hidden = Boolean(holdMode);
      if (e.saleritoHoldWrap) e.saleritoHoldWrap.hidden = !holdMode;
      if (e.btnSaleritoHold) {
        e.btnSaleritoHold.classList.toggle('is-tutorial-focus', Boolean(tutorialActive && showPanel && holdMode));
      }
    }

    // Indicador en el botón CAM 07 del minimapa
    const cam7Btn = this.camButtons[SALERITO_CONFIG.cameraId];
    if (cam7Btn) {
      cam7Btn.classList.toggle('is-salerito-warn', Boolean(snap?.isLow));
      cam7Btn.classList.toggle('is-salerito-danger', Boolean(snap?.isDanger));
      cam7Btn.classList.toggle('is-tutorial-focus', Boolean(tutorialActive && isTabletOpen && !isCam7));
    }

    // Tutorial breve de 5 s la primera vez que aparece Salerito
    if (e.saleritoTutorial) {
      e.saleritoTutorial.hidden = !tutorialActive;
      if (tutorialActive && e.saleritoTutorialText) {
        e.saleritoTutorialText.textContent = holdMode
          ? `Abrí CAM 07 y mantené presionado el botón (o Espacio) para mantener lleno el balde de ${SALERITO_CONFIG.name}.`
          : `Abrí CAM 07 y girá la manivela en círculos para mantener lleno el balde de ${SALERITO_CONFIG.name}.`;
      }
    }
  }

  spawnPopcornPop() {
    const fx = this.el.saleritoPopFx;
    if (!fx || this.el.saleritoPanel?.hidden) return;
    if (fx.childElementCount > 14) {
      fx.firstElementChild?.remove();
    }
    const puff = document.createElement('span');
    puff.className = 'popcorn-puff';
    const px = Math.round((Math.random() - 0.5) * 64);
    const py = -Math.round(24 + Math.random() * 34);
    puff.style.setProperty('--px', `${px}px`);
    puff.style.setProperty('--py', `${py}px`);
    fx.appendChild(puff);
    window.setTimeout(() => puff.remove(), 620);
  }

  updateExtras({ bell, fryer, isTabletOpen = false, tabletLocked = false, tabletLockRemaining = 0 } = {}) {
    const e = this.el;
    if (bell && e.btnOrderBell) {
      const filled = '●'.repeat(Math.max(0, bell.usesLeft));
      const empty = '○'.repeat(Math.max(0, bell.maxUses - bell.usesLeft));
      if (e.bellPips) e.bellPips.textContent = filled + empty;
      if (e.bellMeta) {
        if (bell.usesLeft <= 0) {
          e.bellMeta.textContent = 'Sin usos';
        } else if (bell.cooldown > 0.05) {
          e.bellMeta.textContent = `${Math.ceil(bell.cooldown)}s`;
        } else {
          e.bellMeta.textContent = `${bell.usesLeft}/${bell.maxUses}`;
        }
      }
      e.btnOrderBell.disabled = !bell.ready;
    }

    if (fryer && e.btnFryerReset) {
      e.btnFryerReset.hidden = !fryer.needsReset;
      e.btnFryerReset.classList.toggle('is-overdue', Boolean(fryer.overdue));
      if (e.fryerLabel) {
        e.fryerLabel.textContent = fryer.overdue
          ? '🍳 Freidora sobrecargada — Reiniciar'
          : '🍳 Reiniciar freidora';
      }
    }

    if (e.btnTabletStrip) {
      e.btnTabletStrip.disabled = Boolean(tabletLocked);
      if (tabletLocked) {
        e.tabletStripLabel.textContent = `⚠ TABLET BLOQUEADA (${Math.ceil(tabletLockRemaining)}s)`;
      } else {
        e.tabletStripLabel.textContent = isTabletOpen ? '▼ BAJAR CÁMARAS ▼' : '▲ CÁMARAS ▲';
      }
      if (fryer) {
        e.btnTabletStrip.classList.toggle('has-fryer-alert', Boolean(fryer.needsReset && !isTabletOpen && !tabletLocked));
      }
    }
  }

  revealWinSummary() {
    const e = this.el;
    e.winTitle.hidden = false;
    e.winText.hidden = false;
    if (e.winActions) e.winActions.hidden = false;
  }

  isDiariosOpen() {
    return Boolean(this.diarioState);
  }

  /**
   * Abre la pantalla de recortes de diario (secuencia inicial, relectura o recorte final).
   */
  openDiarios(items, options = {}) {
    const e = this.el;
    if (!e.screenDiarios || !items || items.length === 0) {
      options.onComplete?.(false);
      return;
    }
    this.diarioState = {
      items,
      index: 0,
      nextLabel: options.nextLabel || 'Siguiente →',
      lastLabel: options.lastLabel || 'Continuar →',
      skipLabel: options.skipLabel || 'Saltar todo',
      counterLabel: options.counterLabel || null,
      dialogLabel: options.dialogLabel || 'Recortes de diario de Don Pochoclón',
      returnFocusEl: document.activeElement instanceof HTMLElement ? document.activeElement : null,
      onPaperSound: options.onPaperSound || null,
      onComplete: options.onComplete || null,
    };

    e.screenDiarios.setAttribute('aria-label', this.diarioState.dialogLabel);
    e.screenDiarios.hidden = false;
    this._renderCurrentDiario(true);
    window.setTimeout(() => e.btnDiarioNext?.focus(), 20);
  }

  _renderCurrentDiario(playSound = true) {
    const st = this.diarioState;
    const e = this.el;
    if (!st) return;

    const item = st.items[st.index];
    const total = st.items.length;
    const isLast = st.index >= total - 1;

    e.diarioCabecera.textContent = item.cabecera || 'EL DIARIO DEL BARRIO';
    e.diarioFecha.textContent = item.fecha || '';
    e.diarioTitular.textContent = item.titular || '';
    e.diarioCuerpo.textContent = item.cuerpo || '';
    e.diarioPaper.classList.toggle('is-classified', Boolean(item.esClasificado));
    e.diarioPaper.style.setProperty('--diario-tilt', `${item.inclinacionDeg ?? -1.2}deg`);
    e.diarioPaper.scrollTop = 0;

    // Reiniciar animación de entrada limpia (o fundido suave con Reducir parpadeo)
    e.diarioPaper.classList.remove('anim-enter');
    void e.diarioPaper.offsetWidth;
    e.diarioPaper.classList.add('anim-enter');

    e.diarioCounter.textContent = st.counterLabel
      ? st.counterLabel(st.index, total, item)
      : `${st.index + 1}/${total}`;
    e.btnDiarioNext.textContent = isLast ? st.lastLabel : st.nextLabel;
    e.btnDiarioSkip.textContent = st.skipLabel;

    if (e.diarioLive) {
      const prefix = total > 1 ? `Recorte ${st.index + 1} de ${total}. ` : 'Recorte de diario. ';
      const datePart = item.fecha ? `${item.fecha}. ` : '';
      e.diarioLive.textContent = `${prefix}${item.cabecera}. ${datePart}${item.titular}. ${item.cuerpo}`;
    }

    if (playSound) {
      st.onPaperSound?.();
    }
  }

  _advanceDiario() {
    const st = this.diarioState;
    if (!st) return;
    if (st.index < st.items.length - 1) {
      st.index += 1;
      this._renderCurrentDiario(true);
    } else {
      this._closeDiario(false);
    }
  }

  _closeDiario(skipped) {
    const st = this.diarioState;
    if (!st) return;
    this.diarioState = null;
    this.el.screenDiarios.hidden = true;
    this.el.diarioPaper.classList.remove('anim-enter');
    if (this.el.diarioLive) this.el.diarioLive.textContent = '';

    const cb = st.onComplete;
    const focusBack = st.returnFocusEl;
    if (cb) {
      cb(skipped);
    }
    if (focusBack && document.contains(focusBack) && !focusBack.closest('[hidden]')) {
      focusBack.focus();
    }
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
