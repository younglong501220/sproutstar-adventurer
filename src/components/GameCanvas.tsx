import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Player,
  Monster,
  DropItem,
  FloatingText,
  VisualEffect,
  Platform,
  GameStats,
  Projectile,
} from '../types';
import { drawGameScene } from '../utils/canvasRenderer';
import { soundManager } from '../utils/sound';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const GRAVITY = 0.55;

export interface ExternalActions {
  jump?: boolean;
  attack?: boolean;
  moveLeft?: boolean;
  moveRight?: boolean;
  usePotion?: boolean;
}

interface GameCanvasProps {
  isMuted: boolean;
  isPaused: boolean;
  onStatsUpdate?: (stats: {
    level: number;
    hp: number;
    maxHp: number;
    exp: number;
    maxExp: number;
    coins: number;
    potions: number;
    gameStats: GameStats;
  }) => void;
  externalActions?: ExternalActions;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  isMuted,
  isPaused,
  onStatsUpdate,
  externalActions = {},
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const externalActionsRef = useRef<ExternalActions>(externalActions);

  useEffect(() => {
    externalActionsRef.current = externalActions;
  }, [externalActions]);

  // Platforms configuration
  const platformsRef = useRef<Platform[]>([
    { x: 0, y: 440, w: 800, h: 60, isMainGround: true }, // Main Ground
    { x: 120, y: 340, w: 180, h: 20 },                   // Left platform
    { x: 500, y: 340, w: 180, h: 20 },                   // Right platform
    { x: 310, y: 240, w: 180, h: 20 },                   // Center high platform
  ]);

  // Player State Ref for smooth 60fps loop
  const playerRef = useRef<Player>({
    x: 100,
    y: 380,
    w: 36,
    h: 46,
    vx: 0,
    vy: 0,
    speed: 4.2,
    jumpPower: -11.5,
    grounded: false,
    facing: 'right',
    isAttacking: false,
    attackTimer: 0,
    attackCooldown: 0,
    invulnerableTimer: 0,
    walkFrame: 0,
    walkCycle: 0,
    level: 1,
    hp: 100,
    maxHp: 100,
    exp: 0,
    maxExp: 100,
    coins: 0,
    minAtk: 18,
    maxAtk: 35,
    potions: 3,
    critRate: 0.22,
    hasSpecialGear: false,
    specialGearName: '',
  });

  const monstersRef = useRef<Monster[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const dropsRef = useRef<DropItem[]>([]);
  const effectsRef = useRef<VisualEffect[]>([]);
  const damageTextsRef = useRef<FloatingText[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const nextIdRef = useRef<number>(1);
  const gameStatsRef = useRef<GameStats>({
    slimesKilled: 0,
    mushroomsKilled: 0,
    pigsKilled: 0,
    wraithsKilled: 0,
    golemsKilled: 0,
    bossesKilled: 0,
    totalDamageDealt: 0,
    totalCoinsEarned: 0,
    hasSpecialGear: false,
  });

  // Sound sync
  useEffect(() => {
    soundManager.setEnabled(!isMuted);
  }, [isMuted]);

  // Helper to add damage or status float text
  const addDamageText = useCallback(
    (
      x: number,
      y: number,
      text: string,
      color = '#fff066',
      strokeColor = '#631800',
      isCrit = false,
      isLevelUp = false
    ) => {
      damageTextsRef.current.push({
        id: nextIdRef.current++,
        x,
        y,
        text,
        color,
        strokeColor,
        alpha: 1.0,
        vy: isLevelUp ? -1.2 : -2.0,
        isCrit,
        isLevelUp,
        scale: isLevelUp ? 1.2 : isCrit ? 1.15 : 1.0,
      });
    },
    []
  );

  // Helper to spawn monster
  const spawnMonster = useCallback(
    (type: Monster['type'] = 'slime', x?: number, y?: number) => {
      let w = 32;
      let h = 28;
      let hp = 60;
      let expReward = 25;
      let name = '苔團子';
      let actionTimer = 0;

      if (type === 'mushroom') {
        w = 36;
        h = 34;
        hp = 120;
        expReward = 55;
        name = '橡實兵';
      } else if (type === 'pig') {
        w = 38;
        h = 30;
        hp = 95;
        expReward = 40;
        name = '長耳跳跳兔';
      } else if (type === 'wraith') {
        // 遠程怪物：暗影巫師
        w = 34;
        h = 44;
        hp = 160;
        expReward = 85;
        name = '暗影巫師';
        actionTimer = Math.floor(Math.random() * 60) + 70;
      } else if (type === 'golem') {
        // 精英級怪物：鋼鐵狂暴巨獸
        w = 52;
        h = 46;
        hp = 320;
        expReward = 145;
        name = '鋼鐵狂暴巨獸';
        actionTimer = Math.floor(Math.random() * 70) + 90;
      } else if (type === 'boss_slime') {
        // 遊戲 Boss：狂暴苔石巨像
        w = 72;
        h = 62;
        hp = 1200;
        expReward = 650;
        name = '狂暴苔石巨像';
        actionTimer = 90;
      }

      const isBoss = type === 'boss_slime';

      monstersRef.current.push({
        id: nextIdRef.current++,
        type,
        x: x ?? Math.random() * 560 + 120,
        y: y ?? 100,
        w,
        h,
        vx: (Math.random() - 0.5) * (isBoss ? 1.0 : type === 'golem' ? 0.9 : 1.6),
        vy: 0,
        grounded: false,
        facing: Math.random() > 0.5 ? 'right' : 'left',
        hp,
        maxHp: hp,
        expReward,
        jumpCooldown: Math.floor(Math.random() * 120) + 60,
        jumpAnim: 0,
        hurtTimer: 0,
        name,
        actionTimer,
        actionState: 'idle',
        isPhase2: false,
      });
    },
    []
  );

  // Use potion function
  const usePotion = useCallback(() => {
    const p = playerRef.current;
    if (p.potions > 0 && p.hp < p.maxHp) {
      p.potions--;
      const healAmount = Math.min(p.maxHp - p.hp, 50);
      p.hp += healAmount;
      soundManager.playPotion();
      addDamageText(p.x + p.w / 2, p.y - 10, `+${healAmount} HP`, '#4ade80', '#064e3b');
      effectsRef.current.push({
        id: nextIdRef.current++,
        type: 'potion_sparkle',
        x: p.x + p.w / 2,
        y: p.y + p.h / 2,
        timer: 16,
        maxTimer: 16,
      });
    }
  }, [addDamageText]);

  // Initial monster population (slimes, mushroom, pig, wraith, golem)
  useEffect(() => {
    monstersRef.current = [];
    spawnMonster('slime', 150, 220);
    spawnMonster('mushroom', 360, 160);
    spawnMonster('wraith', 540, 240);
    spawnMonster('golem', 220, 380);
    spawnMonster('pig', 580, 380);
  }, [spawnMonster]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default page scroll on game controls
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      keysRef.current[e.code] = true;

      // Quick hotkey for potion (Q or 1)
      if (e.code === 'KeyQ' || e.code === 'Digit1') {
        usePotion();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [usePotion]);

  // Trigger boss manual summon if needed
  const summonBoss = useCallback(() => {
    const existingBoss = monstersRef.current.find((m) => m.type === 'boss_slime');
    if (existingBoss) {
      addDamageText(400, 200, '⚠️ 苔石巨像 正在戰場上！', '#f59e0b', '#78350f', true);
      return;
    }
    spawnMonster('boss_slime', 360, 120);
    soundManager.playBossRoar();
    effectsRef.current.push({
      id: nextIdRef.current++,
      type: 'boss_roar',
      x: 400,
      y: 200,
      timer: 35,
      maxTimer: 35,
    });
    addDamageText(400, 180, '⚠️ 狂暴苔石巨像 降臨戰場！ ⚠️', '#ef4444', '#450a0a', true, true);
  }, [spawnMonster, addDamageText]);

  // Expose summonBoss to window or external ref
  useEffect(() => {
    (window as unknown as { summonBoss?: () => void }).summonBoss = summonBoss;
    (window as unknown as { usePotion?: () => void }).usePotion = usePotion;
    return () => {
      delete (window as unknown as { summonBoss?: () => void }).summonBoss;
      delete (window as unknown as { usePotion?: () => void }).usePotion;
    };
  }, [summonBoss, usePotion]);

  // AABB Collision Detection
  const checkAABB = (
    r1: { x: number; y: number; w: number; h: number },
    r2: { x: number; y: number; w: number; h: number }
  ) => {
    return (
      r1.x < r2.x + r2.w &&
      r1.x + r1.w > r2.x &&
      r1.y < r2.y + r2.h &&
      r1.y + r1.h > r2.y
    );
  };

  // Main Game Loop (Physics, Collisions, Drawing)
  useEffect(() => {
    let animationFrameId: number;
    let gameTime = 0;

    const gameLoop = () => {
      if (!isPaused) {
        gameTime++;
        const keys = keysRef.current;
        const player = playerRef.current;
        const platforms = platformsRef.current;

        // 1. Player Input & Horizontal Movement
        const isLeft = keys['ArrowLeft'] || keys['KeyA'] || externalActionsRef.current?.moveLeft;
        const isRight = keys['ArrowRight'] || keys['KeyD'] || externalActionsRef.current?.moveRight;
        const isJump = keys['Space'] || keys['KeyZ'] || keys['ArrowUp'] || keys['KeyW'] || externalActionsRef.current?.jump;
        const isAttack = keys['KeyX'] || keys['ControlLeft'] || keys['ControlRight'] || keys['KeyJ'] || externalActionsRef.current?.attack;

        if (isLeft && !isRight) {
          player.vx = -player.speed;
          player.facing = 'left';
          player.walkCycle++;
        } else if (isRight && !isLeft) {
          player.vx = player.speed;
          player.facing = 'right';
          player.walkCycle++;
        } else {
          player.vx = 0;
        }

        // Jump
        if (isJump && player.grounded) {
          player.vy = player.jumpPower;
          player.grounded = false;
          soundManager.playJump();
        }

        // Attack Trigger
        if (isAttack && player.attackCooldown <= 0) {
          player.isAttacking = true;
          player.attackTimer = 12;      // slash duration
          player.attackCooldown = 20;   // cooldown frames
          soundManager.playSlash();

          // Attack Hitbox in front of character
          const attackBox = {
            x: player.facing === 'right' ? player.x + player.w : player.x - 48,
            y: player.y + 4,
            w: 48,
            h: player.h,
          };

          // Crescent blade slash visual effect
          effectsRef.current.push({
            id: nextIdRef.current++,
            type: 'slash',
            x: player.facing === 'right' ? player.x + player.w + 12 : player.x - 12,
            y: player.y + player.h / 2,
            facing: player.facing,
            timer: 10,
            maxTimer: 10,
          });

          // Monster Hit Detection
          let hitAny = false;
          monstersRef.current.forEach((m) => {
            if (checkAABB(attackBox, m)) {
              hitAny = true;
              const isCrit = Math.random() < (player.critRate || 0.22);
              let dmg =
                Math.floor(Math.random() * (player.maxAtk - player.minAtk + 1)) +
                player.minAtk;

              if (player.hasSpecialGear) {
                dmg = Math.floor(dmg * 1.35); // 35% extra damage multiplier from legendary dagger
              }

              if (isCrit) {
                dmg = Math.floor(dmg * 1.6);
              }

              m.hp -= dmg;
              m.hurtTimer = 8;
              m.vy = -3.5;
              m.vx = player.facing === 'right' ? 3.5 : -3.5;

              gameStatsRef.current.totalDamageDealt += dmg;
              soundManager.playHit(isCrit);

              // Floating Damage Number
              addDamageText(
                m.x + m.w / 2,
                m.y - 6,
                isCrit ? `★ ${dmg}` : `${dmg}`,
                isCrit ? '#f43f5e' : '#fff066',
                isCrit ? '#881337' : '#713f12',
                isCrit
              );

              // Impact Sparkle
              effectsRef.current.push({
                id: nextIdRef.current++,
                type: 'hit_spark',
                x: m.x + m.w / 2,
                y: m.y + m.h / 2,
                timer: 8,
                maxTimer: 8,
              });

              if (player.hasSpecialGear) {
                effectsRef.current.push({
                  id: nextIdRef.current++,
                  type: 'gear_shine',
                  x: m.x + m.w / 2,
                  y: m.y + m.h / 2,
                  timer: 12,
                  maxTimer: 12,
                });
              }
            }
          });
        }

        if (player.attackTimer > 0) player.attackTimer--;
        else player.isAttacking = false;
        if (player.attackCooldown > 0) player.attackCooldown--;
        if (player.invulnerableTimer > 0) player.invulnerableTimer--;

        // Player Gravity & Position
        player.vy += GRAVITY;
        player.x += player.vx;
        player.y += player.vy;

        // Arena Boundaries
        if (player.x < 0) player.x = 0;
        if (player.x + player.w > CANVAS_WIDTH) player.x = CANVAS_WIDTH - player.w;

        // Player Platform Collisions
        player.grounded = false;
        platforms.forEach((plat) => {
          if (player.x + player.w > plat.x && player.x < plat.x + plat.w) {
            // Landing on platform from above
            if (
              player.y + player.h >= plat.y &&
              player.y + player.h <= plat.y + 16 &&
              player.vy >= 0
            ) {
              player.y = plat.y - player.h;
              player.vy = 0;
              player.grounded = true;
            }
          }
        });

        // 2. Monsters Update
        for (let i = monstersRef.current.length - 1; i >= 0; i--) {
          const m = monstersRef.current[i];
          if (m.hurtTimer > 0) m.hurtTimer--;

          // Monster platform collisions & gravity
          if (m.type === 'wraith') {
            // Floating monster physics
            m.y += Math.sin(gameTime * 0.08) * 0.6;
            m.facing = player.x > m.x ? 'right' : 'left';
            m.vx *= 0.95;

            // Wraith AI casting
            m.actionTimer = (m.actionTimer || 80) - 1;
            if (m.actionTimer <= 28 && m.actionTimer > 0) {
              m.actionState = 'casting';
            } else if (m.actionTimer <= 0) {
              // Cast dark magic orb
              soundManager.playMagicCast();
              const dx = (player.x + player.w / 2) - (m.x + m.w / 2);
              const dy = (player.y + player.h / 2) - (m.y + m.h / 2);
              const dist = Math.hypot(dx, dy) || 1;
              const speed = 4.2;
              projectilesRef.current.push({
                id: nextIdRef.current++,
                type: 'dark_orb',
                x: m.facing === 'right' ? m.x + m.w : m.x,
                y: m.y + m.h * 0.45,
                vx: (dx / dist) * speed,
                vy: (dy / dist) * speed,
                radius: 10,
                damage: 14,
                life: 180,
                maxLife: 180,
                fromMonster: true,
              });
              m.actionState = 'idle';
              m.actionTimer = Math.floor(Math.random() * 60) + 85;
            }
          } else {
            // Grounded / leaping monsters
            m.vy += GRAVITY;
            m.x += m.vx;
            m.y += m.vy;

            m.grounded = false;
            platforms.forEach((plat) => {
              if (m.x + m.w > plat.x && m.x < plat.x + plat.w) {
                if (
                  m.y + m.h >= plat.y &&
                  m.y + m.h <= plat.y + 16 &&
                  m.vy >= 0
                ) {
                  m.y = plat.y - m.h;
                  m.vy = 0;
                  m.grounded = true;
                }
              }
            });

            // Golem (Elite Monster) AI
            if (m.type === 'golem') {
              m.actionTimer = (m.actionTimer || 100) - 1;
              if (m.actionTimer <= 25 && m.actionTimer > 0) {
                m.actionState = 'stomping';
                m.vx = 0;
              } else if (m.actionTimer <= 0) {
                // Stomp ground and emit shockwave
                soundManager.playStomp();
                effectsRef.current.push({
                  id: nextIdRef.current++,
                  type: 'ground_crack',
                  x: m.x + m.w / 2,
                  y: m.y + m.h,
                  timer: 25,
                  maxTimer: 25,
                });
                const shockDir = m.facing === 'right' ? 1 : -1;
                projectilesRef.current.push({
                  id: nextIdRef.current++,
                  type: 'shockwave',
                  x: m.facing === 'right' ? m.x + m.w + 6 : m.x - 6,
                  y: m.y + m.h - 8,
                  vx: shockDir * 4.8,
                  vy: 0,
                  w: 24,
                  h: 20,
                  radius: 12,
                  damage: 16,
                  life: 90,
                  maxLife: 90,
                  fromMonster: true,
                });
                m.actionState = 'idle';
                m.actionTimer = Math.floor(Math.random() * 80) + 110;
                m.vx = (Math.random() - 0.5) * 1.0;
                m.facing = m.vx >= 0 ? 'right' : 'left';
              }
            }

            // Boss Slime (狂暴苔石巨像) AI
            if (m.type === 'boss_slime') {
              // Check Phase 2 Enrage
              if (m.hp <= m.maxHp * 0.5 && !m.isPhase2) {
                m.isPhase2 = true;
                soundManager.playBossRoar();
                effectsRef.current.push({
                  id: nextIdRef.current++,
                  type: 'boss_roar',
                  x: m.x + m.w / 2,
                  y: m.y + m.h / 2,
                  timer: 35,
                  maxTimer: 35,
                });
                addDamageText(m.x + m.w / 2, m.y - 35, '⚠️ 苔石巨像 狂怒暴走 (Phase 2)！ ⚠️', '#ef4444', '#7f1d1d', true, true);
              }

              if (m.actionState === 'idle') {
                m.facing = player.x > m.x ? 'right' : 'left';
                m.actionTimer = (m.actionTimer || 90) - 1;

                if (m.actionTimer <= 0) {
                  const roll = Math.random();
                  if (m.isPhase2 && roll < 0.35) {
                    // Skill C: Meteor Cascade (天崩流星雨)
                    m.actionState = 'idle';
                    m.actionTimer = 85;
                    soundManager.playBossRoar();
                    effectsRef.current.push({
                      id: nextIdRef.current++,
                      type: 'boss_roar',
                      x: m.x + m.w / 2,
                      y: m.y + m.h / 2,
                      timer: 30,
                      maxTimer: 30,
                    });
                    addDamageText(m.x + m.w / 2, m.y - 30, '☄️ 天崩流星雨！', '#f97316', '#7c2d12', true);
                    const meteorTargets = [
                      Math.max(60, player.x - 70),
                      player.x,
                      Math.min(CANVAS_WIDTH - 60, player.x + 70),
                    ];
                    meteorTargets.forEach((targetX, idx) => {
                      projectilesRef.current.push({
                        id: nextIdRef.current++,
                        type: 'falling_rock',
                        x: targetX,
                        y: -30,
                        vx: 0,
                        vy: 7.0,
                        radius: 14,
                        damage: 18,
                        life: 150,
                        maxLife: 150,
                        fromMonster: true,
                        warningTimer: 45 + idx * 12,
                        groundY: 440,
                      });
                    });
                  } else if (roll < 0.65) {
                    // Skill A: Berserk Dash (狂暴衝鋒)
                    m.actionState = 'charging';
                    m.actionTimer = m.isPhase2 ? 30 : 42;
                    m.chargeDirection = player.x > m.x ? 'right' : 'left';
                    m.facing = m.chargeDirection;
                    m.vx = 0;
                    soundManager.playMagicCast();
                    addDamageText(m.x + m.w / 2, m.y - 28, '⚡ 狂暴衝鋒蓄力！', '#ef4444', '#7f1d1d', true);
                  } else {
                    // Skill B: Titan Ground Slam (泰山壓頂)
                    m.actionState = 'slamming';
                    m.vy = -12.5;
                    m.vx = (player.x - m.x) * 0.024;
                    m.grounded = false;
                    soundManager.playJump();
                    addDamageText(m.x + m.w / 2, m.y - 28, '💥 震撼泰山壓頂！', '#eab308', '#713f12', true);
                  }
                }
              } else if (m.actionState === 'charging') {
                m.vx = 0;
                m.actionTimer = (m.actionTimer || 0) - 1;
                if (m.actionTimer <= 0) {
                  m.actionState = 'dashing';
                  m.actionTimer = 26;
                  m.vx = m.chargeDirection === 'right' ? 8.8 : -8.8;
                  soundManager.playStomp();
                }
              } else if (m.actionState === 'dashing') {
                m.actionTimer = (m.actionTimer || 0) - 1;
                if (m.actionTimer <= 0 || m.x <= 15 || m.x + m.w >= CANVAS_WIDTH - 15) {
                  m.actionState = 'idle';
                  m.actionTimer = m.isPhase2 ? 55 : 85;
                  m.vx *= 0.2;
                }
              } else if (m.actionState === 'slamming') {
                if (m.grounded && m.vy >= 0) {
                  soundManager.playStomp();
                  effectsRef.current.push({
                    id: nextIdRef.current++,
                    type: 'ground_crack',
                    x: m.x + m.w / 2,
                    y: m.y + m.h,
                    timer: 25,
                    maxTimer: 25,
                  });
                  const pDist = Math.abs((player.x + player.w / 2) - (m.x + m.w / 2));
                  if (pDist < 140 && player.grounded && player.invulnerableTimer <= 0) {
                    player.hp -= 16;
                    player.vy = -6.5;
                    player.invulnerableTimer = 35;
                    addDamageText(player.x + player.w / 2, player.y - 12, '-16 (震地衝擊)', '#ef4444', '#7f1d1d');
                    soundManager.playHit(false);
                  }
                  m.actionState = 'idle';
                  m.actionTimer = m.isPhase2 ? 60 : 90;
                }
              }
            }

            // Normal Jump logic (Slimes bounce cute & frequently)
            if (m.type === 'slime' && m.grounded) {
              m.jumpCooldown--;
              if (m.jumpCooldown <= 0) {
                m.vy = -6.2;
                m.jumpCooldown = Math.floor(Math.random() * 110) + 70;
              }
            }
          }

          // Monster Boundaries & Random Turnaround
          if (m.x < 10) {
            m.x = 10;
            m.vx = Math.abs(m.vx);
            m.facing = 'right';
          } else if (m.x + m.w > CANVAS_WIDTH - 10) {
            m.x = CANVAS_WIDTH - 10 - m.w;
            m.vx = -Math.abs(m.vx);
            m.facing = 'left';
          }

          if (Math.random() < 0.012 && m.actionState === 'idle') {
            m.vx = (Math.random() - 0.5) * (m.type === 'golem' ? 0.9 : 1.8);
            m.facing = m.vx > 0 ? 'right' : 'left';
          }

          // Monster touches Player -> Player takes damage
          if (checkAABB(player, m) && player.invulnerableTimer <= 0) {
            const touchDmg = m.type === 'boss_slime' ? 18 : m.type === 'golem' ? 12 : 6;
            player.hp -= touchDmg;
            player.invulnerableTimer = 35; // invulnerable frames
            addDamageText(player.x + player.w / 2, player.y - 12, `-${touchDmg}`, '#ef4444', '#7f1d1d');

            if (player.hp <= 0) {
              // Respawn with full health
              player.hp = player.maxHp;
              player.x = 100;
              player.y = 380;
              player.invulnerableTimer = 60;
              addDamageText(player.x, player.y - 25, '★ 復活重生！ ★', '#38bdf8', '#0369a1', true);
            }
          }

          // Monster Defeated
          if (m.hp <= 0) {
            soundManager.playMonsterDeath();

            // Track stats
            if (m.type === 'slime') gameStatsRef.current.slimesKilled++;
            else if (m.type === 'mushroom') gameStatsRef.current.mushroomsKilled++;
            else if (m.type === 'pig') gameStatsRef.current.pigsKilled++;
            else if (m.type === 'wraith') gameStatsRef.current.wraithsKilled++;
            else if (m.type === 'golem') gameStatsRef.current.golemsKilled++;
            else if (m.type === 'boss_slime') gameStatsRef.current.bossesKilled++;

            // Experience Reward & Level Up Check
            player.exp += m.expReward;
            addDamageText(m.x + m.w / 2, m.y - 14, `+${m.expReward} EXP`, '#4ade80', '#064e3b');

            if (player.exp >= player.maxExp) {
              // Level Up!
              player.level++;
              player.exp -= player.maxExp;
              player.maxExp = Math.floor(player.maxExp * 1.55);
              player.maxHp += 25;
              player.hp = player.maxHp; // Full heal!
              player.minAtk += 8;
              player.maxAtk += 15;
              player.potions += 2; // Bonus potions on level up

              soundManager.playLevelUp();
              addDamageText(
                player.x + player.w / 2,
                player.y - 50,
                `★ LEVEL UP! (Lv.${player.level}) ★`,
                '#facc15',
                '#78350f',
                true,
                true
              );

              // Spectacular Level Up Visual Effect
              effectsRef.current.push({
                id: nextIdRef.current++,
                type: 'level_up',
                x: player.x + player.w / 2,
                y: player.y + player.h,
                timer: 50,
                maxTimer: 50,
              });
            }

            // Drops (Coins, Red Potion, and Boss Special Gear)
            const dropRoll = Math.random();
            if (m.type === 'boss_slime') {
              // Boss drops special legendary gear, big coins and potions
              soundManager.playSpecialItemDrop();
              dropsRef.current.push({
                id: nextIdRef.current++,
                type: 'special_gear',
                x: m.x + m.w / 2 - 12,
                y: m.y + 10,
                w: 24,
                h: 24,
                vy: -6,
                vx: 0,
                value: 1000,
                gearName: '星芽烈焰短刃',
                bounceCount: 0,
                lifeTime: 1800,
              });

              dropsRef.current.push({
                id: nextIdRef.current++,
                type: 'big_meso',
                x: m.x + 10,
                y: m.y + 10,
                w: 18,
                h: 18,
                vy: -5.5,
                vx: -2.5,
                value: 200,
                bounceCount: 0,
                lifeTime: 800,
              });
              dropsRef.current.push({
                id: nextIdRef.current++,
                type: 'big_meso',
                x: m.x + 40,
                y: m.y + 10,
                w: 18,
                h: 18,
                vy: -5.5,
                vx: 2.5,
                value: 200,
                bounceCount: 0,
                lifeTime: 800,
              });
              dropsRef.current.push({
                id: nextIdRef.current++,
                type: 'potion',
                x: m.x + 25,
                y: m.y + 10,
                w: 16,
                h: 16,
                vy: -5,
                vx: 1.5,
                value: 40,
                bounceCount: 0,
                lifeTime: 800,
              });
              addDamageText(m.x + m.w / 2, m.y - 35, '👑 苔石巨像 討伐成功！ 掉落傳奇神器！', '#fde047', '#78350f', true, true);
            } else if (dropRoll < 0.75) {
              const isPotion = Math.random() < 0.35;
              dropsRef.current.push({
                id: nextIdRef.current++,
                type: isPotion ? 'potion' : 'meso',
                x: m.x + m.w / 2 - 8,
                y: m.y + 4,
                w: 16,
                h: 16,
                vy: -4.5,
                vx: (Math.random() - 0.5) * 2.5,
                value: isPotion ? 40 : Math.floor(Math.random() * 55) + 20,
                bounceCount: 0,
                lifeTime: 800,
              });
            }

            // Remove defeated monster & schedule respawn
            const monsterType = m.type;
            monstersRef.current.splice(i, 1);

            setTimeout(() => {
              if (monsterType !== 'boss_slime') {
                const types: Monster['type'][] = ['slime', 'mushroom', 'pig', 'wraith', 'golem'];
                const randomType = types[Math.floor(Math.random() * types.length)];
                spawnMonster(randomType);
              }
            }, 2200);
          }
        }

        // 3. Projectiles Update
        for (let i = projectilesRef.current.length - 1; i >= 0; i--) {
          const proj = projectilesRef.current[i];
          proj.life--;

          if (proj.type === 'dark_orb') {
            proj.x += proj.vx;
            proj.y += proj.vy;

            // Check collision with player
            if (
              checkAABB(player, {
                x: proj.x - proj.radius,
                y: proj.y - proj.radius,
                w: proj.radius * 2,
                h: proj.radius * 2,
              }) &&
              player.invulnerableTimer <= 0
            ) {
              player.hp -= proj.damage;
              player.invulnerableTimer = 35;
              player.vx = proj.vx > 0 ? 3 : -3;
              addDamageText(player.x + player.w / 2, player.y - 12, `-${proj.damage} (暗影魔法)`, '#c084fc', '#581c87');
              soundManager.playHit(false);
              effectsRef.current.push({
                id: nextIdRef.current++,
                type: 'hit_spark',
                x: proj.x,
                y: proj.y,
                timer: 10,
                maxTimer: 10,
              });
              projectilesRef.current.splice(i, 1);
              continue;
            }
          } else if (proj.type === 'shockwave') {
            proj.x += proj.vx;

            // Collision with player
            if (
              checkAABB(player, {
                x: proj.x - proj.radius,
                y: proj.y - (proj.h || 20),
                w: proj.w || 24,
                h: proj.h || 20,
              }) &&
              player.invulnerableTimer <= 0
            ) {
              player.hp -= proj.damage;
              player.vy = -5.5;
              player.invulnerableTimer = 35;
              addDamageText(player.x + player.w / 2, player.y - 12, `-${proj.damage} (岩石震波)`, '#f97316', '#7c2d12');
              soundManager.playHit(false);
              projectilesRef.current.splice(i, 1);
              continue;
            }
          } else if (proj.type === 'falling_rock') {
            if (proj.warningTimer && proj.warningTimer > 0) {
              proj.warningTimer--;
            } else {
              proj.y += proj.vy;
              const groundY = proj.groundY || 440;
              // Check ground collision
              if (proj.y >= groundY - 10) {
                soundManager.playStomp();
                effectsRef.current.push({
                  id: nextIdRef.current++,
                  type: 'ground_crack',
                  x: proj.x,
                  y: groundY,
                  timer: 20,
                  maxTimer: 20,
                });
                // Area damage to player
                const distToPlayer = Math.abs((player.x + player.w / 2) - proj.x);
                if (
                  distToPlayer < 45 &&
                  player.y + player.h >= groundY - 24 &&
                  player.invulnerableTimer <= 0
                ) {
                  player.hp -= proj.damage;
                  player.vy = -5;
                  player.invulnerableTimer = 35;
                  addDamageText(player.x + player.w / 2, player.y - 12, `-${proj.damage} (天降隕石)`, '#ef4444', '#7f1d1d');
                  soundManager.playHit(false);
                }
                projectilesRef.current.splice(i, 1);
                continue;
              }
            }
          }

          // Offscreen or expired
          if (
            proj.life <= 0 ||
            proj.x < -40 ||
            proj.x > CANVAS_WIDTH + 40 ||
            proj.y > CANVAS_HEIGHT + 40
          ) {
            projectilesRef.current.splice(i, 1);
          }
        }

        // 4. Drops Handling & Collection
        for (let i = dropsRef.current.length - 1; i >= 0; i--) {
          const d = dropsRef.current[i];
          d.vy += GRAVITY;
          d.y += d.vy;
          d.x += d.vx;
          d.vx *= 0.96; // ground friction
          d.lifeTime--;

          // Platform ground collision for drops
          platforms.forEach((plat) => {
            if (d.x + d.w > plat.x && d.x < plat.x + plat.w) {
              if (d.y + d.h >= plat.y && d.y + d.h <= plat.y + 16 && d.vy >= 0) {
                d.y = plat.y - d.h;
                if (d.bounceCount < 2) {
                  d.vy = -d.vy * 0.45;
                  d.bounceCount++;
                } else {
                  d.vy = 0;
                }
              }
            }
          });

          // Player touches drop -> Pick it up!
          if (checkAABB(player, d)) {
            if (d.type === 'special_gear') {
              player.hasSpecialGear = true;
              player.specialGearName = d.gearName || '星芽烈焰短刃';
              player.minAtk += 30;
              player.maxAtk += 60;
              player.critRate = 0.5;
              gameStatsRef.current.hasSpecialGear = true;
              soundManager.playSpecialItemDrop();
              effectsRef.current.push({
                id: nextIdRef.current++,
                type: 'gear_shine',
                x: player.x + player.w / 2,
                y: player.y + player.h / 2,
                timer: 45,
                maxTimer: 45,
              });
              addDamageText(
                player.x + player.w / 2,
                player.y - 45,
                '★ 裝備傳奇神器：星芽烈焰短刃！ 攻擊力+60, 暴擊率50%！ ★',
                '#facc15',
                '#78350f',
                true,
                true
              );
              dropsRef.current.splice(i, 1);
              continue;
            } else if (d.type === 'meso' || d.type === 'big_meso') {
              player.coins += d.value;
              gameStatsRef.current.totalCoinsEarned += d.value;
              soundManager.playCoin();
              addDamageText(d.x, d.y - 12, `+${d.value} 星芽幣`, '#fde047', '#78350f');
            } else if (d.type === 'potion') {
              // Store in potion bag and/or heal if hurt
              player.potions++;
              if (player.hp < player.maxHp) {
                const heal = Math.min(player.maxHp - player.hp, 40);
                player.hp += heal;
                addDamageText(d.x, d.y - 12, `HP +${heal} (藥水+1)`, '#f43f5e', '#881337');
              } else {
                addDamageText(d.x, d.y - 12, `紅色藥水 +1`, '#f43f5e', '#881337');
              }
              soundManager.playPotion();
            }
            dropsRef.current.splice(i, 1);
            continue;
          }

          if (d.lifeTime <= 0) {
            dropsRef.current.splice(i, 1);
          }
        }

        // 5. Floating Text Update
        for (let i = damageTextsRef.current.length - 1; i >= 0; i--) {
          const t = damageTextsRef.current[i];
          t.y += t.vy;
          t.alpha -= 0.022;
          if (t.alpha <= 0) {
            damageTextsRef.current.splice(i, 1);
          }
        }

        // 6. Effects Update
        for (let i = effectsRef.current.length - 1; i >= 0; i--) {
          const eff = effectsRef.current[i];
          eff.timer--;
          if (eff.timer <= 0) {
            effectsRef.current.splice(i, 1);
          }
        }

        // Periodic callback to notify parent stats for header/UI
        if (gameTime % 15 === 0 && onStatsUpdate) {
          onStatsUpdate({
            level: player.level,
            hp: player.hp,
            maxHp: player.maxHp,
            exp: player.exp,
            maxExp: player.maxExp,
            coins: player.coins,
            potions: player.potions,
            gameStats: { ...gameStatsRef.current },
          });
        }
      }

      // Render Scene
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawGameScene(
            ctx,
            CANVAS_WIDTH,
            CANVAS_HEIGHT,
            platformsRef.current,
            playerRef.current,
            monstersRef.current,
            dropsRef.current,
            effectsRef.current,
            damageTextsRef.current,
            gameTime,
            projectilesRef.current
          );

          // If paused, draw dark overlay
          if (isPaused) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('遊戲暫停中 (PAUSED)', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
            ctx.font = '16px "Noto Sans TC", sans-serif';
            ctx.fillStyle = '#cbd5e1';
            ctx.fillText('點擊上方繼續按鈕或空白鍵繼續', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 25);
          }
        }
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, onStatsUpdate, checkAABB, addDamageText, spawnMonster]);

  return (
    <div
      id="game-canvas-wrapper"
      data-lf="frame" className="relative rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4033] bg-black max-w-full"
      style={{
        boxShadow: '0 20px 50px rgba(0,0,0,0.7), 0 0 0 2px #3e2723',
      }}
    >
      <canvas
        id="gameCanvas"
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="block max-w-full h-auto mx-auto select-none touch-none"
        style={{
          imageRendering: 'pixelated',
          aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        }}
      />
    </div>
  );
};
