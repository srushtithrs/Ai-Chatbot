import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Chatbot from "./pages/Chatbot";
import Notes from "./pages/Notes";
import Quiz from "./pages/Quiz";
import Planner from "./pages/Planner";
import Profile from "./pages/Profile";
import FeatureTool from "./pages/FeatureTool";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FeaturesMenu from "./pages/FeaturesMenu";
import Flashcards from "./pages/Flashcards";
import Resources from "./pages/Resources";
import ChatbotAnalytics from "./pages/ChatbotAnalytics";
import Translator from "./pages/Translator";
import LearningMemory from "./pages/LearningMemory";
import IeeeResearch from "./pages/IeeeResearch";

function ProtectedLayout() {
  const isAuthenticated = Boolean(localStorage.getItem("edubot_token"));

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell-columns">
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function PublicLoginRoute() {
  const isAuthenticated = Boolean(localStorage.getItem("edubot_token"));
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <Login />;
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/login" element={<PublicLoginRoute />} />
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/features" element={<FeaturesMenu />} />
            <Route path="/menu" element={<FeaturesMenu />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/performance" element={<Dashboard />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/chatbot-analytics" element={<ChatbotAnalytics />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/learning-memory" element={<LearningMemory />} />
            <Route path="/ieee-research" element={<IeeeResearch />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/pdf-assistant" element={<FeatureTool toolKey="pdf" />} />
            <Route path="/coding-assistant" element={<FeatureTool toolKey="coding" />} />
            <Route path="/maths-solver" element={<FeatureTool toolKey="maths" />} />
            <Route path="/translate" element={<Translator />} />
            <Route path="/career-guidance" element={<FeatureTool toolKey="career" />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
