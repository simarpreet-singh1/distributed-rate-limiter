import { useEffect, useState } from "react";
import io from "socket.io-client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

const socket = io("http://localhost:3000");
const API_URL = "http://localhost:3000";

function App() {
  const [data, setData] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    socket.on("connect", () => console.log("Connected to WebSocket"));
    
    socket.on("traffic_update", (event) => {
      const { ip, status, timestamp } = event;

      // 1. Update Logs
      setLogs((prev) => [`[${timestamp}] ${ip} was ${status}`, ...prev].slice(0, 10));

      // 2. Update Graph (IMMUTABLE WAY)
      setData((prevData) => {
        // Create a shallow copy of the array
        const newData = [...prevData];
        const timeLabel = new Date().toLocaleTimeString();
        const existingIndex = newData.findIndex((d) => d.time === timeLabel);

        if (existingIndex > -1) {
          newData[existingIndex] = {
            ...newData[existingIndex],
            allowed: status === "ALLOWED" 
              ? newData[existingIndex].allowed + 1 
              : newData[existingIndex].allowed,
            blocked: status === "BLOCKED" 
              ? newData[existingIndex].blocked + 1 
              : newData[existingIndex].blocked
          };
        } else {
          // Add new entry
          newData.push({
            time: timeLabel,
            allowed: status === "ALLOWED" ? 1 : 0,
            blocked: status === "BLOCKED" ? 1 : 0,
          });
        }
        
        // Keep graph clean (last 20 seconds)
        return newData.slice(-20);
      });
    });

    return () => socket.off("traffic_update");
  }, []);

  const sendRequest = async () => {
    try {
      await axios.get(API_URL);
    } catch (err) {
      // Ignore 429
    }
  };

  return (
    <div style={{ padding: "50px", fontFamily: "Arial, sans-serif" }}>
      <h1>Distributed Rate Limiter Dashboard</h1>
      
      <div style={{ width: "100%", height: "400px", marginTop: "20px", border: "1px solid #ccc" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="allowed" fill="#4CAF50" name="Allowed (200 OK)" />
            <Bar dataKey="blocked" fill="#F44336" name="Blocked (429)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop: "20px" }}>
        <button 
            onClick={() => { for(let i=0; i<10; i++) sendRequest(); }}
            style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer", background: "#2196F3", color: "white", border: "none", borderRadius: "5px" }}
        >
          Launch Attack (10 Reqs)
        </button>
      </div>

      <div style={{ marginTop: "30px", background: "#f4f4f4", padding: "20px", borderRadius: "8px" }}>
        <h3>Live Traffic Logs</h3>
        <ul>
          {logs.map((log, index) => (
            <li key={index} style={{ color: log.includes("BLOCKED") ? "red" : "green" }}>
              {log}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;