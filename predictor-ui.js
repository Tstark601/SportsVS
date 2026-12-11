// ============================================================
//  SportsVS — INTERFAZ DEL LABORATORIO PREDICTIVO & PARLEY
//  Consume window.SportsPredictor (predictor.js)
// ============================================================

(function () {
  'use strict';

  const predState = {
    sport: 'football',
    leagueSlug: 'eng.1',
    dateMode: 'upcoming',
    matches: [],
    currentResult: null,
    parley: [],
    manualA: null,
    manualB: null,
    manualCacheA: [],
    manualCacheB: [],
    timerA: null,
    timerB: null
  };

  function el(id) { return document.getElementById(id); }

  function openPredictorMode() {
    const hero = el('heroSection');
    const feats = el('featuresSection');
    const arena = el('arenaSection');
    const res = el('resultsSection');
    const predSec = el('predictorSection');

    if (hero) hero.style.display = 'none';
    if (feats) feats.style.display = 'none';
    if (arena) arena.style.display = 'none';
    if (res) res.style.display = 'none';
    if (predSec) {
      predSec.style.display = 'block';
      predSec.scrollIntoView({ behavior: 'smooth' });
    }

    populateLeagueSelect();
    loadTodayMatches();
    renderParleyPanel();
  }

  function closePredictorMode() {
    const predSec = el('predictorSection');
    if (predSec) predSec.style.display = 'none';
    if (typeof window.resetAll === 'function') {
      window.resetAll();
    }
  }

  // Asegurar que al volver o cambiar de modo desde la app principal se oculte el predictor
  const origResetAll = window.resetAll;
  window.resetAll = function () {
    const predSec = el('predictorSection');
    if (predSec) predSec.style.display = 'none';
    if (typeof origResetAll === 'function') origResetAll();
  };

  const origSelectMode = window.selectMode;
  window.selectMode = function (mode) {
    const predSec = el('predictorSection');
    if (mode === 'predictor') {
      openPredictorMode();
      return;
    }
    if (predSec) predSec.style.display = 'none';
    if (typeof origSelectMode === 'function') origSelectMode(mode);
  };

  function populateLeagueSelect() {
    const sel = el('predLeagueSelect');
    if (!sel || !window.SportsPredictor) return;
    const leagues = window.SportsPredictor.FEATURED_LEAGUES[predState.sport] || [];
    sel.innerHTML = leagues.map(l => `<option value="${l.slug}">${l.icon} ${l.name}</option>`).join('');
    if (leagues.length) {
      const exists = leagues.some(l => l.slug === predState.leagueSlug);
      predState.leagueSlug = exists ? predState.leagueSlug : leagues[0].slug;
      sel.value = predState.leagueSlug;
    }
  }

  function formatFriendlyDate(dateIso) {
    const dt = new Date(dateIso);
    if (Number.isNaN(dt.getTime())) return '';
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const evStart = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
    const diffDays = Math.round((evStart - todayStart) / (1000 * 60 * 60 * 24));
    const hourStr = dt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    if (diffDays === 0) return `HOY · ${hourStr}`;
    if (diffDays === 1) return `MAÑANA · ${hourStr}`;
    if (diffDays === -1) return `AYER · ${hourStr}`;
    return dt.toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  async function loadTodayMatches() {
    const grid = el('predMatchesGrid');
    const countEl = el('predMatchesCount');
    if (!grid || !window.SportsPredictor) return;

    const isHistory = predState.dateMode === 'history';
    const topBtn = el('btnPredScanTop');
    const topBox = el('predTopContainer');
    if (topBtn) topBtn.disabled = true;
    if (topBox) { topBox.style.display = 'none'; topBox.innerHTML = ''; }

    grid.innerHTML = `<div class="pred-loading-inline"><div class="d-spin"></div> ${isHistory ? 'Cargando finalizados recientes de ESPN...' : 'Cargando próximos partidos (hoy + 3 días) de ESPN...'}</div>`;
    if (countEl) countEl.textContent = '';

    try {
      const matches = await window.SportsPredictor.fetchTodayMatches(predState.sport, predState.leagueSlug, {
        mode: predState.dateMode,
        daysAhead: 3,
        daysBack: 3
      });
      predState.matches = matches;
      if (topBtn) topBtn.disabled = isHistory || matches.length === 0;
      if (countEl) countEl.textContent = `${matches.length} partido${matches.length === 1 ? '' : 's'} ${isHistory ? 'finalizados' : 'por jugar'}`;

      if (!matches.length) {
        grid.innerHTML = `<div class="pred-empty">${isHistory
          ? 'No hubo partidos finalizados en los últimos 3 días para esta competición.'
          : 'No hay partidos programados entre hoy y los próximos 3 días en esta competición. Cambia de liga arriba o cambia a "Finalizados" para ver resultados recientes.'}</div>`;
        return;
      }

      grid.innerHTML = matches.map((m, idx) => {
        const timeStr = formatFriendlyDate(m.date);
        const statusCls = m.live ? 'st-live' : m.completed ? 'st-done' : 'st-sched';
        const scoreHtml = (m.live || m.completed)
          ? `<span class="pm-score">${m.homeScore ?? 0} - ${m.awayScore ?? 0}</span>`
          : `<span class="pm-vs">VS</span>`;

        return `
          <button class="pm-card" data-idx="${idx}">
            <div class="pm-top">
              <span class="pm-time">${timeStr}</span>
              <span class="pm-status ${statusCls}">${m.live ? '🔴 EN VIVO' : m.completed ? 'Finalizado' : 'Programado'}</span>
            </div>
            <div class="pm-teams">
              <div class="pm-team">
                ${m.home.logo ? `<img src="${m.home.logo}" alt="" class="pm-logo" onerror="this.style.display='none'"/>` : ''}
                <span>${m.home.name}</span>
              </div>
              ${scoreHtml}
              <div class="pm-team pm-away">
                <span>${m.away.name}</span>
                ${m.away.logo ? `<img src="${m.away.logo}" alt="" class="pm-logo" onerror="this.style.display='none'"/>` : ''}
              </div>
            </div>
            <div class="pm-cta">Analizar mercados y parley →</div>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('.pm-card').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.idx, 10);
          const match = predState.matches[idx];
          if (match) {
            grid.querySelectorAll('.pm-card').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            runPredictiveAnalysis(match.home, match.away, match.leagueSlug, 'home_a');
          }
        });
      });
    } catch (err) {
      console.error('Error cargando cartelera ESPN:', err);
      grid.innerHTML = `<div class="pred-empty">⚠️ No se pudo cargar la cartelera de ESPN (${err.message}). Puedes usar la búsqueda manual abajo.</div>`;
    }
  }

  async function runPredictiveAnalysis(teamA, teamB, leagueSlug, venue = 'home_a') {
    const out = el('predOutput');
    if (!out || !window.SportsPredictor) return;

    out.style.display = 'block';
    out.innerHTML = `
      <div class="pred-analyzing">
        <div class="d-spin"></div>
        <div>
          <div class="pa-title">Analizando ${teamA.name} vs ${teamB.name}...</div>
          <div class="pa-sub">Descargando últimos partidos y boxscores reales de ESPN (goles, córners, tiros a puerta, tarjetas)...</div>
        </div>
      </div>
    `;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      const result = await window.SportsPredictor.analyzeMatch({
        sport: predState.sport,
        teamA,
        teamB,
        leagueSlug,
        venue,
        maxMatches: 8
      });
      predState.currentResult = result;
      renderPredictiveResult(result);
    } catch (err) {
      console.error('Error en predictor:', err);
      out.innerHTML = `<div class="pred-empty">⚠️ Error al analizar el partido: ${err.message}</div>`;
    }
  }

  function renderFormBadges(formArr) {
    if (!formArr || !formArr.length) return '<span class="pf-none">Sin datos</span>';
    return formArr.map(r => {
      const cls = r === 'W' ? 'pf-w' : r === 'D' ? 'pf-d' : 'pf-l';
      const lbl = r === 'W' ? 'G' : r === 'D' ? 'E' : 'P';
      return `<span class="pf-pill ${cls}">${lbl}</span>`;
    }).join('');
  }

  function renderPredictiveResult(r) {
    const out = el('predOutput');
    if (!out) return;

    const qualityBadge = r.dataQuality === 'high'
      ? '<span class="dq-badge dq-high">🟢 Boxscores Reales Completos (ESPN)</span>'
      : r.dataQuality === 'medium'
        ? '<span class="dq-badge dq-med">🟡 Datos Parciales Reales (ESPN)</span>'
        : '<span class="dq-badge dq-low">🟠 Muestra Limitada</span>';

    const strategyHtml = r.strategyNote.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    const cl = r.crossLeagueContext;
    const crossLeagueHtml = (cl && cl.isCrossLeague) ? `
      <div class="pr-league-box">
        <div class="plb-hdr">⚖️ Contexto de Ligas &amp; Rendimiento Continental (Guía de Decisión)</div>
        <div class="plb-note">${cl.gapNote}</div>
        <div class="plb-grid">
          <div class="plb-col">
            <div class="plb-team">${r.teamA.name} <span class="plb-tag">${cl.leagueA} · Nivel ${cl.strengthA}/100${cl.isTop5A ? ' ⭐ Top-5' : ''}</span></div>
            <div class="plb-euro">🌍 Solo en Europa (${cl.euroA.count} juegos): <strong>${cl.euroA.record}</strong>${cl.euroA.avgGF !== null ? ` · ⚽ ${cl.euroA.avgGF} g/p` : ''}${cl.euroA.avgSot !== null ? ` · 🥅 ${cl.euroA.avgSot} rem/p` : ''}${cl.euroA.avgCorners !== null ? ` · 🚩 ${cl.euroA.avgCorners} cór/p` : ''}</div>
          </div>
          <div class="plb-col">
            <div class="plb-team">${r.teamB.name} <span class="plb-tag">${cl.leagueB} · Nivel ${cl.strengthB}/100${cl.isTop5B ? ' ⭐ Top-5' : ''}</span></div>
            <div class="plb-euro">🌍 Solo en Europa (${cl.euroB.count} juegos): <strong>${cl.euroB.record}</strong>${cl.euroB.avgGF !== null ? ` · ⚽ ${cl.euroB.avgGF} g/p` : ''}${cl.euroB.avgSot !== null ? ` · 🥅 ${cl.euroB.avgSot} rem/p` : ''}${cl.euroB.avgCorners !== null ? ` · 🚩 ${cl.euroB.avgCorners} cór/p` : ''}</div>
          </div>
        </div>
      </div>
    ` : '';

    const matchLabel = `${r.teamA.name} vs ${r.teamB.name}`;

    const marketsHtml = r.markets.map((m, idx) => {
      const tierCls = m.tier === 'high' ? 'mk-high' : m.tier === 'medium' ? 'mk-med' : 'mk-avoid';
      return `
        <div class="mk-card ${tierCls}">
          <div class="mk-hdr">
            <span class="mk-cat">${m.icon} ${m.category}</span>
            <span class="mk-badge">${m.badge}</span>
          </div>
          <div class="mk-pick">${m.pick}</div>
          <div class="mk-metrics">
            <div class="mk-stat">
              <span class="mk-slbl">${m.expectedLabel}</span>
              <span class="mk-sval">${m.expected}</span>
            </div>
            <div class="mk-stat">
              <span class="mk-slbl">Probabilidad</span>
              <span class="mk-sval mk-prob">${m.prob}%</span>
            </div>
            <div class="mk-stat">
              <span class="mk-slbl">Estabilidad</span>
              <span class="mk-sval">${m.stability}%</span>
            </div>
          </div>
          <div class="mk-bar"><div class="mk-bar-fill" style="width:${m.prob}%"></div></div>
          <p class="mk-reason">${m.reason}</p>
          <button class="mk-add-btn" data-mk-idx="${idx}">➕ Agregar al Parley</button>
        </div>
      `;
    }).join('');

    const buildHistoryRows = (teamObj) => {
      if (!teamObj.recentMatches.length) return '<div class="pred-empty">Sin partidos recientes disponibles.</div>';
      return teamObj.recentMatches.slice(0, 6).map(m => {
        const dt = new Date(m.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
        const b = m.box || {};
        const extras = r.sport === 'football'
          ? `🚩 ${b.cornersFor ?? '–'}-${b.cornersAgainst ?? '–'} · 🥅 ${b.sotFor ?? '–'}-${b.sotAgainst ?? '–'} · 🧤 ${b.savesFor ?? '–'}-${b.savesAgainst ?? '–'} · 🟨 ${(b.yellowsFor ?? '–')}-${(b.yellowsAgainst ?? '–')}`
          : r.sport === 'basketball'
            ? `🎯 3PM ${b.threesFor ?? '–'}-${b.threesAgainst ?? '–'} · 💪 Reb ${b.reboundsFor ?? '–'}-${b.reboundsAgainst ?? '–'} · 🤝 Ast ${b.assistsFor ?? '–'}-${b.assistsAgainst ?? '–'}`
            : r.sport === 'baseball'
              ? `🏏 Hits ${b.hitsFor ?? '–'}-${b.hitsAgainst ?? '–'} · 🔥 SO ${b.strikeoutsFor ?? '–'}`
              : '';
        return `
          <div class="ph-row">
            <span class="ph-date">${dt}</span>
            <span class="ph-res pf-${m.result.toLowerCase()}">${m.result === 'W' ? 'G' : m.result === 'D' ? 'E' : 'P'}</span>
            <span class="ph-opp">${m.isHome ? 'vs' : '@'} ${m.opponent}</span>
            <span class="ph-sc">${m.scored} - ${m.conceded}</span>
            <span class="ph-ext">${extras}</span>
          </div>
        `;
      }).join('');
    };

    out.innerHTML = `
      <div class="pr-banner ${r.isComplex1X2 ? 'pr-complex' : 'pr-clear'}">
        <div class="pr-top-row">
          <span class="pr-tag">🎯 ANÁLISIS PREDICTIVO REAL-TIME</span>
          ${qualityBadge}
        </div>

        <div class="pr-scoreboard">
          <div class="pr-team">
            ${r.teamA.logo ? `<img src="${r.teamA.logo}" class="pr-logo" onerror="this.style.display='none'"/>` : ''}
            <div class="pr-tname">${r.teamA.name}</div>
            <div class="pr-prob pr-pa">${r.probA}%</div>
            <div class="pr-form">${renderFormBadges(r.teamA.form)}</div>
            <div class="pr-meta">${r.teamA.matchesAnalyzed} juegos · ${r.teamA.boxscoresUsed} boxscores${r.teamA.daysRest !== null ? ` · ${r.teamA.daysRest}d descanso` : ''}</div>
          </div>

          <div class="pr-mid">
            ${r.sport === 'football' ? `<div class="pr-draw">${r.probDraw}%</div><div class="pr-dlbl">Empate</div>` : ''}
            <div class="pr-exp-score">${r.expectedScore}</div>
            <div class="pr-dlbl">Marcador esperado</div>
          </div>

          <div class="pr-team">
            ${r.teamB.logo ? `<img src="${r.teamB.logo}" class="pr-logo" onerror="this.style.display='none'"/>` : ''}
            <div class="pr-tname">${r.teamB.name}</div>
            <div class="pr-prob pr-pb">${r.probB}%</div>
            <div class="pr-form">${renderFormBadges(r.teamB.form)}</div>
            <div class="pr-meta">${r.teamB.matchesAnalyzed} juegos · ${r.teamB.boxscoresUsed} boxscores${r.teamB.daysRest !== null ? ` · ${r.teamB.daysRest}d descanso` : ''}</div>
          </div>
        </div>

        <div class="pr-strategy">${strategyHtml}</div>
        ${crossLeagueHtml}

        <div class="pr-highlights">
          <div class="pr-hl-card hl-main">
            <div class="hl-label">🏆 PICK PRINCIPAL RECOMENDADO</div>
            <div class="hl-cat">${r.bestPick.icon} ${r.bestPick.category}</div>
            <div class="hl-pick">${r.bestPick.pick}</div>
            <div class="hl-meta">Probabilidad: <strong>${r.bestPick.prob}%</strong> · Estabilidad: <strong>${r.bestPick.stability}%</strong></div>
            <button class="hl-btn" id="btnAddBestPick">➕ Agregar al Parley</button>
          </div>
          <div class="pr-hl-card hl-safe">
            <div class="hl-label">🎯 ALTERNATIVA SEGURA PARA PARLEY</div>
            <div class="hl-cat">${r.parleyPick.icon} ${r.parleyPick.category}</div>
            <div class="hl-pick">${r.parleyPick.pick}</div>
            <div class="hl-meta">Probabilidad: <strong>${r.parleyPick.prob}%</strong> · Estabilidad: <strong>${r.parleyPick.stability}%</strong></div>
            <button class="hl-btn" id="btnAddSafePick">➕ Agregar al Parley</button>
          </div>
        </div>
      </div>

      <div class="pr-section-title">📊 Todos los Mercados Evaluados (ordenados por confianza)</div>
      <div class="mk-grid">${marketsHtml}</div>

      <details class="ph-details">
        <summary>🔍 Ver partidos reales de ESPN usados para el cálculo (${r.teamA.matchesAnalyzed + r.teamB.matchesAnalyzed} juegos)</summary>
        <div class="ph-cols">
          <div class="ph-col">
            <h4>${r.teamA.name}</h4>
            ${buildHistoryRows(r.teamA)}
          </div>
          <div class="ph-col">
            <h4>${r.teamB.name}</h4>
            ${buildHistoryRows(r.teamB)}
          </div>
        </div>
      </details>

      <div class="pr-disclaimer">
        ⚠️ <strong>Uso informativo y estadístico:</strong> Las probabilidades provienen de modelos Poisson/Normal sobre boxscores reales recientes de ESPN. En el deporte siempre existen variables imprevistas (expulsiones, lesiones, arbitraje). Juega con responsabilidad.
      </div>
    `;

    el('btnAddBestPick')?.addEventListener('click', () => addPickToParley(matchLabel, r.bestPick));
    el('btnAddSafePick')?.addEventListener('click', () => addPickToParley(matchLabel, r.parleyPick));
    out.querySelectorAll('.mk-add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.mkIdx, 10);
        const mk = r.markets[idx];
        if (mk) addPickToParley(matchLabel, mk);
      });
    });
  }

  function loadParleySet(picks) {
    predState.parley = [];
    for (const p of picks) {
      addPickToParley(p.match, p.market || p);
    }
  }

  async function runTopMarketsScan() {
    const box = el('predTopContainer');
    const btn = el('btnPredScanTop');
    if (!box || !window.SportsPredictor || !predState.matches.length) return;

    if (btn) btn.disabled = true;
    box.style.display = 'block';
    box.innerHTML = `
      <div class="pred-analyzing">
        <div class="d-spin"></div>
        <div style="flex:1">
          <div class="pa-title">🔥 Escaneando mejores mercados de la jornada...</div>
          <div class="pa-sub" id="topScanProgress">Analizando boxscores reales de ESPN (0 / ${Math.min(10, predState.matches.length)})...</div>
        </div>
      </div>
    `;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      const data = await window.SportsPredictor.scanTopMarkets(predState.matches, {
        maxMatchesToScan: 10,
        onProgress: (done, total) => {
          const pEl = el('topScanProgress');
          if (pEl) pEl.textContent = `Analizando boxscores reales de ESPN (${done} / ${total} partidos)...`;
        }
      });

      predState.lastTopScan = data;

      const parleysHtml = data.recommendedParleys.length
        ? `<div class="rec-parley-grid">
            ${data.recommendedParleys.map((rp, idx) => `
              <div class="rec-parley-card ${idx === 0 ? 'rp-cons' : 'rp-bal'}">
                <div class="rp-hdr">
                  <div class="rp-title">${rp.title}</div>
                  <span class="rp-winrate">${rp.calc.combinedProb}% Winrate</span>
                </div>
                <p class="rp-sub">${rp.subtitle}</p>
                <div class="rp-picks">
                  ${rp.picks.map(p => `
                    <div class="rp-pick-row">
                      <span class="rp-pm">${p.match}</span>
                      <span class="rp-pp">${p.icon} ${p.pick} <strong>${p.prob}%</strong></span>
                    </div>
                  `).join('')}
                </div>
                <div class="rp-foot">
                  <span>Cuota justa: <strong>${rp.calc.fairOdds}x</strong> · ${rp.calc.riskLabel}</span>
                  <button class="hl-btn rp-load-btn" data-rp-idx="${idx}">🎟️ Cargar en Mi Parley</button>
                </div>
              </div>
            `).join('')}
          </div>`
        : '<div class="pred-empty">Se necesitan al menos 2 partidos próximos con datos para armar un parley recomendado.</div>';

      const topListHtml = data.topMarkets.length
        ? `<div class="top-mkt-list">
            ${data.topMarkets.map((item, idx) => `
              <div class="top-mkt-row">
                <div class="tm-rank">#${idx + 1}</div>
                <div class="tm-info">
                  <div class="tm-match">${item.match} <span class="tm-date">· ${formatFriendlyDate(item.date)}</span></div>
                  <div class="tm-pick">${item.icon} <strong>${item.pick}</strong> <span class="tm-cat">(${item.category} · Proy: ${item.expected})</span></div>
                </div>
                <div class="tm-scores">
                  <span class="tm-prob">${item.prob}%</span>
                  <span class="tm-stab">Estab. ${item.stability}%</span>
                </div>
                <button class="mk-add-btn tm-add" data-tm-idx="${idx}" title="Agregar al Parley">➕</button>
              </div>
            `).join('')}
          </div>`
        : '<div class="pred-empty">No se encontraron mercados destacados en este rango.</div>';

      box.innerHTML = `
        <div class="pred-panel top-panel">
          <div class="top-hdr">
            <div>
              <div class="top-title">🏆 Top Mercados &amp; Parleys Recomendados</div>
              <div class="top-sub">Escaneados ${data.scannedCount} de ${data.totalMatches} partidos próximos · Ordenados de mayor a menor % real</div>
            </div>
            <button class="ref-btn" id="btnCloseTop">✕ Cerrar</button>
          </div>
          ${parleysHtml}
          <div class="pr-section-title" style="margin-top:16px">📈 Ranking de Mejores Mercados (Mayor a Menor %)</div>
          ${topListHtml}
        </div>
      `;

      el('btnCloseTop')?.addEventListener('click', () => { box.style.display = 'none'; });
      box.querySelectorAll('.rp-load-btn').forEach(b => {
        b.addEventListener('click', () => {
          const rp = data.recommendedParleys[parseInt(b.dataset.rpIdx, 10)];
          if (rp) loadParleySet(rp.picks);
        });
      });
      box.querySelectorAll('.tm-add').forEach(b => {
        b.addEventListener('click', () => {
          const item = data.topMarkets[parseInt(b.dataset.tmIdx, 10)];
          if (item) addPickToParley(item.match, item.market);
        });
      });
    } catch (err) {
      box.innerHTML = `<div class="pred-empty">⚠️ Error escaneando mercados: ${err.message}</div>`;
    } finally {
      if (btn) btn.disabled = predState.dateMode === 'history' || !predState.matches.length;
    }
  }

  // ============================================================
  //  PARLEY BUILDER
  // ============================================================
  function addPickToParley(matchLabel, market) {
    const key = `${matchLabel}::${market.id}`;
    if (predState.parley.some(p => p.key === key)) return;
    predState.parley.push({
      key,
      match: matchLabel,
      category: market.category,
      icon: market.icon,
      pick: market.pick,
      prob: market.prob
    });
    renderParleyPanel();
  }

  function removeParleyItem(idx) {
    predState.parley.splice(idx, 1);
    renderParleyPanel();
  }

  function renderParleyPanel() {
    const body = el('parleyList');
    const summary = el('parleySummary');
    const badge = el('parleyCountBadge');
    if (!body || !summary || !window.SportsPredictor) return;

    if (badge) badge.textContent = predState.parley.length;

    if (!predState.parley.length) {
      body.innerHTML = `<div class="parley-empty">Agrega picks de los partidos analizados para calcular la probabilidad combinada de tu parley.</div>`;
      summary.innerHTML = '';
      return;
    }

    body.innerHTML = predState.parley.map((p, idx) => `
      <div class="parley-item">
        <div class="pi-info">
          <div class="pi-match">${p.match}</div>
          <div class="pi-pick">${p.icon} ${p.pick} <span class="pi-prob">${p.prob}%</span></div>
        </div>
        <button class="pi-del" data-idx="${idx}" title="Quitar">✕</button>
      </div>
    `).join('');

    body.querySelectorAll('.pi-del').forEach(btn => {
      btn.addEventListener('click', () => removeParleyItem(parseInt(btn.dataset.idx, 10)));
    });

    const calc = window.SportsPredictor.calculateParley(predState.parley);
    const warnsHtml = (calc.warnings && calc.warnings.length)
      ? `<div class="parley-warns">${calc.warnings.map(w => `<div class="parley-warn">${w}</div>`).join('')}</div>`
      : '';
    summary.innerHTML = `
      <div class="ps-row"><span>Probabilidad combinada:</span><strong>${calc.combinedProb}%</strong></div>
      <div class="ps-row"><span>Cuota justa estimada:</span><strong>${calc.fairOdds}x</strong></div>
      <div class="ps-row"><span>Perfil de riesgo:</span><strong>${calc.riskLabel}</strong></div>
      ${warnsHtml}
      <div class="ps-actions">
        <button class="ps-btn ps-copy" id="btnCopyParley">📋 Copiar Parley</button>
        <button class="ps-btn ps-clear" id="btnClearParley">🗑️ Limpiar</button>
      </div>
    `;

    el('btnCopyParley')?.addEventListener('click', () => {
      const lines = predState.parley.map((p, i) => `${i + 1}. ${p.match} -> ${p.pick} (${p.prob}%)`);
      const text = `🎯 MI PARLEY — SportsVS\n${lines.join('\n')}\nProbabilidad combinada: ${calc.combinedProb}% | Riesgo: ${calc.riskLabel}`;
      navigator.clipboard?.writeText(text).then(() => alert('✅ Parley copiado al portapapeles'));
    });

    el('btnClearParley')?.addEventListener('click', () => {
      predState.parley = [];
      renderParleyPanel();
    });
  }

  // ============================================================
  //  BÚSQUEDA MANUAL (CUALQUIER COMPETICIÓN DEL MUNDO)
  // ============================================================
  async function searchManualTeam(side, query) {
    const dd = el(side === 'A' ? 'predDropA' : 'predDropB');
    if (!dd) return;
    const clean = query.trim();
    if (!clean) { dd.classList.remove('open'); return; }

    const espnSport = { football: 'soccer', basketball: 'basketball', baseball: 'baseball', tennis: 'tennis' }[predState.sport] || 'soccer';
    dd.innerHTML = `<div class="d-loading"><div class="d-spin"></div> Buscando en ESPN...</div>`;
    dd.classList.add('open');

    try {
      const res = await fetch(`https://site.web.api.espn.com/apis/search/v2?limit=10&query=${encodeURIComponent(clean)}`);
      const data = await res.json();
      const block = data.results?.find(r => r.type === (predState.sport === 'tennis' ? 'player' : 'team'));
      const items = (block?.contents || [])
        .filter(c => c.sport === espnSport)
        .slice(0, 6)
        .map(c => ({
          id: c.uid?.split(predState.sport === 'tennis' ? '~a:' : '~t:')?.[1] || c.id,
          name: c.displayName,
          league: c.subtitle || '',
          espnLeague: c.defaultLeagueSlug || 'other'
        }));

      if (side === 'A') predState.manualCacheA = items;
      else predState.manualCacheB = items;

      if (!items.length) {
        dd.innerHTML = `<div class="d-loading">Sin resultados en ESPN</div>`;
        return;
      }

      dd.innerHTML = items.map((it, idx) => `
        <div class="d-item" data-side="${side}" data-idx="${idx}">
          <div>
            <div class="d-name">${it.name}</div>
            <div class="d-league">${it.league}</div>
          </div>
        </div>
      `).join('');

      dd.querySelectorAll('.d-item').forEach(node => {
        node.addEventListener('click', () => {
          const i = parseInt(node.dataset.idx, 10);
          const picked = side === 'A' ? predState.manualCacheA[i] : predState.manualCacheB[i];
          if (!picked) return;
          if (side === 'A') {
            predState.manualA = picked;
            el('predSearchA').value = picked.name;
          } else {
            predState.manualB = picked;
            el('predSearchB').value = picked.name;
          }
          dd.classList.remove('open');
          updateManualAnalyzeBtn();
        });
      });
    } catch (_) {
      dd.innerHTML = `<div class="d-loading">Error de conexión</div>`;
    }
  }

  function updateManualAnalyzeBtn() {
    const btn = el('btnPredManualAnalyze');
    if (!btn) return;
    btn.disabled = !(predState.manualA && predState.manualB && predState.manualA.id !== predState.manualB.id);
  }

  // ============================================================
  //  INIT BINDINGS
  // ============================================================
  document.addEventListener('DOMContentLoaded', () => {
    // Botones de deporte dentro del Predictor
    document.querySelectorAll('.pred-sport-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pred-sport-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        predState.sport = btn.dataset.sport;
        predState.manualA = null;
        predState.manualB = null;
        if (el('predSearchA')) el('predSearchA').value = '';
        if (el('predSearchB')) el('predSearchB').value = '';
        updateManualAnalyzeBtn();
        populateLeagueSelect();
        loadTodayMatches();
      });
    });

    // Cambio de liga
    el('predLeagueSelect')?.addEventListener('change', e => {
      predState.leagueSlug = e.target.value;
      loadTodayMatches();
    });

    // Cambio de rango de fechas (próximos 3 días vs historial)
    el('predDateMode')?.addEventListener('change', e => {
      predState.dateMode = e.target.value;
      loadTodayMatches();
    });

    el('btnPredRefresh')?.addEventListener('click', loadTodayMatches);
    el('btnPredScanTop')?.addEventListener('click', runTopMarketsScan);
    el('btnPredBack')?.addEventListener('click', closePredictorMode);

    // Búsqueda manual
    el('predSearchA')?.addEventListener('input', e => {
      clearTimeout(predState.timerA);
      predState.timerA = setTimeout(() => searchManualTeam('A', e.target.value), 450);
    });
    el('predSearchB')?.addEventListener('input', e => {
      clearTimeout(predState.timerB);
      predState.timerB = setTimeout(() => searchManualTeam('B', e.target.value), 450);
    });
    el('btnPredManualAnalyze')?.addEventListener('click', () => {
      if (!predState.manualA || !predState.manualB) return;
      const venue = el('predManualVenue')?.value || 'home_a';
      runPredictiveAnalysis(predState.manualA, predState.manualB, predState.leagueSlug, venue);
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.pred-manual-field')) {
        el('predDropA')?.classList.remove('open');
        el('predDropB')?.classList.remove('open');
      }
    });
  });

  window.openPredictorMode = openPredictorMode;
})();
