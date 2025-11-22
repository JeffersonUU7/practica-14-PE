const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function pregunta(prompt) {
  return new Promise(resolve => rl.question(prompt, ans => resolve(ans)));
}

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function esPrimo(n) {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

function generarSegunEstrategia(estrategia) {
  // Estrategias:
  // 1: aleatorio 1..9
  // 2: pares (2..20)
  // 3: primos (2..97)
  // 4: combinación (aleatorio entre par o primo)
  if (estrategia === 1) return randomInt(1, 9);
  if (estrategia === 2) { const r = randomInt(1,10); return r * 2; }
  if (estrategia === 3) {
    // generar primo aleatorio pequeño
    const primos = [];
    for (let i = 2; i < 100; i++) if (esPrimo(i)) primos.push(i);
    return primos[randomInt(0, primos.length - 1)];
  }
  // combinación
  return Math.random() < 0.5 ? generarSegunEstrategia(2) : generarSegunEstrategia(3);
}

async function partida(record) {
  console.clear();
  console.log('=== CARRERA DE NÚMEROS ===');
  const objetivoAns = await pregunta('Ingresa número objetivo (ej 50) o presiona ENTER para aleatorio (20-100): ');
  const objetivo = objetivoAns.trim() === '' ? randomInt(20, 100) : Math.max(5, Number(objetivoAns) || 20);
  console.log(`Objetivo: ${objetivo}`);

  console.log('Estrategias:\n1) Aleatorio\n2) Pares\n3) Primos\n4) Combinación');
  const estrAns = await pregunta('Elige estrategia (1-4): ');
  const estrategia = [1,2,3,4].includes(Number(estrAns)) ? Number(estrAns) : 1;

  let suma = 0;
  let rondas = 0;
  let rechazos = 0;
  const maxRechazos = 3;
  const historico = [];

  while (true) {
    rondas++;
    const numero = generarSegunEstrategia(estrategia);
    console.log(`Ronda ${rondas}: se generó ${numero}. Total actual: ${suma}`);
    const aceptar = (await pregunta('Aceptar este número? (s/n): ')).trim().toLowerCase();
    if (aceptar === 's' || aceptar === 'si') {
      historico.push(numero);
      suma += numero;
      console.log(`Aceptado. Nuevo total: ${suma}`);
      if (suma === objetivo) {
        console.log(`¡Llegaste exactamente al objetivo en ${rondas} rondas!`);
        if (record === null || rondas < record) {
          console.log('¡Nuevo récord! 🏆');
          record = rondas;
        } else console.log(`Récord actual: ${record} rondas`);
        break;
      } else if (suma > objetivo) {
        console.log('Te pasaste. Perdiste :(');
        break;
      }
    } else {
      rechazos++;
      console.log(`Rechazado (${rechazos}/${maxRechazos})`);
      if (rechazos >= maxRechazos) {
        console.log('Se agotaron los rechazos. Perdiste :(');
        break;
      }
    }
  }

  console.log('Historial de números aceptados:', historico.join(', '));
  return record;
}

async function main() {
  let record = null;
  while (true) {
    record = await partida(record);
    const again = (await pregunta('Jugar otra vez? (s/n): ')).trim().toLowerCase();
    if (again !== 's' && again !== 'si') break;
  }
  rl.close();
}

main().catch(err => { console.error(err); rl.close(); });
