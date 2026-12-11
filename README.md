# ⚡ SportsVS — Análisis Deportivo con IA en Tiempo Real

> Compara equipos y deportistas de todo el mundo. Motor estadístico real-time con integración ESPN API y análisis generado por IA (Gemini). Sin límites de búsqueda. Solo datos. Solo ciencia.

---

## 🎯 ¿Qué es SportsVS?

**SportsVS** es una aplicación web de análisis deportivo que permite comparar dos equipos o deportistas en cualquiera de los cuatro grandes deportes, utilizando datos en vivo de la API de ESPN y un motor estadístico propio. Opcionalmente, puede integrar la API de Google Gemini para generar reportes analíticos con inteligencia artificial.

La plataforma está diseñada con **tres modos** de análisis claramente diferenciados:

| Modo | Descripción |
|------|-------------|
| ⚡ **Próximo Enfrentamiento** | Predicción del resultado del siguiente partido: forma actual, H2H, lesiones, ventaja local y probabilidades con nivel de confianza. |
| 🏆 **Historia — GOAT** | Veredicto histórico de legado: Score GOAT en 6 dimensiones, palmarés, estadísticas all-time, récords y momentos épicos. |
| 🎯 **Predictivo & Parley IA** | Motor estadístico propio (Poisson / Normal) sobre boxscores reales de ESPN: goles, tiros de esquina, tiros a puerta, tarjetas, paradas del portero, **Top Mercados** y **Parleys Recomendados** (Web + App Móvil Flutter). |

---

## 🚀 Demo rápida

1. Abre `index.html` en tu navegador (no requiere servidor).
2. Selecciona un modo: **Próximo Partido** o **Historia GOAT**.
3. Busca dos equipos o deportistas (búsqueda en tiempo real vía ESPN).
4. Pulsa **Analizar** y obtén el veredicto en segundos.
5. *(Opcional)* Configura tu API Key de Gemini en ⚙️ para reportes con IA.

---

## 🏗️ Arquitectura del Proyecto

```
VS DEPORTIVO/
├── index.html                  # Estructura y UI web (3 modos + Laboratorio Predictivo)
├── style.css                   # Diseño premium dark/esmeralda y responsive
├── app.js                      # Motor principal: búsqueda, modo Partido y modo GOAT
├── data.js                     # Base de datos local de equipos y jugadores (fallback)
├── predictor.js                # Motor predictivo desacoplado (ESPN boxscores + Poisson/Normal + Top Mercados)
├── predictor-ui.js             # Interfaz del Laboratorio Predictivo, Top Mercados y Mi Parley
├── vercel.json                 # Configuración de despliegue estático en Vercel
├── .gitignore                  # Reglas para mantener limpio el repositorio (web + Flutter)
└── mobile/
    └── sportsvs_predictor/     # 📱 App Móvil Flutter (Android) — módulo Predictivo & Parley
        ├── lib/
        │   ├── engine/         # Port 1:1 en Dart (math_engine, leagues, predictor_engine)
        │   ├── services/       # Cliente ESPN API (espn_service.dart)
        │   ├── screens/        # Cartelera, Análisis, Top Mercados y Mi Parley
        │   └── state/          # Persistencia local de Mi Parley (shared_preferences)
        ├── android/            # Proyecto Android listo para compilar APK
        └── README.md           # Guía paso a paso para generar el APK en Android Studio
```

### Flujo de datos

```
Usuario busca →  ESPN Search API (en vivo)
                    ↓ (fallback)
              Base de datos local (data.js)
                    ↓
         Motor de análisis estadístico (app.js)
                    ↓ (si hay Gemini API Key)
           Gemini API → Reporte narrativo con IA
                    ↓
            Renderizado de resultados
```

---

## 🌐 APIs y Fuentes de Datos

| Fuente | Uso | Autenticación |
|--------|-----|---------------|
| **ESPN Search API** | Búsqueda en tiempo real de equipos y jugadores | Sin API Key |
| **ESPN Site API** | Datos de plantilla, calendario y resultados | Sin API Key |
| **TheSportsDB** | Fallback para ligas no cubiertas por ESPN | Sin API Key (plan free) |
| **Google Gemini** | Generación de reportes analíticos narrativos | API Key del usuario |

> **Nota:** La app funciona completamente sin ninguna API Key. Gemini es opcional y únicamente mejora la calidad del reporte textual.

---

## ⚽ Deportes Soportados

| Deporte | Icono | Cobertura |
|---------|-------|-----------|
| Fútbol | ⚽ | Mundial — desde LaLiga hasta la Liga Boliviana |
| Básquetbol | 🏀 | NBA y ligas internacionales |
| Béisbol | ⚾ | MLB y ligas de la región |
| Tenis | 🎾 | ATP / WTA — jugadores individuales |

---

## 🧠 Motor de Análisis

### Modo Partido (⚡)
El análisis de predicción considera los siguientes factores:

- **Forma reciente**: últimos 5 partidos (W/D/L en tiempo real desde ESPN).
- **Historial H2H**: enfrentamientos directos previos entre ambos contendientes.
- **Estado del plantel**: jugadores clave, lesionados o en duda.
- **Ventaja de localía**: local, visitante o campo neutro.
- **Contexto del partido**: competición (liga, copa, final), importancia del encuentro.
- **Estadísticas clave**: xG, posesión, presión alta, duelos ganados, etc.
- **Score de confianza**: porcentaje de certeza del modelo.
- **Marcador esperado**: resultado más probable según el modelo estadístico.

### Modo Predictivo & Parley (🎯)
Motor 100% matemático propio sobre boxscores reales recientes de ESPN (sin cuotas de casas de apuestas):

- **Cartelera regulada por fechas**: muestra automáticamente **Hoy + próximos 3 días** (ocultando partidos pasados) y un selector para ver **Finalizados (últimos 3 días)** en los 4 deportes.
- **Boxscores reales**: analiza hasta los últimos 8 partidos combinando competición actual y liga doméstica (goles, córners, tiros a puerta, tarjetas propias/provocadas, faltas y paradas del portero).
- **Calibración de ligas**: ponderación prioritaria (`2.2x`) a partidos continentales, atenuación por brecha entre ligas (`Top-5` vs ligas menores), ajuste arbitral UEFA (`+15%`) y freno de volatilidad en *Under de tarjetas*.
- **Mercados evaluados**: 1X2, Doble Oportunidad, Goles O/U, BTTS, Tiros de Esquina, Tiros a Puerta, Tarjetas v2, Paradas del Portero (total e individual), Puntos/Hándicap NBA y Carreras MLB.
- **🔥 Top Mercados & Parleys Recomendados**: escanea los próximos partidos de la liga, ordena el Top 15 de mayor a menor % y arma 2 parleys sugeridos (**🛡️ Conservador** de 3 picks y **⚡ Balanceado** de 4 picks) con carga en 1 clic a **Mi Parley**.

### Modo GOAT (🏆)
La comparación histórica evalúa 6 dimensiones ponderadas:

| Dimensión | Descripción |
|-----------|-------------|
| 🏆 Títulos | Cantidad y calidad de trofeos ganados |
| 🎯 Dominio | Períodos de hegemonía absoluta |
| 📜 Historia | Antigüedad y trascendencia histórica |
| ⭐ Talento | Calidad técnica y habilidades individuales |
| 🔄 Consistencia | Rendimiento sostenido a lo largo del tiempo |
| 🌍 Impacto | Influencia cultural y global del equipo/jugador |

El resultado se visualiza en un **gráfico de radar** que compara ambos contendientes.

---

## ⚙️ Configuración de IA (Opcional)

Para activar los reportes narrativos con inteligencia artificial:

1. Obtén una API Key gratuita en [Google AI Studio](https://aistudio.google.com/).
2. En la aplicación, haz clic en el botón ⚙️ de la barra de navegación.
3. Pega tu API Key y guarda.
4. La clave se almacena **únicamente en tu navegador** (localStorage). Nunca sale de tu dispositivo.

Sin la API Key, la app sigue funcionando con el **Motor Estadístico Real-Time** que genera reportes basados en datos numéricos.

---

## 🎨 Diseño y UI

La interfaz fue diseñada con un enfoque **premium dark-mode**:

- **Tipografía**: [Outfit](https://fonts.google.com/specimen/Outfit) + [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (Google Fonts).
- **Estética**: Glassmorphism, gradientes vibrantes, orbes animados y efectos de resplandor.
- **Animaciones**: Micro-interacciones en hover, transiciones suaves y loading steps animados.
- **Colores**: Paleta azul-naranja como sistema de color primario para los dos modos.
- **Responsive**: Adaptado a escritorio y dispositivos móviles.

---

## 📋 Funcionalidades Principales

- [x] Búsqueda en tiempo real con autocompletado vía ESPN
- [x] Fallback a base de datos local si falla la conexión
- [x] Selector de deporte con cambio dinámico de contexto
- [x] Dos modos de análisis (Partido / GOAT) con UI diferenciada
- [x] Configuración de contexto del partido (competición, sede, importancia)
- [x] Gráfico de radar para dimensiones GOAT (Canvas API)
- [x] Forma actual de los últimos 5 partidos (datos reales)
- [x] Historial H2H con partidos recientes
- [x] Estado de jugadores clave (apto, dudoso, lesionado)
- [x] Vitrina de trofeos comparada
- [x] Reporte analítico con IA Gemini (opcional)
- [x] Copiar y compartir el reporte generado
- [x] Modo Predictivo & Parley con boxscores reales de ESPN (Poisson / Normal)
- [x] Cartelera con filtro de fechas (Hoy + próximos 3 días y Finalizados recientes)
- [x] Escáner de Top Mercados (mayor a menor %) y 2 Parleys Recomendados
- [x] Armador de Parley con probabilidad combinada, cuota justa y alertas de riesgo
- [x] App Móvil en Flutter (`mobile/sportsvs_predictor`) lista para generar APK en Android Studio
- [x] Configuración lista para despliegue estático en Vercel (`vercel.json`)
- [x] Gestión de API Key con modal de configuración

---

## 🗂️ Equipos y Jugadores Incluidos (Base Local)

### ⚽ Fútbol
Real Madrid · FC Barcelona · Manchester City · Liverpool · PSG · Bayern Múnich · Atlético Nacional · Atlético Junior · Millonarios · América de Cali · **Lionel Messi** · **Cristiano Ronaldo**

### 🏀 Básquetbol
LA Lakers · Chicago Bulls · Golden State Warriors · **LeBron James** · **Michael Jordan**

### ⚾ Béisbol
NY Yankees · Boston Red Sox · LA Dodgers

### 🎾 Tenis
**Novak Djokovic** · **Rafael Nadal** · **Roger Federer** · **Carlos Alcaraz**

> Además de los datos locales, la búsqueda en vivo de ESPN permite encontrar **cualquier equipo o deportista del mundo**.

---

## 🧩 Tecnologías Utilizadas

| Tecnología | Uso |
|-----------|-----|
| **HTML5** | Estructura semántica de la aplicación |
| **CSS3** | Estilos premium con variables, animaciones y glassmorphism |
| **JavaScript ES6+** | Lógica de la aplicación (async/await, fetch, canvas) |
| **ESPN Search API** | Búsqueda de equipos y jugadores en tiempo real |
| **TheSportsDB API** | Datos de eventos, plantillas y jugadores (fallback) |
| **Google Gemini API** | Generación de reportes analíticos con IA (opcional) |
| **Canvas API** | Gráfico de radar para el modo GOAT |
| **LocalStorage** | Persistencia de la API Key del usuario |
| **Google Fonts** | Tipografía: Outfit + JetBrains Mono |

---

## 🚦 Cómo Ejecutar

### Opción 1: Abrir directamente
```bash
# Simplemente abre el archivo en tu navegador
# (doble clic sobre index.html)
```

### Opción 2: Con servidor local (recomendado para evitar CORS en algunos navegadores)
```bash
# Con Python
python -m http.server 8080

# Con Node.js (npx)
npx serve .

# Luego abre: http://localhost:8080
```

### Opción 3: Despliegue en Vercel (Web)
1. Sube este repositorio a GitHub.
2. En [Vercel](https://vercel.com), elige **Add New Project → Import Git Repository**.
3. Mantén **Framework Preset: Other** y **Root Directory: `.`** y pulsa **Deploy**.

### Opción 4: App Móvil Android (Flutter)
Consulta [mobile/sportsvs_predictor/README.md](mobile/sportsvs_predictor/README.md) para abrir el proyecto en Android Studio y ejecutar `flutter build apk --release`.

---

## 📡 Notas Técnicas

- **Sin backend requerido**: toda la lógica corre en el navegador del cliente.
- **CORS**: las APIs de ESPN y TheSportsDB tienen CORS abierto para peticiones desde el navegador.
- **Detección de mocks**: el motor detecta y descarta datos falsos del sandbox de TheSportsDB (ej. equipo "Arsenal" como fallback genérico).
- **Normalización de nombres**: el motor de búsqueda local normaliza acentos, sufijos (FC, CF, CD) y variantes de nombre (Munich/München/Múnich) para mejorar la coincidencia.
- **Cache de resultados**: los resultados del dropdown se almacenan en caché para evitar problemas con caracteres especiales en JSON inline.

---

## 📄 Licencia

© 2026 SportsVS · Todos los derechos reservados.

Los datos en tiempo real son propiedad de ESPN y TheSportsDB. Este proyecto es de uso personal y educativo.

---

<div align="center">

**⚡ SportsVS** · *El futuro del análisis deportivo objetivo.*

⚽ Fútbol &nbsp;|&nbsp; 🏀 Básquetbol &nbsp;|&nbsp; ⚾ Béisbol &nbsp;|&nbsp; 🎾 Tenis

</div>
