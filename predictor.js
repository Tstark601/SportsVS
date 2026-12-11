// ============================================================
//  SportsVS — MOTOR PREDICTIVO & PARLEY IA (predictor.js)
//  Datos reales en vivo (ESPN API) + Poisson / Normal + Varianza
//  Desacoplado: funciona en Navegador y Node.js
// ============================================================

(function (globalScope) {
  'use strict';

  const ESPN_BASE = 'https://site.api.espn.com/apis/site/v2/sports';
  const ESPN_SEARCH = 'https://site.web.api.espn.com/apis/search/v2';

  // Competiciones disponibles para cartelera rápida del día
  const FEATURED_LEAGUES = {
    football: [
      { slug: 'uefa.europa', name: 'UEFA Europa League', icon: '🇪🇺' },
      { slug: 'uefa.champions', name: 'UEFA Champions League', icon: '🏆' },
      { slug: 'uefa.europa.conf', name: 'Conference League', icon: '🌍' },
      { slug: 'eng.1', name: 'Premier League', icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
      { slug: 'esp.1', name: 'LaLiga', icon: '🇪🇸' },
      { slug: 'ita.1', name: 'Serie A', icon: '🇮🇹' },
      { slug: 'ger.1', name: 'Bundesliga', icon: '🇩🇪' },
      { slug: 'fra.1', name: 'Ligue 1', icon: '🇫🇷' },
      { slug: 'col.1', name: 'Liga BetPlay', icon: '🇨🇴' },
      { slug: 'arg.1', name: 'Liga Profesional Arg', icon: '🇦🇷' },
      { slug: 'conmebol.libertadores', name: 'Copa Libertadores', icon: '🌎' },
      { slug: 'usa.1', name: 'MLS', icon: '🇺🇸' }
    ],
    basketball: [
      { slug: 'nba', name: 'NBA', icon: '🏀' },
      { slug: 'mens-college-basketball', name: 'NCAA', icon: '🎓' },
      { slug: 'wnba', name: 'WNBA', icon: '🏀' }
    ],
    baseball: [
      { slug: 'mlb', name: 'MLB', icon: '⚾' }
    ],
    tennis: [
      { slug: 'atp', name: 'ATP Tour', icon: '🎾' },
      { slug: 'wta', name: 'WTA Tour', icon: '🎾' }
    ]
  };

  const SPORT_TO_ESPN = {
    football: 'soccer',
    basketball: 'basketball',
    baseball: 'baseball',
    tennis: 'tennis'
  };

  // Nivel competitivo estimado por liga de fútbol (0.60 - 1.00)
  // Sirve para atenuar estadísticas domésticas cuando se cruzan ligas distintas
  const LEAGUE_STRENGTH = {
    'uefa.champions': 1.00,
    'eng.1': 1.00,
    'esp.1': 0.97,
    'ita.1': 0.96,
    'ger.1': 0.96,
    'fra.1': 0.93,
    'uefa.europa': 0.91,
    'uefa.europa.conf': 0.84,
    'bra.1': 0.85,
    'por.1': 0.84,
    'ned.1': 0.83,
    'conmebol.libertadores': 0.86,
    'arg.1': 0.81,
    'bel.1': 0.78,
    'tur.1': 0.78,
    'eng.2': 0.78,
    'mex.1': 0.77,
    'usa.1': 0.76,
    'sco.1': 0.74,
    'aut.1': 0.74,
    'sui.1': 0.74,
    'gre.1': 0.74,
    'col.1': 0.73,
    'pol.1': 0.71,
    'cze.1': 0.72,
    'den.1': 0.72,
    'nor.1': 0.70,
    'swe.1': 0.70,
    'isr.1': 0.68,
    'arm.1': 0.62
  };

  const TOP5_LEAGUES = new Set(['eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1']);
  const CONTINENTAL_LEAGUES = new Set(['uefa.champions', 'uefa.europa', 'uefa.europa.conf', 'conmebol.libertadores', 'conmebol.sudamericana']);

  function getLeagueStrength(slug) {
    if (!slug) return 0.72;
    return LEAGUE_STRENGTH[slug.toLowerCase()] ?? 0.70;
  }

  function isContinentalLeague(slug) {
    return !!slug && CONTINENTAL_LEAGUES.has(slug.toLowerCase());
  }

  // Caché en memoria (y sessionStorage en navegador)
  const memCache = new Map();

  async function fetchJsonCached(url, ttlMs = 10 * 60 * 1000) {
    const now = Date.now();
    const mem = memCache.get(url);
    if (mem && (now - mem.ts) < ttlMs) return mem.data;

    try {
      if (typeof sessionStorage !== 'undefined') {
        const raw = sessionStorage.getItem('sp_cache_' + url);
        if (raw) {
          const parsed = JSON.parse(raw);
          if ((now - parsed.ts) < ttlMs) {
            memCache.set(url, parsed);
            return parsed.data;
          }
        }
      }
    } catch (_) { /* ignore storage quota errors */ }

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
    const data = await res.json();
    const entry = { ts: now, data };
    memCache.set(url, entry);

    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('sp_cache_' + url, JSON.stringify(entry));
      }
    } catch (_) { /* ignore */ }

    return data;
  }

  // ============================================================
  //  1. MOTOR MATEMÁTICO (Poisson, Normal, Estabilidad, Tendencia)
  // ============================================================
  const MathEngine = {
    factorial(n) {
      if (n <= 1) return 1;
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    },

    poissonPMF(lambda, k) {
      if (lambda <= 0) return k === 0 ? 1 : 0;
      return (Math.pow(lambda, k) * Math.exp(-lambda)) / this.factorial(k);
    },

    poissonOver(lambda, line) {
      // line e.g. 2.5 -> P(X >= 3) = 1 - sum(k=0..2)
      const threshold = Math.floor(line);
      let cdf = 0;
      for (let k = 0; k <= threshold; k++) {
        cdf += this.poissonPMF(lambda, k);
      }
      return Math.max(0.01, Math.min(0.99, 1 - cdf));
    },

    poissonUnder(lambda, line) {
      return Math.max(0.01, Math.min(0.99, 1 - this.poissonOver(lambda, line)));
    },

    // Aproximación de Abramowitz & Stegun para erf(x)
    erf(x) {
      const sign = x >= 0 ? 1 : -1;
      x = Math.abs(x);
      const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741;
      const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
      const t = 1.0 / (1.0 + p * x);
      const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
      return sign * y;
    },

    normalCDF(x, mean, std) {
      if (std <= 0) return x >= mean ? 1 : 0;
      return 0.5 * (1 + this.erf((x - mean) / (std * Math.SQRT2)));
    },

    normalOver(mean, std, line) {
      return Math.max(0.01, Math.min(0.99, 1 - this.normalCDF(line, mean, Math.max(std, 0.5))));
    },

    // Media ponderada con pesos personalizados opcionales por partido (ej. más peso a Europa)
    weightedStats(values, decay = 0.85, extraWeights = null) {
      const pairs = [];
      values.forEach((v, idx) => {
        if (typeof v === 'number' && !Number.isNaN(v)) {
          const ew = (extraWeights && typeof extraWeights[idx] === 'number') ? extraWeights[idx] : 1;
          pairs.push({ v, w: Math.pow(decay, idx) * ew });
        }
      });
      if (!pairs.length) return { mean: null, std: null, stability: 40, count: 0, recentTrend: 0 };

      let wSum = 0;
      let valSum = 0;
      pairs.forEach(p => {
        valSum += p.v * p.w;
        wSum += p.w;
      });
      const mean = valSum / wSum;

      let varSum = 0;
      pairs.forEach(p => {
        varSum += p.w * Math.pow(p.v - mean, 2);
      });
      const std = Math.sqrt(varSum / wSum);

      // Coeficiente de variación convertido a estabilidad 0..100
      const cv = mean > 0.2 ? std / mean : std;
      const stability = Math.round(Math.max(25, Math.min(96, 100 - cv * 55)));

      // Tendencia: últimos 3 vs anteriores
      let recentTrend = 0;
      if (pairs.length >= 4) {
        const recentAvg = pairs.slice(0, 3).reduce((a, b) => a + b.v, 0) / 3;
        const older = pairs.slice(3);
        const olderAvg = older.reduce((a, b) => a + b.v, 0) / older.length;
        recentTrend = +(recentAvg - olderAvg).toFixed(2);
      }

      return { mean, std, stability, count: pairs.length, recentTrend };
    },

    // Matriz Poisson 2D para 1X2, BTTS y marcador más probable en fútbol
    soccerOutcomeMatrix(lambdaHome, lambdaAway, maxGoals = 8) {
      let pHome = 0, pDraw = 0, pAway = 0, pBTTS = 0;
      let bestScore = { h: 1, a: 1, p: 0 };

      for (let h = 0; h <= maxGoals; h++) {
        const ph = this.poissonPMF(lambdaHome, h);
        for (let a = 0; a <= maxGoals; a++) {
          const pa = this.poissonPMF(lambdaAway, a);
          const p = ph * pa;
          if (h > a) pHome += p;
          else if (h === a) pDraw += p;
          else pAway += p;

          if (h > 0 && a > 0) pBTTS += p;
          if (p > bestScore.p) bestScore = { h, a, p };
        }
      }

      const sum = pHome + pDraw + pAway || 1;
      return {
        pHome: pHome / sum,
        pDraw: pDraw / sum,
        pAway: pAway / sum,
        pBTTS: Math.max(0.05, Math.min(0.95, pBTTS)),
        bestScore: `${bestScore.h} - ${bestScore.a}`
      };
    }
  };

  // ============================================================
  //  2. CARTELERA EN VIVO CON RANGO DE FECHAS (ESPN SCOREBOARD)
  // ============================================================
  function formatEspnDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}${m}${d}`;
  }

  async function fetchTodayMatches(sport = 'football', leagueSlug = 'uefa.europa', options = {}) {
    const espnSport = SPORT_TO_ESPN[sport] || 'soccer';
    const mode = options.mode || 'upcoming'; // 'upcoming' | 'history'
    const daysAhead = options.daysAhead ?? 3;
    const daysBack = options.daysBack ?? 3;

    const now = new Date();
    const dateStrings = [];
    if (mode === 'history') {
      for (let offset = 0; offset <= daysBack; offset++) {
        dateStrings.push(formatEspnDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)));
      }
    } else {
      for (let offset = 0; offset <= daysAhead; offset++) {
        dateStrings.push(formatEspnDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)));
      }
    }

    // Consultar cada día en paralelo (?dates=YYYYMMDD funciona en los 4 deportes sin error 400)
    const dayResponses = await Promise.allSettled(
      dateStrings.map(dStr => fetchJsonCached(`${ESPN_BASE}/${espnSport}/${leagueSlug}/scoreboard?dates=${dStr}`, 3 * 60 * 1000))
    );

    const seenIds = new Set();
    const events = [];
    let leagueName = leagueSlug;

    for (const r of dayResponses) {
      if (r.status !== 'fulfilled' || !r.value) continue;
      if (r.value.leagues?.[0]?.name) leagueName = r.value.leagues[0].name;
      for (const ev of (r.value.events || [])) {
        if (!ev?.id || seenIds.has(ev.id)) continue;
        seenIds.add(ev.id);
        events.push(ev);
      }
    }

    const threeHoursAgo = Date.now() - 3 * 60 * 60 * 1000;

    const parsed = events.map(ev => {
      const comp = ev.competitions?.[0];
      if (!comp) return null;
      const home = comp.competitors?.find(c => c.homeAway === 'home') || comp.competitors?.[0];
      const away = comp.competitors?.find(c => c.homeAway === 'away') || comp.competitors?.[1];
      if (!home || !away) return null;

      const statusName = comp.status?.type?.name || '';
      const statusDetail = comp.status?.type?.shortDetail || comp.status?.type?.description || '';
      const completed = !!comp.status?.type?.completed || comp.status?.type?.state === 'post';
      const live = comp.status?.type?.state === 'in';
      const timestamp = new Date(ev.date).getTime();

      const homeEntity = home.team || home.athlete || {};
      const awayEntity = away.team || away.athlete || {};

      return {
        eventId: ev.id,
        name: ev.name || `${homeEntity.displayName} vs ${awayEntity.displayName}`,
        date: ev.date,
        timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
        sport,
        leagueSlug,
        leagueName,
        venue: comp.venue?.fullName || '',
        statusName,
        statusDetail,
        completed,
        live,
        homeScore: home.score,
        awayScore: away.score,
        home: {
          id: String(homeEntity.id || ''),
          name: homeEntity.displayName || homeEntity.shortDisplayName || 'Local',
          shortName: homeEntity.abbreviation || homeEntity.shortDisplayName || 'LOC',
          logo: homeEntity.logo || homeEntity.headshot?.href || '',
          espnLeague: leagueSlug,
          isPlayer: sport === 'tennis'
        },
        away: {
          id: String(awayEntity.id || ''),
          name: awayEntity.displayName || awayEntity.shortDisplayName || 'Visitante',
          shortName: awayEntity.abbreviation || awayEntity.shortDisplayName || 'VIS',
          logo: awayEntity.logo || awayEntity.headshot?.href || '',
          espnLeague: leagueSlug,
          isPlayer: sport === 'tennis'
        }
      };
    }).filter(Boolean);

    if (mode === 'history') {
      return parsed
        .filter(m => m.completed)
        .sort((a, b) => b.timestamp - a.timestamp);
    }

    // Modo 'upcoming': solo partidos en vivo o por jugar (nunca finalizados ni ya pasados)
    return parsed
      .filter(m => !m.completed && (m.live || m.timestamp >= threeHoursAgo))
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  // ============================================================
  //  3. RECOLECCIÓN PROFUNDA DE HISTORIAL & BOXSCORES (ESPN)
  // ============================================================
  async function resolveTeamMetadata(entity, sport) {
    const espnSport = SPORT_TO_ESPN[sport] || 'soccer';
    let teamId = entity.id && /^\d+$/.test(String(entity.id)) ? String(entity.id) : null;
    let leagueSlug = entity.espnLeague && entity.espnLeague !== 'other' ? entity.espnLeague : null;
    let displayName = entity.name;

    if (!teamId) {
      try {
        const sData = await fetchJsonCached(`${ESPN_SEARCH}?limit=6&query=${encodeURIComponent(entity.name)}`);
        const block = sData.results?.find(r => r.type === (sport === 'tennis' ? 'player' : 'team'));
        const item = block?.contents?.find(c => c.sport === espnSport);
        if (item) {
          teamId = item.uid?.split(sport === 'tennis' ? '~a:' : '~t:')?.[1] || item.id;
          leagueSlug = leagueSlug || item.defaultLeagueSlug || null;
          displayName = item.displayName || displayName;
        }
      } catch (_) { /* ignore */ }
    }

    let defaultLeague = leagueSlug;
    let logo = entity.logo || '';
    if (teamId && espnSport !== 'tennis') {
      try {
        const info = await fetchJsonCached(`${ESPN_BASE}/${espnSport}/teams/${teamId}`);
        const t = info.team;
        if (t) {
          displayName = t.displayName || displayName;
          logo = logo || t.logos?.[0]?.href || '';
          const href = t.defaultLeague?.links?.[0]?.href || '';
          const m = href.match(/\/(name|league)\/([a-z0-9.]+)/i);
          if (m) defaultLeague = m[2];
        }
      } catch (_) { /* ignore */ }
    }

    return { teamId, leagueSlug, defaultLeague, displayName, logo };
  }

  function parseStatNum(statsArr, name) {
    if (!Array.isArray(statsArr)) return null;
    const found = statsArr.find(s => s.name === name);
    if (!found) return null;
    const raw = found.displayValue ?? found.value;
    if (raw === undefined || raw === null) return null;
    // Manejar formatos "12-30" (ej. triples NBA) -> devolver el primero (anotados)
    const str = String(raw).trim();
    if (str.includes('-') && !str.startsWith('-')) {
      const part = parseFloat(str.split('-')[0]);
      return Number.isNaN(part) ? null : part;
    }
    const num = parseFloat(str.replace('%', ''));
    return Number.isNaN(num) ? null : num;
  }

  async function fetchMatchBoxscore(espnSport, leagueSlug, eventId, teamId) {
    const url = `${ESPN_BASE}/${espnSport}/${leagueSlug}/summary?event=${eventId}`;
    const sum = await fetchJsonCached(url, 30 * 60 * 1000);
    const teams = sum.boxscore?.teams || [];
    if (teams.length < 2) return null;

    const myIdx = teams.findIndex(t => String(t.team?.id) === String(teamId));
    if (myIdx === -1) return null;
    const oppIdx = myIdx === 0 ? 1 : 0;

    const myStats = teams[myIdx].statistics || [];
    const oppStats = teams[oppIdx].statistics || [];

    if (espnSport === 'soccer') {
      return {
        cornersFor: parseStatNum(myStats, 'wonCorners'),
        cornersAgainst: parseStatNum(oppStats, 'wonCorners'),
        sotFor: parseStatNum(myStats, 'shotsOnTarget'),
        sotAgainst: parseStatNum(oppStats, 'shotsOnTarget'),
        shotsFor: parseStatNum(myStats, 'totalShots'),
        shotsAgainst: parseStatNum(oppStats, 'totalShots'),
        yellowsFor: parseStatNum(myStats, 'yellowCards'),
        yellowsAgainst: parseStatNum(oppStats, 'yellowCards'),
        redsFor: parseStatNum(myStats, 'redCards') || 0,
        redsAgainst: parseStatNum(oppStats, 'redCards') || 0,
        foulsFor: parseStatNum(myStats, 'foulsCommitted'),
        foulsAgainst: parseStatNum(oppStats, 'foulsCommitted'),
        savesFor: parseStatNum(myStats, 'saves'),
        savesAgainst: parseStatNum(oppStats, 'saves'),
        possession: parseStatNum(myStats, 'possessionPct')
      };
    }

    if (espnSport === 'basketball') {
      return {
        reboundsFor: parseStatNum(myStats, 'totalRebounds') ?? parseStatNum(myStats, 'avgRebounds'),
        reboundsAgainst: parseStatNum(oppStats, 'totalRebounds') ?? parseStatNum(oppStats, 'avgRebounds'),
        threesFor: parseStatNum(myStats, 'threePointFieldGoalsMade-threePointFieldGoalsAttempted'),
        threesAgainst: parseStatNum(oppStats, 'threePointFieldGoalsMade-threePointFieldGoalsAttempted'),
        assistsFor: parseStatNum(myStats, 'assists') ?? parseStatNum(myStats, 'avgAssists'),
        assistsAgainst: parseStatNum(oppStats, 'assists') ?? parseStatNum(oppStats, 'avgAssists'),
        turnoversFor: parseStatNum(myStats, 'turnovers') ?? parseStatNum(myStats, 'avgTotalTurnovers'),
        fgPct: parseStatNum(myStats, 'fieldGoalPct')
      };
    }

    if (espnSport === 'baseball') {
      return {
        hitsFor: parseStatNum(myStats, 'hits'),
        hitsAgainst: parseStatNum(oppStats, 'hits'),
        strikeoutsFor: parseStatNum(myStats, 'strikeouts'),
        strikeoutsAgainst: parseStatNum(oppStats, 'strikeouts'),
        errorsFor: parseStatNum(myStats, 'errors')
      };
    }

    return null;
  }

  async function fetchTeamDeepHistory(entity, sport, preferredLeague, maxMatches = 8) {
    const espnSport = SPORT_TO_ESPN[sport] || 'soccer';
    const meta = await resolveTeamMetadata(entity, sport);

    if (!meta.teamId || espnSport === 'tennis') {
      return {
        meta,
        matches: [],
        daysSinceLastMatch: null,
        dataQuality: 'limited'
      };
    }

    // Consultar tanto la liga del partido (ej. uefa.europa) como la liga doméstica (ej. bel.1)
    const leaguesToQuery = Array.from(new Set([
      preferredLeague,
      meta.defaultLeague,
      meta.leagueSlug
    ].filter(l => l && l !== 'other')));

    const scheduleResults = await Promise.allSettled(
      leaguesToQuery.map(async lg => {
        const data = await fetchJsonCached(`${ESPN_BASE}/${espnSport}/${lg}/teams/${meta.teamId}/schedule`, 10 * 60 * 1000);
        return (data.events || []).map(ev => ({ ev, lg }));
      })
    );

    const seenIds = new Set();
    const rawCompleted = [];

    for (const r of scheduleResults) {
      if (r.status !== 'fulfilled') continue;
      for (const { ev, lg } of r.value) {
        const comp = ev.competitions?.[0];
        if (!comp?.status?.type?.completed) continue;
        if (seenIds.has(ev.id)) continue;
        seenIds.add(ev.id);

        const home = comp.competitors?.find(c => c.homeAway === 'home');
        const away = comp.competitors?.find(c => c.homeAway === 'away');
        if (!home || !away) continue;

        const isHome = String(home.team?.id) === String(meta.teamId);
        const myComp = isHome ? home : away;
        const oppComp = isHome ? away : home;

        const scored = Number(myComp.score?.value ?? myComp.score);
        const conceded = Number(oppComp.score?.value ?? oppComp.score);
        if (Number.isNaN(scored) || Number.isNaN(conceded)) continue;

        rawCompleted.push({
          eventId: ev.id,
          date: ev.date,
          timestamp: new Date(ev.date).getTime(),
          leagueSlug: lg,
          competition: ev.season?.displayName || lg,
          isHome,
          opponent: oppComp.team?.displayName || 'Rival',
          scored,
          conceded,
          result: scored > conceded ? 'W' : scored === conceded ? 'D' : 'L',
          box: null
        });
      }
    }

    // Ordenar del más reciente al más antiguo y tomar los últimos maxMatches
    rawCompleted.sort((a, b) => b.timestamp - a.timestamp);
    const recent = rawCompleted.slice(0, maxMatches);

    // Descargar boxscores reales en paralelo
    const boxResults = await Promise.allSettled(
      recent.map(m => fetchMatchBoxscore(espnSport, m.leagueSlug, m.eventId, meta.teamId))
    );

    let boxCount = 0;
    recent.forEach((m, idx) => {
      if (boxResults[idx].status === 'fulfilled' && boxResults[idx].value) {
        m.box = boxResults[idx].value;
        boxCount++;
      }
    });

    const daysSinceLastMatch = recent.length
      ? Math.max(0, Math.round((Date.now() - recent[0].timestamp) / (1000 * 60 * 60 * 24)))
      : null;

    return {
      meta,
      matches: recent,
      boxCount,
      daysSinceLastMatch,
      dataQuality: boxCount >= 4 ? 'high' : recent.length >= 3 ? 'medium' : 'limited'
    };
  }

  // ============================================================
  //  4. EVALUADORES DE MERCADOS POR DEPORTE
  // ============================================================

  function buildConfidenceTier(probPct, stability) {
    // Score compuesto: probabilidad + estabilidad histórica
    const score = Math.round(probPct * 0.68 + stability * 0.32);
    let tier = 'avoid';
    let badge = '🔴 EVITAR';
    if (probPct >= 66 && stability >= 58) {
      tier = 'high';
      badge = '🟢 ALTA CONFIANZA';
    } else if (probPct >= 56 && stability >= 45) {
      tier = 'medium';
      badge = '🟡 RIESGO MEDIO';
    }
    return { score, tier, badge };
  }

  function summarizeContinentalPerformance(matches) {
    const euro = matches.filter(m => isContinentalLeague(m.leagueSlug));
    if (!euro.length) return { count: 0, record: '0G-0E-0P', avgGF: null, avgGA: null, avgSot: null, avgCorners: null };
    let w = 0, d = 0, l = 0;
    euro.forEach(m => { if (m.result === 'W') w++; else if (m.result === 'D') d++; else l++; });
    const avg = arr => {
      const c = arr.filter(v => typeof v === 'number' && !Number.isNaN(v));
      return c.length ? +(c.reduce((a, b) => a + b, 0) / c.length).toFixed(1) : null;
    };
    return {
      count: euro.length,
      record: `${w}G-${d}E-${l}P`,
      avgGF: avg(euro.map(m => m.scored)),
      avgGA: avg(euro.map(m => m.conceded)),
      avgSot: avg(euro.map(m => m.box?.sotFor)),
      avgCorners: avg(euro.map(m => m.box?.cornersFor))
    };
  }

  function evaluateSoccerMatch(histA, histB, options = {}) {
    const nameA = histA.meta.displayName;
    const nameB = histB.meta.displayName;
    const venue = options.venue || 'home_a'; // 'home_a' | 'home_b' | 'neutral'
    const matchLeague = options.leagueSlug || '';

    const mA = histA.matches;
    const mB = histB.matches;

    // Detectar cruce de ligas distintas (ej. Europa League: bel.1 vs ger.1)
    const domA = histA.meta.defaultLeague || '';
    const domB = histB.meta.defaultLeague || '';
    const strA = getLeagueStrength(domA);
    const strB = getLeagueStrength(domB);
    const isCrossLeague = isContinentalLeague(matchLeague) || (!!domA && !!domB && domA !== domB);

    // En cruces internacionales, los partidos continentales pesan 2.2x frente a los domésticos
    const weightsA = mA.map(m => (isCrossLeague && isContinentalLeague(m.leagueSlug)) ? 2.2 : 1.0);
    const weightsB = mB.map(m => (isCrossLeague && isContinentalLeague(m.leagueSlug)) ? 2.2 : 1.0);

    // Atenuación de estadísticas domésticas cuando hay brecha de nivel de liga
    // (Los partidos ya jugados en competición europea NO se atenúan porque ya fueron contra rivales internacionales)
    const ratioA = isCrossLeague ? Math.max(0.70, Math.min(1.12, strA / strB)) : 1.0;
    const ratioB = isCrossLeague ? Math.max(0.70, Math.min(1.12, strB / strA)) : 1.0;

    const adjAttack = (m, ratio) => (isCrossLeague && !isContinentalLeague(m.leagueSlug)) ? ratio : 1.0;
    const adjDefense = (m, ratio) => (isCrossLeague && !isContinentalLeague(m.leagueSlug)) ? (1 / ratio) : 1.0;

    // 1. Goles esperados (Lambda A y Lambda B) con ajuste de liga, localía y ataque vs defensa
    const gfA = MathEngine.weightedStats(mA.map(m => m.scored * adjAttack(m, ratioA)), 0.85, weightsA);
    const gaA = MathEngine.weightedStats(mA.map(m => m.conceded * adjDefense(m, ratioA)), 0.85, weightsA);
    const gfB = MathEngine.weightedStats(mB.map(m => m.scored * adjAttack(m, ratioB)), 0.85, weightsB);
    const gaB = MathEngine.weightedStats(mB.map(m => m.conceded * adjDefense(m, ratioB)), 0.85, weightsB);

    // Ajuste por localía real si hay muestra
    const homeAdvA = venue === 'home_a' ? 1.12 : venue === 'home_b' ? 0.90 : 1.0;
    const homeAdvB = venue === 'home_b' ? 1.12 : venue === 'home_a' ? 0.90 : 1.0;

    // Fatiga por descanso (< 3 días penaliza levemente)
    const fatigueA = (histA.daysSinceLastMatch !== null && histA.daysSinceLastMatch <= 2) ? 0.95 : 1.0;
    const fatigueB = (histB.daysSinceLastMatch !== null && histB.daysSinceLastMatch <= 2) ? 0.95 : 1.0;

    const baseA = ((gfA.mean ?? 1.35) + (gaB.mean ?? 1.25)) / 2;
    const baseB = ((gfB.mean ?? 1.20) + (gaA.mean ?? 1.25)) / 2;

    const lambdaA = Math.max(0.25, Math.min(3.8, baseA * homeAdvA * fatigueA));
    const lambdaB = Math.max(0.25, Math.min(3.8, baseB * homeAdvB * fatigueB));
    const lambdaTotalGoals = lambdaA + lambdaB;

    const outcome = MathEngine.soccerOutcomeMatrix(lambdaA, lambdaB);
    const pHome = Math.round(outcome.pHome * 100);
    const pDraw = Math.round(outcome.pDraw * 100);
    const pAway = Math.max(1, 100 - pHome - pDraw);

    const favProb = Math.max(pHome, pAway);
    const underdogProb = Math.min(pHome, pAway);
    const favName = pHome >= pAway ? nameA : nameB;
    const margin = favProb - underdogProb;

    // Si hay brecha grande de liga (>0.14), reducir un poco la estabilidad reportada para reflejar incertidumbre real
    const leagueGap = Math.abs(strA - strB);
    const gapPenalty = isCrossLeague && leagueGap >= 0.14 ? 8 : 0;
    const isComplex1X2 = favProb < 55 || margin < 18;

    const goalStability = Math.max(30, Math.round(((gfA.stability + gaA.stability + gfB.stability + gaB.stability) / 4) - gapPenalty));

    const euroA = summarizeContinentalPerformance(mA);
    const euroB = summarizeContinentalPerformance(mB);
    const crossLeagueContext = {
      isCrossLeague,
      leagueA: domA || 'N/D',
      leagueB: domB || 'N/D',
      strengthA: Math.round(strA * 100),
      strengthB: Math.round(strB * 100),
      isTop5A: TOP5_LEAGUES.has(domA),
      isTop5B: TOP5_LEAGUES.has(domB),
      leagueGap: Math.round(leagueGap * 100),
      euroA,
      euroB,
      gapNote: isCrossLeague
        ? (leagueGap >= 0.12
            ? `Brecha notable de nivel entre ligas domésticas (${domA || 'N/D'} ${Math.round(strA * 100)} vs ${domB || 'N/D'} ${Math.round(strB * 100)}). Se priorizaron partidos continentales (2.2x) y se atenuaron estadísticas de la liga más débil.`
            : `Ligas domésticas de nivel similar (${domA || 'N/D'} vs ${domB || 'N/D'}). Se dio mayor peso (2.2x) a los partidos recientes en competición continental.`)
        : `Misma competición doméstica (${domA || matchLeague}): comparación directa sin brecha de liga.`
    };

    const markets = [];

    // --- Mercado 1: Resultado 1X2 ---
    const t1x2 = buildConfidenceTier(favProb, goalStability);
    markets.push({
      id: '1x2',
      category: 'Resultado 1X2',
      icon: '🏆',
      pick: isComplex1X2 ? `Partido parejo (${favName} leve fav.)` : `Gana ${favName}`,
      expected: outcome.bestScore,
      expectedLabel: 'Marcador probable',
      prob: favProb,
      stability: goalStability,
      ...t1x2,
      tier: isComplex1X2 ? (favProb >= 48 ? 'medium' : 'avoid') : t1x2.tier,
      badge: isComplex1X2 ? '🔴 COMPLEJO / RIESGO' : t1x2.badge,
      reason: isComplex1X2
        ? `Diferencia mínima (${pHome}% vs ${pAway}%, empate ${pDraw}%). Mejor evitar ganador directo.`
        : `${favName} domina en goles esperados (${lambdaA.toFixed(2)} vs ${lambdaB.toFixed(2)}) y forma reciente.`
    });

    // --- Mercado 2: Doble Oportunidad ---
    const pDouble = Math.min(92, favProb + pDraw);
    const doublePick = pHome >= pAway ? `${nameA} o Empate (1X)` : `${nameB} o Empate (X2)`;
    markets.push({
      id: 'double_chance',
      category: 'Doble Oportunidad',
      icon: '🛡️',
      pick: doublePick,
      expected: `${pDouble}%`,
      expectedLabel: 'Cobertura',
      prob: pDouble,
      stability: Math.min(95, goalStability + 8),
      ...buildConfidenceTier(pDouble, Math.min(95, goalStability + 8)),
      reason: `Cubre el empate (${pDraw}%) y reduce el riesgo en partidos cerrados.`
    });

    // --- Mercado 3: Goles Over/Under ---
    const pOver25 = Math.round(MathEngine.poissonOver(lambdaTotalGoals, 2.5) * 100);
    const pUnder25 = 100 - pOver25;
    const pOver15 = Math.round(MathEngine.poissonOver(lambdaTotalGoals, 1.5) * 100);
    const pUnder35 = Math.round(MathEngine.poissonUnder(lambdaTotalGoals, 3.5) * 100);

    let goalsPick, goalsProb, goalsReason;
    if (pOver25 >= 62) {
      goalsPick = 'Más de 2.5 Goles';
      goalsProb = pOver25;
      goalsReason = `Promedio combinado proyectado de ${lambdaTotalGoals.toFixed(2)} goles por partido.`;
    } else if (pUnder25 >= 62) {
      goalsPick = 'Menos de 2.5 Goles';
      goalsProb = pUnder25;
      goalsReason = `Defensas sólidas o poco gol: proyección total de ${lambdaTotalGoals.toFixed(2)} goles.`;
    } else if (pOver15 >= pUnder35) {
      goalsPick = 'Más de 1.5 Goles (Parley)';
      goalsProb = pOver15;
      goalsReason = `Línea segura: proyección de ${lambdaTotalGoals.toFixed(2)} goles totales.`;
    } else {
      goalsPick = 'Menos de 3.5 Goles (Parley)';
      goalsProb = pUnder35;
      goalsReason = `Ritmo controlado: proyección de ${lambdaTotalGoals.toFixed(2)} goles totales.`;
    }

    markets.push({
      id: 'goals',
      category: 'Total de Goles',
      icon: '⚽',
      pick: goalsPick,
      expected: `${lambdaTotalGoals.toFixed(2)} goles`,
      expectedLabel: 'Proyección',
      prob: goalsProb,
      stability: goalStability,
      ...buildConfidenceTier(goalsProb, goalStability),
      reason: goalsReason
    });

    // --- Mercado 4: Ambos Anotan (BTTS) ---
    const pBTTSYes = Math.round(outcome.pBTTS * 100);
    const pBTTSNo = 100 - pBTTSYes;
    const bttsPick = pBTTSYes >= pBTTSNo ? 'Ambos Equipos Anotan (Sí)' : 'Ambos Anotan (No)';
    const bttsProb = Math.max(pBTTSYes, pBTTSNo);
    markets.push({
      id: 'btts',
      category: 'Ambos Anotan (BTTS)',
      icon: '🎯',
      pick: bttsPick,
      expected: `${lambdaA.toFixed(1)} vs ${lambdaB.toFixed(1)}`,
      expectedLabel: 'xG estimado',
      prob: bttsProb,
      stability: goalStability,
      ...buildConfidenceTier(bttsProb, goalStability),
      reason: pBTTSYes >= pBTTSNo
        ? `Ambos equipos generan peligro constante (${nameA}: ${(gfA.mean ?? 1.2).toFixed(1)} g/p, ${nameB}: ${(gfB.mean ?? 1.2).toFixed(1)} g/p).`
        : `Al menos un equipo muestra baja eficacia o defensa muy cerrada.`
    });

    // --- Mercado 5: Tiros de Esquina (Córners) ---
    const cForA = MathEngine.weightedStats(mA.map(m => m.box?.cornersFor != null ? m.box.cornersFor * adjAttack(m, ratioA) : null), 0.85, weightsA);
    const cAgA = MathEngine.weightedStats(mA.map(m => m.box?.cornersAgainst != null ? m.box.cornersAgainst * adjDefense(m, ratioA) : null), 0.85, weightsA);
    const cForB = MathEngine.weightedStats(mB.map(m => m.box?.cornersFor != null ? m.box.cornersFor * adjAttack(m, ratioB) : null), 0.85, weightsB);
    const cAgB = MathEngine.weightedStats(mB.map(m => m.box?.cornersAgainst != null ? m.box.cornersAgainst * adjDefense(m, ratioB) : null), 0.85, weightsB);

    if (cForA.count >= 2 && cForB.count >= 2) {
      const expCornersA = ((cForA.mean) + (cAgB.mean ?? cForA.mean)) / 2;
      const expCornersB = ((cForB.mean) + (cAgA.mean ?? cForB.mean)) / 2;
      const totalCorners = expCornersA + expCornersB;
      const cStab = Math.round((cForA.stability + cForB.stability + (cAgA.stability || 60) + (cAgB.stability || 60)) / 4);

      let cPick, cProb;
      if (totalCorners >= 10.2) {
        cPick = 'Más de 8.5 Tiros de Esquina';
        cProb = Math.round(MathEngine.poissonOver(totalCorners, 8.5) * 100);
      } else if (totalCorners >= 9.0) {
        cPick = 'Más de 7.5 Tiros de Esquina';
        cProb = Math.round(MathEngine.poissonOver(totalCorners, 7.5) * 100);
      } else if (totalCorners <= 7.8) {
        cPick = 'Menos de 9.5 Tiros de Esquina';
        cProb = Math.round(MathEngine.poissonUnder(totalCorners, 9.5) * 100);
      } else {
        cPick = 'Más de 6.5 Tiros de Esquina';
        cProb = Math.round(MathEngine.poissonOver(totalCorners, 6.5) * 100);
      }

      markets.push({
        id: 'corners',
        category: 'Tiros de Esquina',
        icon: '🚩',
        pick: cPick,
        expected: `${totalCorners.toFixed(1)} córners`,
        expectedLabel: 'Promedio esperado',
        prob: cProb,
        stability: cStab,
        ...buildConfidenceTier(cProb, cStab),
        reason: `Datos reales ESPN: ${nameA} promedia ${cForA.mean.toFixed(1)} a favor (${(cAgA.mean ?? 0).toFixed(1)} en contra) y ${nameB} ${cForB.mean.toFixed(1)} a favor.`
      });
    }

    // --- Mercado 6: Tiros a Puerta ---
    const sotForA = MathEngine.weightedStats(mA.map(m => m.box?.sotFor != null ? m.box.sotFor * adjAttack(m, ratioA) : null), 0.85, weightsA);
    const sotAgA = MathEngine.weightedStats(mA.map(m => m.box?.sotAgainst != null ? m.box.sotAgainst * adjDefense(m, ratioA) : null), 0.85, weightsA);
    const sotForB = MathEngine.weightedStats(mB.map(m => m.box?.sotFor != null ? m.box.sotFor * adjAttack(m, ratioB) : null), 0.85, weightsB);
    const sotAgB = MathEngine.weightedStats(mB.map(m => m.box?.sotAgainst != null ? m.box.sotAgainst * adjDefense(m, ratioB) : null), 0.85, weightsB);

    if (sotForA.count >= 2 && sotForB.count >= 2) {
      const expSotA = (sotForA.mean + (sotAgB.mean ?? sotForA.mean)) / 2;
      const expSotB = (sotForB.mean + (sotAgA.mean ?? sotForB.mean)) / 2;
      const totalSot = expSotA + expSotB;
      const sotStab = Math.round((sotForA.stability + sotForB.stability) / 2);

      let sPick, sProb;
      if (totalSot >= 9.5) {
        sPick = 'Más de 7.5 Tiros a Puerta';
        sProb = Math.round(MathEngine.poissonOver(totalSot, 7.5) * 100);
      } else if (totalSot >= 8.0) {
        sPick = 'Más de 6.5 Tiros a Puerta';
        sProb = Math.round(MathEngine.poissonOver(totalSot, 6.5) * 100);
      } else if (totalSot <= 6.8) {
        sPick = 'Menos de 8.5 Tiros a Puerta';
        sProb = Math.round(MathEngine.poissonUnder(totalSot, 8.5) * 100);
      } else {
        sPick = 'Más de 5.5 Tiros a Puerta';
        sProb = Math.round(MathEngine.poissonOver(totalSot, 5.5) * 100);
      }

      markets.push({
        id: 'shots_on_target',
        category: 'Tiros a Puerta',
        icon: '🥅',
        pick: sPick,
        expected: `${totalSot.toFixed(1)} remates`,
        expectedLabel: 'Al arco esperados',
        prob: sProb,
        stability: sotStab,
        ...buildConfidenceTier(sProb, sotStab),
        reason: `${nameA} remata ${sotForA.mean.toFixed(1)} veces al arco/p y ${nameB} ${sotForB.mean.toFixed(1)}/p en sus últimos juegos.`
      });
    }

    // --- Mercado 7: Tarjetas / Amonestaciones (v2: cruce propias+provocadas + factor UEFA + freno Under) ---
    const getCards = (m, side) => {
      if (!m.box) return null;
      const y = side === 'for' ? m.box.yellowsFor : m.box.yellowsAgainst;
      const r = side === 'for' ? (m.box.redsFor || 0) : (m.box.redsAgainst || 0);
      return (y !== null && y !== undefined) ? (y + r) : null;
    };

    const cardsForA = MathEngine.weightedStats(mA.map(m => getCards(m, 'for')), 0.85, weightsA);
    const cardsAgA = MathEngine.weightedStats(mA.map(m => getCards(m, 'against')), 0.85, weightsA);
    const cardsForB = MathEngine.weightedStats(mB.map(m => getCards(m, 'for')), 0.85, weightsB);
    const cardsAgB = MathEngine.weightedStats(mB.map(m => getCards(m, 'against')), 0.85, weightsB);

    const foulsA = MathEngine.weightedStats(mA.map(m => m.box?.foulsFor), 0.85, weightsA);
    const foulsB = MathEngine.weightedStats(mB.map(m => m.box?.foulsFor), 0.85, weightsB);

    if (cardsForA.count >= 2 && cardsForB.count >= 2) {
      const expCardsA = (cardsForA.mean + (cardsAgB.mean ?? cardsForA.mean)) / 2;
      const expCardsB = (cardsForB.mean + (cardsAgA.mean ?? cardsForB.mean)) / 2;

      // Factor de intensidad arbitral en copas continentales (+15%) y partidos con muchas faltas (+6%)
      const uefaBoost = isContinentalLeague(matchLeague) ? 1.15 : 1.0;
      const combinedFouls = (foulsA.mean ?? 11) + (foulsB.mean ?? 11);
      const foulBoost = combinedFouls >= 24 ? 1.06 : 1.0;
      const totalCards = (expCardsA + expCardsB) * uefaBoost * foulBoost;

      const rawCardStab = Math.round((cardsForA.stability + cardsForB.stability) / 2);

      let kPick, kProb, kStab = rawCardStab, isUnderCards = false;
      if (totalCards >= 4.4) {
        kPick = 'Más de 3.5 Tarjetas';
        kProb = Math.round(MathEngine.poissonOver(totalCards, 3.5) * 100);
      } else if (totalCards >= 3.4) {
        kPick = 'Más de 2.5 Tarjetas';
        kProb = Math.round(MathEngine.poissonOver(totalCards, 2.5) * 100);
      } else {
        // Under tarjetas tiene alta sobredispersión (se agrupan por tensión/árbitro): aplicar freno realista
        isUnderCards = true;
        kPick = 'Menos de 4.5 Tarjetas';
        const rawUnder = MathEngine.poissonUnder(totalCards, 4.5) * 100;
        kProb = Math.min(74, Math.round(rawUnder * 0.86));
        kStab = Math.max(35, rawCardStab - 15);
      }

      const cardTier = buildConfidenceTier(kProb, kStab);
      markets.push({
        id: 'cards',
        category: 'Tarjetas / Amonestaciones',
        icon: '🟨',
        pick: kPick,
        expected: `${totalCards.toFixed(1)} tarjetas`,
        expectedLabel: 'Proyección ajustada',
        prob: kProb,
        stability: kStab,
        ...cardTier,
        tier: isUnderCards && cardTier.tier === 'high' ? 'medium' : cardTier.tier,
        badge: isUnderCards ? '🟡 VOLÁTIL (UNDER)' : cardTier.badge,
        reason: `Cruce tarjetas propias/provocadas: ${nameA} (${cardsForA.mean.toFixed(1)}/p) + ${nameB} (${cardsForB.mean.toFixed(1)}/p)${isContinentalLeague(matchLeague) ? ' · incluye ajuste arbitral UEFA (+15%)' : ''}.${isUnderCards ? ' Precaución: los Under de tarjetas tienen alta volatilidad.' : ''}`
      });
    }

    // --- Mercado 8: Paradas del Portero (Saves reales de ESPN) ---
    const savesForA = MathEngine.weightedStats(mA.map(m => m.box?.savesFor != null ? m.box.savesFor * adjDefense(m, ratioA) : null), 0.85, weightsA);
    const savesAgA = MathEngine.weightedStats(mA.map(m => m.box?.savesAgainst != null ? m.box.savesAgainst * adjAttack(m, ratioA) : null), 0.85, weightsA);
    const savesForB = MathEngine.weightedStats(mB.map(m => m.box?.savesFor != null ? m.box.savesFor * adjDefense(m, ratioB) : null), 0.85, weightsB);
    const savesAgB = MathEngine.weightedStats(mB.map(m => m.box?.savesAgainst != null ? m.box.savesAgainst * adjAttack(m, ratioB) : null), 0.85, weightsB);

    if (savesForA.count >= 2 && savesForB.count >= 2) {
      // Paradas esperadas del portero A = promedio entre lo que ataja A y lo que obliga a atajar el ataque de B
      const expSavesA = (savesForA.mean + (savesAgB.mean ?? savesForA.mean)) / 2;
      const expSavesB = (savesForB.mean + (savesAgA.mean ?? savesForB.mean)) / 2;
      const totalSaves = expSavesA + expSavesB;
      const savesStab = Math.round((savesForA.stability + savesForB.stability) / 2);

      let svPick, svProb;
      if (totalSaves >= 7.6) {
        svPick = 'Más de 5.5 Paradas (Total)';
        svProb = Math.round(MathEngine.poissonOver(totalSaves, 5.5) * 100);
      } else if (totalSaves >= 6.4) {
        svPick = 'Más de 4.5 Paradas (Total)';
        svProb = Math.round(MathEngine.poissonOver(totalSaves, 4.5) * 100);
      } else if (totalSaves <= 5.0) {
        svPick = 'Menos de 6.5 Paradas (Total)';
        svProb = Math.round(MathEngine.poissonUnder(totalSaves, 6.5) * 100);
      } else {
        svPick = 'Más de 3.5 Paradas (Total)';
        svProb = Math.round(MathEngine.poissonOver(totalSaves, 3.5) * 100);
      }

      markets.push({
        id: 'saves_total',
        category: 'Paradas del Portero (Total)',
        icon: '🧤',
        pick: svPick,
        expected: `${totalSaves.toFixed(1)} paradas`,
        expectedLabel: 'Proyección total',
        prob: svProb,
        stability: savesStab,
        ...buildConfidenceTier(svProb, savesStab),
        reason: `Boxscores ESPN: portero de ${nameA} proyecta ${expSavesA.toFixed(1)} paradas y el de ${nameB} ${expSavesB.toFixed(1)} paradas.`
      });

      // Si uno de los porteros será muy exigido (>= 3.8 paradas esperadas), destacar su línea individual
      const busierIsA = expSavesA >= expSavesB;
      const busierExp = Math.max(expSavesA, expSavesB);
      const busierName = busierIsA ? nameA : nameB;
      const busierStab = busierIsA ? savesForA.stability : savesForB.stability;

      if (busierExp >= 3.8) {
        const indLine = busierExp >= 4.8 ? 3.5 : 2.5;
        const indProb = Math.round(MathEngine.poissonOver(busierExp, indLine) * 100);
        markets.push({
          id: 'saves_keeper',
          category: 'Paradas Portero Individual',
          icon: '🧤',
          pick: `Portero ${busierName}: Más de ${indLine} Paradas`,
          expected: `${busierExp.toFixed(1)} paradas`,
          expectedLabel: 'Proyección portero',
          prob: indProb,
          stability: busierStab,
          ...buildConfidenceTier(indProb, busierStab),
          reason: `${busierName} será el arco más exigido (promedia ${(busierIsA ? savesForA.mean : savesForB.mean).toFixed(1)} paradas/p y el rival obliga a ${(busierIsA ? (savesAgB.mean ?? 0) : (savesAgA.mean ?? 0)).toFixed(1)} paradas/p).`
        });
      }
    }

    return finalizeVerdict({
      sport: 'football',
      nameA,
      nameB,
      probA: pHome,
      probDraw: pDraw,
      probB: pAway,
      expectedScore: outcome.bestScore,
      isComplex1X2,
      markets,
      histA,
      histB,
      crossLeagueContext
    });
  }

  function evaluateBasketballMatch(histA, histB, options = {}) {
    const nameA = histA.meta.displayName;
    const nameB = histB.meta.displayName;
    const mA = histA.matches;
    const mB = histB.matches;

    const pfA = MathEngine.weightedStats(mA.map(m => m.scored));
    const paA = MathEngine.weightedStats(mA.map(m => m.conceded));
    const pfB = MathEngine.weightedStats(mB.map(m => m.scored));
    const paB = MathEngine.weightedStats(mB.map(m => m.conceded));

    const venue = options.venue || 'home_a';
    const homeBonusA = venue === 'home_a' ? 2.5 : venue === 'home_b' ? -2.5 : 0;

    const expA = (((pfA.mean ?? 112) + (paB.mean ?? 112)) / 2) + homeBonusA;
    const expB = (((pfB.mean ?? 110) + (paA.mean ?? 112)) / 2) - homeBonusA;
    const spread = expA - expB;
    const totalPts = expA + expB;

    const stdSpread = Math.sqrt(Math.pow(pfA.std || 10, 2) + Math.pow(pfB.std || 10, 2)) || 12;
    const pA = Math.round(MathEngine.normalOver(spread, stdSpread, 0) * 100);
    const pB = 100 - pA;

    const favProb = Math.max(pA, pB);
    const favName = pA >= pB ? nameA : nameB;
    const isComplex1X2 = favProb < 60;
    const stab = Math.round(((pfA.stability + pfB.stability) / 2));

    const markets = [];

    markets.push({
      id: 'moneyline',
      category: 'Ganador (Moneyline)',
      icon: '🏆',
      pick: isComplex1X2 ? `Cerrado (${favName} leve fav.)` : `Gana ${favName}`,
      expected: `${Math.round(expA)} - ${Math.round(expB)}`,
      expectedLabel: 'Marcador esperado',
      prob: favProb,
      stability: stab,
      ...buildConfidenceTier(favProb, stab),
      tier: isComplex1X2 ? 'medium' : buildConfidenceTier(favProb, stab).tier,
      badge: isComplex1X2 ? '🔴 COMPLEJO / PAREJO' : buildConfidenceTier(favProb, stab).badge,
      reason: `Diferencial proyectado de ${Math.abs(spread).toFixed(1)} puntos.`
    });

    // Total de puntos O/U
    const stdTotal = Math.sqrt(Math.pow(pfA.std || 9, 2) + Math.pow(pfB.std || 9, 2)) || 14;
    const safeOverLine = Math.floor((totalPts - 8) / 1) + 0.5;
    const pOver = Math.round(MathEngine.normalOver(totalPts, stdTotal, safeOverLine) * 100);
    markets.push({
      id: 'total_points',
      category: 'Total de Puntos (O/U)',
      icon: '🏀',
      pick: `Más de ${safeOverLine} Puntos`,
      expected: `${totalPts.toFixed(1)} pts`,
      expectedLabel: 'Proyección',
      prob: pOver,
      stability: stab,
      ...buildConfidenceTier(pOver, stab),
      reason: `${nameA} promedia ${(pfA.mean ?? 112).toFixed(1)} pts y ${nameB} ${(pfB.mean ?? 110).toFixed(1)} pts.`
    });

    // Hándicap alternativo
    const handicapLine = Math.round(Math.abs(spread) + 4.5) - 0.5;
    const underdog = pA >= pB ? nameB : nameA;
    const pHandicap = Math.round(MathEngine.normalOver(handicapLine - Math.abs(spread), stdSpread, 0) * 100);
    markets.push({
      id: 'handicap',
      category: 'Hándicap Alternativo',
      icon: '⚖️',
      pick: `${underdog} +${handicapLine}`,
      expected: `Spread ${spread > 0 ? '+' : ''}${spread.toFixed(1)}`,
      expectedLabel: 'Margen real',
      prob: pHandicap,
      stability: stab,
      ...buildConfidenceTier(pHandicap, stab),
      reason: `Cubre margen amplio de variación en partidos cerrados.`
    });

    // Puntos del equipo más anotador (Team Total)
    const topIsA = expA >= expB;
    const topTeamName = topIsA ? nameA : nameB;
    const topExp = topIsA ? expA : expB;
    const topStd = (topIsA ? pfA.std : pfB.std) || 9.5;
    const topStab = topIsA ? pfA.stability : pfB.stability;
    const teamLine = Math.floor(topExp - 5.5) + 0.5;
    const pTeamPts = Math.round(MathEngine.normalOver(topExp, topStd, teamLine) * 100);
    markets.push({
      id: 'team_points',
      category: 'Puntos por Equipo',
      icon: '🔥',
      pick: `${topTeamName}: Más de ${teamLine} Puntos`,
      expected: `${topExp.toFixed(1)} pts`,
      expectedLabel: 'Proyección equipo',
      prob: pTeamPts,
      stability: topStab,
      ...buildConfidenceTier(pTeamPts, topStab),
      reason: `${topTeamName} proyecta ${topExp.toFixed(1)} puntos frente a la defensa rival.`
    });

    // Triples anotados totales (3PM reales de ESPN)
    const thForA = MathEngine.weightedStats(mA.map(m => m.box?.threesFor));
    const thAgA = MathEngine.weightedStats(mA.map(m => m.box?.threesAgainst));
    const thForB = MathEngine.weightedStats(mB.map(m => m.box?.threesFor));
    const thAgB = MathEngine.weightedStats(mB.map(m => m.box?.threesAgainst));
    if (thForA.count >= 2 && thForB.count >= 2) {
      const expThA = (thForA.mean + (thAgB.mean ?? thForA.mean)) / 2;
      const expThB = (thForB.mean + (thAgA.mean ?? thForB.mean)) / 2;
      const totalTh = expThA + expThB;
      const stdTh = Math.sqrt(Math.pow(thForA.std || 3.2, 2) + Math.pow(thForB.std || 3.2, 2)) || 4.5;
      const thLine = Math.floor(totalTh - 3.5) + 0.5;
      const pTh = Math.round(MathEngine.normalOver(totalTh, stdTh, thLine) * 100);
      const thStab = Math.round((thForA.stability + thForB.stability) / 2);
      markets.push({
        id: 'threes_total',
        category: 'Triples Anotados (Total)',
        icon: '🎯',
        pick: `Más de ${thLine} Triples`,
        expected: `${totalTh.toFixed(1)} triples`,
        expectedLabel: 'Proyección 3PM',
        prob: pTh,
        stability: thStab,
        ...buildConfidenceTier(pTh, thStab),
        reason: `Boxscores ESPN: ${nameA} encesta ${thForA.mean.toFixed(1)} triples/p y ${nameB} ${thForB.mean.toFixed(1)}/p.`
      });
    }

    // Rebotes totales (Rebounds reales de ESPN)
    const rbForA = MathEngine.weightedStats(mA.map(m => m.box?.reboundsFor));
    const rbAgA = MathEngine.weightedStats(mA.map(m => m.box?.reboundsAgainst));
    const rbForB = MathEngine.weightedStats(mB.map(m => m.box?.reboundsFor));
    const rbAgB = MathEngine.weightedStats(mB.map(m => m.box?.reboundsAgainst));
    if (rbForA.count >= 2 && rbForB.count >= 2) {
      const expRbA = (rbForA.mean + (rbAgB.mean ?? rbForA.mean)) / 2;
      const expRbB = (rbForB.mean + (rbAgA.mean ?? rbForB.mean)) / 2;
      const totalRb = expRbA + expRbB;
      const stdRb = Math.sqrt(Math.pow(rbForA.std || 5.5, 2) + Math.pow(rbForB.std || 5.5, 2)) || 7.5;
      const rbLine = Math.floor(totalRb - 5.5) + 0.5;
      const pRb = Math.round(MathEngine.normalOver(totalRb, stdRb, rbLine) * 100);
      const rbStab = Math.round((rbForA.stability + rbForB.stability) / 2);
      markets.push({
        id: 'rebounds_total',
        category: 'Rebotes Totales (O/U)',
        icon: '💪',
        pick: `Más de ${rbLine} Rebotes`,
        expected: `${totalRb.toFixed(1)} rebotes`,
        expectedLabel: 'Proyección total',
        prob: pRb,
        stability: rbStab,
        ...buildConfidenceTier(pRb, rbStab),
        reason: `Boxscores ESPN: ${nameA} captura ${rbForA.mean.toFixed(1)} reb/p y ${nameB} ${rbForB.mean.toFixed(1)} reb/p.`
      });
    }

    // Asistencias totales (Assists reales de ESPN)
    const astForA = MathEngine.weightedStats(mA.map(m => m.box?.assistsFor));
    const astAgA = MathEngine.weightedStats(mA.map(m => m.box?.assistsAgainst));
    const astForB = MathEngine.weightedStats(mB.map(m => m.box?.assistsFor));
    const astAgB = MathEngine.weightedStats(mB.map(m => m.box?.assistsAgainst));
    if (astForA.count >= 2 && astForB.count >= 2) {
      const expAstA = (astForA.mean + (astAgB.mean ?? astForA.mean)) / 2;
      const expAstB = (astForB.mean + (astAgA.mean ?? astForB.mean)) / 2;
      const totalAst = expAstA + expAstB;
      const stdAst = Math.sqrt(Math.pow(astForA.std || 4.0, 2) + Math.pow(astForB.std || 4.0, 2)) || 5.5;
      const astLine = Math.floor(totalAst - 4.5) + 0.5;
      const pAst = Math.round(MathEngine.normalOver(totalAst, stdAst, astLine) * 100);
      const astStab = Math.round((astForA.stability + astForB.stability) / 2);
      markets.push({
        id: 'assists_total',
        category: 'Asistencias Totales (O/U)',
        icon: '🤝',
        pick: `Más de ${astLine} Asistencias`,
        expected: `${totalAst.toFixed(1)} asist.`,
        expectedLabel: 'Proyección total',
        prob: pAst,
        stability: astStab,
        ...buildConfidenceTier(pAst, astStab),
        reason: `Boxscores ESPN: ${nameA} reparte ${astForA.mean.toFixed(1)} ast/p y ${nameB} ${astForB.mean.toFixed(1)} ast/p.`
      });
    }

    return finalizeVerdict({
      sport: 'basketball',
      nameA,
      nameB,
      probA: pA,
      probDraw: 0,
      probB: pB,
      expectedScore: `${Math.round(expA)} - ${Math.round(expB)}`,
      isComplex1X2,
      markets,
      histA,
      histB
    });
  }

  function evaluateBaseballMatch(histA, histB, options = {}) {
    const nameA = histA.meta.displayName;
    const nameB = histB.meta.displayName;
    const mA = histA.matches;
    const mB = histB.matches;

    const rfA = MathEngine.weightedStats(mA.map(m => m.scored));
    const raA = MathEngine.weightedStats(mA.map(m => m.conceded));
    const rfB = MathEngine.weightedStats(mB.map(m => m.scored));
    const raB = MathEngine.weightedStats(mB.map(m => m.conceded));

    const lambdaA = Math.max(1.5, ((rfA.mean ?? 4.5) + (raB.mean ?? 4.3)) / 2);
    const lambdaB = Math.max(1.5, ((rfB.mean ?? 4.2) + (raA.mean ?? 4.3)) / 2);
    const totalRuns = lambdaA + lambdaB;

    const mat = MathEngine.soccerOutcomeMatrix(lambdaA, lambdaB, 14);
    const pA = Math.round((mat.pHome / (mat.pHome + mat.pAway)) * 100);
    const pB = 100 - pA;
    const favProb = Math.max(pA, pB);
    const favName = pA >= pB ? nameA : nameB;
    const isComplex1X2 = favProb < 58;
    const stab = Math.round(((rfA.stability + rfB.stability) / 2));

    const markets = [
      {
        id: 'moneyline',
        category: 'Ganador (Moneyline)',
        icon: '🏆',
        pick: isComplex1X2 ? `Muy parejo (${favName} leve fav.)` : `Gana ${favName}`,
        expected: `${lambdaA.toFixed(1)} - ${lambdaB.toFixed(1)}`,
        expectedLabel: 'Carreras esperadas',
        prob: favProb,
        stability: stab,
        ...buildConfidenceTier(favProb, stab),
        badge: isComplex1X2 ? '🔴 COMPLEJO / RIESGO' : buildConfidenceTier(favProb, stab).badge,
        reason: `Carreras esperadas: ${nameA} (${lambdaA.toFixed(2)}) vs ${nameB} (${lambdaB.toFixed(2)}).`
      },
      {
        id: 'total_runs',
        category: 'Total de Carreras (O/U)',
        icon: '⚾',
        pick: totalRuns >= 8.5 ? 'Más de 7.5 Carreras' : 'Menos de 9.5 Carreras',
        expected: `${totalRuns.toFixed(1)} carreras`,
        expectedLabel: 'Proyección',
        prob: totalRuns >= 8.5
          ? Math.round(MathEngine.poissonOver(totalRuns, 7.5) * 100)
          : Math.round(MathEngine.poissonUnder(totalRuns, 9.5) * 100),
        stability: stab,
        ...buildConfidenceTier(
          totalRuns >= 8.5
            ? Math.round(MathEngine.poissonOver(totalRuns, 7.5) * 100)
            : Math.round(MathEngine.poissonUnder(totalRuns, 9.5) * 100),
          stab
        ),
        reason: `Ritmo ofensivo combinado proyectado en ${totalRuns.toFixed(1)} carreras.`
      }
    ];

    // Run Line (+1.5 carreras para el underdog o equipo cerrado)
    const favIsA = pA >= pB;
    const rlTeam = favIsA ? nameB : nameA;
    let pRunLine = 0;
    for (let h = 0; h <= 14; h++) {
      const ph = MathEngine.poissonPMF(lambdaA, h);
      for (let a = 0; a <= 14; a++) {
        const p = ph * MathEngine.poissonPMF(lambdaB, a);
        const covers = favIsA ? (a + 1.5 > h) : (h + 1.5 > a);
        if (covers) pRunLine += p;
      }
    }
    const pRLPct = Math.max(25, Math.min(92, Math.round(pRunLine * 100)));
    markets.push({
      id: 'run_line',
      category: 'Run Line (±1.5 Carreras)',
      icon: '🛡️',
      pick: `${rlTeam} +1.5 Carreras`,
      expected: `${pRLPct}% cobertura`,
      expectedLabel: 'Probabilidad',
      prob: pRLPct,
      stability: Math.min(92, stab + 6),
      ...buildConfidenceTier(pRLPct, Math.min(92, stab + 6)),
      reason: `Cubre derrota por 1 carrera o victoria de ${rlTeam}.`
    });

    // Total de Hits (boxscores reales de ESPN)
    const hitsA = MathEngine.weightedStats(mA.map(m => m.box?.hitsFor));
    const hitsAgA = MathEngine.weightedStats(mA.map(m => m.box?.hitsAgainst));
    const hitsB = MathEngine.weightedStats(mB.map(m => m.box?.hitsFor));
    const hitsAgB = MathEngine.weightedStats(mB.map(m => m.box?.hitsAgainst));
    if (hitsA.count >= 2 && hitsB.count >= 2) {
      const totalHits = (hitsA.mean + (hitsAgB.mean ?? hitsA.mean)) / 2 + (hitsB.mean + (hitsAgA.mean ?? hitsB.mean)) / 2;
      const hLine = Math.floor(totalHits - 2.5) + 0.5;
      const pHits = Math.round(MathEngine.poissonOver(totalHits, hLine) * 100);
      const hStab = Math.round((hitsA.stability + hitsB.stability) / 2);
      markets.push({
        id: 'total_hits',
        category: 'Total de Hits (O/U)',
        icon: '🏏',
        pick: `Más de ${hLine} Hits`,
        expected: `${totalHits.toFixed(1)} hits`,
        expectedLabel: 'Proyección',
        prob: pHits,
        stability: hStab,
        ...buildConfidenceTier(pHits, hStab),
        reason: `Boxscores ESPN: ${nameA} conecta ${hitsA.mean.toFixed(1)} hits/p y ${nameB} ${hitsB.mean.toFixed(1)} hits/p.`
      });
    }

    // Ponches / Strikeouts totales (boxscores reales de ESPN)
    const soA = MathEngine.weightedStats(mA.map(m => m.box?.strikeoutsFor));
    const soB = MathEngine.weightedStats(mB.map(m => m.box?.strikeoutsFor));
    if (soA.count >= 2 && soB.count >= 2) {
      const totalSO = soA.mean + soB.mean;
      const soLine = Math.floor(totalSO - 2.5) + 0.5;
      const pSO = Math.round(MathEngine.poissonOver(totalSO, soLine) * 100);
      const soStab = Math.round((soA.stability + soB.stability) / 2);
      markets.push({
        id: 'total_strikeouts',
        category: 'Ponches / Strikeouts (O/U)',
        icon: '🔥',
        pick: `Más de ${soLine} Ponches`,
        expected: `${totalSO.toFixed(1)} ponches`,
        expectedLabel: 'Proyección',
        prob: pSO,
        stability: soStab,
        ...buildConfidenceTier(pSO, soStab),
        reason: `Boxscores ESPN: promedio combinado de ${totalSO.toFixed(1)} ponches por juego.`
      });
    }

    return finalizeVerdict({
      sport: 'baseball',
      nameA,
      nameB,
      probA: pA,
      probDraw: 0,
      probB: pB,
      expectedScore: `${Math.round(lambdaA)} - ${Math.round(lambdaB)}`,
      isComplex1X2,
      markets,
      histA,
      histB
    });
  }

  function evaluateTennisMatch(histA, histB) {
    const nameA = histA.meta.displayName;
    const nameB = histB.meta.displayName;
    const markets = [
      {
        id: 'tennis_games',
        category: 'Total de Juegos (Estimado)',
        icon: '🎾',
        pick: 'Más de 20.5 Juegos',
        expected: '22.5 juegos',
        expectedLabel: 'Estimación base',
        prob: 61,
        stability: 55,
        ...buildConfidenceTier(61, 55),
        reason: 'Nota: ESPN ofrece cobertura limitada de boxscores en tenis. En Fase 2 (Python) se integrará dataset histórico ATP/WTA completo.'
      }
    ];
    return finalizeVerdict({
      sport: 'tennis',
      nameA,
      nameB,
      probA: 52,
      probDraw: 0,
      probB: 48,
      expectedScore: '2 - 1',
      isComplex1X2: true,
      markets,
      histA,
      histB
    });
  }

  // ============================================================
  //  5. CEREBRO DE DECISIÓN (SELECCIÓN DE MEJOR PICK & PARLEY)
  // ============================================================
  function finalizeVerdict(ctx) {
    const sorted = [...ctx.markets].sort((a, b) => b.score - a.score);

    // Si el 1X2 es complejo, buscar el mejor mercado secundario como Pick Principal
    let bestPick = sorted[0];
    if (ctx.isComplex1X2) {
      const bestSecondary = sorted.find(m => m.id !== '1x2' && m.id !== 'moneyline');
      if (bestSecondary) bestPick = bestSecondary;
    }

    // Alternativa segura para Parley (prioriza mayor probabilidad >= 68% distinta al pick principal)
    const parleyPick = sorted.find(m => m.id !== bestPick.id && m.prob >= 66)
      || sorted.find(m => m.id !== bestPick.id)
      || bestPick;

    const avoidList = ctx.markets.filter(m => m.tier === 'avoid');

    // Resumen estratégico en lenguaje claro
    let strategyNote = '';
    if (ctx.isComplex1X2) {
      strategyNote = `⚠️ Partido muy complejo para apostar a ganador directo (${ctx.probA}% vs ${ctx.probB}%). El modelo descarta el 1X2 y recomienda enfocarse en **${bestPick.category}: ${bestPick.pick}** (${bestPick.prob}% prob. estimada · ${bestPick.stability}% estabilidad).`;
    } else {
      strategyNote = `✅ Hay una tendencia estadística clara. Pick principal: **${bestPick.category} — ${bestPick.pick}** (${bestPick.prob}% prob.), con alternativa segura para parley en **${parleyPick.pick}** (${parleyPick.prob}%).`;
    }

    return {
      sport: ctx.sport,
      teamA: {
        name: ctx.nameA,
        logo: ctx.histA.meta.logo,
        matchesAnalyzed: ctx.histA.matches.length,
        boxscoresUsed: ctx.histA.boxCount || 0,
        daysRest: ctx.histA.daysSinceLastMatch,
        form: ctx.histA.matches.slice(0, 5).map(m => m.result),
        recentMatches: ctx.histA.matches
      },
      teamB: {
        name: ctx.nameB,
        logo: ctx.histB.meta.logo,
        matchesAnalyzed: ctx.histB.matches.length,
        boxscoresUsed: ctx.histB.boxCount || 0,
        daysRest: ctx.histB.daysSinceLastMatch,
        form: ctx.histB.matches.slice(0, 5).map(m => m.result),
        recentMatches: ctx.histB.matches
      },
      probA: ctx.probA,
      probDraw: ctx.probDraw,
      probB: ctx.probB,
      expectedScore: ctx.expectedScore,
      isComplex1X2: ctx.isComplex1X2,
      bestPick,
      parleyPick,
      markets: sorted,
      avoidList,
      strategyNote,
      crossLeagueContext: ctx.crossLeagueContext || null,
      dataQuality: (ctx.histA.dataQuality === 'high' && ctx.histB.dataQuality === 'high')
        ? 'high'
        : (ctx.histA.dataQuality !== 'limited' && ctx.histB.dataQuality !== 'limited')
          ? 'medium'
          : 'limited',
      generatedAt: new Date().toISOString()
    };
  }

  // ============================================================
  //  6. FUNCIÓN PRINCIPAL PÚBLICA: analyzeMatch()
  // ============================================================
  async function analyzeMatch({ sport = 'football', teamA, teamB, leagueSlug = null, venue = 'home_a', maxMatches = 8 }) {
    const [histA, histB] = await Promise.all([
      fetchTeamDeepHistory(teamA, sport, leagueSlug, maxMatches),
      fetchTeamDeepHistory(teamB, sport, leagueSlug, maxMatches)
    ]);

    if (sport === 'football') return evaluateSoccerMatch(histA, histB, { venue, leagueSlug });
    if (sport === 'basketball') return evaluateBasketballMatch(histA, histB, { venue });
    if (sport === 'baseball') return evaluateBaseballMatch(histA, histB, { venue });
    return evaluateTennisMatch(histA, histB);
  }

  // Cálculo de probabilidad combinada de un Parley + alertas de gestión de riesgo
  function calculateParley(picks) {
    if (!picks || !picks.length) {
      return { combinedProb: 0, count: 0, riskLabel: 'Sin selecciones', fairOdds: 0, warnings: [] };
    }
    const combined = picks.reduce((acc, p) => acc * (p.prob / 100), 1);
    const combinedProb = Math.round(combined * 1000) / 10; // 1 decimal
    const fairOdds = combined > 0 ? +(1 / combined).toFixed(2) : 0;

    let riskLabel = '🔴 Alto Riesgo';
    if (combinedProb >= 45) riskLabel = '🟢 Conservador';
    else if (combinedProb >= 25) riskLabel = '🟡 Balanceado';

    const warnings = [];
    if (picks.length >= 6) {
      warnings.push(`⚠️ Parley largo (${picks.length} selecciones): incluso con picks muy sólidos, el riesgo acumulado crece rápido. Considera dividir en 2 boletas de 3–4 picks.`);
    }
    if (picks.some(p => /menos de .*tarjeta/i.test(p.pick))) {
      warnings.push('🟨 Incluye "Menos de Tarjetas": mercado de alta volatilidad arbitral. Evalúalo con cautela.');
    }

    return { combinedProb, count: picks.length, riskLabel, fairOdds, warnings };
  }

  // ============================================================
  //  7. ESCÁNER DE TOP MERCADOS & PARLEYS RECOMENDADOS
  // ============================================================
  async function scanTopMarkets(matches, options = {}) {
    const maxScan = Math.min(matches.length, options.maxMatchesToScan ?? 10);
    const toScan = matches.slice(0, maxScan);
    const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
    const batchSize = 3;

    const allCandidates = [];
    let completed = 0;

    for (let i = 0; i < toScan.length; i += batchSize) {
      const batch = toScan.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map(async m => {
          const res = await analyzeMatch({
            sport: m.sport,
            teamA: m.home,
            teamB: m.away,
            leagueSlug: m.leagueSlug,
            venue: 'home_a',
            maxMatches: 6
          });
          return { match: m, res };
        })
      );

      for (const r of results) {
        completed++;
        if (onProgress) onProgress(completed, toScan.length);
        if (r.status !== 'fulfilled' || !r.value) continue;

        const { match, res } = r.value;
        const matchLabel = `${match.home.name} vs ${match.away.name}`;

        for (const mk of res.markets) {
          if (mk.tier === 'avoid') continue;
          if (res.isComplex1X2 && (mk.id === '1x2' || mk.id === 'moneyline')) continue;

          allCandidates.push({
            eventId: match.eventId,
            date: match.date,
            match: matchLabel,
            leagueName: match.leagueName,
            market: mk,
            id: mk.id,
            category: mk.category,
            icon: mk.icon,
            pick: mk.pick,
            expected: mk.expected,
            prob: mk.prob,
            stability: mk.stability,
            tier: mk.tier,
            badge: mk.badge,
            reason: mk.reason,
            isVolatileUnderCards: /menos de .*tarjeta/i.test(mk.pick)
          });
        }
      }
    }

    // Ordenar de MAYOR a MENOR porcentaje (desempate por estabilidad)
    allCandidates.sort((a, b) => (b.prob - a.prob) || (b.stability - a.stability));

    const topMarkets = allCandidates.slice(0, 15);

    // Helper para armar un parley sin repetir partido y evitando Under de tarjetas
    const buildParleySet = (pool, targetLegs) => {
      const usedEvents = new Set();
      const picks = [];
      for (const c of pool) {
        if (usedEvents.has(c.eventId)) continue;
        if (c.isVolatileUnderCards) continue;
        usedEvents.add(c.eventId);
        picks.push(c);
        if (picks.length >= targetLegs) break;
      }
      return picks;
    };

    // Parley 1: Conservador (Winrate óptimo — 3 selecciones de máxima probabilidad + buena estabilidad)
    const conservativePool = allCandidates.filter(c => c.stability >= 55);
    const consPicks = buildParleySet(conservativePool.length >= 3 ? conservativePool : allCandidates, 3);

    // Parley 2: Balanceado (Mejor relación valor/cuota — 4 selecciones priorizando mercados de juego y evitando duplicar exacto)
    const valuePriority = new Set([
      'saves_total', 'saves_keeper', 'shots_on_target', 'corners', 'cards', 'goals',
      'total_points', 'team_points', 'threes_total', 'rebounds_total', 'assists_total', 'handicap',
      'total_runs', 'run_line', 'total_hits', 'total_strikeouts'
    ]);
    const valuePool = [...allCandidates].sort((a, b) => {
      const aVal = (valuePriority.has(a.id) ? 6 : 0) + a.prob * 0.7 + a.stability * 0.3;
      const bVal = (valuePriority.has(b.id) ? 6 : 0) + b.prob * 0.7 + b.stability * 0.3;
      return bVal - aVal;
    });
    const balPicks = buildParleySet(valuePool, 4);

    const recommendedParleys = [];
    if (consPicks.length >= 2) {
      recommendedParleys.push({
        id: 'conservative',
        title: '🛡️ Parley Conservador (Winrate Óptimo)',
        subtitle: 'Las 3 selecciones con mayor probabilidad y estabilidad en partidos distintos.',
        picks: consPicks,
        calc: calculateParley(consPicks)
      });
    }
    if (balPicks.length >= 2) {
      recommendedParleys.push({
        id: 'balanced',
        title: '⚡ Parley Balanceado (Valor & Cuota)',
        subtitle: '4 selecciones combinando mercados de juego (paradas, tiros, córners, tarjetas) de alto rendimiento.',
        picks: balPicks,
        calc: calculateParley(balPicks)
      });
    }

    return {
      scannedCount: toScan.length,
      totalMatches: matches.length,
      topMarkets,
      recommendedParleys
    };
  }

  const SportsPredictor = {
    FEATURED_LEAGUES,
    MathEngine,
    fetchTodayMatches,
    fetchTeamDeepHistory,
    analyzeMatch,
    calculateParley,
    scanTopMarkets
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SportsPredictor;
  } else {
    globalScope.SportsPredictor = SportsPredictor;
  }

})(typeof window !== 'undefined' ? window : globalThis);
