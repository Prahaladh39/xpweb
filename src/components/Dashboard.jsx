import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      // If no token, kick them back to login
      if (!token) {
        navigate("/");
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/users/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // Presenting our "Passport"
            },
          },
        );

        if (!response.ok) throw new Error("Session expired");

        const data = await response.json();
        setUserData(data);
      } catch (err) {
        localStorage.removeItem("token");
        navigate("/"); // Kick to login on error
      }
    };
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/leaderboard`,
        );
        const data = await res.json();
        setLeaderboard(data);
      } catch (err) {
        console.error("Failed to load leaderboard");
      }
    };

    fetchProfile();
    fetchLeaderboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  if (!userData)
    return (
      <h2 style={{ textAlign: "center", marginTop: "50px" }}>Loading...</h2>
    );

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "sans-serif",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Welcome, {userData.name}! 🚀</h1>
        <button
          onClick={handleLogout}
          style={{
            padding: "8px 16px",
            background: "#ff4d4d",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        <div
          style={{
            padding: "20px",
            background: "#f4f4f4",
            borderRadius: "8px",
            flex: 1,
          }}
        >
          <h3>Your XP: {userData.xp}</h3>
        </div>
        <div
          style={{
            padding: "20px",
            background: "#f4f4f4",
            borderRadius: "8px",
            flex: 1,
          }}
        >
          <h3>Status: {userData.isPro ? "Pro Member ⭐" : "Free Tier"}</h3>
        </div>
      </div>
      <h2 style={{ marginTop: "40px" }}>Select a Challenge</h2>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}
      >
        {["English", "Social", "Science", "Physics"].map((subject) => (
          <button
            key={subject}
            onClick={() => navigate(`/quiz/${subject}`)} // Added navigation here!
            style={{
              padding: "30px",
              fontSize: "18px",
              cursor: "pointer",
              borderRadius: "10px",
              border: "2px solid #555",
              background: "black",
              color: "white",
            }}
          >
            {subject}
          </button>
        ))}
      </div>
      {/* Add this at the bottom of the Dashboard return statement */}
      <div
        style={{
          marginTop: "50px",
          background: "#111",
          color: "white",
          padding: "30px",
          borderRadius: "10px",
        }}
      >
        <h2>🏆 Global Top 10</h2>
        {leaderboard.length === 0 ? <p>No scores yet. Be the first!</p> : null}

        <ul style={{ listStyle: "none", padding: 0 }}>
          {leaderboard.map((player) => (
            <li
              key={player.name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "15px 0",
                borderBottom: "1px solid #333",
              }}
            >
              <span style={{ fontSize: "18px", fontWeight: "bold" }}>
                #{player.rank} {player.name}
              </span>
              <span style={{ color: "#00ffcc", fontWeight: "bold" }}>
                {player.xp} XP
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
