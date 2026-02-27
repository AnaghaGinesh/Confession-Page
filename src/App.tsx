/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Send, Plus, ArrowLeft, TrendingUp, Clock, Search, Trash2 } from 'lucide-react';
import { Confession, Mood, MOODS } from './types';

// --- Components ---

const FloatingHearts = () => {
  const [hearts, setHearts] = useState<{ id: number; left: string; size: string; duration: string; delay: string }[]>([]);

  useEffect(() => {
    const newHearts = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 20 + 10}px`,
      duration: `${Math.random() * 5 + 5}s`,
      delay: `${Math.random() * 5}s`,
    }));
    setHearts(newHearts);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((heart) => (
        <div
          key={heart.id}
          className="floating-heart text-romantic-red/10"
          style={{
            left: heart.left,
            fontSize: heart.size,
            animationDuration: heart.duration,
            animationDelay: heart.delay,
            bottom: '-50px',
          }}
        >
          ❤️
        </div>
      ))}
    </div>
  );
};

const Navbar = ({ onNavigate, currentPage }: { onNavigate: (page: string) => void; currentPage: string; key?: string }) => (
  <nav className="sticky top-0 z-50 bg-white/60 backdrop-blur-md border-b border-romantic-red/10 px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
      <div className="size-10 bg-romantic-red rounded-full flex items-center justify-center text-white shadow-lg shadow-romantic-red/20">
        <Heart className="size-6 fill-current" />
      </div>
      <h1 className="text-xl font-extrabold tracking-tight">
        Confessions <span className="text-romantic-red">by ASIET</span>
      </h1>
    </div>
    <div className="flex gap-4">
      {currentPage !== 'home' && (
        <button
          onClick={() => onNavigate('home')}
          className="p-2 rounded-full bg-romantic-red/10 text-romantic-red hover:bg-romantic-red/20 transition-all"
        >
          <ArrowLeft className="size-5" />
        </button>
      )}
    </div>
  </nav>
);

const Home = ({ onNavigate, stats }: { onNavigate: (page: string) => void; stats: { count: number; totalReactions: number }; key?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="flex flex-col items-center text-center max-w-3xl mx-auto py-12 md:py-24 px-6"
  >
    <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-romantic-red/10 border border-romantic-red/20 text-romantic-red font-semibold text-sm">
      ✨ Valentine's Special Season
    </div>
    <h1 className="font-display text-5xl md:text-7xl font-extrabold leading-[1.1] mb-6">
      Say it without saying <br />
      <span className="text-romantic-red italic">who you are.</span>
    </h1>
    <p className="text-slate-600 text-lg md:text-xl font-medium leading-relaxed mb-10">
      Share your hidden feelings, secret crushes, and heartfelt messages anonymously within the ASIET community.
    </p>

    <div className="flex items-center gap-2 mb-12 bg-white/80 px-6 py-3 rounded-full border border-romantic-red/10 shadow-sm">
      <div className="flex -space-x-2">
        <div className="size-6 rounded-full bg-romantic-red flex items-center justify-center text-[10px] text-white ring-2 ring-white">❤️</div>
        <div className="size-6 rounded-full bg-romantic-red/80 flex items-center justify-center text-[10px] text-white ring-2 ring-white">❤️</div>
        <div className="size-6 rounded-full bg-romantic-red/60 flex items-center justify-center text-[10px] text-white ring-2 ring-white">❤️</div>
      </div>
      <p className="text-romantic-red font-bold text-sm">{stats.totalReactions.toLocaleString()} hearts shared so far</p>
    </div>

    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
      <button
        onClick={() => onNavigate('submit')}
        className="group relative flex h-14 items-center justify-center gap-3 overflow-hidden rounded-xl bg-romantic-red px-8 text-white shadow-xl shadow-romantic-red/30 transition-all hover:scale-[1.02] active:scale-95 font-bold text-lg"
      >
        <Plus className="size-6" />
        Write a Confession
      </button>
      <button
        onClick={() => onNavigate('feed')}
        className="flex h-14 items-center justify-center gap-3 rounded-xl border-2 border-romantic-red/20 bg-white/50 px-8 text-romantic-red backdrop-blur-sm transition-all hover:bg-romantic-red/5 hover:border-romantic-red/40 font-bold text-lg"
      >
        <MessageCircle className="size-6" />
        View Confessions ({stats.count})
      </button>
    </div>
  </motion.div>
);

const SubmissionForm = ({ onSubmitted }: { onSubmitted: () => void; key?: string }) => {
  const [text, setText] = useState('');
  const [mood, setMood] = useState<Mood>('Love');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/confessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mood }),
      });
      if (res.ok) {
        onSubmitted();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto py-12 px-6"
    >
      <div className="glass-card rounded-3xl p-8 md:p-12">
        <h2 className="font-display text-3xl font-bold mb-2 text-center">Share Your Story</h2>
        <p className="text-slate-500 text-center mb-8">Your secret is safe with us. All submissions are completely anonymous.</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-bold uppercase tracking-wider text-slate-400">The Confession</label>
              <span className="text-[10px] font-bold bg-romantic-red/10 text-romantic-red px-2 py-1 rounded-full uppercase">Anonymous Mode Active</span>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 500))}
              placeholder="Pour your heart out anonymously..."
              className="w-full h-48 p-6 rounded-2xl border-romantic-red/10 focus:border-romantic-red focus:ring-romantic-red bg-white/50 backdrop-blur-sm transition-all resize-none text-lg italic"
              required
            />
            <div className="flex justify-between items-center mt-2">
              <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden mr-4">
                <div 
                  className="h-full bg-romantic-red transition-all duration-300" 
                  style={{ width: `${(text.length / 500) * 100}%` }}
                />
              </div>
              <span className="text-xs font-bold text-slate-400">{text.length}/500</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-slate-400 block mb-4">How are you feeling?</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MOODS.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setMood(m.label)}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all font-semibold ${
                    mood === m.label
                      ? 'border-romantic-red bg-romantic-red/5 text-romantic-red'
                      : 'border-slate-100 bg-white text-slate-500 hover:border-romantic-red/20'
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span className="text-sm">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-romantic-red/5 p-4 rounded-2xl border border-romantic-red/10 flex gap-3">
            <div className="text-romantic-red mt-0.5">🛡️</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              By submitting, you agree that your confession is shared anonymously. We do not store any personal data or IP addresses linked to your submission. Be respectful and mindful of campus guidelines.
            </p>
          </div>

          <button
            disabled={!text.trim() || isSubmitting}
            className="w-full h-14 bg-romantic-red text-white rounded-2xl font-bold text-lg shadow-xl shadow-romantic-red/20 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3"
          >
            <Send className="size-5" />
            {isSubmitting ? 'Sending...' : 'Submit Confession'}
          </button>
        </form>
      </div>
    </motion.div>
  );
};

const ConfessionCard = ({ confession, onReact, onComment, onDelete }: { confession: Confession; onReact: () => void; onComment: (text: string) => void; onDelete: () => void; key?: string }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const moodData = MOODS.find(m => m.label === confession.mood) || MOODS[0];

  const timeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-4 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Heart className="size-16 text-romantic-red fill-current" />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-romantic-red/10 flex items-center justify-center text-romantic-red">
            <Plus className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold">Anonymous</p>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{timeAgo(confession.timestamp)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full ${moodData.color}`}>
            {moodData.emoji} {moodData.label}
          </span>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Are you sure you want to delete this confession?')) {
                onDelete();
              }
            }}
            className="p-2 text-slate-400 hover:text-romantic-red transition-all rounded-full hover:bg-romantic-red/10 border border-transparent hover:border-romantic-red/20"
            title="Delete Confession"
          >
            <Trash2 className="size-5" />
          </button>
        </div>
      </div>

      <p className="text-slate-700 leading-relaxed text-lg italic font-medium">
        "{confession.text}"
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-romantic-red/5">
        <div className="flex items-center gap-6">
          <button 
            onClick={onReact}
            className="flex items-center gap-2 group/btn"
          >
            <Heart className="size-5 text-romantic-red group-hover/btn:scale-125 transition-transform fill-current" />
            <span className="text-xs font-bold text-slate-600">{confession.reactions}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 group/btn"
          >
            <MessageCircle className="size-5 text-slate-400 group-hover/btn:text-romantic-red transition-colors" />
            <span className="text-xs font-bold text-slate-600">{confession.comments.length}</span>
          </button>
        </div>
        <button 
          onClick={() => setShowComments(!showComments)}
          className="text-xs font-bold text-romantic-red flex items-center gap-1 hover:underline"
        >
          {showComments ? 'Hide Comments' : 'View Comments'}
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-6 space-y-4">
              {confession.comments.map(c => (
                <div key={c.id} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Anonymous</span>
                    <span className="text-[10px] text-slate-300">{timeAgo(c.timestamp)}</span>
                  </div>
                  <p className="text-sm text-slate-600">{c.text}</p>
                </div>
              ))}
              
              <div className="flex gap-2 mt-4">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 bg-white border-slate-100 rounded-xl text-sm focus:ring-romantic-red focus:border-romantic-red"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && commentText.trim()) {
                      onComment(commentText);
                      setCommentText('');
                    }
                  }}
                />
                <button
                  onClick={() => {
                    if (commentText.trim()) {
                      onComment(commentText);
                      setCommentText('');
                    }
                  }}
                  className="bg-romantic-red text-white p-2 rounded-xl hover:scale-105 transition-all"
                >
                  <Send className="size-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Feed = ({ confessions, onReact, onComment, onDelete }: { confessions: Confession[]; onReact: (id: string) => void; onComment: (id: string, text: string) => void; onDelete: (id: string) => void; key?: string }) => {
  const [filter, setFilter] = useState<Mood | 'All'>('All');
  const [sortBy, setSortBy] = useState<'Latest' | 'Most Loved'>('Latest');
  const [search, setSearch] = useState('');

  const filteredConfessions = confessions
    .filter(c => (filter === 'All' || c.mood === filter))
    .filter(c => c.text.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'Latest') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      return b.reactions - a.reactions;
    });

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setFilter('All')}
            className={`whitespace-nowrap px-6 py-2 rounded-full text-sm font-bold transition-all ${
              filter === 'All' ? 'bg-romantic-red text-white shadow-lg shadow-romantic-red/20' : 'bg-white text-slate-500 border border-slate-100'
            }`}
          >
            All
          </button>
          {MOODS.map(m => (
            <button
              key={m.label}
              onClick={() => setFilter(m.label)}
              className={`whitespace-nowrap px-6 py-2 rounded-full text-sm font-bold transition-all ${
                filter === m.label ? 'bg-romantic-red text-white shadow-lg shadow-romantic-red/20' : 'bg-white text-slate-500 border border-slate-100'
              }`}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search confessions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border-slate-100 rounded-full text-sm focus:ring-romantic-red focus:border-romantic-red"
            />
          </div>
          <div className="flex bg-white p-1 rounded-full border border-slate-100">
            <button
              onClick={() => setSortBy('Latest')}
              className={`p-2 rounded-full transition-all ${sortBy === 'Latest' ? 'bg-romantic-red text-white' : 'text-slate-400'}`}
              title="Latest"
            >
              <Clock className="size-4" />
            </button>
            <button
              onClick={() => setSortBy('Most Loved')}
              className={`p-2 rounded-full transition-all ${sortBy === 'Most Loved' ? 'bg-romantic-red text-white' : 'text-slate-400'}`}
              title="Most Loved"
            >
              <TrendingUp className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredConfessions.map((c) => (
            <ConfessionCard
              key={c.id}
              confession={c}
              onReact={() => onReact(c.id)}
              onComment={(text) => onComment(c.id, text)}
              onDelete={() => onDelete(c.id)}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredConfessions.length === 0 && (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">💌</div>
          <h3 className="text-xl font-bold text-slate-400">No confessions found yet.</h3>
          <p className="text-slate-400">Be the first to share your story!</p>
        </div>
      )}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [page, setPage] = useState('home');
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [stats, setStats] = useState({ count: 0, totalReactions: 0 });

  const fetchData = async () => {
    try {
      const [confRes, statsRes] = await Promise.all([
        fetch('/api/confessions'),
        fetch('/api/stats')
      ]);
      if (confRes.ok) setConfessions(await confRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const handleReact = async (id: string) => {
    try {
      const res = await fetch('/api/confessions/react', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: id })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (id: string, text: string) => {
    try {
      const res = await fetch('/api/confessions/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: id, comment: text }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch('/api/confessions/delete', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: id }) // 'id' is the confession text
      });
      
      if (res.ok) {
        fetchData();
      } else {
        const errData = await res.json();
        alert(`Failed to delete: ${errData.error || 'Unknown error'}. Check if you have enabled DELETE permissions in Supabase RLS policies.`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error while trying to delete.');
    }
  };

  return (
    <div className="min-h-screen relative">
      <FloatingHearts />
      <Navbar onNavigate={setPage} currentPage={page} />
      
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <Home key="home" onNavigate={setPage} stats={stats} />
          )}
          {page === 'submit' && (
            <SubmissionForm key="submit" onSubmitted={() => { setPage('feed'); fetchData(); }} />
          )}
          {page === 'feed' && (
            <Feed key="feed" confessions={confessions} onReact={handleReact} onComment={handleComment} onDelete={handleDelete} />
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 mt-20 py-12 border-t border-romantic-red/10 bg-white/40 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Heart className="size-4 text-romantic-red fill-current" />
            <p className="text-slate-600 font-medium text-sm">Made with love for ASIET</p>
          </div>
          <div className="flex gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <a href="#" className="hover:text-romantic-red transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-romantic-red transition-colors">Guidelines</a>
            <a href="#" className="hover:text-romantic-red transition-colors">Contact</a>
          </div>
          <p className="text-slate-400 text-xs">© 2024 Confessions by ASIET</p>
        </div>
      </footer>
    </div>
  );
}
