// when host sends question:
async function sendQuestion() {
  const res = await fetch("/api/question");
  const q = await res.json();
  setQuestion(q);
  setAnswers([]);
  setTimeLeft(15);

  socket.emit("host:question", { roomId, question: q });

  // client-side countdown
  let t = 15;
  const interval = setInterval(() => {
    t -= 1;
    setTimeLeft(t);
    if (t <= 0) clearInterval(interval);
  }, 1000);
}

// receive all answers at 15 seconds
socket.on("host:all-answers", answers => {
  setFinalAnswers(answers);   // show in UI
  scoreRound(answers);         // update scoreboard
});
