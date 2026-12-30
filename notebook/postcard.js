// Draw at print size. The preview and the downloaded PNG share the same canvas.
(() => {
  const ink = '#213f59';
  const serif = 'Georgia, "Times New Roman", "Songti SC", SimSun, serif';
  const handwriting = '"Kaiti SC", STKaiti, KaiTi, "DFKai-SB", FangSong, serif';
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', {granularity: 'grapheme'}) : null;
  let grain;

  function travelCardRows(lines) {
    return lines.split(/\r\n?|\n/).flatMap(line => {
      const chars = segmenter
        ? Array.from(segmenter.segment(line), part => part.segment) : Array.from(line);
      const rows = [];
      for (let i = 0; i < chars.length; i += 12) rows.push(chars.slice(i, i + 12).join(''));
      return rows.length ? rows : [''];
    });
  }

  function paper(ctx) {
    const wash = ctx.createLinearGradient(0, 0, 1800, 1000);
    wash.addColorStop(0, '#faf5e9');
    wash.addColorStop(.54, '#fffdf5');
    wash.addColorStop(1, '#f9f2e3');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1800, 1000);

    // Keep the grain fixed while the message is being edited.
    if (!grain) {
      grain = document.createElement('canvas');
      grain.width = grain.height = 256;
      const tile = grain.getContext('2d');
      const pixels = tile.createImageData(256, 256);
      for (let i = 3; i < pixels.data.length; i += 4) {
        pixels.data[i] = Math.random() ** 3 * 13;
      }
      tile.putImageData(pixels, 0, 0);
    }
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(0, 0, 1800, 1000);
    ctx.fillStyle = '#cfc6b5';
    ctx.fillRect(963, 65, 2, 870);
  }

  function cover(ctx, image, x, y, w, h) {
    const iw = image.naturalWidth, ih = image.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale, sh = h / scale;
    ctx.drawImage(image, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  }

  function landscape(ctx, {image, city, english, coords, accent}) {
    cover(ctx, image, 54, 54, 860, 766);
    ctx.strokeStyle = 'rgba(54, 46, 30, .16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(55, 55, 858, 764);
    ctx.fillStyle = ink;
    ctx.font = 'bold 60px ' + serif;
    ctx.fillText(city, 54, 928, 186);
    const offset = 54 + Math.min(186, ctx.measureText(city).width);
    ctx.fillStyle = accent;
    ctx.font = 'italic 50px ' + serif;
    ctx.fillText(english, offset + 28, 928, 258);
    ctx.fillStyle = '#586874';
    ctx.font = '25px ' + serif;
    ctx.textAlign = 'right';
    ctx.fillText(coords, 914, 923, 360);
  }

  function postage(ctx, {image, english, accent}) {
    ctx.save();
    ctx.translate(1618, 178);
    ctx.rotate(.085);
    ctx.beginPath();
    // Cut a semicircular notch every 14 pixels along each edge.
    ctx.moveTo(-98, -112);
    for (let side = 0; side < 4; side++) {
      const w = side % 2 ? 224 : 196;
      const y = side % 2 ? -98 : -112;
      for (let x = 7 - w / 2; x < w / 2; x += 14) {
        ctx.arc(x, y, 4.5, Math.PI, 0, true);
      }
      ctx.lineTo(w / 2, y);
      ctx.rotate(Math.PI / 2);
    }
    ctx.closePath();
    ctx.shadowColor = '#42321845';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#fffcf0';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#bdb29b';
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(-85, -99, 170, 198);
    cover(ctx, image, -81, -95, 162, 150);
    ctx.fillStyle = '#fffdf6';
    ctx.font = 'bold 21px ' + serif;
    ctx.textAlign = 'center';
    ctx.fillText(english.toUpperCase(), 0, 85, 149);
    ctx.restore();
  }

  function postmark(ctx, {date, city}) {
    ctx.save();
    ctx.translate(1452, 199);
    ctx.strokeStyle = ctx.fillStyle = '#9b4435';
    ctx.globalAlpha = .82;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    for (let y = -60; y <= 60; y += 40) {
      ctx.beginPath();
      ctx.moveTo(-420, y + 6);
      ctx.bezierCurveTo(-318, y - 60, -263, y + 55, -134, y - 3);
      ctx.stroke();
    }
    ctx.rotate(-.21);
    for (const radius of [128, 118]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      ctx.lineWidth = radius === 128 ? 5 : 2;
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = 'bold 27px ' + serif;
    const name = 'WAYPOINT';
    for (let i = 0; i < name.length; i++) {
      ctx.save();
      ctx.rotate((i - (name.length - 1) / 2) * .279);
      ctx.fillText(name[i], 0, -85);
      ctx.restore();
    }
    const pad = n => String(n).padStart(2, '0');
    ctx.fillText([date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join(' · '), 0, 9, 187);
    for (const y of [-29, 29]) ctx.fillRect(-102, y, 204, 3);
    ctx.font = 'bold 32px ' + serif;
    ctx.fillText(city, 0, 85, 84);
    ctx.font = '23px ' + serif;
    for (const x of [-68, 68]) ctx.fillText('✦', x, 72);
    ctx.restore();
  }

  function message(ctx, lines) {
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.font = '55px ' + handwriting;
    const rows = travelCardRows(lines);
    for (let i = 0; i < 3; i++) {
      const y = 438 + i * 127;
      ctx.fillStyle = '#cbc6bb';
      ctx.fillRect(1027, y + 27, 701, 2);
      ctx.fillStyle = ink;
      ctx.fillText(rows[i] || '', 1032, y, 690);
    }
  }

  function signature(ctx) {
    ctx.save();
    ctx.translate(1665, 857);
    ctx.rotate(-.075);
    ctx.strokeStyle = ctx.fillStyle = ink;
    ctx.lineWidth = 3;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.stroke(new Path2D('M-29 -11 L61 -45 L33 31 L12 5 L-29 -11 M12 5 L61 -45 L6 -3 M12 5 L6 29 L21 16'));
    ctx.setLineDash([6, 10]);
    ctx.stroke(new Path2D('M-6 22 C-24 72 -71 49 -62 28 C-52 8 -25 52 -92 64'));
    ctx.textAlign = 'right';
    ctx.font = '58px "Segoe Script", "Snell Roundhand", "Bradley Hand", cursive';
    ctx.fillText('WhiteRain', -112, 11, 368);
    ctx.restore();
  }

  function drawTravelCard(canvas, card) {
    canvas.width = 1800;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    paper(ctx);
    landscape(ctx, card);
    postage(ctx, card);
    postmark(ctx, card);
    message(ctx, card.lines);
    signature(ctx);
  }

  async function saveTravelCard(canvas, city) {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('无法生成明信片图片');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'WayPoint-' + city + '-明信片.png';
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }
  }

  Object.assign(window, {drawTravelCard, saveTravelCard, travelCardRows});
})();
