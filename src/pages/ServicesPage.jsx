import ServicesSection from "../components/ServicesSection";
import { useNavigate } from "react-router-dom";

export default function ServicesPage() {
  const navigate = useNavigate();
  return (
    <div className="page-wrap fade-up">
      <ServicesSection onBook={() => navigate("/book")} />
    </div>
  );
}
