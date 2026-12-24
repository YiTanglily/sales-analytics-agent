import React, { useState, useRef } from "react";
import Papa from "papaparse";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import ReactMarkdown from "react-markdown";
import { calculateStates } from "../analytics";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useLanguage } from "../languageContent";
import { analyzeData, chatWithHistoryData } from "../openai";
import { HandCoins, ShoppingBag, BookOpenCheck, Undo2 } from "lucide-react";
import { saveAnalysis, getAnalyses, deleteAnalysis } from "../history-data";

export default function Dashboard() {
  const [userSubmitData, setUserSubmitData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [report, setReport] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [priceCol, setPriceCol] = useState<string>("");
  const [qtyCol, setQtyCol] = useState<string>("");
  const [categoryCol, setCategoryCol] = useState<string>("");
  const [dateCol, setDateCol] = useState<string>("");
  const [categoryChartData, setCategoryChartData] = useState<any[]>([]);
  const [monthlyChartData, setMonthlyChartData] = useState<any[]>([]);
  const [chatHistory, setChatHistory] = useState<
    { role: string; content: string }[]
  >([]);
  const [userQuestion, setUserQuestion] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [currentStats, setCurrentStats] = useState<any>(null);
  const { language } = useLanguage();

  const [history, setHistory] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<string>("");

  // the scrolling of ref
  const mainRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const [activeNav, setActiveNav] = useState("dashboard");

  const [aiChatWindow, setAiChatWindow] = useState(false);

  const handleSignout = async () => {
    await signOut(auth);
    window.location.href = "/";
  };

  // user upload files and get the answer.
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy", // also skips lines like ",,,,"
      complete: async (results) => {
        const data = results.data as any[];
        if (data.length === 0) {
          alert("This file has no data rows.");
          return;
        }
        const cols = Object.keys(data[0]);
        setHeaders(cols);
        setUserSubmitData(data);
        setReport("");
        setPriceCol("");
        setQtyCol("");
        setCategoryCol("");
        setDateCol("");
      },
    });
  };

  const handleAnalyze = async () => {
    if (!priceCol || !qtyCol) {
      alert("Please select all columns first!");
      return;
    }
    setLoading(true);
    // calculate statistics
    const statsConcequence = calculateStates(
      userSubmitData,
      priceCol,
      qtyCol,
      categoryCol,
      dateCol || undefined,
    );
    setCurrentStats(statsConcequence);
    // info for the category chart
    const catData = statsConcequence.categoryAnalysis.map((cat) => ({
      name: cat.category,
      revenue: parseFloat(cat.revenue),
      returnRate: parseFloat(cat.returnRate),
    }));
    setCategoryChartData(catData);

    // info for the monthly chart
    const monthData = Object.entries(statsConcequence.monthlyTrend).map(
      ([month, revenue]) => ({
        month,
        revenue: parseFloat(revenue.toFixed(2)),
      }),
    );
    setMonthlyChartData(monthData);

    // get the result from AI
    const analysis = await analyzeData(
      userSubmitData,
      priceCol,
      qtyCol,
      categoryCol,
      dateCol || undefined,
      language,
    );
    setReport(analysis);
    await saveAnalysis(analysis, statsConcequence);
    setLoading(false);
  };

  const handleChat = async () => {
    if (!userQuestion.trim()) return;

    // put the user's questions in chat history

    const newHistory = [
      ...chatHistory,
      {
        role: "user",
        content: userQuestion,
      },
    ];
    setChatHistory(newHistory);
    setUserQuestion("");
    setChatLoading(true);

    // send to ai
    const answer = await chatWithHistoryData(
      userQuestion,
      chatHistory,
      currentStats,
    );

    // put the ai answer in history
    setChatHistory([...newHistory, { role: "assistant", content: answer }]);
    setChatLoading(false);
  };

  // get the history
  const handleShowHistory = async () => {
    setActiveNav("history");
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    const data = await getAnalyses();
    setHistory(data);
  };

  // delete history
  const handleDelete = async (id: string) => {
    if (!window.confirm("confirm to delete it?")) return;
    await deleteAnalysis(id);
    const data = await getAnalyses(); // read the data after deleting
    setHistory(data);
  };
  //  card component(temples)
  const cardStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.65)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.75)",
    borderRadius: 16,
    boxShadow: "0 6px 24px rgba(124,92,191,0.10)",
    padding: 24,
    marginBottom: 24,
  };

  const titleTemple: React.CSSProperties = {
    margin: "0 0 16px",
    fontSize: 18,
    fontWeight: 500,
    color: "#4a3f6b",
  };

  const selectTemple: React.CSSProperties = {
    marginTop: 6,
    padding: "8px 12px",
    borderRadius: 10,
    border: "1px solid #d8cdf0",
    background: "rgba(255,255,255,0.85)",
    fontSize: 14,
    outline: "none",
    display: "block",
    color: "#333",
  };

  const navigationTemple = (active: boolean): React.CSSProperties => ({
    padding: "10px 14px",
    borderRadius: 12,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    color: active ? "#7c5cbf" : "#888",
    background: active ? "rgba(124,92,191,0.12)" : "transparent",
  });

  const metricCard: React.CSSProperties = {
    flex: 1,
    minHeight: 150,
    background: "rgba(255,255,255,0.7)",
    border: "1px solid rgba(255,255,255,0.8)",
    borderRadius: 14,
    padding: 16,
  };

  const metricLabel: React.CSSProperties = {
    fontSize: 12,
    color: "#9088a8",
    marginBottom: 6,
  };

  const metricValue: React.CSSProperties = {
    fontSize: 22,
    fontWeight: 500,
    color: "#4a3f6b",
  };

  const disabled = !priceCol || !qtyCol;

  // UI part

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        height: "100vh",
        overflow: "hidden",
        background:
          "linear-gradient(135deg, #f0eeff 0%, #e8f0ff 50%, #f5eeff 100%)",
      }}
    >
      {/* left side bar */}
      <div
        style={{
          width: 240,
          height: "100vh",
          flexShrink: 0,
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          background: "rgba(255,255,255,0.6)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderRight: "1px solid rgba(255,255,255,0.7)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: "#7c5cbf",
            marginBottom: 32,
            paddingLeft: 8,
          }}
        >
          SL Analysis
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={navigationTemple(activeNav === "dashboard")}
            onClick={() => {
              setActiveNav("dashboard");

              mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Dashboard
          </div>

          <div
            style={navigationTemple(activeNav === "upload")}
            onClick={() => {
              setActiveNav("upload");
              uploadRef.current?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Upload
          </div>

          <div
            style={navigationTemple(activeNav === "chat")}
            onClick={() => {
              setActiveNav("chat");
              setAiChatWindow(true);
            }}
          >
            AI chat
          </div>

          <div
            style={navigationTemple(activeNav === "history")}
            onClick={handleShowHistory}
          >
            History
          </div>
        </div>

        {/*  log out button */}
        <button
          onClick={handleSignout}
          style={{
            marginTop: "auto",
            padding: "10px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #7c5cbf, #4f8ef7)",
            color: "#ffffff",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Logout
        </button>
      </div>

      {/* mian part  */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: 32,
          boxSizing: "border-box",
        }}
        ref={mainRef}
      >
        <h1 style={{ margin: "0 0 24px", color: "#4a3f6b", fontWeight: 500 }}>
          Dashboard
        </h1>

        {/* history */}
        {activeNav === "history" && (
          <div style={cardStyle}>
            <h2 style={titleTemple}>History</h2>
            {history.length === 0 ? (
              <p style={{ color: "#a99fc0", fontSize: 13 }}>
                No saved analyses yet.
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() =>
                      setSelectedReport(
                        selectedReport === item.report ? "" : item.report,
                      )
                    }
                    style={{
                      padding: "12px 16px",
                      borderRadius: 12,
                      border: "1px solid #e5ddf2",
                      background: "rgba(255,255,255,0.7)",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        color: "#4a3f6b",
                        fontWeight: 500,
                      }}
                    >
                      {item.createdAt?.toDate
                        ? item.createdAt.toDate().toLocaleString()
                        : "—"}
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#9088a8", marginTop: 4 }}
                    >
                      Revenue: ${item.totalRevenue} · Return rate:{" "}
                      {item.returnRate}%
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      style={{
                        marginTop: 8,
                        padding: "4px 10px",
                        fontSize: 12,
                        color: "#b00020",
                        background: "transparent",
                        border: "1px solid #e0c0c8",
                        borderRadius: 6,
                        cursor: "pointer",
                      }}
                    >
                      delete
                    </button>
                  </div>
                ))}

                {selectedReport && (
                  <div
                    style={{
                      marginTop: 16,
                      padding: 16,
                      borderRadius: 12,
                      border: "1px solid #e5ddf2",
                      background: "rgba(255,255,255,0.7)",
                    }}
                  >
                    <ReactMarkdown>{selectedReport}</ReactMarkdown>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* upload UI */}
        <div style={cardStyle} ref={uploadRef}>
          {/* Upload Card One*/}
          <h2 style={titleTemple}> Upload your files</h2>
          <input type="file" accept=".csv" onChange={handleFileUpload} />
          {loading && (
            <p style={{ color: "#7c5cbf", marginTop: 12 }}>
              AI is analyzing your data...
            </p>
          )}
          {headers.length > 0 && (
            <div
              style={{
                marginTop: 16,
                display: "flex",
                gap: 20,
                flexWrap: "wrap",
              }}
            >
              {/* ===== required ===== */}
              <div>
                <label style={metricLabel}>
                  <h2 style={{ color: "#333" }}>Price column</h2>
                  <span style={{ color: "red" }}> *required </span>
                </label>

                <select
                  value={priceCol}
                  onChange={(e) => setPriceCol(e.target.value)}
                  style={selectTemple}
                >
                  <option value="">-- please choose the price column--</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={metricLabel}>
                  <h2 style={{ color: "#333" }}>Quantity column</h2>
                  <span style={{ color: "red" }}> *required</span>
                </label>

                <select
                  value={qtyCol}
                  onChange={(e) => setQtyCol(e.target.value)}
                  style={selectTemple}
                >
                  <option value="">
                    -- please choose the quantity column --
                  </option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              {/* =====Optional===== */}
              <div>
                <label style={metricLabel}>
                  <h2 style={{ color: "#333" }}>Category column </h2>
                  <span style={{ color: "gray" }}>(Optional)</span>
                </label>
                <select
                  style={selectTemple}
                  value={categoryCol}
                  onChange={(e) => setCategoryCol(e.target.value)}
                >
                  <option value="">-- none --</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={metricLabel}>
                  <h2 style={{ color: "#333" }}>Date column </h2>
                  <span style={{ color: "gray" }}>(Optional)</span>
                </label>
                <select
                  style={selectTemple}
                  value={dateCol}
                  onChange={(e) => setDateCol(e.target.value)}
                >
                  <option value="">-- none --</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              {/* ===== submit button ===== */}
              {/* the button turn color after user finish the required   */}

              <button
                onClick={handleAnalyze}
                disabled={disabled}
                style={{
                  alignSelf: "flex-end",
                  padding: "10px 24px",
                  borderRadius: 12,
                  border: "none",
                  color: "#ffffff",
                  fontSize: 14,
                  fontWeight: 500,
                  background: disabled
                    ? "#c9bce8"
                    : "linear-gradient(135deg, #7c5cbf, #4f8ef7)",
                  cursor: disabled ? "not-allowed" : "pointer",
                  boxShadow: disabled
                    ? "none"
                    : "0 4px 16px rgba(124,92,191,0.3)",
                }}
              >
                Analyze
              </button>
            </div>
          )}
        </div>

        <div style={cardStyle}>
          <h2 style={titleTemple}>AI Analysis Report</h2>
          {report ? (
            <ReactMarkdown>{report}</ReactMarkdown>
          ) : (
            <p style={{ color: "#a99fc0", fontSize: 13 }}>
              Upload a CSV and click Analyze — your AI report will appear here.
            </p>
          )}
        </div>

        {/* 4 small card  */}
        {/* card 1 */}
        <div style={{ display: "flex", marginBottom: 24, gap: 16 }}>
          <div style={metricCard}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
                color: "#9688bf",
              }}
            >
              <HandCoins size={24} />
              <span style={{ fontSize: 16 }}>Total revenue</span>
            </div>
            <div style={metricValue}>
              {currentStats ? `$${currentStats.totalRevenue}` : "——"}
            </div>
          </div>

          {/* card 2 */}
          <div style={metricCard}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
                color: "#9088a8",
              }}
            >
              <ShoppingBag size={24} />
              <span style={{ fontSize: 16 }}>Valid orders</span>
            </div>
            <div style={metricValue}>
              {currentStats ? currentStats.validRow : "——"}
            </div>
          </div>

          {/* card 3 */}
          <div style={metricCard}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
                color: "#9088a8",
              }}
            >
              <BookOpenCheck size={24} />
              <span style={{ fontSize: 16 }}>Categories</span>
            </div>
            <div style={metricValue}>
              {currentStats ? currentStats.categoryAnalysis.length : "——"}
            </div>
          </div>

          {/* card 4 */}
          <div style={metricCard}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
                color: "#9088a8",
              }}
            >
              <Undo2 size={24} />
              <span style={{ fontSize: 16 }}>Return rate</span>
            </div>
            <div style={metricValue}>
              {currentStats ? `${currentStats.returnRate}%` : "——"}
            </div>
          </div>
        </div>

        {/* ===== category revenue pie chart===== */}

        <div style={cardStyle}>
          <h2 style={titleTemple}>Category Revenue Chart</h2>
          {categoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent = 0 }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {categoryChartData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={
                        ["#55a2ee", "#3cd8a7", "#f3ac42", "#ec5e5e"][index % 4]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#a99fc0", fontSize: 13 }}>No data yet.</p>
          )}
        </div>

        {/* ===== Monthly Revenue Line Chart ===== */}

        <div style={cardStyle}>
          <h2 style={titleTemple}>Monthly Revenue Trend</h2>
          {monthlyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#55a2ee"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#a99fc0", fontSize: 13 }}>No data yet.</p>
          )}
        </div>

        {/* ===== Category Return Rate Bar Chart ===== */}
        <div style={cardStyle}>
          <h2 style={titleTemple}>Category Return Rate (%)</h2>
          {categoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="returnRate" fill="#ec5e5e" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#a99fc0", fontSize: 13 }}>No data yet.</p>
          )}
        </div>

        {/* original data table */}
        {userSubmitData.length > 0 && (
          <div style={{ ...cardStyle, overflowX: "auto" }}>
            <h2 style={titleTemple}> Raw Data</h2>
            <table
              style={{
                borderCollapse: "collapse",
                width: "100%",
                fontSize: 13,
              }}
            >
              <thead>
                <tr>
                  {headers.map((h) => (
                    <th
                      key={h}
                      style={{
                        border: "1px solid #e5ddf2",
                        padding: "8px 12px",
                        background: "rgba(124,92,191,0.08)",
                        color: "#4a3f6b",
                        textAlign: "left",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {userSubmitData.map((row, i) => (
                  <tr key={i}>
                    {headers.map((h) => (
                      <td
                        key={h}
                        style={{
                          border: "1px solid #ccc",
                          padding: "8px 12px",
                        }}
                      >
                        {row[h]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ===== Chat with AI ===== */}
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 100,
            width: aiChatWindow ? 500 : "auto",
            maxWidth: "calc(100vw - 48px)",
          }}
        >
          {/* open chat window */}
          {aiChatWindow ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                maxHeight: "70vh",
                minHeight: 240,
                background: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.9)",
                borderRadius: 16,
                boxShadow: "0 10px 40px rgba(124,92,191,0.25)",
                overflow: "hidden",
              }}
            >
              {/* fold the window */}
              <div
                onClick={() => setAiChatWindow(false)}
                style={{
                  padding: "12px 16px",
                  background: "linear-gradient(135deg,#7c5cbf,#4f8ef7)",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>Chat with AI</span>
                <span style={{ fontSize: 18, lineHeight: 1 }}>×</span>
              </div>

              {/* chat history */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {!report && (
                  <p style={{ color: "#a99fc0", fontSize: 12, margin: 0 }}>
                    Analyze your data first, then ask questions here.
                  </p>
                )}
                {chatHistory.map((message, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 12,
                      fontSize: 13,
                      maxWidth: "85%",
                      alignSelf:
                        message.role === "user" ? "flex-end" : "flex-start",
                      background:
                        message.role === "user"
                          ? "linear-gradient(135deg,#7c5cbf,#4f8ef7)"
                          : "#f0eeff",
                      color: message.role === "user" ? "#fff" : "#4a3f6b",
                    }}
                  >
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                ))}
                {chatLoading && (
                  <p style={{ color: "#7c5cbf", fontSize: 12 }}>
                    AI is thinking...
                  </p>
                )}
              </div>

              {/* input line */}
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  padding: 10,
                  borderTop: "1px solid #eee",
                }}
              >
                <input
                  type="text"
                  value={userQuestion}
                  disabled={!report}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleChat();
                  }}
                  placeholder={report ? "Ask questions..." : "Analyze first"}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    borderRadius: 12,
                    border: "1px solid #d8cdf0",
                    outline: "none",
                    background: "rgba(255,255,255,0.85)",
                    fontSize: 14,
                  }}
                />
                <button
                  onClick={handleChat}
                  disabled={chatLoading || !userQuestion.trim()}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 12,
                    border: "none",
                    color: "#fff",
                    fontSize: 14,
                    fontWeight: 500,
                    background:
                      chatLoading || !userQuestion.trim()
                        ? "#c9bce8"
                        : "linear-gradient(135deg, #7c5cbf, #4f8ef7)",
                    cursor:
                      chatLoading || !userQuestion.trim()
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          ) : (
            /* fold window*/
            <button
              onClick={() => setAiChatWindow(true)}
              style={{
                padding: "12px 20px",
                background: "linear-gradient(135deg,#7c5cbf,#4f8ef7)",
                color: "#fff",
                fontSize: 14,
                fontWeight: 500,
                border: "none",
                borderRadius: 16,
                boxShadow: "0 6px 24px rgba(124,92,191,0.3)",
                cursor: "pointer",
              }}
            >
              Chat with AI
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
