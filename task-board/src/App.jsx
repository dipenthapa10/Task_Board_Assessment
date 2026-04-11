import { useEffect } from "react";
import { supabase } from "./supabaseClient";

const columns = ["todo", "in_progress", "in_review", "done"];

export default function App() {
  useEffect(() => {
    const login = async () => {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        await supabase.auth.signInAnonymously();
      }
    };

    login();
  }, []);

  return (
    <div style={{ display: "flex", gap: "20px", padding: "20px" }}>
      {columns.map((col) => (
        <div
          key={col}
          style={{
            width: "25%",
            background: "#f4f4f4",
            padding: "10px",
            borderRadius: "8px",
          }}
        >
          <h3>{col}</h3>
        </div>
      ))}
    </div>
  );
}