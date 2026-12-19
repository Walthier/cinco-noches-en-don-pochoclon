/**
 * Controlador de la tablet de cámaras: animación de apertura/cierre,
 * cambio de sala con estática y falla intermitente de CAM 03 (Cocina).
 */

import { GAME_CONFIG, ROOM_BY_ID } from './data.js';
import { clamp } from './art/utils.js';

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export class CameraSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.targetOpen = false;
    this.openAmt = 0; // 0 = cerrada, 1 = abierta
    this.activeCam = 'cam1';
    this.staticBurst = 0;
    this.cam3Down = false;
    this.cam3Timer = randRange(GAME_CONFIG.CAM3_GLITCH_MIN_OK, GAME_CONFIG.CAM3_GLITCH_MAX_OK);
  }

  get isOpen() {
    return this.openAmt > 0.85;
  }

  get isVisible() {
    return this.openAmt > 0.02;
  }

  get viewedCam() {
    return this.targetOpen && this.openAmt > 0.5 ? this.activeCam : null;
  }

  toggle(force = null) {
    const next = force !== null ? Boolean(force) : !this.targetOpen;
    if (next === this.targetOpen) return false;
    this.targetOpen = next;
    this.staticBurst = next ? 0.65 : 0.25;
    return true;
  }

  selectCam(camId) {
    if (!ROOM_BY_ID[camId] || this.activeCam === camId) return false;
    this.activeCam = camId;
    this.staticBurst = 0.78;
    return true;
  }

  triggerStatic(amount = 0.8) {
    this.staticBurst = Math.max(this.staticBurst, amount);
  }

  update(dt) {
    const dir = this.targetOpen ? 1 : -1;
    this.openAmt = clamp(this.openAmt + dir * dt * GAME_CONFIG.TABLET_SPEED, 0, 1);
    this.staticBurst = Math.max(0, this.staticBurst - dt * 3.8);

    // Ciclo de falla intermitente de CAM 03 (Cocina)
    this.cam3Timer -= dt;
    if (this.cam3Timer <= 0) {
      this.cam3Down = !this.cam3Down;
      this.cam3Timer = this.cam3Down
        ? randRange(GAME_CONFIG.CAM3_GLITCH_MIN_DOWN, GAME_CONFIG.CAM3_GLITCH_MAX_DOWN)
        : randRange(GAME_CONFIG.CAM3_GLITCH_MIN_OK, GAME_CONFIG.CAM3_GLITCH_MAX_OK);
      if (this.viewedCam === 'cam3') {
        this.triggerStatic(0.9);
      }
    }
  }
}
