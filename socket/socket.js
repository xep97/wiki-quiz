import { Server } from "socket.io";

let io;

export function initSocket(server) {
  if (io) return io;

  io = new Server(server, {
    path: "/api/socket",
  });

  const games = {}; 
  // games[roomId] = {
  //   host,
  //   players: [],
  //   question: null,
  //   answers: {},     // playerId -> answerIndex
  //   timer: null
  // };

  io.on("connection", socket => {
    console.log("Connected:", socket.id);

    /* HOST CREATES GAME */
    socket.on("host:create", roomId => {
      socket.join(roomId);
      games[roomId] = {
        host: socket.id,
        players: [],
        question: null,
        answers: {},
        timer: null
      };

      io.to(socket.id).emit("host:created", roomId);
    });

    /* PLAYER JOINS */
    socket.on("player:join", ({ roomId, name }) => {
      const game = games[roomId];
      if (!game) {
        io.to(socket.id).emit("player:join-error", "Room doesn't exist");
        return;
      }

      game.players.push({ id: socket.id, name, score: 0 });
      socket.join(roomId);

      io.to(roomId).emit("game:update-players", game.players);
    });

    /* HOST SENDS QUESTION — START TIMER */
    socket.on("host:question", ({ roomId, question }) => {
      const game = games[roomId];
      if (!game) return;

      game.question = question;
      game.answers = {}; // reset previous round

      io.to(roomId).emit("game:question", question);

      // Start 15 second timer
      if (game.timer) clearTimeout(game.timer);

      game.timer = setTimeout(() => {
        const finalAnswers = game.answers;
        io.to(game.host).emit("host:all-answers", finalAnswers);
      }, 15000);
    });

    /* PLAYER ANSWERS */
    socket.on("player:answer", ({ roomId, answerIndex }) => {
      const game = games[roomId];
      if (!game) return;

      game.answers[socket.id] = answerIndex;

      // Notify host about updated answer list live
      io.to(game.host).emit("host:live-answer", {
        playerId: socket.id,
        answerIndex
      });

      // Optional: If all players answered early, end timer early:
      if (Object.keys(game.answers).length === game.players.length) {
        clearTimeout(game.timer);
        io.to(game.host).emit("host:all-answers", game.answers);
      }
    });

    socket.on("disconnect", () => {
      console.log("Disconnected", socket.id);
    });
  });

  return io;
}
