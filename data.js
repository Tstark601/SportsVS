// ============================================================
//  SportsVS — DATA ENGINE
//  Equipos y jugadores para Fútbol, Básquetbol, Béisbol, Tenis
// ============================================================

const SPORTS_DATA = {

  // ==================== FÚTBOL ====================
  football: {
    label: '⚽ Fútbol',
    entityLabel: 'equipo',
    entities: [
      {
        id: 'real_madrid', name: 'Real Madrid', emoji: '⚪', country: 'España', league: 'LaLiga',
        color: '#FFFFFF', colorAlt: '#C4A000',
        founded: 1902, stadium: 'Santiago Bernabéu', capacity: 81000,
        form: ['W','W','D','W','W'],
        currentStats: { golesXP: 2.4, concedidosXP: 0.7, posesion: 58, xG: 2.1, presion: 74, duelos: 68 },
        allTimeStats: { goles: 6200, partidos: 4800, ligas: 36, champions: 15, copas: 20, mundialClubes: 8 },
        keyPlayers: [
          { name: 'Vinícius Jr.', pos: 'Delantero', status: 'fit', rating: 92, goals: 24 },
          { name: 'Bellingham', pos: 'Mediocampo', status: 'fit', rating: 91, goals: 18 },
          { name: 'Mbappé', pos: 'Delantero', status: 'doubt', rating: 93, goals: 21 },
          { name: 'Courtois', pos: 'Portero', status: 'fit', rating: 90, goals: 0 },
        ],
        trophies: [
          { name: 'Champions League', icon: '🏆', count: 15 },
          { name: 'LaLiga', icon: '🇪🇸', count: 36 },
          { name: 'Copa del Rey', icon: '🏅', count: 20 },
          { name: 'Mundial de Clubes', icon: '🌍', count: 8 },
          { name: 'Supercopa de Europa', icon: '⭐', count: 6 },
        ],
        milestones: [
          { year: 1956, event: 'Primer campeón de la Copa de Europa' },
          { year: 2002, event: 'Centenario — 9ª Champions League' },
          { year: 2016, event: 'Primera "Undécima" Champions' },
          { year: 2022, event: '14ª Champions League épica vs Manchester City' },
          { year: 2024, event: '15ª Champions League vs Borussia Dortmund' },
        ],
        goatDimensions: { titulos: 98, dominio: 95, historia: 99, talento: 94, consistencia: 92, impacto: 97 }
      },
      {
        id: 'barcelona', name: 'FC Barcelona', emoji: '🔵', country: 'España', league: 'LaLiga',
        color: '#004D98', colorAlt: '#A50044',
        founded: 1899, stadium: 'Camp Nou', capacity: 99354,
        form: ['W','L','W','W','D'],
        currentStats: { golesXP: 2.1, concedidosXP: 1.1, posesion: 62, xG: 1.9, presion: 71, duelos: 64 },
        allTimeStats: { goles: 5900, partidos: 4750, ligas: 27, champions: 5, copas: 31, mundialClubes: 3 },
        keyPlayers: [
          { name: 'Lamine Yamal', pos: 'Extremo', status: 'fit', rating: 91, goals: 19 },
          { name: 'Lewandowski', pos: 'Delantero', status: 'fit', rating: 88, goals: 22 },
          { name: 'Pedri', pos: 'Mediocampo', status: 'doubt', rating: 89, goals: 8 },
          { name: 'Ter Stegen', pos: 'Portero', status: 'injured', rating: 87, goals: 0 },
        ],
        trophies: [
          { name: 'Champions League', icon: '🏆', count: 5 },
          { name: 'LaLiga', icon: '🇪🇸', count: 27 },
          { name: 'Copa del Rey', icon: '🏅', count: 31 },
          { name: 'Mundial de Clubes', icon: '🌍', count: 3 },
          { name: 'Supercopa de Europa', icon: '⭐', count: 5 },
        ],
        milestones: [
          { year: 1992, event: 'Primera Copa de Europa en Wembley' },
          { year: 2009, event: 'Triplete histórico con Guardiola y Messi' },
          { year: 2011, event: '4ª Champions con la mejor versión del tiki-taka' },
          { year: 2015, event: 'Triplete de Luis Enrique — 5ª Champions' },
          { year: 2023, event: 'LaLiga con Xavi y el nuevo proyecto joven' },
        ],
        goatDimensions: { titulos: 88, dominio: 91, historia: 96, talento: 95, consistencia: 87, impacto: 93 }
      },
      {
        id: 'manchester_city', name: 'Manchester City', emoji: '🩵', country: 'Inglaterra', league: 'Premier League',
        color: '#6CABDD', colorAlt: '#1C2C5B',
        founded: 1880, stadium: 'Etihad Stadium', capacity: 55000,
        form: ['W','W','W','D','W'],
        currentStats: { golesXP: 2.6, concedidosXP: 0.8, posesion: 65, xG: 2.4, presion: 78, duelos: 72 },
        allTimeStats: { goles: 4200, partidos: 4100, ligas: 10, champions: 1, copas: 8, mundialClubes: 1 },
        keyPlayers: [
          { name: 'Haaland', pos: 'Delantero', status: 'fit', rating: 95, goals: 36 },
          { name: 'De Bruyne', pos: 'Mediocampo', status: 'doubt', rating: 92, goals: 12 },
          { name: 'Rodri', pos: 'Mediocampo', status: 'fit', rating: 91, goals: 6 },
          { name: 'Ederson', pos: 'Portero', status: 'fit', rating: 89, goals: 0 },
        ],
        trophies: [
          { name: 'Champions League', icon: '🏆', count: 1 },
          { name: 'Premier League', icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', count: 10 },
          { name: 'FA Cup', icon: '🏅', count: 8 },
          { name: 'Mundial de Clubes', icon: '🌍', count: 1 },
          { name: 'Supercopa de Europa', icon: '⭐', count: 1 },
        ],
        milestones: [
          { year: 2012, event: 'Primera Premier League — gol de Agüero en el 94\'' },
          { year: 2019, event: '4 títulos en una temporada con Guardiola' },
          { year: 2023, event: 'Triplete histórico — Champions, Premier, FA Cup' },
          { year: 2024, event: '4ª Premier consecutiva — récord histórico' },
        ],
        goatDimensions: { titulos: 78, dominio: 93, historia: 72, talento: 96, consistencia: 94, impacto: 88 }
      },
      {
        id: 'liverpool', name: 'Liverpool FC', emoji: '🔴', country: 'Inglaterra', league: 'Premier League',
        color: '#C8102E', colorAlt: '#F6EB61',
        founded: 1892, stadium: 'Anfield', capacity: 61000,
        form: ['W','D','W','L','W'],
        currentStats: { golesXP: 2.2, concedidosXP: 1.0, posesion: 56, xG: 2.0, presion: 76, duelos: 70 },
        allTimeStats: { goles: 5600, partidos: 4600, ligas: 20, champions: 6, copas: 8, mundialClubes: 1 },
        keyPlayers: [
          { name: 'Salah', pos: 'Extremo', status: 'fit', rating: 92, goals: 28 },
          { name: 'Núñez', pos: 'Delantero', status: 'fit', rating: 87, goals: 22 },
          { name: 'Mac Allister', pos: 'Mediocampo', status: 'fit', rating: 86, goals: 9 },
          { name: 'Alisson', pos: 'Portero', status: 'fit', rating: 91, goals: 0 },
        ],
        trophies: [
          { name: 'Champions League', icon: '🏆', count: 6 },
          { name: 'Premier League', icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', count: 20 },
          { name: 'FA Cup', icon: '🏅', count: 8 },
          { name: 'Mundial de Clubes', icon: '🌍', count: 1 },
          { name: 'Supercopa de Europa', icon: '⭐', count: 4 },
        ],
        milestones: [
          { year: 1977, event: 'Primera Copa de Europa' },
          { year: 2005, event: 'Remontada épica en Estambul vs Milan (3-3, penales)' },
          { year: 2019, event: 'Remontada vs Barcelona (4-0) y 6ª Champions' },
          { year: 2020, event: 'Premier League tras 30 años de espera' },
        ],
        goatDimensions: { titulos: 84, dominio: 82, historia: 90, talento: 88, consistencia: 80, impacto: 91 }
      },
      {
        id: 'psg', name: 'Paris Saint-Germain', emoji: '🔷', country: 'Francia', league: 'Ligue 1',
        color: '#004170', colorAlt: '#DA291C',
        founded: 1970, stadium: 'Parc des Princes', capacity: 48000,
        form: ['W','W','L','W','W'],
        currentStats: { golesXP: 2.3, concedidosXP: 0.9, posesion: 60, xG: 2.1, presion: 69, duelos: 66 },
        allTimeStats: { goles: 3800, partidos: 3200, ligas: 12, champions: 0, copas: 15, mundialClubes: 0 },
        keyPlayers: [
          { name: 'Dembélé', pos: 'Extremo', status: 'fit', rating: 89, goals: 20 },
          { name: 'Barcola', pos: 'Extremo', status: 'fit', rating: 85, goals: 16 },
          { name: 'Vitinha', pos: 'Mediocampo', status: 'fit', rating: 84, goals: 7 },
          { name: 'Donnarumma', pos: 'Portero', status: 'fit', rating: 88, goals: 0 },
        ],
        trophies: [
          { name: 'Champions League', icon: '🏆', count: 0 },
          { name: 'Ligue 1', icon: '🇫🇷', count: 12 },
          { name: 'Copa de Francia', icon: '🏅', count: 15 },
          { name: 'Supercopa Francia', icon: '⭐', count: 11 },
        ],
        milestones: [
          { year: 2011, event: 'Adquisición por QSI — inicio era galáctica' },
          { year: 2013, event: 'Primera Ligue 1 de la era moderna' },
          { year: 2020, event: 'Primera final de Champions vs Bayern Múnich' },
          { year: 2024, event: 'Nueva era post-Mbappé con Dembélé' },
        ],
        goatDimensions: { titulos: 62, dominio: 78, historia: 58, talento: 85, consistencia: 74, impacto: 72 }
      },
      {
        id: 'bayern', name: 'Bayern Múnich', emoji: '🔴', country: 'Alemania', league: 'Bundesliga',
        color: '#DC052D', colorAlt: '#0066B2',
        founded: 1900, stadium: 'Allianz Arena', capacity: 75000,
        form: ['W','W','W','W','D'],
        currentStats: { golesXP: 2.5, concedidosXP: 0.9, posesion: 63, xG: 2.3, presion: 75, duelos: 70 },
        allTimeStats: { goles: 5400, partidos: 4400, ligas: 33, champions: 6, copas: 20, mundialClubes: 2 },
        keyPlayers: [
          { name: 'Kane', pos: 'Delantero', status: 'fit', rating: 92, goals: 34 },
          { name: 'Musiala', pos: 'Mediocampo', status: 'fit', rating: 89, goals: 15 },
          { name: 'Sané', pos: 'Extremo', status: 'doubt', rating: 86, goals: 12 },
          { name: 'Neuer', pos: 'Portero', status: 'fit', rating: 87, goals: 0 },
        ],
        trophies: [
          { name: 'Champions League', icon: '🏆', count: 6 },
          { name: 'Bundesliga', icon: '🇩🇪', count: 33 },
          { name: 'Copa Alemania', icon: '🏅', count: 20 },
          { name: 'Mundial de Clubes', icon: '🌍', count: 2 },
          { name: 'Supercopa de Europa', icon: '⭐', count: 2 },
        ],
        milestones: [
          { year: 1974, event: 'Primera Champions con Franz Beckenbauer' },
          { year: 2001, event: '4ª Champions League' },
          { year: 2013, event: '5ª Champions — el Wembley' },
          { year: 2020, event: '6ª Champions en Lisboa — Triplete COVID' },
        ],
        goatDimensions: { titulos: 90, dominio: 90, historia: 91, talento: 91, consistencia: 93, impacto: 89 }
      },
      {
        id: 'messi', name: 'Lionel Messi', emoji: '🔴', country: 'Argentina', league: 'MLS (Jugador)',
        color: '#F473B9', colorAlt: '#000000',
        founded: 1987, stadium: '—', capacity: 0,
        form: ['W','W','D','W','W'],
        currentStats: { goles: 830, asistencias: 360, partidos: 1060, balonesOro: 8, botasOro: 6, champions: 4 },
        allTimeStats: { goles: 830, partidos: 1060, mundial: 1, champions: 4, balonesOro: 8, titulos: 44 },
        keyPlayers: [],
        trophies: [
          { name: 'Mundial de la FIFA', icon: '🏆', count: 1 },
          { name: 'Balón de Oro', icon: '⭐', count: 8 },
          { name: 'Champions League', icon: '🇪🇺', count: 4 },
          { name: 'Copa América', icon: '🌎', count: 2 },
          { name: 'Ligas (España/Francia)', icon: '🏅', count: 12 },
        ],
        milestones: [
          { year: 2004, event: 'Debut oficial con el FC Barcelona' },
          { year: 2009, event: 'Primer Balón de Oro y Sextete con Barcelona' },
          { year: 2015, event: 'Cuarta Champions League con el tridente MSN' },
          { year: 2021, event: 'Fichaje por el PSG y primera Copa América con Argentina' },
          { year: 2022, event: 'Campeón del Mundo en Qatar 2022' },
          { year: 2024, event: 'Gana su segunda Copa América consecutiva' }
        ],
        goatDimensions: { titulos: 99, dominio: 97, historia: 99, talento: 99, consistencia: 98, impacto: 99 }
      },
      {
        id: 'ronaldo', name: 'Cristiano Ronaldo', emoji: '🟢', country: 'Portugal', league: 'Saudi Pro League (Jugador)',
        color: '#FFE500', colorAlt: '#000000',
        founded: 1985, stadium: '—', capacity: 0,
        form: ['W','W','L','W','W'],
        currentStats: { goles: 890, asistencias: 250, partidos: 1220, balonesOro: 5, botasOro: 4, champions: 5 },
        allTimeStats: { goles: 890, partidos: 1220, mundial: 0, champions: 5, balonesOro: 5, titulos: 35 },
        keyPlayers: [],
        trophies: [
          { name: 'Eurocopa', icon: '🏆', count: 1 },
          { name: 'Balón de Oro', icon: '⭐', count: 5 },
          { name: 'Champions League', icon: '🇪🇺', count: 5 },
          { name: 'Mundial de Clubes', icon: '🌍', count: 4 },
          { name: 'Ligas (Ing/Esp/Ita)', icon: '🏅', count: 7 },
        ],
        milestones: [
          { year: 2003, event: 'Fichaje por el Manchester United de Alex Ferguson' },
          { year: 2008, event: 'Primera Champions League y primer Balón de Oro' },
          { year: 2009, event: 'Fichaje histórico por el Real Madrid' },
          { year: 2018, event: 'Quinta Champions League y fichaje por la Juventus' },
          { year: 2016, event: 'Campeón de la Eurocopa con Portugal' },
          { year: 2023, event: 'Fichaje por Al-Nassr e inicio de la era saudí' }
        ],
        goatDimensions: { titulos: 94, dominio: 96, historia: 98, talento: 95, consistencia: 99, impacto: 99 }
      },
      {
        id: 'atletico_nacional', name: 'Atlético Nacional', emoji: '🟢', country: 'Colombia', league: 'Liga BetPlay',
        color: '#008542', colorAlt: '#FFFFFF',
        founded: 1947, stadium: 'Atanasio Girardot', capacity: 40000,
        form: ['W','W','D','W','L'],
        currentStats: { golesXP: 1.8, concedidosXP: 0.9, posesion: 54, xG: 1.6, presion: 68, duelos: 60 },
        allTimeStats: { goles: 3800, partidos: 2900, ligas: 17, champions: 2, copas: 6, mundialClubes: 0 },
        keyPlayers: [
          { name: 'Edwin Cardona', pos: 'Mediocampo', status: 'fit', rating: 83, goals: 12 },
          { name: 'David Ospina', pos: 'Portero', status: 'fit', rating: 84, goals: 0 },
          { name: 'Felipe Aguirre', pos: 'Defensa', status: 'fit', rating: 80, goals: 3 },
          { name: 'Alfredo Morelos', pos: 'Delantero', status: 'fit', rating: 82, goals: 14 }
        ],
        trophies: [
          { name: 'Copa Libertadores', icon: '🏆', count: 2 },
          { name: 'Ligas Nacionales', icon: '🇨🇴', count: 17 },
          { name: 'Copa Colombia', icon: '🏅', count: 6 },
          { name: 'Copa Interamericana', icon: '🌍', count: 2 },
          { name: 'Recopa Sudamericana', icon: '⭐', count: 1 }
        ],
        milestones: [
          { year: 1989, event: 'Primer club colombiano campeón de Copa Libertadores' },
          { year: 2016, event: 'Campeón de la Copa Libertadores y finalista de la Copa Sudamericana' },
          { year: 2017, event: 'Récord absoluto de puntos en torneos cortos del FPC' }
        ],
        goatDimensions: { titulos: 82, dominio: 85, historia: 88, talento: 78, consistencia: 82, impacto: 80 }
      },
      {
        id: 'atletico_junior', name: 'Atlético Junior', emoji: '🔴', country: 'Colombia', league: 'Liga BetPlay',
        color: '#C60000', colorAlt: '#000055',
        founded: 1924, stadium: 'Metropolitano', capacity: 46000,
        form: ['W','D','L','W','W'],
        currentStats: { golesXP: 1.6, concedidosXP: 1.1, posesion: 52, xG: 1.4, presion: 65, duelos: 58 },
        allTimeStats: { goles: 3400, partidos: 2700, ligas: 10, champions: 0, copas: 2, mundialClubes: 0 },
        keyPlayers: [
          { name: 'Carlos Bacca', pos: 'Delantero', status: 'fit', rating: 85, goals: 18 },
          { name: 'Yimmi Chará', pos: 'Delantero', status: 'fit', rating: 82, goals: 10 },
          { name: 'Víctor Cantillo', pos: 'Mediocampo', status: 'fit', rating: 81, goals: 4 },
          { name: 'Santiago Mele', pos: 'Portero', status: 'fit', rating: 84, goals: 0 }
        ],
        trophies: [
          { name: 'Ligas Nacionales', icon: '🇨🇴', count: 10 },
          { name: 'Copa Colombia', icon: '🏅', count: 2 },
          { name: 'Superliga Colombia', icon: '⭐', count: 2 },
          { name: 'Copa Sudamericana (Subcampeón)', icon: '🥈', count: 1 }
        ],
        milestones: [
          { year: 1977, event: 'Primer título profesional con Juan Ramón Verón' },
          { year: 1993, event: 'Campeón histórico con el "Pibe" Valderrama y Mackenzie' },
          { year: 2018, event: 'Título de Liga y finalista de la Copa Sudamericana' }
        ],
        goatDimensions: { titulos: 70, dominio: 72, historia: 75, talento: 76, consistencia: 70, impacto: 68 }
      },
      {
        id: 'millonarios', name: 'Millonarios FC', emoji: '🔵', country: 'Colombia', league: 'Liga BetPlay',
        color: '#004A9F', colorAlt: '#FFFFFF',
        founded: 1946, stadium: 'El Campín', capacity: 36000,
        form: ['W','L','W','W','D'],
        currentStats: { golesXP: 1.7, concedidosXP: 1.0, posesion: 53, xG: 1.5, presion: 67, duelos: 59 },
        allTimeStats: { goles: 3700, partidos: 2850, ligas: 16, champions: 0, copas: 3, mundialClubes: 0 },
        keyPlayers: [
          { name: 'Radamel Falcao', pos: 'Delantero', status: 'fit', rating: 84, goals: 8 },
          { name: 'David M. Silva', pos: 'Mediocampo', status: 'fit', rating: 81, goals: 5 },
          { name: 'Álvaro Montero', pos: 'Portero', status: 'fit', rating: 83, goals: 0 },
          { name: 'Leonardo Castro', pos: 'Delantero', status: 'fit', rating: 82, goals: 12 }
        ],
        trophies: [
          { name: 'Ligas Nacionales', icon: '🇨🇴', count: 16 },
          { name: 'Copa Colombia', icon: '🏅', count: 3 },
          { name: 'Superliga Colombia', icon: '⭐', count: 2 },
          { name: 'Copa Merconorte', icon: '🌍', count: 1 }
        ],
        milestones: [
          { year: 1952, event: 'Época del "Ballet Azul" con Alfredo Di Stéfano' },
          { year: 2012, event: 'Título de Liga 14 tras 24 años de sequía' },
          { year: 2023, event: 'Campeón de Liga en la gran final vs Atlético Nacional' }
        ],
        goatDimensions: { titulos: 80, dominio: 82, historia: 86, talento: 77, consistencia: 78, impacto: 78 }
      },
      {
        id: 'america_de_cali', name: 'América de Cali', emoji: '🔴', country: 'Colombia', league: 'Liga BetPlay',
        color: '#D2122E', colorAlt: '#FFFFFF',
        founded: 1927, stadium: 'Pascual Guerrero', capacity: 38000,
        form: ['W','W','L','W','W'],
        currentStats: { golesXP: 1.7, concedidosXP: 0.9, posesion: 55, xG: 1.5, presion: 70, duelos: 61 },
        allTimeStats: { goles: 3650, partidos: 2800, ligas: 15, champions: 0, copas: 0, mundialClubes: 0 },
        keyPlayers: [
          { name: 'Adrián Ramos', pos: 'Delantero', status: 'fit', rating: 82, goals: 11 },
          { name: 'Duván Vergara', pos: 'Delantero', status: 'fit', rating: 83, goals: 9 },
          { name: 'Cristian Barrios', pos: 'Mediocampo', status: 'fit', rating: 81, goals: 7 },
          { name: 'Joel Graterol', pos: 'Portero', status: 'fit', rating: 82, goals: 0 }
        ],
        trophies: [
          { name: 'Ligas Nacionales', icon: '🇨🇴', count: 15 },
          { name: 'Copa Libertadores (Subcampeón)', icon: '🥈', count: 4 },
          { name: 'Copa Merconorte', icon: '🌍', count: 1 }
        ],
        milestones: [
          { year: 1979, event: 'Primer título profesional con Gabriel Ochoa Uribe' },
          { year: 1986, event: 'Pentacampeonato consecutivo de Liga' },
          { year: 2019, event: 'Retorno al campeonato tras superar el descenso' }
        ],
        goatDimensions: { titulos: 78, dominio: 80, historia: 84, talento: 76, consistencia: 74, impacto: 77 }
      },
    ],
    h2h: {
      'atletico_nacional_atletico_junior': {
        teamA_wins: 96, draws: 76, teamB_wins: 78,
        matches: [
          { date: 'Dic 2023', scoreA: 1, scoreB: 1, comp: 'Liga BetPlay (Final)', winner: 'draw' },
          { date: 'Nov 2023', scoreA: 3, scoreB: 1, comp: 'Liga BetPlay', winner: 'a' },
          { date: 'Jul 2023', scoreA: 0, scoreB: 2, comp: 'Liga BetPlay', winner: 'b' },
          { date: 'Abr 2023', scoreA: 1, scoreB: 1, comp: 'Liga BetPlay', winner: 'draw' },
        ]
      },
      'atletico_nacional_millonarios': {
        teamA_wins: 85, draws: 90, teamB_wins: 109,
        matches: [
          { date: 'Jun 2023', scoreA: 1, scoreB: 1, comp: 'Liga BetPlay (Final)', winner: 'draw' },
          { date: 'Nov 2023', scoreA: 0, scoreB: 1, comp: 'Liga BetPlay', winner: 'b' },
          { date: 'Ago 2023', scoreA: 2, scoreB: 0, comp: 'Liga BetPlay', winner: 'a' },
          { date: 'Mar 2023', scoreA: 0, scoreB: 0, comp: 'Liga BetPlay', winner: 'draw' },
        ]
      },
      'messi_ronaldo': {
        teamA_wins: 16, draws: 9, teamB_wins: 11,
        matches: [
          { date: 'Ene 2023', scoreA: 5, scoreB: 4, comp: 'Amistoso (PSG vs Riyadh XI)', winner: 'a' },
          { date: 'Dic 2020', scoreA: 0, scoreB: 3, comp: 'Champions League', winner: 'b' },
          { date: 'May 2018', scoreA: 2, scoreB: 2, comp: 'LaLiga', winner: 'draw' },
          { date: 'Dic 2017', scoreA: 3, scoreB: 0, comp: 'LaLiga', winner: 'a' },
          { date: 'Ago 2017', scoreA: 1, scoreB: 3, comp: 'Supercopa España', winner: 'b' },
        ]
      },
      'real_madrid_barcelona': {
        teamA_wins: 100, draws: 52, teamB_wins: 96,
        matches: [
          { date: 'Abr 2024', scoreA: 3, scoreB: 2, comp: 'LaLiga', winner: 'a' },
          { date: 'Mar 2024', scoreA: 2, scoreB: 3, comp: 'Copa del Rey', winner: 'b' },
          { date: 'Oct 2023', scoreA: 2, scoreB: 1, comp: 'LaLiga', winner: 'a' },
          { date: 'Abr 2023', scoreA: 0, scoreB: 0, comp: 'LaLiga', winner: 'draw' },
          { date: 'Mar 2023', scoreA: 0, scoreB: 0, comp: 'LaLiga', winner: 'draw' },
        ]
      },
      'real_madrid_manchester_city': {
        teamA_wins: 8, draws: 3, teamB_wins: 7,
        matches: [
          { date: 'May 2024', scoreA: 1, scoreB: 1, comp: 'Champions', winner: 'draw' },
          { date: 'Abr 2024', scoreA: 3, scoreB: 3, comp: 'Champions', winner: 'draw' },
          { date: 'May 2023', scoreA: 1, scoreB: 1, comp: 'Champions', winner: 'draw' },
          { date: 'Abr 2023', scoreA: 1, scoreB: 1, comp: 'Champions', winner: 'draw' },
          { date: 'May 2022', scoreA: 3, scoreB: 1, comp: 'Champions', winner: 'a' },
        ]
      },
      'barcelona_manchester_city': {
        teamA_wins: 5, draws: 2, teamB_wins: 6,
        matches: [
          { date: 'Oct 2023', scoreA: 3, scoreB: 5, comp: 'Champions', winner: 'b' },
          { date: 'Oct 2016', scoreA: 3, scoreB: 1, comp: 'Champions', winner: 'a' },
          { date: 'Mar 2014', scoreA: 2, scoreB: 2, comp: 'Champions', winner: 'draw' },
          { date: 'Nov 2013', scoreA: 2, scoreB: 0, comp: 'Champions', winner: 'a' },
        ]
      },
    }
  },

  // ==================== BÁSQUETBOL ====================
  basketball: {
    label: '🏀 Básquetbol',
    entityLabel: 'equipo/jugador',
    entities: [
      {
        id: 'lakers', name: 'LA Lakers', emoji: '💜', country: 'USA', league: 'NBA',
        color: '#552583', colorAlt: '#FDB927',
        founded: 1947, stadium: 'Crypto.com Arena', capacity: 19079,
        form: ['W','L','W','W','W'],
        currentStats: { puntosPP: 118.4, asistenPP: 26.2, rebotesPP: 44.1, stealsPP: 7.8, blocksPP: 5.2, eficiencia: 112 },
        allTimeStats: { titulos: 17, finales: 32, temporadas: 76, jugadoresHOF: 28 },
        keyPlayers: [
          { name: 'LeBron James', pos: 'Alero', status: 'fit', rating: 96, goals: 28.1 },
          { name: 'Anthony Davis', pos: 'Pívot', status: 'doubt', rating: 91, goals: 24.7 },
          { name: 'Austin Reaves', pos: 'Escolta', status: 'fit', rating: 83, goals: 17.2 },
        ],
        trophies: [
          { name: 'Campeonatos NBA', icon: '🏆', count: 17 },
          { name: 'Finales NBA', icon: '🥈', count: 32 },
          { name: 'Jugadores MVP', icon: '⭐', count: 12 },
        ],
        milestones: [
          { year: 1949, event: 'Primer campeonato de la franquicia' },
          { year: 1972, event: 'Récord de 33 victorias consecutivas' },
          { year: 2000, event: 'Dynasty Shaq-Kobe — Primero de 3 seguidos' },
          { year: 2020, event: 'Campeonato COVID con LeBron y AD' },
        ],
        goatDimensions: { titulos: 96, dominio: 88, historia: 98, talento: 93, consistencia: 87, impacto: 96 }
      },
      {
        id: 'bulls', name: 'Chicago Bulls', emoji: '🔴', country: 'USA', league: 'NBA',
        color: '#CE1141', colorAlt: '#000000',
        founded: 1966, stadium: 'United Center', capacity: 20917,
        form: ['L','W','L','W','L'],
        currentStats: { puntosPP: 108.2, asistenPP: 23.1, rebotesPP: 42.6, stealsPP: 6.9, blocksPP: 4.1, eficiencia: 102 },
        allTimeStats: { titulos: 6, finales: 6, temporadas: 58, jugadoresHOF: 8 },
        keyPlayers: [
          { name: 'DeMar DeRozan', pos: 'Alero', status: 'fit', rating: 82, goals: 21.3 },
          { name: 'Nikola Vučević', pos: 'Pívot', status: 'fit', rating: 81, goals: 18.6 },
          { name: 'Coby White', pos: 'Base', status: 'fit', rating: 79, goals: 19.1 },
        ],
        trophies: [
          { name: 'Campeonatos NBA', icon: '🏆', count: 6 },
          { name: 'Finales NBA', icon: '🥈', count: 6 },
          { name: 'Jugadores MVP', icon: '⭐', count: 7 },
        ],
        milestones: [
          { year: 1991, event: 'Primer campeonato con Michael Jordan' },
          { year: 1996, event: '72-10 — La mejor temporada de la historia NBA' },
          { year: 1998, event: '6º anillo con "El Último Baile"' },
        ],
        goatDimensions: { titulos: 72, dominio: 75, historia: 85, talento: 78, consistencia: 66, impacto: 89 }
      },
      {
        id: 'warriors', name: 'Golden State Warriors', emoji: '💙', country: 'USA', league: 'NBA',
        color: '#1D428A', colorAlt: '#FFC72C',
        founded: 1946, stadium: 'Chase Center', capacity: 18064,
        form: ['W','W','L','W','W'],
        currentStats: { puntosPP: 117.8, asistenPP: 29.3, rebotesPP: 45.1, stealsPP: 8.4, blocksPP: 5.6, eficiencia: 115 },
        allTimeStats: { titulos: 7, finales: 12, temporadas: 78, jugadoresHOF: 10 },
        keyPlayers: [
          { name: 'Stephen Curry', pos: 'Base', status: 'fit', rating: 96, goals: 26.4 },
          { name: 'Klay Thompson', pos: 'Escolta', status: 'fit', rating: 84, goals: 17.9 },
          { name: 'Draymond Green', pos: 'Alero', status: 'fit', rating: 83, goals: 9.8 },
        ],
        trophies: [
          { name: 'Campeonatos NBA', icon: '🏆', count: 7 },
          { name: 'Finales NBA', icon: '🥈', count: 12 },
          { name: 'Jugadores MVP', icon: '⭐', count: 5 },
        ],
        milestones: [
          { year: 1947, event: 'Primer campeonato de la franquicia' },
          { year: 2015, event: 'Primer anillo de la era Curry' },
          { year: 2016, event: 'Temporada récord 73-9' },
          { year: 2022, event: '4º anillo en 8 años — Dynasty moderna' },
        ],
        goatDimensions: { titulos: 75, dominio: 88, historia: 78, talento: 92, consistencia: 84, impacto: 87 }
      },
      {
        id: 'lebron', name: 'LeBron James', emoji: '👑', country: 'USA', league: 'NBA (Jugador)',
        color: '#552583', colorAlt: '#FDB927',
        founded: 1984, stadium: '—', capacity: 0,
        form: ['W','W','W','L','W'],
        currentStats: { puntosPP: 27.1, asistenPP: 7.4, rebotesPP: 7.1, stealsPP: 1.3, blocksPP: 0.8, eficiencia: 28.3 },
        allTimeStats: { titulos: 4, finales: 10, temporadas: 21, jugadoresHOF: 0 },
        keyPlayers: [],
        trophies: [
          { name: 'Campeonatos NBA', icon: '🏆', count: 4 },
          { name: 'MVPs NBA', icon: '⭐', count: 4 },
          { name: 'MVPs Finals', icon: '🥇', count: 4 },
          { name: 'All-Stars', icon: '🌟', count: 20 },
          { name: 'Máx. Anotador All-Time', icon: '📊', count: 1 },
        ],
        milestones: [
          { year: 2003, event: 'Draft #1 overall — "El Elegido" llega a Cleveland' },
          { year: 2012, event: 'Primer campeonato con Miami Heat' },
          { year: 2016, event: 'Remontada 3-1 con Cleveland vs Golden State' },
          { year: 2020, event: 'Campeonato con LA Lakers en la burbuja COVID' },
          { year: 2023, event: 'Supera a Kareem — Máximo anotador ALL-TIME NBA' },
        ],
        goatDimensions: { titulos: 84, dominio: 92, historia: 95, talento: 97, consistencia: 96, impacto: 98 }
      },
      {
        id: 'jordan', name: 'Michael Jordan', emoji: '🏀', country: 'USA', league: 'NBA (Jugador)',
        color: '#CE1141', colorAlt: '#000000',
        founded: 1963, stadium: '—', capacity: 0,
        form: ['W','W','W','W','W'],
        currentStats: { puntosPP: 30.1, asistenPP: 5.3, rebotesPP: 6.2, stealsPP: 2.3, blocksPP: 0.8, eficiencia: 27.9 },
        allTimeStats: { titulos: 6, finales: 6, temporadas: 15, jugadoresHOF: 0 },
        keyPlayers: [],
        trophies: [
          { name: 'Campeonatos NBA', icon: '🏆', count: 6 },
          { name: 'MVPs NBA', icon: '⭐', count: 5 },
          { name: 'MVPs Finals', icon: '🥇', count: 6 },
          { name: 'All-Stars', icon: '🌟', count: 14 },
          { name: 'Títulos anotador', icon: '📊', count: 10 },
        ],
        milestones: [
          { year: 1984, event: 'Draft #3 por Chicago Bulls' },
          { year: 1988, event: 'MVP de la Liga y Defensivo del Año mismo año' },
          { year: 1991, event: 'Primera de 6 rings — Inicia la dynasty' },
          { year: 1996, event: 'Temporada 72-10 — El año más dominante NBA' },
          { year: 1998, event: '"El último tiro" — 6º anillo vs Utah Jazz' },
        ],
        goatDimensions: { titulos: 97, dominio: 96, historia: 99, talento: 99, consistencia: 95, impacto: 99 }
      },
    ],
    h2h: {
      'lakers_bulls': {
        teamA_wins: 2, draws: 0, teamB_wins: 0,
        matches: [
          { date: 'Jun 1991', scoreA: 104, scoreB: 96, comp: 'Finals', winner: 'b' },
          { date: '—', scoreA: '—', scoreB: '—', comp: 'No se han enfrentado en Finals recientes', winner: 'draw' },
        ]
      },
      'lebron_jordan': {
        teamA_wins: 0, draws: 0, teamB_wins: 0,
        matches: [
          { date: '—', scoreA: '—', scoreB: '—', comp: 'Épocas distintas — Comparación histórica', winner: 'draw' },
        ]
      },
    }
  },

  // ==================== BÉISBOL ====================
  baseball: {
    label: '⚾ Béisbol',
    entityLabel: 'equipo',
    entities: [
      {
        id: 'yankees', name: 'NY Yankees', emoji: '⚾', country: 'USA', league: 'MLB - AL',
        color: '#003087', colorAlt: '#E4002C',
        founded: 1901, stadium: 'Yankee Stadium', capacity: 54251,
        form: ['W','W','L','W','W'],
        currentStats: { promedioBA: 0.268, eraEquipo: 3.42, homeRuns: 218, robadas: 78, strikeouts: 1340, obp: 0.341 },
        allTimeStats: { seriesMundiales: 27, banderinesAL: 40, temporadas: 124, jugadoresHOF: 27 },
        keyPlayers: [
          { name: 'Juan Soto', pos: 'Jardinero', status: 'fit', rating: 93, goals: 0.288 },
          { name: 'Aaron Judge', pos: 'Jardinero', status: 'fit', rating: 97, goals: 0.310 },
          { name: 'Gerrit Cole', pos: 'Pitcher', status: 'fit', rating: 91, goals: 2.89 },
        ],
        trophies: [
          { name: 'Series Mundiales', icon: '🏆', count: 27 },
          { name: 'Banderines AL', icon: '🚩', count: 40 },
          { name: 'Jugadores Hall of Fame', icon: '⭐', count: 27 },
        ],
        milestones: [
          { year: 1927, event: 'Los "Murderers\' Row" — Babe Ruth 60 HR' },
          { year: 1961, event: 'Roger Maris rompe récord de HR de Ruth (61)' },
          { year: 1998, event: 'Mejor temporada MLB — 114 victorias + WS' },
          { year: 2009, event: '27ª Serie Mundial con A-Rod y Sabathia' },
        ],
        goatDimensions: { titulos: 99, dominio: 92, historia: 99, talento: 90, consistencia: 90, impacto: 98 }
      },
      {
        id: 'red_sox', name: 'Boston Red Sox', emoji: '🔴', country: 'USA', league: 'MLB - AL',
        color: '#BD3039', colorAlt: '#0D2B56',
        founded: 1901, stadium: 'Fenway Park', capacity: 37755,
        form: ['L','W','W','W','L'],
        currentStats: { promedioBA: 0.261, eraEquipo: 3.88, homeRuns: 187, robadas: 92, strikeouts: 1410, obp: 0.328 },
        allTimeStats: { seriesMundiales: 9, banderinesAL: 14, temporadas: 124, jugadoresHOF: 18 },
        keyPlayers: [
          { name: 'Rafael Devers', pos: '3B', status: 'fit', rating: 88, goals: 0.278 },
          { name: 'Triston Casas', pos: '1B', status: 'doubt', rating: 82, goals: 0.251 },
          { name: 'Kutter Crawford', pos: 'Pitcher', status: 'fit', rating: 80, goals: 3.91 },
        ],
        trophies: [
          { name: 'Series Mundiales', icon: '🏆', count: 9 },
          { name: 'Banderines AL', icon: '🚩', count: 14 },
          { name: 'Jugadores Hall of Fame', icon: '⭐', count: 18 },
        ],
        milestones: [
          { year: 1918, event: 'Última WS antes de la "Maldición del Bambino"' },
          { year: 2004, event: 'Fin de la maldición — Remontada 3-0 vs Yankees' },
          { year: 2007, event: '7ª Serie Mundial' },
          { year: 2018, event: '9ª Serie Mundial con récord de victorias' },
        ],
        goatDimensions: { titulos: 78, dominio: 75, historia: 88, talento: 80, consistencia: 74, impacto: 82 }
      },
      {
        id: 'dodgers', name: 'LA Dodgers', emoji: '💙', country: 'USA', league: 'MLB - NL',
        color: '#005A9C', colorAlt: '#EF3E42',
        founded: 1883, stadium: 'Dodger Stadium', capacity: 56000,
        form: ['W','W','W','W','L'],
        currentStats: { promedioBA: 0.274, eraEquipo: 3.18, homeRuns: 231, robadas: 112, strikeouts: 1280, obp: 0.352 },
        allTimeStats: { seriesMundiales: 7, banderinesNL: 24, temporadas: 142, jugadoresHOF: 22 },
        keyPlayers: [
          { name: 'Shohei Ohtani', pos: 'DH/Pitcher', status: 'fit', rating: 99, goals: 0.318 },
          { name: 'Mookie Betts', pos: 'Jardinero', status: 'fit', rating: 92, goals: 0.289 },
          { name: 'Freddie Freeman', pos: '1B', status: 'fit', rating: 90, goals: 0.301 },
        ],
        trophies: [
          { name: 'Series Mundiales', icon: '🏆', count: 7 },
          { name: 'Banderines NL', icon: '🚩', count: 24 },
          { name: 'Jugadores Hall of Fame', icon: '⭐', count: 22 },
        ],
        milestones: [
          { year: 1955, event: 'Primera WS en Brooklyn' },
          { year: 1988, event: 'El jonrón de Kirk Gibson — WS épica' },
          { year: 2020, event: '7ª Serie Mundial con Betts y Turner' },
          { year: 2024, event: 'WS con el histórico Shohei Ohtani' },
        ],
        goatDimensions: { titulos: 80, dominio: 88, historia: 90, talento: 97, consistencia: 88, impacto: 90 }
      },
    ],
    h2h: {
      'yankees_red_sox': {
        teamA_wins: 1267, draws: 0, teamB_wins: 1068,
        matches: [
          { date: 'Sep 2024', scoreA: 7, scoreB: 3, comp: 'MLB Regular', winner: 'a' },
          { date: 'Ago 2024', scoreA: 4, scoreB: 6, comp: 'MLB Regular', winner: 'b' },
          { date: 'Jul 2024', scoreA: 9, scoreB: 2, comp: 'MLB Regular', winner: 'a' },
          { date: 'Jun 2024', scoreA: 3, scoreB: 5, comp: 'MLB Regular', winner: 'b' },
        ]
      }
    }
  },

  // ==================== TENIS ====================
  tennis: {
    label: '🎾 Tenis',
    entityLabel: 'jugador',
    entities: [
      {
        id: 'djokovic', name: 'Novak Djokovic', emoji: '🎾', country: 'Serbia', league: 'ATP',
        color: '#E63946', colorAlt: '#1D3557',
        founded: 1987, stadium: '—', capacity: 0,
        form: ['W','W','W','W','L'],
        currentStats: { ranking: 1, puntosMundo: 11245, victorias2024: 34, derrotas2024: 8, pctVictoria: 81, acesXP: 4.2 },
        allTimeStats: { grandSlams: 24, mastersTitle: 40, semanas1: 428, victorias: 1105, derrotas: 213 },
        keyPlayers: [],
        trophies: [
          { name: 'Grand Slams', icon: '🏆', count: 24 },
          { name: 'Masters Series', icon: '🥇', count: 40 },
          { name: 'Semanas #1 ATP', icon: '👑', count: 428 },
          { name: 'Copa Davis', icon: '🇷🇸', count: 1 },
          { name: 'Juegos Olímpicos', icon: '🏅', count: 1 },
        ],
        milestones: [
          { year: 2008, event: 'Primer Australian Open' },
          { year: 2012, event: 'Rompe récord de Federer en semanas como #1' },
          { year: 2016, event: 'Completa el Career Grand Slam (4 Slams en fila)' },
          { year: 2023, event: '23° y 24° Grand Slam — Supera récord de Nadal' },
          { year: 2024, event: 'Oro Olímpico en París — su único título pendiente' },
        ],
        goatDimensions: { titulos: 99, dominio: 98, historia: 97, talento: 96, consistencia: 99, impacto: 95 }
      },
      {
        id: 'nadal', name: 'Rafael Nadal', emoji: '🎾', country: 'España', league: 'ATP',
        color: '#FFA500', colorAlt: '#003087',
        founded: 1986, stadium: '—', capacity: 0,
        form: ['—','—','—','—','—'],
        currentStats: { ranking: 50, puntosMundo: 2920, victorias2024: 4, derrotas2024: 3, pctVictoria: 57, acesXP: 3.1 },
        allTimeStats: { grandSlams: 22, mastersTitle: 36, semanas1: 209, victorias: 1074, derrotas: 224 },
        keyPlayers: [],
        trophies: [
          { name: 'Grand Slams', icon: '🏆', count: 22 },
          { name: 'Masters Series', icon: '🥇', count: 36 },
          { name: 'Semanas #1 ATP', icon: '👑', count: 209 },
          { name: 'Roland Garros', icon: '🏅', count: 14 },
          { name: 'Copa Davis', icon: '🇪🇸', count: 5 },
        ],
        milestones: [
          { year: 2005, event: 'Primera de 14 victorias en Roland Garros' },
          { year: 2008, event: 'Wembley de Wimbledon — vence a Federer en 5 sets épicos' },
          { year: 2010, event: 'Career Grand Slam completo' },
          { year: 2022, event: '22° Grand Slam — Australian Open con lesión crónica' },
          { year: 2024, event: 'Retiro legendario de la competición activa' },
        ],
        goatDimensions: { titulos: 96, dominio: 94, historia: 96, talento: 97, consistencia: 93, impacto: 98 }
      },
      {
        id: 'federer', name: 'Roger Federer', emoji: '🎾', country: 'Suiza', league: 'ATP',
        color: '#DC143C', colorAlt: '#FFFFFF',
        founded: 1981, stadium: '—', capacity: 0,
        form: ['—','—','—','—','—'],
        currentStats: { ranking: 0, puntosMundo: 0, victorias2024: 0, derrotas2024: 0, pctVictoria: 0, acesXP: 0 },
        allTimeStats: { grandSlams: 20, mastersTitle: 28, semanas1: 310, victorias: 1251, derrotas: 275 },
        keyPlayers: [],
        trophies: [
          { name: 'Grand Slams', icon: '🏆', count: 20 },
          { name: 'Masters Series', icon: '🥇', count: 28 },
          { name: 'Semanas #1 ATP', icon: '👑', count: 310 },
          { name: 'Wimbledon', icon: '🏅', count: 8 },
          { name: 'ATP Finals', icon: '🎯', count: 6 },
        ],
        milestones: [
          { year: 2003, event: 'Primer Wimbledon — inicio de la era Federer' },
          { year: 2006, event: 'Mejor temporada: 3 Slams en un año' },
          { year: 2009, event: 'Roland Garros — Career Slam completo' },
          { year: 2018, event: '20° Grand Slam en Australian Open a los 36 años' },
          { year: 2022, event: 'Retiro en la Laver Cup con lágrimas y Nadal al lado' },
        ],
        goatDimensions: { titulos: 93, dominio: 91, historia: 97, talento: 99, consistencia: 90, impacto: 97 }
      },
      {
        id: 'alcaraz', name: 'Carlos Alcaraz', emoji: '🎾', country: 'España', league: 'ATP',
        color: '#FF6B35', colorAlt: '#1B1B2F',
        founded: 2003, stadium: '—', capacity: 0,
        form: ['W','W','L','W','W'],
        currentStats: { ranking: 3, puntosMundo: 8200, victorias2024: 48, derrotas2024: 11, pctVictoria: 81, acesXP: 6.4 },
        allTimeStats: { grandSlams: 4, mastersTitle: 14, semanas1: 46, victorias: 218, derrotas: 72 },
        keyPlayers: [],
        trophies: [
          { name: 'Grand Slams', icon: '🏆', count: 4 },
          { name: 'Masters Series', icon: '🥇', count: 14 },
          { name: 'Semanas #1 ATP', icon: '👑', count: 46 },
          { name: 'Roland Garros', icon: '🏅', count: 2 },
          { name: 'Wimbledon', icon: '🎯', count: 2 },
        ],
        milestones: [
          { year: 2022, event: 'US Open a los 19 años — más joven #1 de la historia' },
          { year: 2023, event: 'Roland Garros y Wimbledon — 2 Slams en un año' },
          { year: 2024, event: 'Defiende Roland Garros y Wimbledon' },
        ],
        goatDimensions: { titulos: 60, dominio: 78, historia: 55, talento: 99, consistencia: 80, impacto: 82 }
      },
    ],
    h2h: {
      'djokovic_nadal': {
        teamA_wins: 30, draws: 0, teamB_wins: 29,
        matches: [
          { date: 'Jun 2023', scoreA: '6-3 5-7 6-1', scoreB: '', comp: 'Roland Garros', winner: 'a' },
          { date: 'Jun 2022', scoreA: '', scoreB: '6-2 4-6 6-2 7-6', comp: 'Roland Garros', winner: 'b' },
          { date: 'Nov 2021', scoreA: '7-5 2-6 6-2 6-2', scoreB: '', comp: 'ATP Finals', winner: 'a' },
          { date: 'May 2021', scoreA: '', scoreB: '11-9 6-3 7-5', comp: 'Roland Garros', winner: 'b' },
          { date: 'Ene 2021', scoreA: '7-5 6-3 6-1', scoreB: '', comp: 'Australian Open', winner: 'a' },
        ]
      },
      'federer_nadal': {
        teamA_wins: 16, draws: 0, teamB_wins: 24,
        matches: [
          { date: 'Jul 2008', scoreA: '', scoreB: '6-4 6-4 6-7 6-7 9-7', comp: 'Wimbledon Final', winner: 'b' },
          { date: 'Ene 2017', scoreA: '6-4 3-6 6-1 3-6 6-3', scoreB: '', comp: 'Australian Open', winner: 'a' },
          { date: 'Jul 2006', scoreA: '6-0 7-6 6-7 6-3', scoreB: '', comp: 'Wimbledon Final', winner: 'a' },
          { date: 'Jun 2008', scoreA: '', scoreB: '6-1 6-3 6-0', comp: 'Roland Garros', winner: 'b' },
        ]
      },
    }
  }
};

// Mapeo de búsqueda rápida
function getAllEntities(sport) {
  return SPORTS_DATA[sport]?.entities || [];
}

function findLocalEntity(sport, id, name) {
  const entities = SPORTS_DATA[sport]?.entities || [];
  const cleanName = (name || '').toLowerCase().trim();
  if (!cleanName && !id) return null;
  
  // Normalize names: remove accents (diacritics), and common suffixes like "fc", "cf", "cd", "múnich" vs "münchen", etc.
  const normalize = (str) => {
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove accents
      .toLowerCase()
      .replace(/\bfc\b|\bcf\b|\bcd\b|\bsd\b/g, '') // remove common soccer suffixes
      .replace(/munich|munchen/g, 'mun') // normalize Munich/München/Múnich
      .replace(/nacional/g, 'nac') // normalize Nacional
      .replace(/atletico/g, 'atl') // normalize Atletico
      .replace(/junior/g, 'jun') // normalize Junior
      .trim();
  };

  const normName = normalize(cleanName);
  
  // Try exact ID match
  let found = entities.find(e => e.id === id);
  if (found) return found;

  // Try exact name match or normalized match
  found = entities.find(e => normalize(e.name) === normName);
  if (found) return found;

  // Try matching part of names (splits)
  // Let's check if the normalized names share any significant words
  const words = normName.split(/\s+/).filter(w => w.length > 2);
  if (words.length > 0) {
    found = entities.find(e => {
      const eNorm = normalize(e.name);
      return words.some(w => eNorm.includes(w));
    });
    if (found) return found;
  }

  // Fallback to simpler substring checks
  found = entities.find(e => {
    const eNorm = normalize(e.name);
    return eNorm.includes(normName) || normName.includes(eNorm);
  });
  
  return found || null;
}

function searchEntities(sport, query) {
  const entities = getAllEntities(sport);
  if (!query) return entities;
  const q = query.toLowerCase();
  return entities.filter(e =>
    e.name.toLowerCase().includes(q) ||
    e.country.toLowerCase().includes(q) ||
    e.league.toLowerCase().includes(q)
  );
}

function getH2H(sport, idA, idB, nameA = '', nameB = '') {
  const findLocalId = (id, name) => {
    const local = findLocalEntity(sport, id, name);
    return local ? local.id : id;
  };

  const localIdA = findLocalId(idA, nameA);
  const localIdB = findLocalId(idB, nameB);

  const key1 = `${localIdA}_${localIdB}`;
  const key2 = `${localIdB}_${localIdA}`;
  const h2h = SPORTS_DATA[sport]?.h2h;
  if (!h2h) return null;
  if (h2h[key1]) return { ...h2h[key1], reversed: false };
  if (h2h[key2]) {
    const d = h2h[key2];
    return { teamA_wins: d.teamB_wins, draws: d.draws, teamB_wins: d.teamA_wins, matches: d.matches.map(m => ({...m, winner: m.winner === 'a' ? 'b' : m.winner === 'b' ? 'a' : 'draw'})), reversed: true };
  }
  return null;
}
