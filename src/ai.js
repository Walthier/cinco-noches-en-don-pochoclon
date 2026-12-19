/**
 * Inteligencia artificial de los 4 animatrónicos.
 * Módulo puro (sin DOM) para poder probar y simular noches completas en Node.
 */

import { ANIMATRONICS, ANIMATRONIC_IDS, CHEDDAR_CONFIG, ROOM_BY_ID } from './data.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pickWeighted(options, rng) {
  const total = options.reduce((acc, o) => acc + o.weight, 0);
  let r = rng() * total;
  for (const opt of options) {
    r -= opt.weight;
    if (r <= 0) return opt.to;
  }
  return options[options.length - 1].to;
}

export class AnimatronicAI {
  constructor(nightConfig) {
    this.nightConfig = nightConfig;
    this.graceSeconds = nightConfig.graceSeconds ?? 10;
    this.entities = {};
    this.reset(nightConfig);
  }

  reset(nightConfig = this.nightConfig) {
    this.nightConfig = nightConfig;
    this.graceSeconds = nightConfig.graceSeconds ?? 10;
    ANIMATRONIC_IDS.forEach((id) => {
      const def = ANIMATRONICS[id];
      const level = clamp(Number(nightConfig.levels?.[id]) || 0, 0, 20);
      this.entities[id] = {
        id,
        room: def.startRoom,
        level,
        moveTimer: 0,
        doorTimer: 0,
        doorMax: def.basePatience,
        blockedTimer: 0,
        halfWarned: false,
        spotted: false,
        stunnedTimer: 0,
        watchTimer: 0,
        hiding: 0,
        frozen: false,
        targetSide: null,
        lightRepelTimer: 0,
        sizzleTimer: 0,
      };
    });
  }

  applyHourBoost(hour) {
    const boost = this.nightConfig.hourBoost?.[hour];
    if (!boost) return;
    Object.entries(boost).forEach(([id, delta]) => {
      const e = this.entities[id];
      if (!e) return;
      e.level = clamp(e.level + delta, 0, 20);
    });
  }

  getDoorOccupant(side) {
    const target = side === 'left' ? 'door-left' : 'door-right';
    for (const id of ANIMATRONIC_IDS) {
      if (this.entities[id].room === target) return id;
    }
    return null;
  }

  getRoomOccupants(roomId) {
    const list = [];
    for (const id of ANIMATRONIC_IDS) {
      const e = this.entities[id];
      // Ocultamos en cámaras a las mascotas completamente inactivas (ej. Cheddar en Noches 1-2, Cascarón antes de su debut)
      if ((id === 'cascaron' || id === 'cheddar') && e.level === 0 && !this.hasFutureBoost(id)) {
        continue;
      }
      if (e.room === roomId) {
        list.push(e);
      }
    }
    return list;
  }

  hasFutureBoost(id) {
    const hb = this.nightConfig.hourBoost;
    if (!hb) return false;
    return Object.values(hb).some((b) => (b?.[id] || 0) > 0);
  }

  update(dt, ctx) {
    const {
      elapsed = 0,
      viewedCam = null,
      doors = { left: false, right: false },
      lights = { left: false, right: false },
      cam3Down = false,
      blackout = false,
      rng = Math.random,
    } = ctx;

    const events = [];
    if (blackout) return events;

    // 1. Detectar si el jugador ilumina una puerta ocupada (sustito sonoro + confirmación)
    ['left', 'right'].forEach((side) => {
      const occId = this.getDoorOccupant(side);
      if (occId && lights[side]) {
        const e = this.entities[occId];
        if (!e.spotted) {
          e.spotted = true;
          events.push({ type: 'spotted', id: occId, side, pan: side === 'left' ? -0.85 : 0.85 });
        }
      }
    });

    if (elapsed < this.graceSeconds) return events;

    // 2. Actualizar cada mascota
    for (const id of ANIMATRONIC_IDS) {
      const e = this.entities[id];
      const def = ANIMATRONICS[id];
      if (e.level <= 0 && !e.room.startsWith('door-')) continue;

      const inDoor = e.room === 'door-left' || e.room === 'door-right';
      const camVisible = viewedCam === e.room && !(viewedCam === 'cam3' && cam3Down);

      // Comportamiento especial: EL CASCARÓN solo se mueve cuando NO lo mirás por cámara
      if (id === 'cascaron' && !inDoor) {
        if (camVisible) {
          if (!e.frozen) {
            e.frozen = true;
            const pan = ROOM_BY_ID[e.room]?.pan ?? 0;
            events.push({ type: 'cascaron-lock', id, pan, room: e.room });
          }
          // Congela su reloj y suma un pequeño respiro al dejar de mirarlo
          e.moveTimer = -def.lookCooldownBonus;
          continue;
        } else {
          e.frozen = false;
        }
      }

      // Comportamiento especial de CHEDDAR en puerta:
      // - Se frena manteniendo encendida la luz de ese lado unos 2 segundos.
      // - Si se cierra la puerta, golpea, gasta energía extra y retrocede.
      if (id === 'cheddar' && inDoor) {
        const side = e.room === 'door-left' ? 'left' : 'right';
        const pan = side === 'left' ? -0.9 : 0.9;
        const doorClosedNow = Boolean(doors[side]);
        const lightOnNow = Boolean(lights[side]);

        const resetToKitchen = () => {
          e.room = CHEDDAR_CONFIG.startRoom;
          e.targetSide = null;
          e.doorTimer = 0;
          e.blockedTimer = 0;
          e.lightRepelTimer = 0;
          e.sizzleTimer = 0;
          e.halfWarned = false;
          e.spotted = false;
          e.stunnedTimer = CHEDDAR_CONFIG.repelStunSeconds;
          e.moveTimer = 0;
        };

        // Burbujeo/chisporroteo periódico mientras está en la puerta
        e.sizzleTimer += dt;
        if (e.sizzleTimer >= CHEDDAR_CONFIG.sizzleIntervalAtDoor) {
          e.sizzleTimer = 0;
          events.push({ type: 'cheddar-sizzle', id, side, pan, proximity: 1.0, room: e.room });
        }

        if (doorClosedNow) {
          e.lightRepelTimer = 0;
          e.blockedTimer += dt;
          e.doorTimer += dt;
          if (e.blockedTimer >= CHEDDAR_CONFIG.closedDoorBangDelay || e.doorTimer >= e.doorMax) {
            resetToKitchen();
            events.push({
              type: 'cheddar-door-bang',
              id,
              side,
              pan,
              powerPenalty: CHEDDAR_CONFIG.closedDoorPowerPenalty,
              to: CHEDDAR_CONFIG.startRoom,
            });
            continue;
          }
        } else if (lightOnNow) {
          // Mantener la luz ~2 s hace retroceder a Cheddar (pausa su ataque mientras lo iluminás)
          e.blockedTimer = 0;
          e.lightRepelTimer += dt;
          if (e.lightRepelTimer >= CHEDDAR_CONFIG.lightRepelSeconds) {
            resetToKitchen();
            events.push({ type: 'cheddar-repel', id, side, pan, to: CHEDDAR_CONFIG.startRoom });
            continue;
          }
        } else {
          e.blockedTimer = 0;
          e.lightRepelTimer = Math.max(0, e.lightRepelTimer - dt * CHEDDAR_CONFIG.lightRepelDecayRate);
          e.doorTimer += dt;
          if (!e.halfWarned && e.doorTimer >= e.doorMax * 0.48) {
            e.halfWarned = true;
            events.push({ type: 'door-warn', id, side, pan });
          }
          if (e.doorTimer >= e.doorMax) {
            events.push({ type: 'jumpscare', id, side, pan });
            return events;
          }
        }
        continue;
      }

      // Si está esperando en la puerta
      if (inDoor) {
        const side = e.room === 'door-left' ? 'left' : 'right';
        const pan = side === 'left' ? -0.9 : 0.9;
        const doorClosedNow = Boolean(doors[side]);
        const leaveAfter = 2.6 + (e.level > 12 ? 0.7 : 0);

        const retreatFromDoor = () => {
          const dest =
            id === 'cheddar'
              ? 'cam3'
              : def.retreatRooms[Math.floor(rng() * def.retreatRooms.length)];
          e.room = dest;
          e.doorTimer = 0;
          e.blockedTimer = 0;
          e.halfWarned = false;
          e.spotted = false;
          e.moveTimer = -2.2; // Pequeño respiro justo tras bloquearlo
          events.push({ type: 'door-knock', id, side, pan, to: dest });
        };

        // El temporizador de ataque siempre avanza: abrir y cerrar rápido no reinicia ni pausa el ataque
        e.doorTimer += dt;

        if (doorClosedNow) {
          e.blockedTimer += dt;
          if (e.blockedTimer >= leaveAfter) {
            retreatFromDoor();
            continue;
          }
        } else {
          // Si abre la puerta antes de que se retire, pierde el progreso de bloqueo acumulado
          e.blockedTimer = 0;
        }

        if (!e.halfWarned && e.doorTimer >= e.doorMax * 0.48) {
          e.halfWarned = true;
          if (!doorClosedNow) {
            events.push({ type: 'door-warn', id, side, pan });
          }
        }

        // En el momento exacto del ataque se evalúa el estado real de la puerta
        if (e.doorTimer >= e.doorMax) {
          if (doorClosedNow) {
            retreatFromDoor();
          } else {
            events.push({ type: 'jumpscare', id, side, pan });
            return events;
          }
        }
        continue;
      }

      if (e.stunnedTimer > 0) {
        e.stunnedTimer -= dt;
        continue;
      }

      // Tirada periódica de movimiento (estilo FNaF: roll 1..20 <= level)
      e.moveTimer += dt;
      if (e.moveTimer >= def.moveInterval) {
        e.moveTimer -= def.moveInterval;
        const roll = Math.floor(rng() * 20) + 1;
        if (roll > e.level) continue;

        let choices = def.transitions[e.room];
        if (id === 'cheddar') {
          if (!e.targetSide || e.room === CHEDDAR_CONFIG.startRoom) {
            e.targetSide = rng() < 0.5 ? 'left' : 'right';
          }
          choices = CHEDDAR_CONFIG.routes[e.targetSide]?.[e.room] || choices;
        }
        if (!choices || choices.length === 0) continue;
        const nextRoom = pickWeighted(choices, rng);

        // Justicia: nunca dos animatrónicos en la misma puerta al mismo tiempo
        if (nextRoom === 'door-left' && this.getDoorOccupant('left')) continue;
        if (nextRoom === 'door-right' && this.getDoorOccupant('right')) continue;

        const prevRoom = e.room;
        e.room = nextRoom;

        if ((viewedCam === prevRoom || viewedCam === nextRoom) && !(viewedCam === 'cam3' && cam3Down)) {
          events.push({ type: 'cam-static', room: viewedCam });
        }

        if (nextRoom === 'door-left' || nextRoom === 'door-right') {
          const side = nextRoom === 'door-left' ? 'left' : 'right';
          const pan = side === 'left' ? -0.9 : 0.9;
          e.doorTimer = 0;
          e.blockedTimer = 0;
          e.lightRepelTimer = 0;
          e.sizzleTimer = 0;
          e.halfWarned = false;
          e.spotted = false;
          e.doorMax = lerp(def.basePatience, def.minPatience, clamp((e.level - 1) / 19, 0, 1));
          if (id === 'cheddar') {
            events.push({ type: 'cheddar-sizzle', id, side, pan, proximity: 1.0, room: nextRoom, arrived: true });
          } else {
            events.push({ type: 'door-arrive', id, side, pan, kind: def.stepKind });
          }
          if (id === 'cascaron') {
            events.push({ type: 'laugh', id, side, pan, pitch: 0.92 });
          }
        } else {
          const info = ROOM_BY_ID[nextRoom];
          const pan = info?.pan ?? 0;
          const isHall = nextRoom === 'cam5' || nextRoom === 'cam6';
          const proximity = isHall ? 0.72 : 0.32;
          if (id === 'cheddar') {
            const prox = CHEDDAR_CONFIG.sizzleProximityByRoom[nextRoom] ?? 0.45;
            events.push({ type: 'cheddar-sizzle', id, pan, proximity: prox, room: nextRoom });
          } else {
            events.push({ type: 'step', id, pan, proximity, kind: def.stepKind, room: nextRoom });
            if (id === 'cono' && isHall && rng() < 0.35) {
              events.push({ type: 'laugh', id, pan, pitch: 1.18 });
            }
          }
        }
      }
    }

    return events;
  }
}
