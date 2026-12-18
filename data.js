/* ============================================================
   PARA SILVIA · Datos del calendario
   ------------------------------------------------------------
   Puedes editar aquí cualquier poema, frase o la carta final.
   Cada día tiene:
     - dia: número del 1 al 31
     - tipo: "poema" o "frase"
     - foto: ruta de la foto optimizada
     - texto: array con los versos o la frase
   El día 31 usa "carta" en lugar de "texto" y muestra una galería
   con todas las fotos del calendario en el orden de los días.
   Dentro de un párrafo puedes usar \n para forzar un salto de línea.
   Cada párrafo puede ser un texto normal o un objeto
   { texto: "...", destacado: true } para mostrarlo más grande.
   ============================================================ */

window.CALENDARIO = {
  anio: 2026,
  titulo: "Para Silvia",
  subtitulo: "31 días de poemas y frases para ti",
  musica: "assets/audio.mp3",

  dias: [
    {
      dia: 1,
      tipo: "poema",
      foto: "assets/fotos/foto1.jpg",
      texto: [
        "Si tuviera que elegir",
        "un lugar para quedarme,",
        "elegiría el hueco",
        "que dejas en la cama",
        "cuando te vas."
      ]
    },
    {
      dia: 2,
      tipo: "frase",
      foto: "assets/fotos/foto2.jpg",
      texto: [
        "No sé cómo se escribe el amor, pero tiene tu letra."
      ]
    },
    {
      dia: 3,
      tipo: "poema",
      foto: "assets/fotos/foto3.jpg",
      texto: [
        "Me gusta cuando ríes",
        "y el mundo se equivoca de lugar:",
        "de pronto todo pesa menos",
        "y la noche se hace corta."
      ]
    },
    {
      dia: 4,
      tipo: "frase",
      foto: "assets/fotos/foto4.jpg",
      texto: [
        "Hay días que se salvan solo con que me mires un segundo de más."
      ]
    },
    {
      dia: 5,
      tipo: "poema",
      foto: "assets/fotos/foto5.jpg",
      texto: [
        "Te quiero como se quieren",
        "las cosas que no se piden:",
        "sin contrato,",
        "sin testigos,",
        "con las manos abiertas."
      ]
    },
    {
      dia: 6,
      tipo: "frase",
      foto: "assets/fotos/foto6.jpg",
      texto: [
        "Si la nostalgia llamara a mi puerta, le diría que no estoy: estoy contigo."
      ]
    },
    {
      dia: 7,
      tipo: "poema",
      foto: "assets/fotos/foto7.jpg",
      texto: [
        "Tu nombre cabe en un suspiro,",
        "pero llena",
        "todo el silencio",
        "que hay entre mis ganas",
        "y tu boca."
      ]
    },
    {
      dia: 8,
      tipo: "frase",
      foto: "assets/fotos/foto8.jpg",
      texto: [
        "Me gusta quererte despacio, como quien aprende un idioma que solo se habla con la mirada."
      ]
    },
    {
      dia: 9,
      tipo: "poema",
      foto: "assets/fotos/foto9.jpg",
      texto: [
        "Hay una luz en tu forma de estar",
        "que no se apaga cuando cae la noche;",
        "por eso, incluso a oscuras,",
        "sé dónde encontrarte."
      ]
    },
    {
      dia: 10,
      tipo: "frase",
      foto: "assets/fotos/foto10.jpg",
      texto: [
        "No quiero un amor de domingo; quiero uno de martes por la tarde, de esos que también se quedan cuando no hay plan."
      ]
    },
    {
      dia: 11,
      tipo: "poema",
      foto: "assets/fotos/foto11.jpg",
      texto: [
        "Si el invierno se alarga,",
        "que se alargue contigo;",
        "que tu risa sea el fuego",
        "y tu abrazo el abrigo."
      ]
    },
    {
      dia: 12,
      tipo: "frase",
      foto: "assets/fotos/foto12.jpg",
      texto: [
        "Me enamoré de tu risa, pero me quedé por la forma en que me miras cuando crees que no te veo."
      ]
    },
    {
      dia: 13,
      tipo: "poema",
      foto: "assets/fotos/foto13.jpg",
      texto: [
        "Eres la pausa",
        "que necesitaba el ruido;",
        "la calma que no sabía",
        "que se podía abrazar."
      ]
    },
    {
      dia: 14,
      tipo: "frase",
      foto: "assets/fotos/foto14.jpg",
      texto: [
        "Contigo hasta los días grises tienen un poco de domingo."
      ]
    },
    {
      dia: 15,
      tipo: "poema",
      foto: "assets/fotos/foto15.jpg",
      texto: [
        "Me gusta pensar que el amor",
        "no es una gran hoguera,",
        "sino una vela",
        "que se enciende cada noche",
        "para que no te pierdas."
      ]
    },
    {
      dia: 16,
      tipo: "frase",
      foto: "assets/fotos/foto16.jpg",
      texto: [
        "Te quiero sin pedirte que seas menos, sin pedirte que seas más: solo que seas tú."
      ]
    },
    {
      dia: 17,
      tipo: "poema",
      foto: "assets/fotos/foto17.jpg",
      texto: [
        "Hay besos que se quedan",
        "en la boca,",
        "y otros que se quedan",
        "en la forma de mirar.",
        "Los tuyos hacen las dos cosas."
      ]
    },
    {
      dia: 18,
      tipo: "frase",
      foto: "assets/fotos/foto18.jpg",
      texto: [
        "Si me preguntaran qué es la suerte, diría tu nombre y no haría falta explicar nada más."
      ]
    },
    {
      dia: 19,
      tipo: "poema",
      foto: "assets/fotos/foto19.jpg",
      texto: [
        "Tienes una risa de lunes,",
        "y una voz de madrugada,",
        "y esa manía tuya",
        "de hacerme sentir",
        "que el mundo cabe en tu mano."
      ]
    },
    {
      dia: 20,
      tipo: "frase",
      foto: "assets/fotos/foto20.jpg",
      texto: [
        "El mejor plan sigue siendo el que empieza contigo y no tiene hora de vuelta."
      ]
    },
    {
      dia: 21,
      tipo: "poema",
      foto: "assets/fotos/foto21.jpg",
      texto: [
        "No necesito que el tiempo se detenga;",
        "solo que, cuando pase,",
        "me encuentre",
        "todavía mirándote."
      ]
    },
    {
      dia: 22,
      tipo: "frase",
      foto: "assets/fotos/foto22.jpg",
      texto: [
        "Hay personas que llegan para quedarse; tú llegaste para hacerlo todo más bonito."
      ]
    },
    {
      dia: 23,
      tipo: "poema",
      foto: "assets/fotos/foto23.jpg",
      texto: [
        "Te miro y se me olvida",
        "que existe el resto del mundo;",
        "luego me miras",
        "y se me olvida",
        "que existía."
      ]
    },
    {
      dia: 24,
      tipo: "frase",
      foto: "assets/fotos/foto24.jpg",
      texto: [
        "Me gusta cómo suena tu nombre cuando lo digo bajito, como si fuera un secreto que solo yo conozco."
      ]
    },
    {
      dia: 25,
      tipo: "poema",
      foto: "assets/fotos/foto25.jpg",
      texto: [
        "Que la vida nos encuentre",
        "siempre así:",
        "con las manos llenas de días",
        "y el corazón",
        "sin prisa por soltarte."
      ]
    },
    {
      dia: 26,
      tipo: "frase",
      foto: "assets/fotos/foto26.jpg",
      texto: [
        "No quiero ser tu media naranja; quiero ser el café de tus mañanas y la calma de tus noches."
      ]
    },
    {
      dia: 27,
      tipo: "poema",
      foto: "assets/fotos/foto27.jpg",
      texto: [
        "Tienes una forma de querer",
        "que no hace ruido,",
        "pero se queda",
        "en todos los rincones",
        "de mi vida."
      ]
    },
    {
      dia: 28,
      tipo: "frase",
      foto: "assets/fotos/foto28.jpg",
      texto: [
        "Si el amor fuera una casa, contigo tendría las luces encendidas todo el año."
      ]
    },
    {
      dia: 29,
      tipo: "poema",
      foto: "assets/fotos/foto29.jpg",
      texto: [
        "Eres mi sitio favorito",
        "incluso cuando no sé",
        "dónde quiero estar."
      ]
    },
    {
      dia: 30,
      tipo: "frase",
      foto: "assets/fotos/foto30.jpg",
      texto: [
        "Gracias por existir en mi vida, gorti. Hasta los días más normales se sienten un poco más nuestros."
      ]
    },
    {
      dia: 31,
      tipo: "carta",
      foto: "assets/fotos/foto31.jpg",
      galeriaTitulo: "Nuestros 31 días",
      carta: {
        titulo: "Para ti, en el último día del año",
        parrafos: [
          "Feliz año 2027 mi amor.\nEn primer lugar gracias por darme la oportunidad de amar de verdad, de amar con el corazón. No se en que momento paso tan rápido el tiempo, pero se que contigo es tiempo es oro, es vida.\nY seguramente me pregunte cual es mi propósito de año nuevo y yo diré formar la mejor familia del mundo con mi niña, con mi gorti, contigo. Por que si es lo único que quiero contigo cuidarte, mimarte, ayudarte, apoyarte, ser tu hombro para cuando estas mal, ser el hombre que te proteja con su misma vida, el padre de nuestros niños, tu futuro esposo el que dará todo por verte feliz y contenta. Se que a veces no tengo ganas de levantarme, de seguir, pero al encontrarte al aparecer me diste ese impulso que me falta para estar siempre luchando pase lo que pase seguir y seguir y seguir, tu eres mi motivación eres la mujer que inspira todo lo que hago, la que me da fuerzas, la que me apoya en mis locuras más grandes, y la me ama con su corazón al mismo nivel que yo a ella.",
          "Día 1 de enero de 2027 quiero recordar nuestros inicios esos primeros contactos que tuvimos, lo que nunca olvidaremos ninguno de los dos el \"Un valo?\" ese mensaje que nos hizo estar aquí y ser quienes somos. Desde entonces cada día fue una aventura alocada y única, como aquel martes ejem ejem que no vamos a mencionar jajaja ese día se quedará grabado en nuestros recuerdos de por vida, o cuando te caíste en la empresa que iba todos los días a escondidas a tu casa, los días en el pantano, las vacaciones con mi familia, los viajes en la caravana con la tuya, los viajes a salidas de comer con tus padres, esas citas creadas de repente, la Torre Pelli, la cita elegante con esa falda uff mejor no recuerdo que me pongo a ser golosinoso jajaja, o nuestras primeras navidades juntos en las que quiero hacerte ver otro tipo de navidades. Esas navidades que ves en mi casa esas en las que si importa tu opinión y mucho por que eres una más de la familia.",
          "También quiero recalcar los viajes en el coche en los cuales te canto y nunca dejaré de hacer, por que es lo que de verdad siento que mereces, ser la mujer más feliz del mundo, y se que eso pasará por que voy a dejarme el alma en conseguir casi todos tus sueños, desde el más tonto hasta el más ansiado, se que algunos no se pueden cumplir por que si se cumplen todos seriamos perfectos y no lo somos, bueno tu si eres mi dio-sho-taaaaaaaaaaaaa her-mo-sho-taaaaaaaa y si me dices que eres normal no lo eres y \".\" por que yo lo digo ea.",
          "Ahora si eso es todo lo que hemos pasado ya, ahora queda lo que nos deparé el futuro que no se lo que será, pero se que quiero pasarlo contigo luchando por nuestra casita, por nuestra vida, por casarnos en un futuro no muy lejano, por nuestros futuros hijos, nietos... que vengan, por cuidarnos el uno al otro, por respetarnos, por apoyarnos y sobre por amarnos. Este año 2027 quiero hacer lo más loco del mundo y es hacer la cucharita con marcos jajaja, es broma es broma, lo quiero es;",
          {
            texto: "VIVIR JUNTO A TI",
            destacado: true
          },
          "Cada día, cada sonrisa, cada mirada, cada discusión, cada enfado, cada antojo, cada charla, cada mirada, cada momento y cada recuerdo sea único. Por que estoy junto a ti la mujer de mi vida.",
          {
            texto: "GRACIAS POR SER TU, TE AMO MI NIÑA.",
            destacado: true
          }
        ],
        firma: "Firmado: Tu Pupitas."
      }
    }
  ]
};
