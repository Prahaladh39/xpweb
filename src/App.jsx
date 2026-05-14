import { BrowserRouter, Routes, Route } from "react-router-dom";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import QuizPage from "./components/QuizPage";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz/:subject" element={<QuizPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
