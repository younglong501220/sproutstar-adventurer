import { Player, Monster, DropItem, FloatingText, VisualEffect, Platform, Projectile } from '../types';

export function drawGameScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  platforms: Platform[],
  player: Player,
  monsters: Monster[],
  drops: DropItem[],
  effects: VisualEffect[],
  damageTexts: FloatingText[],
  gameTime: number,
  projectiles: Projectile[] = []
) {
  // 1. Sky & Background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#60a5fa');   // Bright sky blue
  skyGrad.addColorStop(0.55, '#bae6fd'); // Soft light cyan
  skyGrad.addColorStop(0.85, '#d9f99d'); // Distant hillside yellow-green
  skyGrad.addColorStop(1, '#86efac');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Distant Mountain Hills
  ctx.save();
  ctx.fillStyle = 'rgba(110, 200, 140, 0.4)';
  ctx.beginPath();
  ctx.moveTo(0, height - 120);
  ctx.quadraticCurveTo(180, height - 200, 360, height - 130);
  ctx.quadraticCurveTo(560, height - 220, width, height - 150);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();

  ctx.fillStyle = 'rgba(74, 180, 110, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, height - 80);
  ctx.quadraticCurveTo(220, height - 160, 480, height - 100);
  ctx.quadraticCurveTo(680, height - 170, width, height - 110);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();
  ctx.restore();

  // Floating Fluffy Clouds (Slow drift)
  drawCloud(ctx, (120 + gameTime * 0.015) % (width + 120) - 60, 75, 45);
  drawCloud(ctx, (460 + gameTime * 0.02) % (width + 120) - 60, 110, 35);
  drawCloud(ctx, (720 + gameTime * 0.012) % (width + 120) - 60, 60, 40);

  // Background Trees & Bush Silhouettes
  drawBackgroundFoliage(ctx, width, height);

  // 2. Platforms
  platforms.forEach(p => drawPlatform(ctx, p));

  // 3. Projectiles (Magic orbs, shockwaves, falling rocks)
  drawProjectiles(ctx, projectiles, gameTime);

  // 4. Drops (Mesos, Potions & Special Equipment)
  drops.forEach(d => drawDropItem(ctx, d, gameTime));

  // 5. Monsters
  monsters.forEach(m => drawMonster(ctx, m, gameTime));

  // 6. Player
  drawPlayer(ctx, player, gameTime);

  // 7. Visual Effects (Slash, Hit, Level Up, Boss Roar, Ground Crack)
  effects.forEach(eff => drawVisualEffect(ctx, eff, gameTime));

  // 8. Damage Numbers & Floating Text
  damageTexts.forEach(txt => drawFloatingText(ctx, txt));

  // 9. Boss Top HUD if any boss is alive
  const boss = monsters.find(m => m.type === 'boss_slime');
  if (boss) {
    drawBossHUD(ctx, width, boss);
  }

  // 10. Classic Maple Bottom Status Bar
  drawStatusBar(ctx, width, height, player);
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
  ctx.arc(x + r * 0.6, y - r * 0.2, r * 0.9, 0, Math.PI * 2);
  ctx.arc(x + r * 1.3, y, r * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackgroundFoliage(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  // Small Henesys-style wooden fence in background
  ctx.strokeStyle = '#a27b5c';
  ctx.lineWidth = 3;
  for (let x = 60; x < 240; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 435);
    ctx.lineTo(x, 415);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(55, 422);
  ctx.lineTo(245, 422);
  ctx.stroke();

  // Distant flower bushes
  drawBush(ctx, 680, 436, 24, '#4ade80');
  drawBush(ctx, 720, 436, 18, '#22c55e');
  drawBush(ctx, 280, 436, 20, '#86efac');
  ctx.restore();
}

function drawBush(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.4, r, 0, Math.PI * 2);
  ctx.arc(x - r * 0.6, y - r * 0.2, r * 0.7, 0, Math.PI * 2);
  ctx.arc(x + r * 0.6, y - r * 0.2, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlatform(ctx: CanvasRenderingContext2D, p: Platform) {
  ctx.save();
  // Soil / Wood Body
  const dirtGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  dirtGrad.addColorStop(0, '#784627');
  dirtGrad.addColorStop(1, '#4e2d19');
  ctx.fillStyle = dirtGrad;
  ctx.fillRect(p.x, p.y + 6, p.w, p.h - 6);

  // Platform border / shadow line
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(p.x, p.y + 6, p.w, 3);

  // Decorative dirt flecks
  ctx.fillStyle = '#61371e';
  for (let fx = p.x + 10; fx < p.x + p.w - 10; fx += 26) {
    ctx.fillRect(fx, p.y + 12 + ((fx * 3) % 8), 4, 3);
  }

  // Top Grass layer
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(p.x, p.y, p.w, 7);

  // Bright highlight grass line
  ctx.fillStyle = '#86efac';
  ctx.fillRect(p.x, p.y, p.w, 2);

  // Iconic Maple zigzag sawtooth grass fringes
  ctx.fillStyle = '#22c55e';
  const step = 14;
  for (let x = p.x; x < p.x + p.w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, p.y + 7);
    ctx.lineTo(x + step / 2, p.y + 13);
    ctx.lineTo(x + step, p.y + 7);
    ctx.fill();
  }

  // Cute little wild daisies on platforms
  if (p.w > 100) {
    drawPlatformFlower(ctx, p.x + 25, p.y - 2);
    drawPlatformFlower(ctx, p.x + p.w - 35, p.y - 2);
  }
  ctx.restore();
}

function drawPlatformFlower(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDropItem(ctx: CanvasRenderingContext2D, d: DropItem, gameTime: number) {
  ctx.save();
  // Slight floating hover / bounce bobbing
  const bob = Math.sin(gameTime * 0.08 + d.id) * 2;
  const drawY = d.y + bob;

  if (d.type === 'meso' || d.type === 'big_meso') {
    const isBig = d.type === 'big_meso';
    const radius = isBig ? 9 : 7;
    const centerX = d.x + d.w / 2;
    const centerY = drawY + d.h / 2;

    // Golden Coin with metallic gradient
    const coinGrad = ctx.createRadialGradient(
      centerX - 2,
      centerY - 2,
      1,
      centerX,
      centerY,
      radius
    );
    coinGrad.addColorStop(0, '#fffbeb');
    coinGrad.addColorStop(0.3, '#fde047');
    coinGrad.addColorStop(0.85, '#eab308');
    coinGrad.addColorStop(1, '#a16207');

    ctx.fillStyle = coinGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Meso center stamp
    ctx.fillStyle = '#ca8a04';
    ctx.font = `bold ${isBig ? '10px' : '8px'} sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M', centerX, centerY + 0.5);

    // Sparkle glint occasionally
    if (Math.sin(gameTime * 0.1 + d.id) > 0.8) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(centerX - 4, centerY - 4, 2, 2);
    }
  } else if (d.type === 'potion') {
    // Red Potion Flask
    const px = d.x + 2;
    const py = drawY + 2;

    // Flask Glass Body (Round Bulb)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(px + 6, py + 9, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Liquid Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(px + 4, py + 7, 2, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Flask Neck
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px + 4, py + 2, 4, 4);

    // Wooden / Golden Cork
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px + 3, py, 6, 3);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 3, py, 6, 3);
  } else if (d.type === 'special_gear') {
    // Legendary Drop: Maple Berserk Dagger in Golden Pillar of Light
    const cx = d.x + d.w / 2;
    const cy = drawY + d.h / 2;

    // 1. Golden Celestial Light Pillar
    const beamGrad = ctx.createLinearGradient(cx - 20, 0, cx + 20, 0);
    beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
    beamGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.45)');
    beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(cx - 25, cy - 80, 50, 85);

    // 2. Rotating Sparkle Stars & Rings
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 16, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Floating Legendary Dagger
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(gameTime * 0.05) * 0.35 - 0.2);

    // Golden / Crimson Blade
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-2, -14, 4, 16);
    // Red Maple Flame Edge
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-4, -10);
    ctx.lineTo(4, -10);
    ctx.closePath();
    ctx.fill();

    // Golden Crossguard
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-7, 2, 14, 3);
    // Ruby gem at pommel
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 7, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Floating item title banner
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.strokeText('★ 楓葉狂暴短刃 ★', cx, cy - 24);
    ctx.fillText('★ 楓葉狂暴短刃 ★', cx, cy - 24);
  }
  ctx.restore();
}

function drawProjectiles(ctx: CanvasRenderingContext2D, projectiles: Projectile[], gameTime: number) {
  projectiles.forEach(p => {
    ctx.save();
    if (p.type === 'dark_orb') {
      // Swirling Dark Magic Sphere
      const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
      grad.addColorStop(0, '#f5d0fe');
      grad.addColorStop(0.4, '#c084fc');
      grad.addColorStop(0.8, '#7e22ce');
      grad.addColorStop(1, '#3b0764');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating purple sparks
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + gameTime * 0.2;
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(p.x + Math.cos(ang) * (p.radius + 3) - 1.5, p.y + Math.sin(ang) * (p.radius + 3) - 1.5, 3, 3);
      }
    } else if (p.type === 'shockwave') {
      // Jagged Rock Earth Spike Shockwave along ground
      const w = p.w || 24;
      const h = p.h || 20;
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(p.x - w / 2, p.y);
      ctx.lineTo(p.x - w / 4, p.y - h * 0.6);
      ctx.lineTo(p.x, p.y - h);
      ctx.lineTo(p.x + w / 4, p.y - h * 0.5);
      ctx.lineTo(p.x + w / 2, p.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Dust smoke at base
      ctx.fillStyle = 'rgba(251, 191, 36, 0.6)';
      ctx.beginPath();
      ctx.arc(p.x, p.y - 2, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'falling_rock') {
      // If still warning on ground:
      if (p.warningTimer && p.warningTimer > 0 && p.groundY) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.groundY, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#fee2e2';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️', p.x, p.groundY - 8);
      }

      // Flaming Meteor Rock falling down
      const rad = p.radius || 12;
      // Flame trail
      ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
      ctx.beginPath();
      ctx.moveTo(p.x - rad * 0.7, p.y);
      ctx.lineTo(p.x, p.y - rad * 2.2);
      ctx.lineTo(p.x + rad * 0.7, p.y);
      ctx.closePath();
      ctx.fill();

      // Fiery rock core
      const rockGrad = ctx.createRadialGradient(p.x - 2, p.y - 2, 2, p.x, p.y, rad);
      rockGrad.addColorStop(0, '#fef08a');
      rockGrad.addColorStop(0.3, '#f97316');
      rockGrad.addColorStop(0.8, '#7f1d1d');
      rockGrad.addColorStop(1, '#1c1917');
      ctx.fillStyle = rockGrad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawBossHUD(ctx: CanvasRenderingContext2D, width: number, boss: Monster) {
  ctx.save();
  const hudW = 430;
  const hudH = 34;
  const hudX = (width - hudW) / 2;
  const hudY = 12;

  // Background ornate frame
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.roundRect(hudX, hudY, hudW, hudH, 8);
  ctx.fill();
  ctx.strokeStyle = boss.isPhase2 ? '#ef4444' : '#eab308';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Boss Crown Icon
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('👑', hudX + 8, hudY + 23);

  // Boss Title
  ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
  ctx.fillStyle = boss.isPhase2 ? '#fca5a5' : '#fde047';
  const phaseText = boss.isPhase2 ? '【⚡ 狂怒 Ⅱ 階段】' : '【Ⅰ 階段】';
  ctx.fillText(`★ 森林霸王 · ${boss.name} ${phaseText}`, hudX + 32, hudY + 14);

  // Health Bar
  const barX = hudX + 32;
  const barY = hudY + 18;
  const barW = hudW - 44;
  const barH = 10;

  // Track
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(barX, barY, barW, barH);

  // HP fill
  const ratio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
  const hpGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  if (boss.isPhase2) {
    hpGrad.addColorStop(0, '#f97316');
    hpGrad.addColorStop(1, '#ef4444');
  } else {
    hpGrad.addColorStop(0, '#22c55e');
    hpGrad.addColorStop(0.7, '#eab308');
    hpGrad.addColorStop(1, '#ef4444');
  }
  ctx.fillStyle = hpGrad;
  ctx.fillRect(barX, barY, barW * ratio, barH);

  // HP text overlay
  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(boss.hp)} / ${boss.maxHp} HP (${Math.ceil(ratio * 100)}%)`, hudX + hudW - 14, hudY + 14);

  ctx.restore();
}

function drawMonster(ctx: CanvasRenderingContext2D, m: Monster, gameTime: number) {
  ctx.save();

  // Knockback or hurt flash
  if (m.hurtTimer > 0) {
    ctx.filter = 'brightness(1.5) saturate(1.8)';
  }

  const cx = m.x + m.w / 2;
  const bottomY = m.y + m.h;

  if (m.type === 'slime') {
    // Green Slime (綠水靈)
    // Dynamic squish factor based on jumping or landing
    let squishX = 1;
    let squishY = 1;
    if (!m.grounded) {
      squishX = 0.88;
      squishY = 1.15;
    } else if (m.jumpCooldown < 15) {
      squishX = 1.18;
      squishY = 0.82;
    }

    const rw = (m.w / 2) * squishX;
    const rh = (m.h / 2) * squishY;
    const cy = bottomY - rh;

    // Jelly Body (Translucent Emerald Green)
    const jellyGrad = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, rw);
    jellyGrad.addColorStop(0, '#bbf7d0');
    jellyGrad.addColorStop(0.35, '#4ade80');
    jellyGrad.addColorStop(0.85, '#16a34a');
    jellyGrad.addColorStop(1, '#15803d');

    ctx.fillStyle = jellyGrad;
    ctx.beginPath();
    // Drop / teardrop dome shape
    ctx.ellipse(cx, cy + 2, rw, rh - 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gelatinous Gloss Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx - rw * 0.4, cy - rh * 0.35, rw * 0.28, rh * 0.2, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Cute Black Eyes with White Sparkle
    const eyeSpacing = 6 * squishX;
    const eyeY = cy - 1;
    [cx - eyeSpacing, cx + eyeSpacing].forEach(ex => {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // White iris twinkle
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex - 1, eyeY - 2, 1.2, 1.2);
    });

    // Rosy Blush
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.beginPath();
    ctx.arc(cx - eyeSpacing - 4, eyeY + 3, 2, 0, Math.PI * 2);
    ctx.arc(cx + eyeSpacing + 4, eyeY + 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // Sprout Stem & Little Leaves on top
    const stemX = cx;
    const stemY = cy - rh + 3;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(stemX - 1, stemY - 5, 2, 5);

    // Left leaf
    ctx.beginPath();
    ctx.ellipse(stemX - 4, stemY - 6, 4, 2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Right leaf
    ctx.beginPath();
    ctx.ellipse(stemX + 4, stemY - 6, 4, 2, 0.4, 0, Math.PI * 2);
    ctx.fill();

  } else if (m.type === 'mushroom') {
    // Orange Mushroom (花蘑菇)
    const mw = m.w;
    const mh = m.h;

    // Stem (Stalk)
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(cx - 7, bottomY - 14, 14, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Cap (Orange Mushroom Dome)
    const capGrad = ctx.createRadialGradient(cx - 4, m.y + 10, 3, cx, m.y + 14, mw * 0.55);
    capGrad.addColorStop(0, '#fb923c');
    capGrad.addColorStop(0.5, '#ea580c');
    capGrad.addColorStop(1, '#c2410c');

    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.arc(cx, m.y + 16, mw * 0.48, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // White Dots on Cap
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 8, m.y + 8, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 8, m.y + 9, 3.8, 0, Math.PI * 2);
    ctx.arc(cx, m.y + 4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes on Stem
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 5, bottomY - 10, 2, 4);
    ctx.fillRect(cx + 3, bottomY - 10, 2, 4);

  } else if (m.type === 'pig') {
    // Ribbon Pig (飄飄豬 / 緞帶肥豬)
    const pw = m.w;
    const ph = m.h;

    // Pink Body
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - ph * 0.45, pw * 0.46, ph * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#be185d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Snout
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.ellipse(m.facing === 'right' ? cx + 6 : cx - 6, bottomY - ph * 0.42, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#be185d';
    ctx.fillRect(m.facing === 'right' ? cx + 4 : cx - 8, bottomY - ph * 0.44, 1.5, 2);
    ctx.fillRect(m.facing === 'right' ? cx + 7 : cx - 5, bottomY - ph * 0.44, 1.5, 2);

    // Eye
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(m.facing === 'right' ? cx + 2 : cx - 4, bottomY - ph * 0.58, 2, 3);

    // Red Ribbon on Back!
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(cx, bottomY - ph * 0.78, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, bottomY - ph * 0.78);
    ctx.lineTo(cx - 6, bottomY - ph * 0.88);
    ctx.lineTo(cx + 6, bottomY - ph * 0.88);
    ctx.fill();

  } else if (m.type === 'wraith') {
    // 遠程暗影巫師 (Wraith / Shadow Mage)
    const ww = m.w;
    const wh = m.h;
    const floatOffset = Math.sin(gameTime * 0.08 + m.id) * 4;
    const wy = m.y + floatOffset;
    const wcy = wy + wh * 0.45;

    // Dark mysterious shadow mist beneath
    ctx.fillStyle = 'rgba(88, 28, 135, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, wy + wh - 2, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Violet Robe Body
    const robeGrad = ctx.createLinearGradient(cx, wy + 10, cx, wy + wh);
    robeGrad.addColorStop(0, '#581c87');
    robeGrad.addColorStop(0.6, '#3b0764');
    robeGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(cx, wy + 12);
    ctx.lineTo(cx - ww * 0.44, wy + wh - 4);
    ctx.quadraticCurveTo(cx, wy + wh + 2, cx + ww * 0.44, wy + wh - 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gold trim on Robe
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, wy + 16);
    ctx.lineTo(cx, wy + wh - 2);
    ctx.stroke();

    // Wizard Hat
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.moveTo(cx, wy - 8); // hat tip
    ctx.lineTo(cx - 16, wy + 12);
    ctx.lineTo(cx + 16, wy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hat Brim & Gold Buckle
    ctx.fillStyle = '#6b21a8';
    ctx.beginPath();
    ctx.ellipse(cx, wy + 12, 18, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - 3, wy + 9, 6, 4);

    // Glowing Crimson Magic Eyes (floating in cowl darkness)
    const eyeSpacing = 4;
    const lookDir = m.facing === 'right' ? 2 : -2;
    [cx - eyeSpacing + lookDir, cx + eyeSpacing + lookDir].forEach(ex => {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ex, wy + 17, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(ex - 0.7, wy + 16.3, 1.4, 1.4);
    });

    // Magic Casting Circle (when charging magic attack)
    if (m.actionState === 'casting') {
      ctx.save();
      const castX = m.facing === 'right' ? cx + 22 : cx - 22;
      const castY = wcy;
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(castX, castY, 12, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating Rune Sparks
      for (let a = 0; a < 4; a++) {
        const rad = a * (Math.PI / 2) + gameTime * 0.15;
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(castX + Math.cos(rad) * 9 - 1.5, castY + Math.sin(rad) * 9 - 1.5, 3, 3);
      }
      ctx.restore();
    }

  } else if (m.type === 'golem') {
    // 鋼鐵狂暴巨獸 (Armored Golem / Heavy Iron Beast)
    const gw = m.w;
    const gh = m.h;

    // Heavy Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - 2, gw * 0.48, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy Steel Body with metallic gradient
    const ironGrad = ctx.createLinearGradient(cx, m.y, cx, bottomY);
    ironGrad.addColorStop(0, '#64748b');
    ironGrad.addColorStop(0.3, '#475569');
    ironGrad.addColorStop(0.8, '#1e293b');
    ironGrad.addColorStop(1, '#0f172a');

    ctx.fillStyle = ironGrad;
    ctx.beginPath();
    ctx.roundRect(cx - gw * 0.45, bottomY - gh * 0.85, gw * 0.9, gh * 0.8, 8);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Steel Armor Plates & Rivets
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - gw * 0.35, bottomY - gh * 0.75, gw * 0.7, 5);
    ctx.fillStyle = '#cbd5e1';
    [-12, 0, 12].forEach(rx => {
      ctx.beginPath();
      ctx.arc(cx + rx, bottomY - gh * 0.72, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Spiked Armor Shoulder / Back Spikes
    ctx.fillStyle = '#334155';
    const spikeY = bottomY - gh * 0.86;
    [-14, -4, 6, 16].forEach(sx => {
      ctx.beginPath();
      ctx.moveTo(cx + sx - 3, spikeY);
      ctx.lineTo(cx + sx, spikeY - 7);
      ctx.lineTo(cx + sx + 3, spikeY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Glowing Red Visor / Fierce Eyes
    const eyeOffsetX = m.facing === 'right' ? 8 : -14;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx + eyeOffsetX, bottomY - gh * 0.55, 9, 3.5);
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(cx + eyeOffsetX + (m.facing === 'right' ? 5 : 1), bottomY - gh * 0.55, 3, 3.5);

    // Horns / Tusks
    ctx.fillStyle = '#e2e8f0';
    const tuskX = m.facing === 'right' ? cx + gw * 0.35 : cx - gw * 0.35;
    ctx.beginPath();
    ctx.moveTo(tuskX, bottomY - gh * 0.4);
    ctx.lineTo(m.facing === 'right' ? tuskX + 8 : tuskX - 8, bottomY - gh * 0.52);
    ctx.lineTo(tuskX, bottomY - gh * 0.32);
    ctx.closePath();
    ctx.fill();

    // Stomping Action Visual Indicator
    if (m.actionState === 'stomping') {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ 震地蓄力！', cx, m.y - 14);
    }

  } else if (m.type === 'boss_slime') {
    // King Slime (綠水靈王) - Large with Golden Crown & Phase 2 Rage
    const rw = m.w / 2;
    const rh = m.h / 2;
    const cy = bottomY - rh;

    // Phase 2 Flaming rage aura
    if (m.isPhase2) {
      ctx.save();
      for (let p = 0; p < 8; p++) {
        const angle = (p / 8) * Math.PI * 2 + gameTime * 0.08;
        const radX = rw + 8 + Math.sin(gameTime * 0.2 + p) * 4;
        const radY = rh + 6 + Math.cos(gameTime * 0.2 + p) * 4;
        ctx.fillStyle = p % 2 === 0 ? '#ef4444' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(angle) * radX, cy + Math.sin(angle) * radY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Charging dash warning laser line along ground
    if (m.actionState === 'charging') {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️ 狂暴衝鋒！', cx, m.y - 20);

      const dir = m.facing === 'right' ? 1 : -1;
      const beamGrad = ctx.createLinearGradient(cx, cy, cx + dir * 280, cy);
      beamGrad.addColorStop(0, 'rgba(239, 68, 68, 0.7)');
      beamGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(dir > 0 ? cx : cx - 280, cy - 6, 280, 12);
    }

    // Slime Gel Body
    const jellyGrad = ctx.createRadialGradient(cx - 5, cy - 5, 4, cx, cy, rw);
    if (m.isPhase2) {
      jellyGrad.addColorStop(0, '#fef08a');
      jellyGrad.addColorStop(0.3, '#f97316');
      jellyGrad.addColorStop(0.85, '#dc2626');
      jellyGrad.addColorStop(1, '#450a0a');
    } else {
      jellyGrad.addColorStop(0, '#dcfce7');
      jellyGrad.addColorStop(0.3, '#4ade80');
      jellyGrad.addColorStop(0.85, '#15803d');
      jellyGrad.addColorStop(1, '#052e16');
    }

    ctx.fillStyle = jellyGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = m.isPhase2 ? '#7f1d1d' : '#052e16';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Golden Crown on King Slime
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    const crownY = cy - rh - 2;
    ctx.moveTo(cx - 16, crownY + 8);
    ctx.lineTo(cx - 16, crownY - 6);
    ctx.lineTo(cx - 8, crownY + 2);
    ctx.lineTo(cx, crownY - 10);
    ctx.lineTo(cx + 8, crownY + 2);
    ctx.lineTo(cx + 16, crownY - 6);
    ctx.lineTo(cx + 16, crownY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crown Ruby Gem
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, crownY + 3, 3, 0, Math.PI * 2);
    ctx.fill();

    // Big Eyes
    [cx - 10, cx + 10].forEach(ex => {
      ctx.fillStyle = m.isPhase2 ? '#7f1d1d' : '#022c22';
      ctx.beginPath();
      ctx.ellipse(ex, cy - 2, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = m.isPhase2 ? '#fca5a5' : '#ffffff';
      ctx.fillRect(ex - 2, cy - 5, 2.5, 2.5);
    });
  }

  // Monster Health Bar (Overhead - small)
  if (m.hp < m.maxHp && m.type !== 'boss_slime') {
    const barW = Math.max(m.w, 40);
    const barH = 5;
    const barX = cx - barW / 2;
    const barY = m.y - 10;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);

    const hpRatio = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = m.type === 'golem' ? '#fb923c' : '#ef4444';
    ctx.fillRect(barX, barY, barW * hpRatio, barH);
  }

  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, gameTime: number) {
  ctx.save();

  // Invulnerability flicker
  if (player.invulnerableTimer > 0 && Math.floor(gameTime / 60) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const px = player.x;
  const py = player.y;
  const isRight = player.facing === 'right';

  // Walk bob offset
  const walkBob = player.grounded && Math.abs(player.vx) > 0 ? Math.sin(player.walkCycle * 0.3) * 2 : 0;

  // 1. Shadow beneath player on ground
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 18, py + 45, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Special Gear Flame Aura
  if (player.hasSpecialGear) {
    ctx.save();
    const auraAlpha = 0.55 + Math.sin(gameTime * 0.08) * 0.2;
    const auraGrad = ctx.createRadialGradient(px + 18, py + 22, 6, px + 18, py + 22, 36);
    auraGrad.addColorStop(0, `rgba(254, 240, 138, ${auraAlpha * 0.4})`);
    auraGrad.addColorStop(0.6, `rgba(249, 115, 22, ${auraAlpha * 0.3})`);
    auraGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(px + 18, py + 22, 36, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting flame embers
    for (let i = 0; i < 3; i++) {
      const orbAngle = (i / 3) * Math.PI * 2 + gameTime * 0.06;
      const ox = px + 18 + Math.cos(orbAngle) * 24;
      const oy = py + 20 + Math.sin(orbAngle) * 12;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(ox - 2, oy - 2, 4, 4);
    }
    ctx.restore();
  }

  // 2. Body / Clothes (Classic Blue Adventurer Overalls)
  const bodyY = py + 22 + walkBob;
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(px + 8, bodyY, 20, 16, 3);
  ctx.fill();

  // White inner shirt collar & buttons
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 15, bodyY, 6, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 17, bodyY + 6, 2, 2);

  // Shoes / Legs
  ctx.fillStyle = '#78350f';
  if (!player.grounded) {
    // Jump pose feet tucked
    ctx.fillRect(px + 9, py + 38, 7, 6);
    ctx.fillRect(px + 20, py + 38, 7, 6);
  } else {
    const legOffset = Math.sin(player.walkCycle * 0.3) * 3;
    ctx.fillRect(px + 8 + (player.vx < 0 ? legOffset : -legOffset), py + 38, 8, 6);
    ctx.fillRect(px + 20 + (player.vx < 0 ? -legOffset : legOffset), py + 38, 8, 6);
  }

  // 3. Head (Peach Skin Tone)
  const headX = px + 18;
  const headY = py + 14 + walkBob;
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fill();

  // Face / Eyes
  ctx.fillStyle = '#0f172a';
  const eyeX = isRight ? headX + 4 : headX - 6;
  ctx.fillRect(eyeX, headY - 2, 3, 5);
  // White eye sparkle
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(eyeX + (isRight ? 1 : 0), headY - 2, 1.5, 2);

  // Rosy Cheek
  ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
  ctx.beginPath();
  ctx.arc(isRight ? headX + 7 : headX - 7, headY + 4, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 4. Iconic Maple Adventurer Red Beanie / Hat
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(headX, headY - 3, 14, Math.PI, 0);
  ctx.fill();

  // Hat Rim
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.roundRect(headX - 15, headY - 4, 30, 5, 2);
  ctx.fill();

  // Golden Maple Leaf Emblem on Hat!
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(headX, headY - 7, 3, 0, Math.PI * 2);
  ctx.fill();

  // 5. Weapon / Dagger
  const weaponHandX = isRight ? px + 26 : px + 10;
  const weaponHandY = bodyY + 8;

  ctx.save();
  ctx.translate(weaponHandX, weaponHandY);
  if (player.isAttacking) {
    // Attack swing angle
    const swingAngle = isRight ? -0.4 : 0.4;
    ctx.rotate(swingAngle);
  }

  // Dagger Blade (Legendary Flame Blade if special gear acquired)
  if (player.hasSpecialGear) {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(isRight ? 18 : -18, player.isAttacking ? -7 : -2);
    ctx.stroke();

    // Golden Flame Inner Core
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(isRight ? 17 : -17, player.isAttacking ? -7 : -2);
    ctx.stroke();

    // Golden Crossguard with Ruby
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(isRight ? 2 : -2, -4);
    ctx.lineTo(isRight ? 2 : -2, 4);
    ctx.stroke();
  } else {
    // Standard Dagger Blade (Steel silver with golden crossguard)
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(isRight ? 16 : -16, player.isAttacking ? -6 : -2);
    ctx.stroke();

    // Dagger Guard & Grip
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(isRight ? 2 : -2, -3);
    ctx.lineTo(isRight ? 2 : -2, 3);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function drawVisualEffect(ctx: CanvasRenderingContext2D, eff: VisualEffect, gameTime: number) {
  ctx.save();
  const progress = 1 - eff.timer / eff.maxTimer;

  if (eff.type === 'slash') {
    // Crescent Blade Slash Wave (Maple Double Stab / Power Strike style)
    const isRight = eff.facing === 'right';
    const radius = 28 + progress * 8;

    // Glowing outer crescent
    ctx.strokeStyle = `rgba(254, 240, 138, ${1 - progress})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(
      eff.x,
      eff.y,
      radius,
      isRight ? -0.7 * Math.PI : 0.3 * Math.PI,
      isRight ? 0.7 * Math.PI : 1.7 * Math.PI,
      !isRight
    );
    ctx.stroke();

    // Sharp white/golden core
    ctx.strokeStyle = `rgba(255, 255, 255, ${1 - progress * 0.8})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

  } else if (eff.type === 'hit_spark') {
    // Hit impact starburst
    const alpha = 1 - progress;
    ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const dist = progress * 16;
      ctx.fillRect(eff.x + Math.cos(a) * dist, eff.y + Math.sin(a) * dist, 3, 3);
    }

  } else if (eff.type === 'boss_roar') {
    // Expanding Crimson/Orange Shockwave ring
    const rad = 20 + progress * 70;
    ctx.strokeStyle = `rgba(239, 68, 68, ${1 - progress})`;
    ctx.lineWidth = 4 * (1 - progress);
    ctx.beginPath();
    ctx.arc(eff.x, eff.y, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - progress) * 0.7})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(eff.x, eff.y, rad * 0.8, 0, Math.PI * 2);
    ctx.stroke();

  } else if (eff.type === 'ground_crack') {
    // Ground shock fissure cracks
    const alpha = 1 - progress;
    ctx.strokeStyle = `rgba(249, 115, 22, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(eff.x - 24, eff.y);
    ctx.lineTo(eff.x - 12, eff.y + 4);
    ctx.lineTo(eff.x, eff.y - 2);
    ctx.lineTo(eff.x + 14, eff.y + 3);
    ctx.lineTo(eff.x + 24, eff.y);
    ctx.stroke();

  } else if (eff.type === 'gear_shine') {
    // Golden star sparkle flash
    const alpha = 1 - progress;
    ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
      const dist = progress * 24;
      ctx.fillRect(eff.x + Math.cos(a) * dist - 2, eff.y + Math.sin(a) * dist - 2, 4, 4);
    }

  } else if (eff.type === 'level_up') {
    // Magnificent Maple Level Up Golden Beam & Wings!
    const alpha = Math.sin((eff.timer / eff.maxTimer) * Math.PI);
    
    // Golden vertical light beam
    const beamGrad = ctx.createLinearGradient(eff.x - 30, 0, eff.x + 30, 0);
    beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
    beamGrad.addColorStop(0.5, `rgba(254, 240, 138, ${alpha * 0.65})`);
    beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');

    ctx.fillStyle = beamGrad;
    ctx.fillRect(eff.x - 40, eff.y - 120, 80, 160);

    // Radiant angel wing arcs
    ctx.strokeStyle = `rgba(253, 224, 71, ${alpha * 0.9})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(eff.x - 22, eff.y - 45, 18, 28, -0.4, 0, Math.PI * 2);
    ctx.ellipse(eff.x + 22, eff.y - 45, 18, 28, 0.4, 0, Math.PI * 2);
    ctx.stroke();

    // Sparkle stars around player
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + gameTime * 0.05;
      const r = 35 + Math.sin(gameTime * 0.1 + i) * 10;
      ctx.fillRect(eff.x + Math.cos(angle) * r, eff.y - 30 + Math.sin(angle) * r, 3, 3);
    }
  }

  ctx.restore();
}

function drawFloatingText(ctx: CanvasRenderingContext2D, txt: FloatingText) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, txt.alpha));

  const scale = txt.scale || 1;
  ctx.translate(txt.x, txt.y);
  ctx.scale(scale, scale);

  if (txt.isLevelUp) {
    // Fancy Level Up Banner
    ctx.font = '900 22px "Chakra Petch", "Impact", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd700';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.strokeText(txt.text, 0, 0);
    ctx.fillText(txt.text, 0, 0);
  } else {
    // Authentic Maple Bold Damage Numbers
    ctx.font = `bold ${txt.isCrit ? '24px' : '20px'} "Chakra Petch", "Impact", Arial`;
    ctx.textAlign = 'center';
    
    // Outer outline
    ctx.strokeStyle = txt.strokeColor || '#450a0a';
    ctx.lineWidth = txt.isCrit ? 4.5 : 3.5;
    ctx.strokeText(txt.text, 0, 0);

    // Inner bright gradient or text
    ctx.fillStyle = txt.color;
    ctx.fillText(txt.text, 0, 0);
  }

  ctx.restore();
}

function drawStatusBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  player: Player
) {
  ctx.save();
  const barHeight = 44;
  const barY = height - barHeight;

  // 1. Dark Slate Base Frame
  const frameGrad = ctx.createLinearGradient(0, barY, 0, height);
  frameGrad.addColorStop(0, '#27272a');
  frameGrad.addColorStop(0.5, '#18181b');
  frameGrad.addColorStop(1, '#09090b');

  ctx.fillStyle = frameGrad;
  ctx.fillRect(0, barY, width, barHeight);

  // Top border line with metallic highlight
  ctx.fillStyle = '#52525b';
  ctx.fillRect(0, barY, width, 2);
  ctx.fillStyle = '#3f3f46';
  ctx.fillRect(0, barY + 2, width, 1);

  // 2. Character Job & Level Badge
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 14px "Chakra Petch", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Lv.${player.level}`, 14, barY + 16);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px sans-serif';
  ctx.fillText('楓葉冒險家', 14, barY + 32);

  // 3. Mesos Counter with Coin Icon
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(102, barY + 22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = 'bold 13px "Chakra Petch", sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText(`${player.mesos.toLocaleString()} 楓幣`, 114, barY + 22);

  // 4. HP Bar Gauge
  const hpBarX = 230;
  const hpBarW = 180;
  const hpBarH = 16;
  const gaugeY = barY + 14;

  // Gauge Track
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(hpBarX, gaugeY, hpBarW, hpBarH);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(hpBarX, gaugeY, hpBarW, hpBarH);

  // Red Fill
  const hpRatio = Math.max(0, Math.min(1, player.hp / player.maxHp));
  const hpGrad = ctx.createLinearGradient(0, gaugeY, 0, gaugeY + hpBarH);
  hpGrad.addColorStop(0, '#f87171');
  hpGrad.addColorStop(0.5, '#ef4444');
  hpGrad.addColorStop(1, '#b91c1c');

  ctx.fillStyle = hpGrad;
  ctx.fillRect(hpBarX, gaugeY, hpBarW * hpRatio, hpBarH);

  // HP Numeric Text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`HP [${Math.ceil(player.hp)} / ${player.maxHp}]`, hpBarX + hpBarW / 2, gaugeY + hpBarH / 2 + 1);

  // 5. EXP Bar Gauge
  const expBarX = 430;
  const expBarW = 220;
  const expBarH = 16;

  // Track
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(expBarX, gaugeY, expBarW, expBarH);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(expBarX, gaugeY, expBarW, expBarH);

  // Vibrant Emerald Green Fill
  const expRatio = Math.max(0, Math.min(1, player.exp / player.maxExp));
  const expGrad = ctx.createLinearGradient(0, gaugeY, 0, gaugeY + expBarH);
  expGrad.addColorStop(0, '#86efac');
  expGrad.addColorStop(0.5, '#22c55e');
  expGrad.addColorStop(1, '#15803d');

  ctx.fillStyle = expGrad;
  ctx.fillRect(expBarX, gaugeY, expBarW * expRatio, expBarH);

  // EXP Percentage Text
  const expPct = ((player.exp / player.maxExp) * 100).toFixed(1);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.fillText(`EXP [${player.exp} / ${player.maxExp}] ${expPct}%`, expBarX + expBarW / 2, gaugeY + expBarH / 2 + 1);

  // 6. Quick Potions Indicator
  const potionSlotX = 670;
  ctx.fillStyle = '#3f3f46';
  ctx.fillRect(potionSlotX, barY + 6, 88, 32);
  ctx.strokeStyle = '#52525b';
  ctx.strokeRect(potionSlotX, barY + 6, 88, 32);

  // Mini Potion icon
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(potionSlotX + 16, barY + 22, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`[Q] 藥水`, potionSlotX + 27, barY + 16);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.fillText(`x${player.potions}`, potionSlotX + 27, barY + 30);

  ctx.restore();
}
