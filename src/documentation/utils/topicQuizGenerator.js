export function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateTopicQuizSet(
  allQuestions,
  topicName,
  questionCount = 20,
) {
  const topicQuestions = allQuestions.filter(
    (q) => (q.topic || q.lesson || "").trim() === topicName.trim(),
  );

  const storageKey = `quiz_attempt_count_${topicName}`;
  const prevCount = Number(localStorage.getItem(storageKey) || 0);
  const nextQuizNumber = prevCount + 1;
  localStorage.setItem(storageKey, String(nextQuizNumber));

  const formattedNumber = String(nextQuizNumber).padStart(2, "0");
  const quizSetTitle = `Quiz-${formattedNumber}`;

  const selectedQuestions = shuffleArray(topicQuestions)
    .slice(0, questionCount)
    .map((q) => {
      if (!Array.isArray(q.options)) return q;
      const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const correctOptionText = q.options[origIdx];
      const shuffledOptions = shuffleArray(q.options);
      const newCorrectIndex = shuffledOptions.indexOf(correctOptionText);

      return {
        ...q,
        options: shuffledOptions,
        answer: newCorrectIndex,
        correctAnswer: newCorrectIndex,
      };
    });

  return {
    quizSetTitle,
    topicName,
    totalAvailable: topicQuestions.length,
    questions: selectedQuestions,
  };
}
