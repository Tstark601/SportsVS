# ⚡ SportsVS — Análisis Deportivo con IA en Tiempo Real

> Compara equipos y deportistas de todo el mundo. Motor estadístico real-time con integración ESPN API y análisis generado por IA (Gemini). Sin límites de búsqueda. Solo datos. Solo ciencia.

---

## 🎯 ¿Qué es SportsVS?

**SportsVS** es una aplicación web de análisis deportivo que permite comparar dos equipos o deportistas en cualquiera de los cuatro grandes deportes, utilizando datos en vivo de la API de ESPN y un motor estadístico propio. Opcionalmente, puede integrar la API de Google Gemini para generar reportes analíticos con inteligencia artificial.

La plataforma está diseñada con dos modos de análisis claramente diferenciados:

| Modo | Descripción |
|------|-------------|
| ⚡ **Próximo Enfrentamiento** | Predicción del resultado del siguiente partido: forma actual, H2H, lesiones, ventaja local y probabilidades con nivel de confianza. |
| 🏆 **Historia — GOAT** | Veredicto histórico de legado: Score GOAT en 6 dimensiones, palmarés, estadísticas all-time, récords y momentos épicos. |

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
├── index.html      # Estructura y UI (455 líneas)
├── style.css       # Diseño premium con glassmorphism y animaciones
├── app.js          # Motor principal: búsqueda, análisis y renderizado
└── data.js         # Base de datos local de equipos y jugadores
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
