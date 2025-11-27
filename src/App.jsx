// src/App.jsx
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

// ✅ For now, talk to backend on localhost
// When we deploy, we'll replace this with your Render URL
const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

const socket = io(BACKEND_URL, {
  transports: ["websocket"],
});

function App() {
  const [nickname, setNickname] = useState("");
  const [joined, setJoined] = useState(false);
  const [currentMsg, setCurrentMsg] = useState("");
  const [messages, setMessages] = useState([]);

  // 🔹 Listen for events from the backend
  useEffect(() => {
    // when we first connect, backend can send history
    socket.on("chat-history", (history) => {
      setMessages(history);
    });

    // when any user sends a message, everyone receives this
    socket.on("chat-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    // cleanup on unmount
    return () => {
      socket.off("chat-history");
      socket.off("chat-message");
    };
  }, []);

  // 🔹 When user clicks "Join"
  const joinChat = () => {
    if (nickname.trim()) {
      setJoined(true);
    }
  };

  // 🔹 When user sends a message
  const sendMessage = () => {
    if (!currentMsg.trim()) return;

    const msg = {
      text: currentMsg,
      nickname: nickname || "Anonymous",
      time: new Date().toLocaleTimeString(),
    };

    // send to backend
    socket.emit("chat-message", msg);

    // clear input
    setCurrentMsg("");
  };

  // --- UI before joining ---
  if (!joined) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{ marginBottom: "1rem" }}>Join Anonymous Chat</h2>
          <input
            style={styles.input}
            placeholder="Enter a nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
          <button style={styles.button} onClick={joinChat}>
            Join Chat
          </button>
          <p style={styles.note}>
            Everyone in the room can see all messages. Don&apos;t share personal
            information.
          </p>
        </div>
      </div>
    );
  }

  // --- UI after joining ---
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h3 style={{ marginBottom: "0.5rem" }}>Global Chat Room</h3>
        <p style={styles.subTitle}>You are chatting as: {nickname}</p>

        <div style={styles.chatBox}>
          {messages.map((m, i) => (
            <div key={i} style={styles.messageRow}>
              <span style={styles.nickname}>{m.nickname}</span>
              <span style={styles.time}>[{m.time}]</span>
              <span style={styles.text}>: {m.text}</span>
            </div>
          ))}
        </div>

        <div style={styles.inputRow}>
          <input
            style={styles.chatInput}
            placeholder="Type your message..."
            value={currentMsg}
            onChange={(e) => setCurrentMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button style={styles.sendButton} onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f5f5f5",
    padding: "1rem",
  },
  card: {
    width: "100%",
    maxWidth: "600px",
    background: "#ffffff",
    borderRadius: "12px",
    padding: "1.5rem",
    boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
  },
  subTitle: {
    fontSize: "0.9rem",
    color: "#666",
    marginBottom: "0.75rem",
  },
  chatBox: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "0.75rem",
    height: "320px",
    overflowY: "auto",
    marginBottom: "0.75rem",
    background: "#fafafa",
  },
  messageRow: {
    marginBottom: "0.4rem",
    fontSize: "0.9rem",
    wordBreak: "break-word",
  },
  nickname: {
    fontWeight: "600",
  },
  time: {
    marginLeft: "0.4rem",
    color: "#999",
    fontSize: "0.8rem",
  },
  text: {
    marginLeft: "0.4rem",
  },
  inputRow: {
    display: "flex",
    gap: "0.5rem",
  },
  chatInput: {
    flex: 1,
    padding: "0.5rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid #ccc",
    outline: "none",
  },
  sendButton: {
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    border: "none",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "500",
  },
  input: {
    width: "100%",
    padding: "0.5rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid #ccc",
    outline: "none",
    marginBottom: "0.75rem",
  },
  button: {
    width: "100%",
    padding: "0.5rem 0.75rem",
    borderRadius: "8px",
    border: "none",
    background: "#16a34a",
    color: "white",
    cursor: "pointer",
    fontWeight: "500",
    marginBottom: "0.5rem",
  },
  note: {
    fontSize: "0.8rem",
    color: "#777",
  },
};

export default App;
