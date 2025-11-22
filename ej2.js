const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function pregunta(prompt) {
  return new Promise(resolve => rl.question(prompt, ans => resolve(ans)));
}

function randomDigit() {
  return Math.floor(Math.random() * 9) + 1; // 1..9
}

function generarSecuencia() {
  const seq = [];
  for (let i = 0; i < 4; i++) seq.push(randomDigit());
  return seq;
}

function validarInput(input) {
  // espera 4 números separados por espacio o sin espacios (ej: 1234 o "1 2 3 4")
  const compact = input.replace(/\s+/g, '');
  if (!/^[1-9]{4}$/.test(compact)) return null;
  return compact.split('').map(d => Number(d));
}

function darPistas(secreto, intento) {
  const pistas = [];
  const usadoSecreto = Array(4).fill(false);
  const usadoIntento = Array(4).fill(false);

  // Primera pasada: posición correcta
  for (let i = 0; i < 4; i++) {
    if (intento[i] === secreto[i]) {
      pistas.push('🟩'); // correcto en posición correcta
      usadoSecreto[i] = true;
      usadoIntento[i] = true;
    }
  }
  // Segunda pasada: número correcto en posición incorrecta
  for (let i = 0; i < 4; i++) {
    if (usadoIntento[i]) continue;
    for (let j = 0; j < 4; j++) {
      if (usadoSecreto[j]) continue;
      if (intento[i] === secreto[j]) {
        pistas.push('🟨'); // correcto en otra posición
        usadoSecreto[j] = true;
        usadoIntento[i] = true;
        break;
      }
    }
  }
  // Los restantes son incorrectos
  const totalPistas = pistas.length;
  for (let k = totalPistas; k < 4; k++) pistas.push('⬛'); // no está en la secuencia

  // Orden lógico: mostrar primero 🟩 luego 🟨 luego ⬛
  pistas.sort((a,b) => (a === '🟩' ? -1 : (b === '🟩' ? 1 : (a === '🟨' ? -1 : 1))));
  return pistas.join(' ');
}

async function juego() {
  console.clear();
  console.log('=== ADIVINA LA SECUENCIA ===');
  const secreto = generarSecuencia();
  const maxIntentos = 10;
  let intentos = 0;
  const inicio = Date.now();

  while (intentos < maxIntentos) {
    intentos++;
    const entrada = await pregunta(`Intento ${intentos}/${maxIntentos}. Ingresa 4 dígitos (1-9), ej: 1234 o "1 2 3 4": `);
    const intento = validarInput(entrada);
    if (!intento) { console.log('Entrada inválida. Intenta de nuevo.'); intentos--; continue; }

    if (intento.join('') === secreto.join('')) {
      const tiempo = Math.floor((Date.now() - inicio) / 1000);
      console.log(`¡Felicidades! Adivinaste en ${intentos} intentos y ${tiempo} segundos 🎉`);
      rl.close();
      return;
    } else {
      const pistas = darPistas(secreto, intento);
      console.log(`Pistas: ${pistas}\n`);
    }
  }

  console.log(`Se acabaron los intentos. La secuencia era: ${secreto.join(' ')}`);
  rl.close();
}

juego().catch(err => { console.error(err); rl.close(); });
