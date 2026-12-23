# Banco de ganchos GTA VI (español)
Regla de oro: **un gancho es una promesa**. Solo se usa si el vídeo la cumple y el dato está verificado (`canal-youtube/investigacion/gta-vi-base.md` o captura propia). Rellena los [corchetes] con hechos reales.
Puntuación: `python3 -m clipfactory.hookscore_es "gancho"` (heurística en español; ≥55 = VALE, ≥72 = FUERTE). `yt-script/hookscore.py` es solo para inglés: en español da notas engañosas (comprobado 18-nov-2026).
Patrón que más puntúa: **tú + qué pierdes + dato concreto + hueco de curiosidad**, en 6-14 palabras.

## Plantillas por formato (con nota de un ejemplo relleno)
### F2 Misión / truco
- 68 · "Te vas a perder [10 minutos] en esta misión si no sabes esto"
- 56 · "El error que te cuesta la primera misión de [Jason]"
- 58 · "Haz esto en [Vice City] antes de [las 10 de la noche] del juego"
- "Si te mueres siempre en [misión], mira dónde está la salida"
### F4 Detalle oculto
- 56 · "Tú pasaste por aquí [5] veces y no viste esto"
- "Para en [lugar] y mira [elemento]: no es lo que parece"
- "Casi nadie entra en [lugar], y dentro hay [cosa]"
### F3 Personaje
- 65 · "¿Sabías que [Jason] [dice/hace X verificado]? Fíjate"
- "[Lucia] tiene un detalle en [escena] que cambia lo que piensas de ella"
### F5 Vida real vs juego
- "Si vives en [Miami], este sitio de [Vice City] te va a sonar"  (39: añade qué pierde → "…y te va a dar miedo ir")
- "Este sitio existe de verdad. Te enseño la diferencia en [5] segundos"
### F6 Confirmado vs rumor
- 50 · "[3] cosas de GTA 6 que te han contado mal, y una es [X]"
- "Antes de creerte esto de GTA 6, mira la fuente"
### F8 Cuenta atrás / lanzamiento
- 58 · "¿A qué hora juegas GTA 6 mañana? Depende de tu país"
- "Si juegas GTA 6 [mañana], no hagas esto en la primera hora"

### F9 Frase de alguien (pista del dueño, 23-dic-2026)
- Modelo: "He ganado dos mundiales y me he sentido un fracasado." Se abre con la frase dicha tal cual, sin "¿Sabías que…?", y se cuenta después quién la dijo y por qué.
- Funciona por la contradicción (éxito + fracaso, rico + arruinado, famoso + solo). Titular de arranque con las 2 mitades: "2 MUNDIALES|Y FRACASADO".
- OBLIGATORIO: frase real y literal, con entrevista o medio y fecha en `fuentes`. Si no se encuentra el original, no se usa. Nada de frases recortadas que cambien el sentido.
- `hookscore_es` puntúa bajo este formato (33-38) porque la fórmula no lo conoce: no descartarlo solo por eso.

## Re-ganchos (cada 5-8 s)
"Pero eso no es lo raro." · "Y aquí viene lo que nadie cuenta." · "Fíjate en la esquina." · "Ahora mira esto otra vez." · "Lo segundo es peor." · "Espera al final, que cambia todo."

## Cierres en bucle (la última frase enlaza con la primera)
- Gancho: "¿A qué hora juegas GTA 6 mañana?" → cierre: "…así que la pregunta no es si juegas, es ¿a qué hora?"
- Gancho: "Tú pasaste por aquí 5 veces…" → cierre: "…y la próxima vez que pases por aquí, mira arriba."

## Prohibido en ganchos
Saludos ("hola chicos"), "no te lo vas a creer", "increíble/brutal", afirmar filtraciones como hechos, spoilers de historia en las 2 primeras semanas, violencia gráfica en los primeros 10 s.
