// document.addEventListener('DOMContentLoaded', () => {
//   const confirmCheckbox = document.getElementById('confirmInstructions');
//   const startButton = document.getElementById('start-button'); // Cambiado a startButton para consistencia
//   const instruccionesDiv = document.getElementById('instruccionesDiv');
//   const gameContainer = document.querySelector('.container');
//   const playerNameInput = document.getElementById('playerNameInput');
//   const playerNameDisplay = document.getElementById('playerNameDisplay');
//   const highScoreDisplay = document.getElementById('highScoreDisplay');

//   // Restore high score from local storage
//   let highScore = localStorage.getItem('ahorcadoHighScore') || 0;
//   highScoreDisplay.textContent = highScore;

//   function checkStartConditions() {
//     const nameValid = playerNameInput.value.trim().length > 0;
//     startButton.disabled = !(confirmCheckbox.checked && nameValid);
//   }

//   confirmCheckbox.addEventListener('change', checkStartConditions);
//   playerNameInput.addEventListener('input', checkStartConditions);

//   startButton.addEventListener('click', () => {
//     const playerName = playerNameInput.value.trim();
//     if (!playerName) {
//       alert('Por favor ingresa tu nombre para comenzar.');
//       return;
//     }

//     instruccionesDiv.style.display = 'none';
//     gameContainer.classList.remove('hidden');
//     playerNameDisplay.textContent = playerName;

//     // Iniciar una nueva ronda después de 2 segundos.
//     // Esto es manejado por la función startNewRound ahora.
//     setTimeout(() => {
//       if (typeof startNewRound === 'function') {
//         startNewRound();
//       }
//     }, 2000); // Espera 2 segundos antes de iniciar la primera ronda
//   });

//   // JUEGO AHORCADO CON JQUERY
//   $(document).ready(function () {
//     let dictionary = { facil: [], normal: [], dificil: [] };
//     let currentWord = '';
//     let guessedLetters = [];
//     let wrongGuesses = 0;
//     const maxWrongGuesses = 7;
//     let wins = 0;
//     let losses = 0;
//     let level = 1; // Numérico para lógica interna
//     let round = 1;
//     const maxRounds = 15;
//     const roundsPerLevel = 5;
//     let score = 0;
//     let scoreThisRound = 0;

//     const hangmanImages = [
//       './img/ahorcado0.png',
//       './img/ahorcado1.png',
//       './img/ahorcado2.png',
//       './img/ahorcado3.png',
//       './img/ahorcado4.png',
//       './img/ahorcado5.png',
//       './img/ahorcado6.png',
//       './img/ahorcado7.png'
//     ];

//     const $loading = $('#loading');
//     const $error = $('#error');
//     const $levelSpan = $('#level');
//     const $roundSpan = $('#round');
//     const $winsSpan = $('#wins');
//     const $lossesSpan = $('#losses');
//     const $hangmanImg = $('#hangman-img');
//     const $wordToGuess = $('#word-to-guess');
//     const $keyboard = $('#keyboard');
//     const $newGameBtn = $('#new-game-btn');
//     const $clearStatsBtn = $('#clear-stats-btn');
//     const $exitBtn = $('#exit-btn');
//     const $timerSpan = $('#timer');

//     let timer;
//     let timeLeft = 60; // Temporizador de 1 minuto
//     let roundActive = false;
//     let currentDifficultyText = ''; // Para mostrar "Fácil", "Normal", "Difícil"

//     function loadDictionary() {
//       $loading.removeClass('hidden');
//       $error.addClass('hidden');
//       $.ajax({
//         url: 'http://localhost/ahorcado/ahorcado.php',
//         method: 'GET',
//         dataType: 'json',
//         success: function (data) {
//           if (data && data.facil && data.normal && data.dificil) {
//             dictionary = data;
//             $loading.addClass('hidden');
//             // initializeGame() se llama después de que el usuario presione "Comenzar Juego"
//             // Se moverá la lógica de empezar el juego a después del setTimeout
//           } else {
//             $loading.addClass('hidden');
//             $error.removeClass('hidden');
//             alert('El archivo del diccionario no tiene el formato correcto.');
//           }
//         },
//         error: function (xhr, status, error) {
//           $loading.addClass('hidden');
//           $error.removeClass('hidden');
//           console.error('AJAX Error:', status, error);
//           alert('No se pudo cargar el diccionario. Revisa la consola para más detalles.');
//         }
//       });
//     }

//     function initializeGame() {
//       wins = 0;
//       losses = 0;
//       level = 1;
//       round = 1;
//       score = 0;
//       scoreThisRound = 0;
//       updateGameInfo();
//       generateKeyboard();
//       // startNewRound se llama desde el setTimeout en el evento click del botón 'Comenzar Juego'
//     }

//     function guardarResumen(nombreJugador, ganadas, perdidas, puntos, tiempoRestante) {
//       const contenido =
//         `Jugador: ${nombreJugador}\n` +
//         `Juego terminado!\n` +
//         `Ganadas: ${ganadas}\n` +
//         `Perdidas: ${perdidas}\n` +
//         `Puntos totales: ${puntos}\n` +
//         `Tiempo restante: ${tiempoRestante}s\n`;

//       const datos = {
//         nombre: 'resumen_general.txt',
//         texto: contenido + "\n------------------\n",
//         accion: 'escribir'
//       };

//       fetch('http://localhost/ahorcado/EjercicioArchivosAJAX.php', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(datos)
//       })
//         .then(response => {
//           if (!response.ok) throw new Error(`HTTP ${response.status}`);
//           return response.text();
//         })
//         .then(textoRespuesta => {
//           console.log('Resumen guardado:', textoRespuesta);
//           alert('✅ Resumen guardado correctamente en el servidor.');
//         })
//         .catch(err => {
//           console.error('Error al guardar:', err);
//           alert('❌ No se pudo guardar el resumen: ' + err.message);
//         });
//     }

//     window.startNewRound = function () {
//       if (round > maxRounds) {
//         endGame();
//         return;
//       }

//       let wordList = [];
//       if (round <= roundsPerLevel) {
//         currentDifficultyText = 'Fácil';
//         level = 1;
//         wordList = dictionary.facil;
//       } else if (round <= roundsPerLevel * 2) {
//         currentDifficultyText = 'Normal';
//         level = 2;
//         wordList = dictionary.normal;
//       } else {
//         currentDifficultyText = 'Difícil';
//         level = 3;
//         wordList = dictionary.dificil;
//       }

//       if (!wordList || wordList.length === 0) {
//         alert(`No hay palabras para el nivel ${currentDifficultyText}.`);
//         endGame();
//         return;
//       }

//       currentWord = wordList[Math.floor(Math.random() * wordList.length)].toLowerCase();
//       guessedLetters = [];
//       wrongGuesses = 0;
//       scoreThisRound = 0;
//       $hangmanImg.attr('src', hangmanImages[0]);

//       resetKeyboard();
//       updateWordDisplay();
//       updateGameInfo();
//       startTimer();
//       console.log('Palabra a adivinar:', currentWord);
//     };

//     function endGame() {
//       clearInterval(timer);
//       const nombreJugador = playerNameDisplay.textContent;
//       alert(`¡Fin del juego, ${nombreJugador}! Tu puntuación final es: ${score}`);
//       guardarResumen(nombreJugador, wins, losses, score, timeLeft);
//       $('.key').prop('disabled', true);
//     }

//     function newGame() {
//       if (confirm('¿Deseas iniciar una nueva partida? Se perderá el progreso actual.')) {
//         clearInterval(timer); // Asegúrate de limpiar cualquier temporizador activo
//         initializeGame();
//         startNewRound(); // Inicia la primera ronda de la nueva partida
//       }
//     }

//     function clearStats() {
//       if (confirm('¿Deseas limpiar los contadores de partidas ganadas y perdidas?')) {
//         wins = 0;
//         losses = 0;
//         score = 0;
//         scoreThisRound = 0;
//         highScore = 0;
//         highScoreDisplay.textContent = highScore;
//         localStorage.removeItem('ahorcadoHighScore');
//         updateGameInfo();
//       }
//     }

//     function exitGame() {
//       if (confirm('¿Deseas salir del juego?')) {
//         window.close();
//       }
//     }

//     function generateKeyboard() {
//       $keyboard.empty();
//       const letters = 'abcdefghijklmnopqrstuvwxyz';
//       for (let i = 0; i < letters.length; i++) {
//         const letter = letters[i];
//         const $button = $('<button>')
//           .addClass('key')
//           .text(letter.toUpperCase())
//           .data('letter', letter)
//           .on('click', handleGuess);
//         $keyboard.append($button);
//       }
//     }

//     function resetKeyboard() {
//       $('.key').prop('disabled', false);
//     }

//     function updateWordDisplay() {
//       let display = '';
//       for (let i = 0; i < currentWord.length; i++) {
//         const letter = currentWord[i];
//         if (guessedLetters.includes(letter)) {
//           display += letter.toUpperCase() + ' ';
//         } else {
//           display += '_ ';
//         }
//       }
//       $wordToGuess.text(display.trim());
//     }

//     function checkWin() {
//       for (let i = 0; i < currentWord.length; i++) {
//         if (!guessedLetters.includes(currentWord[i])) return false;
//       }
//       return true;
//     }

//     function handleGuess(event, keyLetter = null) {
//       if (!roundActive) return;

//       const letter = keyLetter ? keyLetter.toLowerCase() : $(this).data('letter');
//       if (guessedLetters.includes(letter)) return;

//       guessedLetters.push(letter);

//       const $targetButton = $(`.key[data-letter="${letter}"]`);
//       if ($targetButton.length) {
//         $targetButton.prop('disabled', true);
//       }

//       if (currentWord.includes(letter)) {
//         scoreThisRound += 5;
//         updateWordDisplay();
//         if (checkWin()) {
//           roundActive = false;
//           clearInterval(timer);
//           handleRoundEnd(true);
//         }
//       } else {
//         wrongGuesses++;
//         $hangmanImg.attr('src', hangmanImages[wrongGuesses]);
//         if (wrongGuesses >= maxWrongGuesses) {
//           roundActive = false;
//           clearInterval(timer);
//           handleRoundEnd(false);
//         }
//       }
//     }

//     function handleRoundEnd(won) {
//       setTimeout(() => {
//         if (won) {
//           wins++;
//           let wordPoints = 0;
//           if (currentDifficultyText === 'Fácil') wordPoints = 50;
//           else if (currentDifficultyText === 'Normal') wordPoints = 100;
//           else if (currentDifficultyText === 'Difícil') wordPoints = 200;

//           let baseScore = scoreThisRound + wordPoints;

//           // Multiplicadores de tiempo
//           let multiplier = 1;
//           if (timeLeft > 45) multiplier = 2;
//           else if (timeLeft > 30) multiplier = 1.5;
//           else if (timeLeft > 15) multiplier = 1; // Para que si es entre 15 y 30 sea x1
//           else multiplier = 0.5; // Si es menos de 15 segundos

//           let roundScore = Math.round(baseScore * multiplier);
//           score += roundScore;

//           if (score > highScore) {
//             highScore = score;
//             localStorage.setItem('ahorcadoHighScore', highScore);
//           }
//           highScoreDisplay.textContent = highScore;

//           alert(`¡Felicidades! Adivinaste la palabra y ganaste ${roundScore} puntos.`);
//         } else {
//           losses++;
//           alert(`¡Perdiste! La palabra era "${currentWord.toUpperCase()}"`);
//         }

//         round++;
//         scoreThisRound = 0;
//         updateGameInfo();
//         startNewRound();
//       }, 100);
//     }

//     function updateGameInfo() {
//       $levelSpan.text(currentDifficultyText); // Muestra el texto de dificultad
//       $roundSpan.text(round);
//       $winsSpan.text(wins);
//       $lossesSpan.text(losses);
//     }

//     function startTimer() {
//       clearInterval(timer);
//       timeLeft = 60; // Establece el temporizador a 1 minuto
//       $timerSpan.text(formatTime(timeLeft));
//       roundActive = true;

//       timer = setInterval(() => {
//         timeLeft--;
//         $timerSpan.text(formatTime(timeLeft));

//         if (timeLeft <= 0) {
//           clearInterval(timer);
//           roundActive = false;
//           handleRoundEnd(false);
//         }
//       }, 1000);
//     }

//     function formatTime(seconds) {
//       const m = Math.floor(seconds / 60);
//       const s = seconds % 60;
//       return `${m}:${s < 10 ? '0' + s : s}`;
//     }

//     $newGameBtn.on('click', newGame);
//     $clearStatsBtn.on('click', clearStats);
//     $exitBtn.on('click', exitGame);

//     $(document).on('keydown', (e) => {
//       if (!roundActive) return;
//       const key = e.key.toLowerCase();
//       if (key.match(/^[a-zñ]$/)) { // Añadido soporte para 'ñ'
//         handleGuess(null, key);
//       }
//     });

//     // Carga el diccionario al cargar la página
//     loadDictionary();
//     // Inicializa el juego una vez que el diccionario se haya cargado (pero no inicia ronda hasta el click)
//     initializeGame();
//   });
// });


document.addEventListener('DOMContentLoaded', () => {
  const confirmCheckbox = document.getElementById('confirmInstructions');
  const startButton = document.getElementById('start-button'); // Cambiado a startButton para consistencia
  const instruccionesDiv = document.getElementById('instruccionesDiv');
  const gameContainer = document.querySelector('.container');
  const playerNameInput = document.getElementById('playerNameInput');
  const playerNameDisplay = document.getElementById('playerNameDisplay');
  const highScoreDisplay = document.getElementById('highScoreDisplay');

  // Restore high score from local storage
  let highScore = localStorage.getItem('ahorcadoHighScore') || 0;
  highScoreDisplay.textContent = highScore;

  function checkStartConditions() {
    const nameValid = playerNameInput.value.trim().length > 0;
    startButton.disabled = !(confirmCheckbox.checked && nameValid);
  }

  confirmCheckbox.addEventListener('change', checkStartConditions);
  playerNameInput.addEventListener('input', checkStartConditions);

  startButton.addEventListener('click', () => {
    const playerName = playerNameInput.value.trim();
    if (!playerName) {
      alert('Por favor ingresa tu nombre para comenzar.');
      return;
    }

    instruccionesDiv.style.display = 'none';
    gameContainer.classList.remove('hidden');
    playerNameDisplay.textContent = playerName;

    // Iniciar una nueva ronda después de 2 segundos.
    // Esto es manejado por la función startNewRound ahora.
    setTimeout(() => {
      if (typeof startNewRound === 'function') {
        startNewRound();
      }
    }, 2000); // Espera 2 segundos antes de iniciar la primera ronda
  });

  // JUEGO AHORCADO CON JQUERY
  $(document).ready(function () {
    let dictionary = { facil: [], normal: [], dificil: [] };
    let currentWord = '';
    let guessedLetters = [];
    let wrongGuesses = 0;
    const maxWrongGuesses = 7;
    let wins = 0;
    let losses = 0;
    let level = 1; // Numérico para lógica interna
    let round = 1;
    const maxRounds = 15;
    const roundsPerLevel = 5;
    let score = 0;
    let scoreThisRound = 0;

    const hangmanImages = [
      './img/ahorcado0.png',
      './img/ahorcado1.png',
      './img/ahorcado2.png',
      './img/ahorcado3.png',
      './img/ahorcado4.png',
      './img/ahorcado5.png',
      './img/ahorcado6.png',
      './img/ahorcado7.png'
    ];

    const $loading = $('#loading');
    const $error = $('#error');
    const $levelSpan = $('#level');
    const $roundSpan = $('#round');
    const $winsSpan = $('#wins');
    const $lossesSpan = $('#losses');
    const $hangmanImg = $('#hangman-img');
    const $wordToGuess = $('#word-to-guess');
    const $keyboard = $('#keyboard');
    const $newGameBtn = $('#new-game-btn');
    const $clearStatsBtn = $('#clear-stats-btn');
    const $exitBtn = $('#exit-btn');
    const $timerSpan = $('#timer');

    let timer;
    let timeLeft = 60; // Temporizador de 1 minuto
    let roundActive = false;
    let currentDifficultyText = ''; // Para mostrar "Fácil", "Normal", "Difícil"

    function loadDictionary() {
      $loading.removeClass('hidden');
      $error.addClass('hidden');
      $.ajax({
        url: 'http://localhost/ahorcado/ahorcado.php',
        method: 'GET',
        dataType: 'json',
        success: function (data) {
          if (data && data.facil && data.normal && data.dificil) {
            dictionary = data;
            $loading.addClass('hidden');
            // initializeGame() se llama después de que el usuario presione "Comenzar Juego"
            // Se moverá la lógica de empezar el juego a después del setTimeout
          } else {
            $loading.addClass('hidden');
            $error.removeClass('hidden');
            alert('El archivo del diccionario no tiene el formato correcto.');
          }
        },
        error: function (xhr, status, error) {
          $loading.addClass('hidden');
          $error.removeClass('hidden');
          console.error('AJAX Error:', status, error);
          alert('No se pudo cargar el diccionario. Revisa la consola para más detalles.');
        }
      });
    }

    function initializeGame() {
      wins = 0;
      losses = 0;
      level = 1;
      round = 1;
      score = 0;
      scoreThisRound = 0;
      updateGameInfo();
      generateKeyboard();
      // startNewRound se llama desde el setTimeout en el evento click del botón 'Comenzar Juego'
    }

    function guardarResumen(nombreJugador, puntos) {
      const contenido =
        `Jugador: ${nombreJugador}\n` +
        `Puntos totales: ${puntos}\n`;

      const datos = {
        nombre: 'resumen_general.txt',
        texto: contenido + "\n------------------\n",
        accion: 'escribir'
      };

      fetch('http://localhost/ahorcado/EjercicioArchivosAJAX.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(datos)
      })
        .then(response => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.text();
        })
        .then(textoRespuesta => {
          console.log('Resumen guardado:', textoRespuesta);
          alert('✅ Resumen guardado correctamente en el servidor.');
        })
        .catch(err => {
          console.error('Error al guardar:', err);
          alert('❌ No se pudo guardar el resumen: ' + err.message);
        });
    }

    window.startNewRound = function () {
      if (round > maxRounds) {
        endGame();
        return;
      }

      let wordList = [];
      if (round <= roundsPerLevel) {
        currentDifficultyText = 'Fácil';
        level = 1;
        wordList = dictionary.facil;
      } else if (round <= roundsPerLevel * 2) {
        currentDifficultyText = 'Normal';
        level = 2;
        wordList = dictionary.normal;
      } else {
        currentDifficultyText = 'Difícil';
        level = 3;
        wordList = dictionary.dificil;
      }

      if (!wordList || wordList.length === 0) {
        alert(`No hay palabras para el nivel ${currentDifficultyText}.`);
        endGame();
        return;
      }

      currentWord = wordList[Math.floor(Math.random() * wordList.length)].toLowerCase();
      guessedLetters = [];
      wrongGuesses = 0;
      scoreThisRound = 0;
      $hangmanImg.attr('src', hangmanImages[0]);

      resetKeyboard();
      updateWordDisplay();
      updateGameInfo();
      startTimer();
      console.log('Palabra a adivinar:', currentWord);
    };

    function endGame() {
      clearInterval(timer);
      const nombreJugador = playerNameDisplay.textContent;
      alert(`¡Fin del juego, ${nombreJugador}! Tu puntuación final es: ${score}`);
      guardarResumen(nombreJugador, score);  // Solo nombre y puntos
      $('.key').prop('disabled', true);
    }

    function newGame() {
      if (confirm('¿Deseas iniciar una nueva partida? Se perderá el progreso actual.')) {
        clearInterval(timer); // Asegúrate de limpiar cualquier temporizador activo
        initializeGame();
        startNewRound(); // Inicia la primera ronda de la nueva partida
      }
    }

    function clearStats() {
      if (confirm('¿Deseas limpiar los contadores de partidas ganadas y perdidas?')) {
        wins = 0;
        losses = 0;
        score = 0;
        scoreThisRound = 0;
        highScore = 0;
        highScoreDisplay.textContent = highScore;
        localStorage.removeItem('ahorcadoHighScore');
        updateGameInfo();
      }
    }

    function exitGame() {
      if (confirm('¿Deseas salir del juego?')) {
        window.close();
      }
    }

    function generateKeyboard() {
      $keyboard.empty();
      const letters = 'abcdefghijklmnopqrstuvwxyz';
      for (let i = 0; i < letters.length; i++) {
        const letter = letters[i];
        const $button = $('<button>')
          .addClass('key')
          .text(letter.toUpperCase())
          .data('letter', letter)
          .on('click', handleGuess);
        $keyboard.append($button);
      }
    }

    function resetKeyboard() {
      $('.key').prop('disabled', false);
    }

    function updateWordDisplay() {
      let display = '';
      for (let i = 0; i < currentWord.length; i++) {
        const letter = currentWord[i];
        if (guessedLetters.includes(letter)) {
          display += letter.toUpperCase() + ' ';
        } else {
          display += '_ ';
        }
      }
      $wordToGuess.text(display.trim());
    }

    function checkWin() {
      for (let i = 0; i < currentWord.length; i++) {
        if (!guessedLetters.includes(currentWord[i])) return false;
      }
      return true;
    }

    function handleGuess(event, keyLetter = null) {
      if (!roundActive) return;

      const letter = keyLetter ? keyLetter.toLowerCase() : $(this).data('letter');
      if (guessedLetters.includes(letter)) return;

      guessedLetters.push(letter);

      const $targetButton = $(`.key[data-letter="${letter}"]`);
      if ($targetButton.length) {
        $targetButton.prop('disabled', true);
      }

      if (currentWord.includes(letter)) {
        scoreThisRound += 5;
        updateWordDisplay();
        if (checkWin()) {
          roundActive = false;
          clearInterval(timer);
          handleRoundEnd(true);
        }
      } else {
        wrongGuesses++;
        $hangmanImg.attr('src', hangmanImages[wrongGuesses]);
        if (wrongGuesses >= maxWrongGuesses) {
          roundActive = false;
          clearInterval(timer);
          handleRoundEnd(false);
        }
      }
    }

    function handleRoundEnd(won) {
      setTimeout(() => {
        if (won) {
          wins++;
          let wordPoints = 0;
          if (currentDifficultyText === 'Fácil') wordPoints = 50;
          else if (currentDifficultyText === 'Normal') wordPoints = 100;
          else if (currentDifficultyText === 'Difícil') wordPoints = 200;

          let baseScore = scoreThisRound + wordPoints;

          // Multiplicadores de tiempo
          let multiplier = 1;
          if (timeLeft > 45) multiplier = 2;
          else if (timeLeft > 30) multiplier = 1.5;
          else if (timeLeft > 15) multiplier = 1; // Para que si es entre 15 y 30 sea x1
          else multiplier = 0.5; // Si es menos de 15 segundos

          let roundScore = Math.round(baseScore * multiplier);
          score += roundScore;

          if (score > highScore) {
            highScore = score;
            localStorage.setItem('ahorcadoHighScore', highScore);
          }
          highScoreDisplay.textContent = highScore;

          alert(`¡Felicidades! Adivinaste la palabra y ganaste ${roundScore} puntos.`);
        } else {
          losses++;
          alert(`¡Perdiste! La palabra era "${currentWord.toUpperCase()}"`);
        }

        round++;
        scoreThisRound = 0;
        updateGameInfo();
        startNewRound();
      }, 100);
    }

    function updateGameInfo() {
      $levelSpan.text(currentDifficultyText); // Muestra el texto de dificultad
      $roundSpan.text(round);
      $winsSpan.text(wins);
      $lossesSpan.text(losses);
    }

    function startTimer() {
      clearInterval(timer);
      timeLeft = 60; // Establece el temporizador a 1 minuto
      $timerSpan.text(formatTime(timeLeft));
      roundActive = true;

      timer = setInterval(() => {
        timeLeft--;
        $timerSpan.text(formatTime(timeLeft));

        if (timeLeft <= 0) {
          clearInterval(timer);
          roundActive = false;
          handleRoundEnd(false);
        }
      }, 1000);
    }

    function formatTime(seconds) {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}:${s < 10 ? '0' + s : s}`;
    }

    $newGameBtn.on('click', newGame);
    $clearStatsBtn.on('click', clearStats);
    $exitBtn.on('click', exitGame);

    $(document).on('keydown', (e) => {
      if (!roundActive) return;
      const key = e.key.toLowerCase();
      if (key.match(/^[a-zñ]$/)) { // Añadido soporte para 'ñ'
        handleGuess(null, key);
      }
    });

    // Carga el diccionario al cargar la página
    loadDictionary();
    // Inicializa el juego una vez que el diccionario se haya cargado (pero no inicia ronda hasta el click)
    initializeGame();
  });
});
