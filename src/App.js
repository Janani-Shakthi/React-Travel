import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import DestinationDetails from "./pages/DestinationDetails";
import HowItWorks from "./pages/HowItWorks";
import WorkspaceRouter from "./pages/Workspace";
import ResetPassword from "./pages/ResetPassword";
import "./Styles.css";
import "./Vcation-polish.css";

function App() {
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL || "/"}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/explore/:slug" element={<DestinationDetails />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/app/*" element={<WorkspaceRouter />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
