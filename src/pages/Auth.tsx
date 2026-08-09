import { useState } from "react";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useLanguage } from "../languageContent";
import { useSearchParams } from "react-router-dom";

// import the tools from independences

export default function Auth() {
  const [userEmail, setUserEmail] = useState("");

  const [password, setPassword] = useState("");

  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(
    searchParams.get("mode") === "register",
  );

  const [error, setError] = useState("");
  const { language, setLanguage, getText } = useLanguage();

  // be carefull with the details that the data of  email,password and error are srting ; register's data is boolean.

  const handleSubmit = async () => {
    setError("");
    // clean the slate.It ensures that if the user had some error from the previous failed attempt,
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, userEmail, password);
      } else {
        await signInWithEmailAndPassword(auth, userEmail, password);
      }
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    // the background container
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

      {/* glass card */}
      <div
        style={{
          width: 360,
          padding: "40px 32px",
          borderRadius: 24,
          background: "rgba(253, 247, 254, 0.55)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "0 8px 40px rgba(124,92,191,0.15)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <h2
          style={{
            margin: 0,
            textAlign: "center",
            color: "#333",
            fontSize: 24,
            fontWeight: 500,
          }}
        >
          {isRegister ? getText("registerTitle") : getText("loginTitle")}
        </h2>

        {/* input the user email */}
        <input
          type="email"
          placeholder={getText("email")}
          value={userEmail}
          onChange={(e) => setUserEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: 12,
            fontSize: 14,
            color: "#333",
            border: "1px solid #d8cdf0",
            outline: "none",
            background: "rgba(255,255,255,0.7)",
            boxSizing: "border-box",
          }}
        />

        {/* passwords */}

        <input
          type="password"
          placeholder={getText("password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: 12,
            fontSize: 14,
            color: "#333",
            border: "1px solid #d8cdf0",
            outline: "none",
            background: "rgba(255,255,255,0.7)",
            boxSizing: "border-box",
          }}
        />

        {/* catch error */}
        {error && (
          <p style={{ color: "#e05757", fontSize: 13, margin: 0 }}>{error}</p>
        )}

        {/* submit buttom */}

        <button
          onClick={handleSubmit}
          style={{
            width: "auto",
            alignSelf: "center",
            padding: "12px 36px",
            borderRadius: 30,
            border: "none",
            background: "linear-gradient(135deg, #7c5cbf, #4f8ef7)",
            color: "white",
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 4px 20px rgba(124,92,191,0.35)",
          }}
        >
          {getText("confirm")}
        </button>

        {/* bottom letter  */}
        <p
          onClick={() => setIsRegister(!isRegister)}
          style={{
            cursor: "pointer",
            color: "#7c5cbf",
            fontSize: 13,
            textAlign: "center",
            margin: 0,
          }}
        >
          {isRegister
            ? "Already have an account? Login"
            : "No account? Register"}
        </p>

        {/* back to home */}
        <div
          onClick={() => (window.location.href = "/")}
          style={{
            position: "absolute",
            bottom: 24,
            right: 24,
            fontSize: 14,
            color: "#bebebe",
            cursor: "pointer",
            zIndex: 1,
          }}
        >
          ← Back
        </div>
      </div>
    </div>
  );
}
