const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function pregunta(prompt) {
  return new Promise(resolve => rl.question(prompt, ans => resolve(ans)));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generarOperacion(nivel) {
  // niveles: 1 fácil, 2 medio, 3 difícil
  const opsByNivel = {
    1: ['+', '-'],
    2: ['+', '-', '*'],
    3: ['+', '-', '*', '/']

  };
  const ops = opsByNivel[nivel] || opsByNivel[1];
  const op = ops[randomInt(0, ops.length - 1)];
  let a, b;

  if (nivel === 1) { a = randomInt(1, 10); b = randomInt(1, 10); }

  else if (nivel === 2) { a = randomInt(5, 20); b = randomInt(1, 12); }

  else { a = randomInt(10, 50); b = randomInt(1, 25); }

  // Evitar división por cero y hacer divisiones exactas para simplicidad
  if (op === '/') {
    b = randomInt(1, 12);
    const product = a * b;
    // devolver una división donde el resultado sea entero: product / b = a
    return { a: product, b: b, op };
  }
  return { a, b, op };
}

function resolverOperacion({ a, b, op }) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return a / b;
  }
}

async function juego() {
  console.clear();
  console.log('=== EL DUELO DE MATEMÁTICAS ===');
  const nivelAns = await pregunta('Elige nivel: 1) Fácil  2) Medio  3) Difícil  \n> ');
  const nivel = [1,2,3].includes(Number(nivelAns)) ? Number(nivelAns) : 1;
  const preguntasPorJugador = 5;
  let puntajes = [0,0];
  let rachas = [0,0];

  for (let ronda = 0; ronda < preguntasPorJugador; ronda++) {
    for (let jugador = 0; jugador < 2; jugador++) {
      const op = generarOperacion(nivel);
      const respuestaCorrecta = resolverOperacion(op);
      const promptStr = `Jugador ${jugador+1} - Pregunta ${ronda+1}: ${op.a} ${op.op} ${op.b} = `;
      const resp = await pregunta(promptStr);
      const numResp = Number(resp);


      if (!Number.isFinite(numResp)) {
        console.log('Respuesta inválida. Se considera incorrecta.');
        rachas[jugador] = 0;


      } else if (Math.abs(numResp - respuestaCorrecta) < 1e-9) {
        // correcto
        let puntos = 10; // base
        rachas[jugador] += 1;


        if (rachas[jugador] >= 3) { puntos += 5; console.log('¡Racha de 3! +5 bonus'); }
        puntajes[jugador] += puntos;
        console.log(`Correcto. +${puntos} puntos. (Racha: ${rachas[jugador]})`);


      } else {
        console.log(`Incorrecto. La respuesta era ${respuestaCorrecta}.`);
        rachas[jugador] = 0;
      }
      console.log(`Puntos: Jugador1=${puntajes[0]} | Jugador2=${puntajes[1]}\n`);
    }
  }

  console.log('--- Resultado Final ---');
  console.log(`Jugador 1: ${puntajes[0]} pts`);
  console.log(`Jugador 2: ${puntajes[1]} pts`);

  if (puntajes[0] > puntajes[1]) console.log('Ganador: Jugador 1 🎉');

  else if (puntajes[1] > puntajes[0]) console.log('Ganador: Jugador 2 🎉');
  
  else console.log('Empate 🤝');

  rl.close();
}

juego().catch(err => { console.error(err); rl.close(); });
