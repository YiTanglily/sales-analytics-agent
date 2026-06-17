import { useLanguage } from "../languageContent";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const { getText, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  // Extracts getText,language and setlanguage from the language context,it helps to read or switch language.
  // get the navigation function from React Router

  return (
    <div
      style={{
        minHeight: "100vh",

        background:
          "linear-gradient(135deg, #f0eeff 0%, #e8f0ff 50%, #f5eeff 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "16px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* logo sign on the left side */}
        <div
          style={{
            padding: 12,
            fontSize: 36,
            fontWeight: 500,
            background: "linear-gradient(135deg, #7c5cbf, #4f8ef7)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          SL Analyse
        </div>
        {/*  language sign on the right side */}
        <div
          style={{
            fontSize: 12,
            padding: "4px 12px",
            borderRadius: 20,
            border: "1px solid #c9b8ff ",
            color: "#7c5cbf",
            background: "white",
            cursor: "pointer",
          }}
          onClick={() =>
            setLanguage(language === "english" ? "chinese" : "english")
          }
        >
          {language === "english" ? "中文" : "EN"}
        </div>
      </div>

      {/* bubble decoration */}
      {[
        { w: "12vw", h: "12vw", top: "15%", left: "5%", color: "124,92,191" },
        { w: "8vw", h: "8vw", top: "4%", right: "40%", color: "79,142,247" },
        { w: "6vw", h: "6vw", bottom: "12%", left: "10%", color: "60,216,167" },
        {
          w: "9vw",
          h: "9vw",
          bottom: "20%",
          right: "25%",
          color: "243,172,66",
        },
        { w: "4vw", h: "4vw", top: "20%", left: "40%", color: "243,172,66" },
        { w: "7vw", h: "7vw", top: "30%", right: "10%", color: "124,92,191" },
        {
          w: "3vw",
          h: "3vw",
          bottom: "50%",
          right: "50%",
          color: "60,216,167",
        },
        { w: "5vw", h: "5vw", bottom: "17%", left: "35%", color: "79,142,247" },
      ].map((bubble, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            width: bubble.w,
            height: bubble.h,
            top: bubble.top,
            left: bubble.left,
            right: bubble.right,
            bottom: bubble.bottom,
            borderRadius: "50%",

            border: "1px solid transparent",
            background: `radial-gradient(circle at 20% 20%, rgba(235, 221, 253, 0.2),
                        rgba(${bubble.color},0.2) 30%) padding-box,
                        linear-gradient(135deg,rgba(255,255,255,0.2),rgba(255,255,255,0.05) 50%) border-box`,
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            boxShadow: `inset 0 1px 2px rgba(255, 255, 255, 0.8),
                       0 8px 28px rgba(${bubble.color},0.15)`,
            animation: `float ${5 + index}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* Slogan */}
      <h1
        style={{
          fontSize: 32,
          fontWeight: 500,
          color: "#333",
          textAlign: "center",
          zIndex: 1,
          margin: 0,
        }}
      >
        {" "}
        {getText("slogan")}
      </h1>
      <p
        style={{
          fontSize: 24,
          fontWeight: 300,
          color: "#C2C2C2",
          marginTop: 26,
          zIndex: 1,
        }}
      >
        {" "}
        {getText("sloganSub")}
      </p>

      {/* button */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginTop: 36,
          zIndex: 1,
        }}
      >
        <button
          onClick={() => navigate("/auth?mode=register")}
          style={{
            padding: "12px 36px",
            borderRadius: 30,
            background: "linear-gradient(135deg, #7c5cbf, #4f8ef7)",
            border: "none",
            color: "white",
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 4px 20px rgba(124,92,191,0.35)",
          }}
        >
          {getText("getStarted")}
        </button>

        <button
          onClick={() => navigate("/auth?mode=login")}
          style={{
            padding: "12px 36px",
            borderRadius: 30,
            background: "white",
            border: "1.5px solid #c9b8ff",
            color: "#7c5cbf",
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          {getText("login")}
        </button>
      </div>
    </div>
  );
}
