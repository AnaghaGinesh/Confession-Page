import express from "express";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase Client Lazy Initialization
let supabaseClient: any = null;

function getSupabase() {
  if (!supabaseClient) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_KEY;
    if (!url || !key) {
      throw new Error("SUPABASE_URL and SUPABASE_KEY environment variables are required. Please add them to your .env file or the Secrets panel.");
    }
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/confessions/comment", async (req, res) => {
    const { text, comment } = req.body;
    if (!text || !comment) return res.status(400).json({ error: "Missing confession text or comment" });

    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('comments')
        .insert([{ 
          confession_id: text, 
          text: comment 
        }])
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (err: any) {
      console.error("Comment error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/confessions", async (req, res) => {
    try {
      const supabase = getSupabase();
      let confessionsData: any[] = [];
      const { data, error: confessionsError } = await supabase
        .from('USER')
        .select('*')
        .order('created_at', { ascending: false });

      if (confessionsError) {
        // Fallback if created_at doesn't exist
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('USER')
          .select('*');
        if (fallbackError) throw fallbackError;
        confessionsData = fallbackData || [];
      } else {
        confessionsData = data || [];
      }

      // Fetch comments for all confessions
      let allComments = [];
      try {
        const { data: commentsData, error: commentsError } = await supabase
          .from('comments')
          .select('*');
        if (!commentsError) allComments = commentsData;
      } catch (e) {
        console.warn("Comments table might not exist yet");
      }

      const confessions = confessionsData.map((item: any) => ({
        id: item.confessions, // Use text as ID if id column is missing
        text: item.confessions,
        mood: item.mood || 'Love',
        reactions: item.like || 0,
        timestamp: item.created_at || new Date().toISOString(),
        comments: allComments.filter((c: any) => c.confession_id === item.confessions)
      }));

      res.json(confessions);
    } catch (err: any) {
      console.error("Fetch error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/confessions", async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing text" });
    
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('USER')
        .insert([{ 
          confessions: text, 
          like: 0
        }])
        .select()
        .single();

      if (error) throw error;

      res.json({ 
        id: data.confessions, 
        text: data.confessions, 
        mood: data.mood || 'Love', 
        reactions: data.like || 0, 
        timestamp: data.created_at || new Date().toISOString(), 
        comments: [] 
      });
    } catch (err: any) {
      console.error("Post error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/confessions/react", async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing confession text" });
    try {
      const supabase = getSupabase();
      // First get current likes using 'confessions' as the key
      const { data: current, error: getError } = await supabase
        .from('USER')
        .select('like')
        .eq('confessions', text)
        .single();
      
      if (getError) throw getError;

      const { data, error } = await supabase
        .from('USER')
        .update({ like: (current.like || 0) + 1 })
        .eq('confessions', text)
        .select('like')
        .single();

      if (error) throw error;
      res.json({ reactions: data.like });
    } catch (err: any) {
      console.error("React error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/confessions/delete", async (req, res) => {
    const { text } = req.body;
    console.log("Delete request received for:", text);
    if (!text) return res.status(400).json({ error: "Missing confession text" });
    
    try {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('USER')
        .delete()
        .eq('confessions', text);

      if (error) throw error;
      console.log("Delete successful for:", text);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Delete error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  app.patch("/api/confessions/:id", async (req, res) => {
    const { id } = req.params;
    const { mood } = req.body;
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('USER')
        .update({ mood })
        .eq('confessions', id)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (err: any) {
      console.error("Update error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const supabase = getSupabase();
      const { data, error, count } = await supabase
        .from('USER')
        .select('like', { count: 'exact' });

      if (error) throw error;

      const totalReactions = data.reduce((acc: number, curr: any) => acc + (curr.like || 0), 0);
      res.json({ count: count || 0, totalReactions });
    } catch (err: any) {
      console.error("Stats error:", err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
