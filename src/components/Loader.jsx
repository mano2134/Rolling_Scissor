import "../styles/loader.css";

export default function Loader({ fullPage = false, text = "Loading" }) {
  return (
    <div className={`loader-container ${fullPage ? "full-page" : ""}`}>
      <div className="loader-rings">
        <div className="ring"></div>
        <div className="ring"></div>
      </div>
      <div className="loader-text">{text}</div>
    </div>
  );
}
