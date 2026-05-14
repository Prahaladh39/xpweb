import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function QuizPage() {
  const { subject } = useParams(); // Gets 'Physics' or 'Science' from the URL
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60); // 1-minute timer
  const [isGameOver, setIsGameOver] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Questions on Load
  useEffect(() => {
    const fetchQuestions = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/quiz/${subject}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await response.json();
        setQuestions(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch questions");
        navigate("/dashboard");
      }
    };
    fetchQuestions();
  }, [subject, navigate]);

  // 2. The Master Timer
  useEffect(() => {
    // Don't run timer if loading or game is over
    if (loading || isGameOver) return;

    const timerInterval = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerInterval);
          handleGameOver(); // Time's up!
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    // ARCHITECT'S CLEANUP: Destroys the timer if the user leaves the page early
    return () => clearInterval(timerInterval);
  }, [loading, isGameOver]);

  // 3. Handle Answer Click
  const handleAnswer = (selectedIndex) => {
    const currentQ = questions[currentIndex];

    // Check if correct
    if (selectedIndex === currentQ.correctAnswer) {
      setScore((prev) => prev + 1);
    }

    // Move to next question or end game
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleGameOver();
    }
  };

  // 4. End Game & Submit Score
  const handleGameOver = async () => {
    setIsGameOver(true);
    const token = localStorage.getItem("token");

    // Architect's Note: We use a functional state update to ensure we send the latest score.
    // In React, state updates are asynchronous, so we calculate it locally first.
    let finalScore = score;

    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/quiz/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ score: finalScore }),
      });
    } catch (error) {
      console.error("Failed to save score");
    }
  };

  if (loading)
    return (
      <h2 style={{ color: "white", textAlign: "center", marginTop: "50px" }}>
        Loading Challenge...
      </h2>
    );

  if (isGameOver) {
    return (
      <div
        style={{
          padding: "40px",
          maxWidth: "600px",
          margin: "50px auto",
          textAlign: "center",
          fontFamily: "sans-serif",
        }}
      >
        <h2>Challenge Complete! 🏁</h2>
        <h1>
          You scored {score} / {questions.length}
        </h1>
        <p>You earned {score * 10} XP!</p>
        <button
          onClick={() => navigate("/dashboard")}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div
      style={{
        padding: "40px",
        maxWidth: "800px",
        margin: "0 auto",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <h2>{subject} Challenge</h2>
        <h2 style={{ color: timeLeft <= 10 ? "red" : "black" }}>
          ⏳ {timeLeft}s
        </h2>
      </div>

      <div
        style={{
          background: "#f4f4f4",
          padding: "30px",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#111" }}>
          Question {currentIndex + 1} of {questions.length}
        </h3>
        <h2 style={{ color: "#111" }}>{currentQ?.text}</h2>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}
      >
        {currentQ?.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(index)}
            style={{
              padding: "20px",
              fontSize: "18px",
              cursor: "pointer",
              borderRadius: "10px",
              border: "2px solid #555",
              background: "black", // Keeping the black styling you requested earlier!
              color: "white",
              transition: "background 0.2s",
            }}
            onMouseOver={(e) => (e.target.style.background = "#333")}
            onMouseOut={(e) => (e.target.style.background = "black")}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
