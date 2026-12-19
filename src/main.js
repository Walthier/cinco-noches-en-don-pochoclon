/**
 * Punto de entrada de "Cinco noches en Don Pochoclón".
 * Conecta UI, motor de juego, guardado en localStorage, audio y pantalla completa.
 */

import { audio } from './audio.js';
import { DIARIOS } from './data/diarios.js';
import { GameEngine } from './engine.js';
import {
  loadSave,
  loadSettings,
  markFinalVisto,
  markSaleritoTutorialSeen,
  recordNightComplete,
  resetAllProgress,
  startNewCampaign,
  writeSettings,
} from './storage.js';
import { UIController } from './ui.js';

let save = loadSave();
let settings = loadSettings();
let lastCompletedNight = 1;

const canvas = document.getElementById('game-canvas');

async function toggleFullscreen(ui) {
  const doc = document;
  const el = doc.documentElement;
  const isFs = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);

  try {
    if (isFs) {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      return;
    }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (typeof req === 'function') {
      await req.call(el);
      return;
    }
  } catch {
    // Continuar al aviso de respaldo
  }

  engine.resize();
  ui.showToast(
    'Tu navegador no permite pantalla completa automática. El juego se ajustó a todo el espacio visible; en celular podés usar Compartir / Menú → «Agregar a pantalla de inicio».'
  );
}

const ui = new UIController({
  onUiClick: () => audio.playUiClick(),
  onMenuTick: () => audio.playMenuTick(),
  onAcceptWarning: () => {
    audio.unlock();
    audio.playUiClick();
    settings = writeSettings({ ...settings, warningSeen: true });
    ui.syncSettings(settings);
    engine.applySettings(settings);
    engine.enterMenu();
  },
  onViewWarning: () => {
    engine.enterWarning();
  },
  onNewGame: () => {
    audio.unlock();
    const beginNight1 = () => {
      save = startNewCampaign();
      ui.syncSave(save);
      engine.startNight(1, false);
    };
    if (settings.showNewspapers) {
      ui.openDiarios(DIARIOS.recortes, {
        nextLabel: 'Siguiente →',
        lastLabel: 'Comenzar Noche 1 →',
        skipLabel: 'Saltar todo',
        onPaperSound: () => audio.playPaperRustle(),
        onComplete: () => beginNight1(),
      });
    } else {
      audio.playUiClick();
      beginNight1();
    }
  },
  onContinue: () => {
    audio.playUiClick();
    engine.startNight(save.currentNight, false);
  },
  onStartCustom: (levels, options) => {
    audio.playUiClick();
    engine.startNight(6, true, levels, options);
  },
  onSettingsChange: (next) => {
    settings = writeSettings({ ...settings, ...next });
    ui.syncSettings(settings);
    engine.applySettings(settings);
  },
  onToggleMute: () => {
    settings = writeSettings({ ...settings, muted: !settings.muted });
    ui.syncSettings(settings);
    engine.applySettings(settings);
    if (!settings.muted) audio.playUiClick();
  },
  onToggleFullscreen: () => toggleFullscreen(ui),
  onResetSave: () => {
    save = resetAllProgress();
    engine.setSaleritoTutorialSeen(save.saleritoTutorialSeen);
    ui.syncSave(save);
    ui.showToast('Progreso reiniciado.');
  },
  onViewNewspapers: () => {
    audio.unlock();
    const list = [...DIARIOS.recortes];
    // El recorte final aparece en "Ver diarios" una vez desbloqueado (tras ganar la Noche 5)
    if (DIARIOS.final && (save.finalVisto || save.highestCompleted >= 5)) {
      list.push(DIARIOS.final);
    }
    ui.openDiarios(list, {
      nextLabel: 'Siguiente →',
      lastLabel: 'Cerrar',
      skipLabel: 'Cerrar',
      dialogLabel: 'Archivo de recortes — El Diario del Barrio',
      onPaperSound: () => audio.playPaperRustle(),
      onComplete: () => {},
    });
  },
  onToggleTablet: (force) => engine.toggleTablet(force),
  onSelectCamera: (camId) => engine.selectCamera(camId),
  onSaleritoCrank: (deltaRad) => engine.windSaleritoByCrank(deltaRad),
  onSaleritoHold: (holding) => engine.setSaleritoHold(holding),
  onSkipSaleritoTutorial: () => engine.skipSaleritoTutorial(),
  onRingOrderBell: () => engine.ringOrderBell(),
  onResetFryer: () => engine.resetFryer(),
  onReplayCall: () => engine.replayCall(),
  onEdgeTurn: (dir) => engine.setEdgeTurn(dir),
  onHangup: () => engine.hangUpPhone(),
  onRetry: () => {
    audio.playUiClick();
    engine.retryNight();
  },
  onBackToMenu: () => {
    audio.playUiClick();
    ui.syncSave(save);
    engine.enterMenu();
  },
  onNextNight: () => {
    audio.playUiClick();
    const next = Math.min(5, lastCompletedNight + 1);
    engine.startNight(next, false);
  },
});

const engine = new GameEngine(canvas, {
  onModeChange: (mode, info) => {
    if (mode === 'win') {
      const showFinalClipping =
        Boolean(DIARIOS.final) && !info.isCustom && (info.nightNumber || 1) >= 5 && !save.finalVisto;
      lastCompletedNight = info.nightNumber || 1;
      save = recordNightComplete(info.nightNumber, info.isCustom, info.customLevels);
      ui.syncSave(save);

      if (showFinalClipping) {
        ui.setMode(mode, {
          ...info,
          deferUnlockReveal: true,
          onAfterSixAM: () => {
            ui.openDiarios([DIARIOS.final], {
              nextLabel: 'Continuar',
              lastLabel: 'Continuar',
              skipLabel: 'Saltar',
              counterLabel: () => 'Edición de la mañana',
              dialogLabel: 'Recorte final — El Diario del Barrio',
              onPaperSound: () => audio.playPaperRustle(),
              onComplete: () => {
                save = markFinalVisto();
                ui.syncSave(save);
                ui.revealWinSummary();
              },
            });
          },
        });
        return;
      }
    }
    ui.setMode(mode, info);
  },
  onHudUpdate: (hud) => ui.updateHud(hud),
  onTabletChange: (isOpen, activeCam, cam3Down) => ui.updateTablet(isOpen, activeCam, cam3Down),
  onPhoneState: (visible, ringing, hasCall) => ui.setPhoneState(visible, ringing, hasCall),
  onSubtitle: (text) => ui.setSubtitle(text),
  onAudioCue: (text) => ui.setAudioCue(text),
  onSaleritoUpdate: (snap, meta) => ui.updateSalerito(snap, meta),
  onSaleritoPop: () => ui.spawnPopcornPop(),
  onExtrasUpdate: (extras) => ui.updateExtras(extras),
  onSaleritoTutorialDone: () => {
    save = markSaleritoTutorialSeen();
  },
});

// Atajos globales (pantalla completa y silencio)
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'KeyM') {
    settings = writeSettings({ ...settings, muted: !settings.muted });
    ui.syncSettings(settings);
    engine.applySettings(settings);
  } else if (e.code === 'KeyF') {
    toggleFullscreen(ui);
  }
});

// Precarga silenciosa de tipografías de diarios (si falla o sin conexión usa fallback serif)
try {
  if (document.fonts?.load) {
    document.fonts.load('700 18px "Playfair Display"').catch(() => {});
    document.fonts.load('400 16px "Libre Baskerville"').catch(() => {});
    document.fonts.load('400 16px "Special Elite"').catch(() => {});
  }
} catch {
  // Ignorar si el navegador no soporta Font Loading API
}

// Respetar prefers-reduced-motion del sistema: activa "Reducir el parpadeo" automáticamente y muestra aviso en el formulario
let systemReducedMotion = false;
try {
  systemReducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  if (systemReducedMotion && !settings.reduceFlicker) {
    settings = writeSettings({ ...settings, reduceFlicker: true });
  }
} catch {
  // Ignorar si localStorage o matchMedia no están disponibles
}

ui.syncSettings(settings);
ui.syncSave(save);
ui.setReducedMotionNotice(systemReducedMotion);
engine.setSaleritoTutorialSeen(save.saleritoTutorialSeen);
engine.applySettings(settings);

// Desbloqueo silencioso de audio en el primer gesto (útil cuando el aviso inicial se saltea en visitas posteriores)
const resumeMenuAudioOnGesture = () => {
  audio.unlock();
  if (audio.pendingAmbienceMode) {
    audio.startAmbience(audio.pendingAmbienceMode);
  }
  window.removeEventListener('pointerdown', resumeMenuAudioOnGesture, true);
  window.removeEventListener('keydown', resumeMenuAudioOnGesture, true);
};
window.addEventListener('pointerdown', resumeMenuAudioOnGesture, true);
window.addEventListener('keydown', resumeMenuAudioOnGesture, true);

// Orden: primero AVISO la primera vez en el dispositivo; después saltea directo al MENÚ PRINCIPAL
if (settings.warningSeen) {
  engine.enterMenu();
} else {
  engine.enterWarning();
}
engine.start();
