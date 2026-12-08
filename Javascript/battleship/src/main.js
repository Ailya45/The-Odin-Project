import GameController from "./gameController.js";
import DomController from "./presentation/domController.js";
import "./style.css";

const root = document.getElementById("app");

if (!root) {
  throw new Error("No se encontró #app en el DOM");
}

const controller = new GameController();

const dom = new DomController(controller, root);

controller.startNewGame();
dom.render("Partida lista. Ataca el tablero enemigo.");
