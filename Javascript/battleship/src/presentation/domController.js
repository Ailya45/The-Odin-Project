export default class DomController {
  constructor(controller, rootElement) {
    this.controller = controller;
    this.root = rootElement;
    this.placementOrientation = "horizontal";
    this.pendingPassTarget = null;
    this.#buildLayout();
  }

  #buildLayout() {
    this.root.innerHTML = `
      <main class="game-container">
        <header class="game-header">
          <h1>Battleship</h1>
          <p class="status-message" data-status></p>
          <div class="controls">
            <label for="game-mode-select">Modo:</label>
            <select id="game-mode-select" data-mode-select>
              <option value="vs-computer">1 Jugador (vs IA)</option>
              <option value="two-players">2 Jugadores</option>
            </select>
            <button type="button" class="restart-btn" data-restart>Nueva partida</button>
            <button type="button" class="rotate-btn" data-rotate>
              Orientación: Horizontal
            </button>
            <button type="button" class="start-battle-btn" data-start-battle>
              Confirmar flota
            </button>
          </div>
        </header>

        <section class="boards-wrapper">
          <div class="pass-screen hidden" data-pass-screen>
            <h2 class="pass-screen__title" data-pass-title>Pasa el dispositivo</h2>
            <p class="pass-screen__text" data-pass-text>
              Oculta los tableros para que el siguiente jugador no vea la partida.
            </p>
            <button type="button" class="pass-screen__btn" data-pass-continue>
              Estoy listo, mostrar tableros
            </button>
          </div>

          <section class="boards">
            <div class="board-panel">
              <h2 data-own-title>Tu flota</h2>
              <div class="board" data-board="own"></div>
            </div>
            <div class="board-panel">
              <h2 data-enemy-title>Flota enemiga</h2>
              <div class="board" data-board="enemy"></div>
            </div>
          </section>
        </section>
      </main>
    `;

    this.statusEl = this.root.querySelector("[data-status]");
    this.modeSelectEl = this.root.querySelector("[data-mode-select]");
    this.restartBtn = this.root.querySelector("[data-restart]");
    this.rotateBtn = this.root.querySelector("[data-rotate]");
    this.startBattleBtn = this.root.querySelector("[data-start-battle]");
    this.passScreenEl = this.root.querySelector("[data-pass-screen]");
    this.passTitleEl = this.root.querySelector("[data-pass-title]");
    this.passTextEl = this.root.querySelector("[data-pass-text]");
    this.passContinueBtn = this.root.querySelector("[data-pass-continue]");
    this.ownTitleEl = this.root.querySelector("[data-own-title]");
    this.enemyTitleEl = this.root.querySelector("[data-enemy-title]");
    this.ownBoardEl = this.root.querySelector('[data-board="own"]');
    this.enemyBoardEl = this.root.querySelector('[data-board="enemy"]');

    this.modeSelectEl.value = this.controller.mode ?? "vs-computer";

    this.modeSelectEl.addEventListener("change", (event) => {
      const selectedMode = event.target.value;
      this.pendingPassTarget = null;
      this.togglePassScreen(false);
      this.controller.startNewGame({ mode: selectedMode });
      this.render(
        selectedMode === "two-players"
          ? "Modo 2 jugadores: Jugador 1, acomoda tu flota y confirma."
          : "Nueva partida iniciada. Acomoda tu flota y pulsa 'Iniciar batalla'.",
      );
    });

    this.restartBtn.addEventListener("click", () => {
      const currentMode = this.modeSelectEl.value;
      this.pendingPassTarget = null;
      this.togglePassScreen(false);
      this.controller.startNewGame({ mode: currentMode });
      this.render(
        currentMode === "two-players"
          ? "Nueva partida de 2 jugadores: Jugador 1, acomoda tu flota."
          : "Nueva partida iniciada. Acomoda tu flota y pulsa 'Iniciar batalla'.",
      );
    });

    this.passContinueBtn.addEventListener("click", () => {
      this.pendingPassTarget = null;
      this.togglePassScreen(false);
      if (this.controller.phase === "placement") {
        const label =
          this.controller.placementPlayer === "player2"
            ? "Jugador 2"
            : "Jugador 1";
        this.render(
          `${label}: arrastra tus barcos para acomodarlos y confirma tu flota.`,
        );
        return;
      }
      this.render(this.#getActiveTurnMessage());
    });

    this.rotateBtn.addEventListener("click", () => {
      this.placementOrientation =
        this.placementOrientation === "horizontal" ? "vertical" : "horizontal";
      this.rotateBtn.textContent =
        this.placementOrientation === "horizontal"
          ? "Orientación: Horizontal"
          : "Orientación: Vertical";
    });

    this.startBattleBtn.addEventListener("click", () => {
      if (this.controller.phase !== "placement") return;

      const wasTwoPlayersPlacement = this.controller.mode === "two-players";
      const prevPlacementPlayer = this.controller.placementPlayer;
      const result = this.controller.confirmPlacement();

      if (!result?.ok) {
        this.render("Coloca tu flota antes de confirmar.");
        return;
      }

      if (wasTwoPlayersPlacement && prevPlacementPlayer === "player1") {
        this.pendingPassTarget = "player2";
        this.render(
          "Flota del Jugador 1 confirmada. Pasa el dispositivo al Jugador 2.",
        );
        return;
      }

      if (wasTwoPlayersPlacement && prevPlacementPlayer === "player2") {
        this.pendingPassTarget = "player1";
        this.render(
          "Flotas listas. Pasa el dispositivo al Jugador 1 para iniciar la batalla.",
        );
        return;
      }

      this.pendingPassTarget = null;
      this.render("¡Batalla iniciada! Haz clic en el tablero enemigo.");
    });

    this.ownBoardEl.addEventListener("dragstart", (event) => {
      if (this.controller.phase !== "placement") {
        event.preventDefault();
        return;
      }

      const cell = event.target.closest(
        "[data-row][data-col][data-ship-index]",
      );
      if (!cell) {
        event.preventDefault();
        return;
      }

      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", cell.dataset.shipIndex);
    });

    this.ownBoardEl.addEventListener("dragover", (event) => {
      if (this.controller.phase !== "placement") return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";

      const cell = event.target.closest("[data-row][data-col]");
      this.#clearDragHighlights();
      if (cell) {
        cell.classList.add("cell--drag-over");
      }
    });

    this.ownBoardEl.addEventListener("dragleave", (event) => {
      if (!this.ownBoardEl.contains(event.relatedTarget)) {
        this.#clearDragHighlights();
      }
    });

    this.ownBoardEl.addEventListener("drop", (event) => {
      this.#clearDragHighlights();
      if (this.controller.phase !== "placement") return;
      event.preventDefault();

      const targetCell = event.target.closest("[data-row][data-col]");
      if (!targetCell) return;

      const shipIndex = Number(event.dataTransfer.getData("text/plain"));
      if (Number.isNaN(shipIndex)) return;

      const row = Number(targetCell.dataset.row);
      const col = Number(targetCell.dataset.col);

      const moved = this.controller.movePlayerShip(
        shipIndex,
        [row, col],
        this.placementOrientation,
      );

      if (moved) {
        const label =
          this.controller.mode === "two-players"
            ? this.controller.placementPlayer === "player2"
              ? "Jugador 2"
              : "Jugador 1"
            : "Tu";
        this.render(
          `Barco reubicado (${label}). Confirma la flota cuando estés listo.`,
        );
      } else {
        this.render(
          "No se puede colocar el barco ahí: revisa los límites o colisiones.",
        );
      }
    });

    this.enemyBoardEl.addEventListener("click", (event) => {
      if (this.controller.gameOver || this.controller.phase !== "battle") {
        return;
      }
      if (
        this.passScreenEl &&
        !this.passScreenEl.classList.contains("hidden")
      ) {
        return;
      }

      const cell = event.target.closest("[data-row][data-col]");
      if (!cell) return;

      const row = Number(cell.dataset.row);
      const col = Number(cell.dataset.col);

      const turnResult = this.controller.playTurns([row, col]);

      if (!turnResult || turnResult.valid === false) {
        return;
      }

      this.pendingPassTarget = turnResult.needsPassScreen
        ? turnResult.nextPlayer
        : null;

      const message = this.#formatTurnMessage(turnResult);
      this.render(message, turnResult);
    });
  }

  #clearDragHighlights() {
    this.root
      .querySelectorAll(".cell--drag-over")
      .forEach((cell) => cell.classList.remove("cell--drag-over"));
  }

  togglePassScreen(show, nextPlayer = "player2") {
    if (!this.passScreenEl) return;

    if (!show) {
      this.passScreenEl.classList.add("hidden");
      return;
    }

    const label = nextPlayer === "player1" ? "Jugador 1" : "Jugador 2";
    this.passTitleEl.textContent = `Pasa el dispositivo al ${label}`;
    this.passTextEl.textContent = `Siguiente turno/acción: ${label}. Pulsa el botón cuando tengas el dispositivo.`;
    this.passScreenEl.classList.remove("hidden");
  }

  #getActiveTurnMessage() {
    if (this.controller.mode === "two-players") {
      const label =
        this.controller.currentTurn === "player1" ? "Jugador 1" : "Jugador 2";
      return `Turno de ${label}: haz clic en el tablero enemigo.`;
    }
    return "Turno del jugador: haz clic en el tablero enemigo.";
  }

  #formatTurnMessage(result) {
    if (this.controller.mode === "two-players") {
      const attackerLabel =
        result.attacker === "player1" ? "Jugador 1" : "Jugador 2";
      const targetText = result.hit
        ? `¡Impacto de ${attackerLabel} en [${result.coords.join(", ")}]${result.sunk ? " (barco hundido)" : ""}!`
        : `${attackerLabel} falló en [${result.coords.join(", ")}].`;

      if (result.gameOver) {
        const winnerLabel =
          result.winner === "player1" ? "Jugador 1" : "Jugador 2";
        return `${targetText} ¡Ganó ${winnerLabel}!`;
      }

      return targetText;
    }

    if (result.gameOver) {
      return result.winner === "computer"
        ? "La computadora hundió toda tu flota."
        : "¡Ganaste! Hundiste toda la flota enemiga.";
    }

    const humanAttack = result.humanAttack ?? result;
    const computerAttack = result.computerAttack;

    const humanMsg = humanAttack.hit
      ? `Impacto en [${humanAttack.coords.join(", ")}].`
      : `Agua en [${humanAttack.coords.join(", ")}].`;

    const computerMsg = computerAttack
      ? computerAttack.hit
        ? `La computadora impactó en [${computerAttack.coords.join(", ")}].`
        : `La computadora falló en [${computerAttack.coords.join(", ")}].`
      : "";

    return `${humanMsg} ${computerMsg}`.trim();
  }

  render(customMessage = "", turnResult = {}) {
    const isTwoPlayers = this.controller.mode === "two-players";
    const isPlacement = this.controller.phase === "placement";
    const activePlayer = isPlacement
      ? this.controller.placementPlayer
      : this.controller.currentTurn;
    const isPlayer1Active = activePlayer !== "player2";

    const ownBoard =
      isTwoPlayers && !isPlayer1Active
        ? this.controller.computer.gameboard
        : this.controller.human.gameboard;

    const enemyBoard =
      isTwoPlayers && !isPlayer1Active
        ? this.controller.human.gameboard
        : this.controller.computer.gameboard;

    if (isTwoPlayers) {
      if (isPlacement) {
        this.ownTitleEl.textContent = isPlayer1Active
          ? "Flota del Jugador 1 (Colocar)"
          : "Flota del Jugador 2 (Colocar)";
        this.enemyTitleEl.textContent = isPlayer1Active
          ? "Tablero Jugador 2 (Oculto)"
          : "Tablero Jugador 1 (Oculto)";
      } else {
        this.ownTitleEl.textContent = isPlayer1Active
          ? "Flota del Jugador 1"
          : "Flota del Jugador 2";
        this.enemyTitleEl.textContent = isPlayer1Active
          ? "Flota del Jugador 2 (Atacar)"
          : "Flota del Jugador 1 (Atacar)";
      }
      this.startBattleBtn.textContent = isPlacement
        ? isPlayer1Active
          ? "Confirmar flota J1"
          : "Confirmar flota J2"
        : "Batalla en curso";
    } else {
      this.ownTitleEl.textContent = "Tu flota";
      this.enemyTitleEl.textContent = "Flota enemiga";
      this.startBattleBtn.textContent = "Iniciar batalla";
    }

    const shouldShowPassScreen =
      isTwoPlayers &&
      !this.controller.gameOver &&
      (Boolean(this.pendingPassTarget) || Boolean(turnResult?.needsPassScreen));

    const passTarget =
      this.pendingPassTarget ??
      turnResult?.nextPlayer ??
      this.controller.currentTurn;

    this.togglePassScreen(shouldShowPassScreen, passTarget);

    this.startBattleBtn.disabled = !isPlacement;
    this.rotateBtn.disabled = !isPlacement;

    this.#renderBoard(this.ownBoardEl, ownBoard, {
      revealShips: true,
      interactive: false,
      allowDrag: isPlacement,
    });

    this.#renderBoard(this.enemyBoardEl, enemyBoard, {
      revealShips: false,
      interactive:
        !isPlacement && !this.controller.gameOver && !shouldShowPassScreen,
      allowDrag: false,
    });

    if (customMessage) {
      this.statusEl.textContent = customMessage;
    } else if (this.controller.gameOver) {
      if (isTwoPlayers) {
        const winnerLabel =
          this.controller.winner === "player1" ? "Jugador 1" : "Jugador 2";
        this.statusEl.textContent = `¡Ganó ${winnerLabel}!`;
      } else {
        this.statusEl.textContent =
          this.controller.winner === "computer"
            ? "La computadora hundió toda tu flota."
            : "¡Ganaste! Hundiste toda la flota enemiga.";
      }
    } else if (isPlacement) {
      const label = isTwoPlayers
        ? isPlayer1Active
          ? "Jugador 1"
          : "Jugador 2"
        : "Tu";
      this.statusEl.textContent = `${label}: arrastra tus barcos para acomodarlos y confirma la flota.`;
    } else {
      this.statusEl.textContent = this.#getActiveTurnMessage();
    }
  }

  #renderBoard(
    container,
    gameboard,
    { revealShips, interactive, allowDrag = false },
  ) {
    container.innerHTML = "";

    for (let row = 0; row < gameboard.size; row += 1) {
      for (let col = 0; col < gameboard.size; col += 1) {
        const cellBtn = document.createElement("button");
        cellBtn.type = "button";
        cellBtn.className = "cell";
        cellBtn.dataset.row = String(row);
        cellBtn.dataset.col = String(col);

        const key = `${row},${col}`;
        const cellValue = gameboard.getCell([row, col]);
        const isAttacked = gameboard.attackedCells.has(key);

        if (isAttacked) {
          cellBtn.classList.add(
            cellValue !== null ? "cell--hit" : "cell--miss",
          );
          cellBtn.disabled = true;
        } else if (!interactive) {
          cellBtn.disabled = true;
        }

        if (revealShips && cellValue !== null) {
          cellBtn.classList.add("cell--ship");

          if (allowDrag) {
            const shipIndex = gameboard.ships.findIndex(
              (entry) => entry.ship === cellValue,
            );
            if (shipIndex !== -1) {
              cellBtn.draggable = true;
              cellBtn.dataset.shipIndex = String(shipIndex);
            }
          }
        }

        container.appendChild(cellBtn);
      }
    }
  }
}
