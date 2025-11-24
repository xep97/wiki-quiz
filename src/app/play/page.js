const [locked, setLocked] = useState(false);

function answer(i) {
  if (locked) return;
  setLocked(true);

  socket.emit("player:answer", {
    roomId,
    answerIndex: i
  });
}

socket.on("game:question", q => {
  setQuestion(q);
  setLocked(false); // reset lock each round
});
