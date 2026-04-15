import AboutSection from "../components/AboutSection";
import { useNavigate } from "react-router-dom";

export default function AboutPage() {
  const navigate = useNavigate();
  return (
    <div className="page-wrap fade-up">
      <AboutSection onBook={() => navigate("/book")} />
    </div>
  );
}
