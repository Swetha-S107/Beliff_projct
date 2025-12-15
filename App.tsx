import React, { useState, useEffect, useRef } from 'react';
import { User, UserTier, View, Crop, DiseaseAnalysis, ForumPost, ChatMessage } from './types';
import { Layout } from './components/Layout';
import { Navigation } from './components/Navigation';
import { MOCK_CROPS, MOCK_WEATHER, MOCK_FORUM_POSTS } from './services/mockData';
import { analyzeCropImage, getAIWeatherTips, chatWithFarmerFriend } from './services/geminiService';
import { 
  Loader2, Camera, Upload, ArrowRight, Lock, Droplets, Wind, Search, 
  CheckCircle, XCircle, AlertTriangle, Leaf, CloudSun, LogOut, Users, 
  MessageCircle, Send, ThumbsUp, Edit2, CreditCard, ShieldCheck, 
  Sprout, Sun, CloudRain, MapPin, Activity, BookOpen, Award, 
  Sparkles, Mail, RefreshCw, MessageSquare, Settings, Phone
} from 'lucide-react';

// --- AUTH UTILS ---

interface StoredUser extends User {
  password: string;
}

// Persistent Storage for User Accounts (Database)
const DB_KEY = 'farmer_users_db';
// Temporary Session Storage for Active Login (Clears on browser close)
const SESSION_KEY = 'farmer_current_session';

const getStoredUsers = (): StoredUser[] => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : [];
};

const saveUserToDB = (user: StoredUser) => {
  const users = getStoredUsers();
  users.push(user);
  localStorage.setItem(DB_KEY, JSON.stringify(users));
};

const updateUserInDB = (user: StoredUser) => {
  const users = getStoredUsers();
  const index = users.findIndex(u => u.email === user.email);
  if (index !== -1) {
    users[index] = user;
    localStorage.setItem(DB_KEY, JSON.stringify(users));
  }
};

// --- SUB-COMPONENTS (Pages) ---

// Payment Modal
const PaymentModal: React.FC<{ onClose: () => void, onPay: () => void }> = ({ onClose, onPay }) => {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onPay();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-400 to-amber-600"></div>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
           <XCircle className="w-6 h-6" />
        </button>

        <div className="text-center mt-4 mb-6">
           <div className="bg-amber-100 dark:bg-amber-900/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
              <Award className="w-8 h-8 text-amber-600 dark:text-amber-400" />
           </div>
           <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Premium Upgrade</h3>
           <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Unlock full potential of your farm</p>
        </div>

        <div className="space-y-4 mb-8">
           <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-slate-700 rounded-xl border border-gray-100 dark:border-slate-600">
              <span className="font-bold text-gray-700 dark:text-gray-200">1 Year Plan</span>
              <span className="font-bold text-xl text-leaf-700 dark:text-leaf-400">₹499</span>
           </div>
           <div className="text-xs text-center text-gray-400">
             <p className="flex items-center justify-center gap-1"><ShieldCheck className="w-3 h-3" /> Secure Payment via UPI/Card</p>
           </div>
        </div>

        <button 
          onClick={handlePay} 
          disabled={processing}
          className="w-full bg-leaf-600 text-white font-bold py-4 rounded-xl shadow-xl hover:bg-leaf-700 transition-all flex justify-center items-center gap-2 text-lg transform hover:scale-[1.02] disabled:opacity-70 disabled:scale-100"
        >
          {processing ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Pay Securely <CreditCard className="w-5 h-5" /></>}
        </button>
      </div>
    </div>
  );
};

// 0. LANDING PAGE
const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-y-auto no-scrollbar bg-transparent">
      {/* Background Image - Fixed */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-black">
        <img
          src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=2574"
          alt="Agriculture Background"
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-leaf-900/90 dark:to-slate-900/90"></div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col">

        {/* --- HERO SECTION --- */}
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-fade-in relative">
          
           {/* Logo Badge */}
           <div className="bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 mb-8 flex items-center gap-2 shadow-xl animate-fade-in-down">
              <Leaf className="w-5 h-5 text-leaf-400" />
              <span className="text-leaf-100 font-bold tracking-wider text-sm uppercase">The #1 App for Modern Farmers</span>
           </div>

           {/* Main Heading */}
           <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight drop-shadow-2xl max-w-4xl leading-tight">
             Protect Your Crops, <br/>
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-leaf-300 via-yellow-300 to-leaf-300 animate-gradient-x">Secure Your Future</span>
           </h1>

           {/* Subtitle */}
           <p className="text-lg md:text-2xl text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed font-medium drop-shadow-lg">
              Identify diseases instantly with AI, get localized weather alerts, and access expert farming guides—all in one free app.
           </p>

           {/* CTA Button */}
           <button
             onClick={onGetStarted}
             className="bg-leaf-600 hover:bg-leaf-500 text-white px-12 py-5 rounded-full text-xl font-bold shadow-2xl shadow-leaf-500/40 transition-all transform hover:scale-105 flex items-center gap-3 border-4 border-leaf-500/30 group"
           >
             Get Started Free <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
           </button>
        </div>

        {/* --- INFO SECTIONS --- */}
        <div className="bg-white dark:bg-slate-900 rounded-t-[40px] shadow-[0_-20px_60px_rgba(0,0,0,0.5)] relative overflow-hidden">
           {/* Section 1: Importance of Agriculture */}
           <div className="py-20 px-6 max-w-6xl mx-auto text-center">
              <h2 className="text-leaf-600 font-bold text-sm tracking-widest uppercase mb-3">Why It Matters</h2>
              <h3 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-12">Agriculture is the Heart of Civilization</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="p-8 bg-leaf-50 dark:bg-slate-800 rounded-3xl">
                    <div className="w-16 h-16 bg-leaf-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">🌾</div>
                    <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Food Security</h4>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Healthy crops ensure no one goes hungry. Maximizing yield is essential.</p>
                 </div>
                 <div className="p-8 bg-amber-50 dark:bg-slate-800 rounded-3xl">
                    <div className="w-16 h-16 bg-amber-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">💰</div>
                    <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Economic Growth</h4>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Farming supports millions of livelihoods and boosts the economy.</p>
                 </div>
                 <div className="p-8 bg-blue-50 dark:bg-slate-800 rounded-3xl">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">🌍</div>
                    <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Sustainability</h4>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Smart farming reduces waste and protects soil health.</p>
                 </div>
              </div>
              
              <p className="text-gray-400 text-xs mt-20">© {new Date().getFullYear()} Farmer's Friend. Empowering Agriculture.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

// 1. AUTH SCREEN
type AuthView = 'LOGIN' | 'REGISTER' | 'FORGOT_PASS' | 'RESET_PASS';

const AuthScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [view, setView] = useState<AuthView>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setError('');
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
  }, [view]);

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email || !password) {
      setError("All fields are required.");
      return;
    }
    if (!validateEmail(email)) {
      setError("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    
    // Check for duplicate email in local "Database"
    const users = getStoredUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      setError("This email already exists. Please login instead.");
      return;
    }

    const newUser: StoredUser = {
      id: 'user-' + Date.now(),
      name: name.trim(),
      email: email.trim(),
      password: password,
      tier: UserTier.FREE
    };

    saveUserToDB(newUser);
    onLogin(newUser);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    const users = getStoredUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (user) {
      onLogin(user);
    } else {
      setError("Invalid email or password. Please try again.");
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const users = getStoredUsers();
    const userExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());

    if (userExists) {
      setSuccess(`Reset link sent to ${email}. Please check your inbox.`);
      // Simulating verification delay
      setTimeout(() => {
        setSuccess("");
        setView('RESET_PASS');
      }, 2500);
    } else {
      setError("No account found with this email.");
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const users = getStoredUsers();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (userIndex !== -1) {
      const updatedUser = { ...users[userIndex], password: password };
      users[userIndex] = updatedUser;
      localStorage.setItem(DB_KEY, JSON.stringify(users)); // Save to DB
      
      setSuccess("Password reset successfully! Redirecting to login...");
      setTimeout(() => setView('LOGIN'), 2000);
    } else {
      setError("Error resetting password. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 relative">
      <div className="fixed inset-0 z-0 bg-leaf-900">
        <img 
          src="https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=2576" 
          alt="Lush Green Plants" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-900/90 to-black/20 backdrop-blur-[1px]"></div>
      </div>

      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/30 relative z-10 animate-fade-in-up">
        <div className="p-8 text-center pb-0">
           <div className="mx-auto bg-leaf-500/80 w-16 h-16 rounded-full flex items-center justify-center mb-4 border border-white/20 backdrop-blur-sm shadow-lg">
              <Leaf className="w-8 h-8 text-white" />
           </div>
           <h2 className="text-3xl font-bold text-white mb-2 drop-shadow-md">
             {view === 'LOGIN' ? 'Welcome Back' : view === 'REGISTER' ? 'Join Farmer\'s Friend' : view === 'FORGOT_PASS' ? 'Recover Account' : 'New Password'}
           </h2>
           <p className="text-leaf-50 text-sm font-medium opacity-90">
             {view === 'LOGIN' ? 'Enter your details to access your dashboard' : view === 'REGISTER' ? 'Create a new account to get started' : view === 'FORGOT_PASS' ? 'Enter your email to reset password' : 'Create a secure password'}
           </p>
        </div>
        
        <div className="p-8 pt-6">
          {error && <div className="bg-red-500/80 text-white p-3 rounded-xl mb-4 text-sm font-bold text-center border border-red-400 backdrop-blur-md animate-pulse">{error}</div>}
          {success && <div className="bg-green-500/80 text-white p-3 rounded-xl mb-4 text-sm font-bold text-center border border-green-400 backdrop-blur-md animate-bounce-slow">{success}</div>}

          {view === 'LOGIN' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-white mb-1 shadow-black/50 drop-shadow-md">Email Address</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="email@example.com" />
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-1 shadow-black/50 drop-shadow-md">Password</label>
                <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="Password" />
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={() => setView('FORGOT_PASS')} className="text-white text-xs font-bold hover:underline">Forgot Password?</button>
              </div>
              <button type="submit" className="w-full bg-leaf-600 hover:bg-leaf-500 text-white font-bold py-4 rounded-xl shadow-xl transition-all flex justify-center items-center border border-leaf-400 transform hover:scale-[1.02] text-lg mt-2">
                Login Now <ArrowRight className="ml-2 w-5 h-5" />
              </button>
            </form>
          )}

          {view === 'REGISTER' && (
            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-white mb-1">Full Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="Your Name" />
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-1">Email Address</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="email@example.com" />
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-1">Password</label>
                <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="6+ characters" />
              </div>
              <button type="submit" className="w-full bg-leaf-600 hover:bg-leaf-500 text-white font-bold py-4 rounded-xl shadow-xl transition-all flex justify-center items-center border border-leaf-400 transform hover:scale-[1.02] text-lg mt-2">
                Create Account <ArrowRight className="ml-2 w-5 h-5" />
              </button>
            </form>
          )}

          {view === 'FORGOT_PASS' && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-white mb-1">Enter your registered email</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="email@example.com" />
              </div>
              <button type="submit" className="w-full bg-leaf-600 hover:bg-leaf-500 text-white font-bold py-4 rounded-xl shadow-xl transition-all flex justify-center items-center border border-leaf-400 transform hover:scale-[1.02] text-lg mt-2">
                Send Reset Link <Mail className="ml-2 w-5 h-5" />
              </button>
              <button type="button" onClick={() => setView('LOGIN')} className="w-full text-white font-bold py-2 mt-2 hover:underline text-sm">Back to Login</button>
            </form>
          )}

          {view === 'RESET_PASS' && (
             <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="bg-white/20 p-3 rounded-lg text-white text-xs mb-2 border border-white/30">
                <span className="font-bold">✅ Verification Successful.</span> You can now set a new password for <b>{email}</b>.
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-1">New Password</label>
                <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="New Password" />
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-1">Confirm Password</label>
                <input required type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full px-4 py-3 bg-white/90 border border-white/50 rounded-xl focus:ring-4 focus:ring-leaf-500/50 outline-none placeholder-gray-400 text-gray-900 font-bold" placeholder="Confirm Password" />
              </div>
              <button type="submit" className="w-full bg-leaf-600 hover:bg-leaf-500 text-white font-bold py-4 rounded-xl shadow-xl transition-all flex justify-center items-center border border-leaf-400 transform hover:scale-[1.02] text-lg mt-2">
                Reset Password <RefreshCw className="ml-2 w-5 h-5" />
              </button>
            </form>
          )}

           {(view === 'LOGIN' || view === 'REGISTER') && (
             <div className="mt-6 text-center">
              <button onClick={() => setView(view === 'LOGIN' ? 'REGISTER' : 'LOGIN')} className="text-sm text-white font-semibold hover:text-leaf-200 hover:underline drop-shadow-md transition-colors">
                {view === 'LOGIN' ? "New here? Create an account" : "Already have an account? Login"}
              </button>
            </div>
           )}
        </div>
      </div>
    </div>
  );
};

// 2. DASHBOARD
const Dashboard: React.FC<{ onChangeView: (view: View) => void, user: User }> = ({ onChangeView, user }) => {
  const [quote, setQuote] = useState("");
  useEffect(() => {
    const quotes = ["To plant a garden is to believe in tomorrow. 🌻", "Farmers are the founders of civilization. 🌾", "Agriculture is the most noble employment. 🚜", "Every day is a fresh start on the farm. 🌅"];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  const cards = [
    { id: 'DETECTOR', title: 'Disease Detector', subtitle: 'Identify & Cure', icon: Camera },
    { id: 'LIBRARY', title: 'Crop Library', subtitle: 'Growing Guides', icon: BookOpen },
    { id: 'FORUM', title: 'Community Forum', subtitle: 'Ask Experts', icon: Users },
    { id: 'CHATBOT', title: 'Ask AI Friend', subtitle: 'Instant Advice', icon: MessageCircle }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <div className="mt-6 mb-8 animate-fade-in-down">
        <div className="bg-gradient-to-r from-leaf-50 to-white dark:from-slate-800 dark:to-slate-700 p-6 rounded-[28px] shadow-sm border border-leaf-100 dark:border-slate-600 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles className="w-24 h-24 text-yellow-500" /></div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4">
             <div className="bg-white dark:bg-slate-600 p-3 rounded-full shadow-md border border-leaf-50 dark:border-slate-500"><span className="text-3xl">👋</span></div>
             <div>
                <h1 className="text-3xl font-extrabold text-leaf-900 dark:text-white font-serif tracking-tight mb-2">Welcome Home, {user.name.split(' ')[0]}!</h1>
                <p className="text-leaf-700 dark:text-leaf-200 font-medium italic text-sm sm:text-base opacity-90">✨ "{quote}"</p>
             </div>
          </div>
        </div>
      </div>
      <div className="bg-white/40 dark:bg-slate-800/60 backdrop-blur-md border border-white/50 dark:border-slate-600 rounded-[32px] p-6 shadow-xl relative overflow-hidden transition-all hover:shadow-2xl duration-500">
         <div className="relative z-10 text-leaf-900 dark:text-white">
           <div className="flex justify-between items-center mb-4">
              <span className="flex items-center gap-2 text-xs font-bold bg-white/50 dark:bg-slate-700/50 px-3 py-1.5 rounded-full border border-leaf-100 dark:border-slate-500 text-leaf-800 dark:text-gray-100"><MapPin className="w-3 h-3" /> {MOCK_WEATHER.location}</span>
              <CloudSun className="w-8 h-8 text-leaf-700 dark:text-yellow-400 animate-bounce-slow" />
           </div>
           <div className="flex items-baseline gap-2 mb-6">
             <span className="text-7xl font-bold tracking-tighter text-leaf-900 dark:text-white">{MOCK_WEATHER.temp}°</span>
             <span className="text-xl font-bold opacity-80">{MOCK_WEATHER.condition}</span>
           </div>
           <div className="grid grid-cols-3 gap-2 text-center">
              <div className="flex flex-col items-center gap-1 border-r border-leaf-900/10 dark:border-white/20"><Droplets className="w-5 h-5 text-leaf-700 dark:text-blue-300" /><span className="text-[10px] font-bold opacity-70">Humidity</span><span className="font-bold text-sm">{MOCK_WEATHER.humidity}%</span></div>
              <div className="flex flex-col items-center gap-1 border-r border-leaf-900/10 dark:border-white/20"><Wind className="w-5 h-5 text-leaf-700 dark:text-blue-300" /><span className="text-[10px] font-bold opacity-70">Wind</span><span className="font-bold text-sm">{MOCK_WEATHER.windSpeed} km/h</span></div>
               <div className="flex flex-col items-center gap-1"><CloudRain className="w-5 h-5 text-leaf-700 dark:text-blue-300" /><span className="text-[10px] font-bold opacity-70">Rain</span><span className="font-bold text-sm">{MOCK_WEATHER.rainfall}</span></div>
           </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
         {cards.map((card) => {
            const Icon = card.icon;
            return (
               <button key={card.id} onClick={() => onChangeView(card.id as View)} className="bg-white dark:bg-slate-800 rounded-[24px] p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center gap-3 border border-leaf-50 dark:border-slate-700 active:scale-95 group relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-leaf-50 to-transparent dark:from-slate-700 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="bg-leaf-50 dark:bg-slate-700 p-4 rounded-full group-hover:bg-leaf-100 dark:group-hover:bg-slate-600 transition-colors relative z-10"><Icon className="w-8 h-8 text-leaf-700 dark:text-leaf-400" /></div>
                  <div className="relative z-10"><h3 className="text-lg font-bold text-leaf-900 dark:text-white leading-tight">{card.title}</h3><p className="text-leaf-600/80 dark:text-gray-400 text-xs font-medium mt-1">{card.subtitle}</p></div>
               </button>
            );
         })}
      </div>
    </div>
  );
};

// 3. DETECTOR
const Detector: React.FC<{ user: User, onUpgrade: () => void }> = ({ user, onUpgrade }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiseaseAnalysis | null>(null);
  const [solutionType, setSolutionType] = useState<'ALL' | 'ORGANIC' | 'CHEMICAL'>('ALL');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setImage(reader.result as string); setResult(null); setSolutionType('ALL'); };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    const analysis = await analyzeCropImage(image);
    setResult(analysis);
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-leaf-900 dark:text-white drop-shadow-sm flex items-center gap-2"><Camera className="w-6 h-6"/> Disease Detector</h2>
      <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-3xl p-6 shadow-xl border-2 border-dashed border-leaf-300 dark:border-slate-600 flex flex-col items-center justify-center gap-4 min-h-[300px] relative overflow-hidden group hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors">
        {image ? (
          <>
            <img src={image} alt="Preview" className="w-full h-64 object-cover rounded-xl shadow-md" />
            <button onClick={() => setImage(null)} className="absolute top-4 right-4 bg-white/90 p-2 rounded-full text-gray-700 shadow-lg hover:text-red-500 transition-colors"><XCircle className="w-6 h-6" /></button>
          </>
        ) : (
          <div className="text-center space-y-4">
            <div className="bg-leaf-50 dark:bg-slate-700 p-6 rounded-full inline-block group-hover:scale-110 transition-transform shadow-md"><Camera className="w-12 h-12 text-leaf-600 dark:text-leaf-400" /></div>
            <div><p className="font-bold text-gray-900 dark:text-white text-lg">Take a photo or upload</p><p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Supported: JPG, PNG</p></div>
            <div className="flex gap-4 justify-center w-full max-w-xs mx-auto">
              <label className="cursor-pointer bg-leaf-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-leaf-700 transition-all flex items-center gap-2 flex-1 justify-center transform hover:scale-105 border border-leaf-400"><Camera className="w-5 h-5" /> Capture<input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} /></label>
              <label className="cursor-pointer bg-white dark:bg-slate-700 text-gray-700 dark:text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-slate-600 transition-all flex items-center gap-2 border border-gray-200 dark:border-slate-500 flex-1 justify-center shadow-sm"><Upload className="w-5 h-5" /> Upload<input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} /></label>
            </div>
          </div>
        )}
      </div>
      {image && !result && (
        <button onClick={handleAnalyze} disabled={loading} className="w-full bg-leaf-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-black/20 flex justify-center items-center gap-3 disabled:opacity-70 transition-all transform hover:scale-[1.01] border border-leaf-400">{loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Analyze Crop Health'}</button>
      )}
      {result && (
        <div className="bg-white/95 dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden animate-fade-in-up border border-gray-100 dark:border-slate-700">
          <div className={`p-6 ${result.isHealthy ? 'bg-green-100/90 dark:bg-green-900/40' : 'bg-red-50/90 dark:bg-red-900/40'} border-b border-gray-100 dark:border-slate-700`}>
             <div className="flex items-center gap-3 mb-2">{result.isHealthy ? <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" /> : <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />}<h3 className="text-xl font-bold text-gray-900 dark:text-white">{result.diseaseName}</h3></div>
             <p className="text-gray-800 dark:text-gray-200 leading-relaxed font-medium">{result.description}</p>
          </div>
          <div className="p-6 space-y-6">
            <div className="relative">
              <div className="flex justify-between items-center mb-4"><h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-lg">💊 Treatment Plan {user.tier === UserTier.FREE && <Lock className="w-4 h-4 text-amber-500" />}</h4>
                {user.tier === UserTier.PREMIUM && (<div className="flex bg-gray-100 dark:bg-slate-700 rounded-lg p-1 shadow-inner"><button onClick={() => setSolutionType('ORGANIC')} className={`px-3 py-1 text-xs font-bold rounded-md ${solutionType === 'ORGANIC' ? 'bg-green-500 text-white' : 'text-gray-500'}`}>Organic</button><button onClick={() => setSolutionType('CHEMICAL')} className={`px-3 py-1 text-xs font-bold rounded-md ${solutionType === 'CHEMICAL' ? 'bg-blue-500 text-white' : 'text-gray-500'}`}>Chemical</button><button onClick={() => setSolutionType('ALL')} className={`px-3 py-1 text-xs font-bold rounded-md ${solutionType === 'ALL' ? 'bg-gray-500 text-white' : 'text-gray-500'}`}>All</button></div>)}
              </div>
              {user.tier === UserTier.PREMIUM ? (
                <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
                   {(solutionType === 'ALL' || solutionType === 'CHEMICAL') && (<div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl border border-blue-100 dark:border-blue-800 shadow-sm"><p className="font-bold text-blue-900 dark:text-blue-300 mb-2 uppercase text-xs tracking-wider">Chemical Control</p><p className="mb-2 font-medium">{result.treatment}</p><ul className="list-disc pl-5 space-y-1 text-blue-800 dark:text-blue-200">{result.pesticides.map((p, i) => <li key={i}>{p}</li>)}</ul></div>)}
                   {(solutionType === 'ALL' || solutionType === 'ORGANIC') && (<div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-2xl border border-green-100 dark:border-green-800 shadow-sm"><p className="font-bold text-green-900 dark:text-green-300 mb-2 uppercase text-xs tracking-wider">Organic Solution</p><p className="font-medium text-green-800 dark:text-green-200">{result.organicSolution}</p></div>)}
                   <div className="bg-gray-50 dark:bg-slate-700/50 p-5 rounded-2xl border border-gray-200 dark:border-slate-600"><p className="font-bold text-gray-900 dark:text-white mb-2 uppercase text-xs tracking-wider">Prevention</p><ul className="list-disc pl-5 mt-1 space-y-1 text-gray-700 dark:text-gray-300">{result.prevention.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-xl">
                  <div className="filter blur-sm select-none opacity-40 space-y-4 p-4 bg-gray-50 dark:bg-slate-800"><p className="h-4 bg-gray-300 dark:bg-slate-600 rounded w-3/4"></p><p className="h-4 bg-gray-300 dark:bg-slate-600 rounded w-full"></p><p className="h-4 bg-gray-300 dark:bg-slate-600 rounded w-5/6"></p><div className="h-24 bg-gray-200 dark:bg-slate-600 rounded-xl mt-4"></div></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10 p-4"><div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-amber-100 dark:border-amber-900/50 max-w-xs"><div className="bg-amber-100 dark:bg-amber-900/50 p-3 rounded-full inline-block mb-3"><Lock className="w-6 h-6 text-amber-600 dark:text-amber-400" /></div><h5 className="font-bold text-gray-900 dark:text-white text-lg">Premium Insight</h5><p className="text-xs text-gray-600 dark:text-gray-300 mb-5 leading-relaxed">Upgrade to see detailed chemical dosages, organic alternatives, and prevention guides.</p><button onClick={onUpgrade} className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-lg transition-all w-full">Unlock Solutions</button></div></div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 4. FORUM
const Forum: React.FC<{ user: User }> = ({ user }) => {
  const [posts, setPosts] = useState<ForumPost[]>(MOCK_FORUM_POSTS);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle || !newPostContent) return;
    const post: ForumPost = { id: Date.now().toString(), author: user.name, title: newPostTitle, content: newPostContent, category: 'General', likes: 0, comments: 0, timestamp: 'Just now' };
    setPosts([post, ...posts]); setNewPostTitle(''); setNewPostContent(''); setShowNewPost(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center"><h2 className="text-2xl font-bold text-leaf-900 dark:text-white drop-shadow-sm flex items-center gap-2"><Users className="w-6 h-6"/> Community Forum</h2><button onClick={() => setShowNewPost(!showNewPost)} className="bg-leaf-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-leaf-700 transition-all flex items-center gap-2"><Edit2 className="w-4 h-4" /> New Post</button></div>
      {showNewPost && (
        <form onSubmit={handlePost} className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-xl animate-fade-in-down border border-gray-100 dark:border-slate-700">
           <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-white">Create Discussion</h3>
           <input type="text" placeholder="Topic Title..." value={newPostTitle} onChange={e => setNewPostTitle(e.target.value)} className="w-full mb-3 p-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl outline-none focus:border-leaf-500 font-bold dark:text-white" />
           <textarea placeholder="Share your question or experience..." value={newPostContent} onChange={e => setNewPostContent(e.target.value)} className="w-full mb-4 p-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl outline-none focus:border-leaf-500 min-h-[100px] dark:text-white" />
           <div className="flex justify-end gap-3"><button type="button" onClick={() => setShowNewPost(false)} className="text-gray-500 dark:text-gray-400 font-bold px-4 py-2">Cancel</button><button type="submit" className="bg-leaf-600 text-white font-bold px-6 py-2 rounded-xl shadow-md hover:bg-leaf-700">Post</button></div>
        </form>
      )}
      <div className="space-y-4">
        {posts.map(post => (
          <div key={post.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow">
             <div className="flex justify-between items-start mb-3"><div><span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md mb-2 inline-block ${post.category === 'Disease' ? 'bg-red-100 text-red-700' : post.category === 'Organic' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{post.category}</span><h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight">{post.title}</h3></div><span className="text-xs text-gray-400 font-medium whitespace-nowrap">{post.timestamp}</span></div>
             <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{post.content}</p>
             <div className="flex items-center justify-between pt-3 border-t border-gray-50 dark:border-slate-700"><div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400"><div className="w-6 h-6 rounded-full bg-leaf-100 dark:bg-leaf-900 flex items-center justify-center text-leaf-700 dark:text-leaf-300">{post.author.charAt(0)}</div>{post.author}</div><div className="flex items-center gap-4 text-gray-400 text-sm"><button className="flex items-center gap-1 hover:text-leaf-600"><ThumbsUp className="w-4 h-4" /> {post.likes}</button><button className="flex items-center gap-1 hover:text-leaf-600"><MessageSquare className="w-4 h-4" /> {post.comments}</button></div></div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. CHATBOT
const ChatBot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: '1', role: 'model', text: 'Hello! I am your AI farming assistant. Ask me anything about crops, diseases, or weather! 🌱' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);
  
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault(); if (!input.trim()) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: input }]);
    setInput(''); setLoading(true);
    const responseText = await chatWithFarmerFriend(input);
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: responseText }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] sm:h-[600px] bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden border border-gray-200 dark:border-slate-700">
      <div className="bg-leaf-600 p-4 text-white flex items-center gap-3 shadow-md z-10"><div className="bg-white/20 p-2 rounded-full backdrop-blur-sm"><MessageCircle className="w-6 h-6" /></div><div><h3 className="font-bold text-lg">Farm Assistant</h3><p className="text-xs text-leaf-100 flex items-center gap-1"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> Online</p></div></div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-slate-900/50">
        {messages.map((msg) => (<div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[80%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${msg.role === 'user' ? 'bg-leaf-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-slate-700 rounded-bl-none'}`}>{msg.text}</div></div>))}
        {loading && (<div className="flex justify-start"><div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 dark:border-slate-700 flex gap-2 items-center"><span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span><span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span><span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span></div></div>)}
      </div>
      <form onSubmit={handleSend} className="p-3 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 flex gap-2"><input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about your crops..." className="flex-1 bg-gray-100 dark:bg-slate-700 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-leaf-500 outline-none dark:text-white" /><button type="submit" disabled={loading || !input.trim()} className="bg-leaf-600 text-white p-3 rounded-xl hover:bg-leaf-700 transition-colors disabled:opacity-50 shadow-md"><Send className="w-5 h-5" /></button></form>
    </div>
  );
};

// 6. CROP LIBRARY
const CropLibrary: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const categories = ['All', 'Grain', 'Vegetable', 'Fruit', 'Commercial'];
  const filteredCrops = MOCK_CROPS.filter(crop => (selectedCategory === 'All' || crop.category === selectedCategory) && crop.name.toLowerCase().includes(searchTerm.toLowerCase()));
  
  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-leaf-900 dark:text-white drop-shadow-sm flex items-center gap-2"><BookOpen className="w-6 h-6"/> Crop Library</h2>
      <div className="sticky top-20 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 space-y-3">
         <div className="relative"><Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" /><input type="text" placeholder="Search crops..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-leaf-500 outline-none dark:text-white" /></div>
         <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">{categories.map(cat => (<button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-leaf-600 text-white shadow-md' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600'}`}>{cat}</button>))}</div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{filteredCrops.map(crop => (<div key={crop.id} onClick={() => setSelectedCrop(crop)} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm overflow-hidden border border-gray-100 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"><div className="h-32 overflow-hidden relative"><img src={crop.image} alt={crop.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /><div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div><span className="absolute bottom-2 left-2 text-white text-xs font-bold px-2 py-1 bg-black/30 backdrop-blur-md rounded-lg border border-white/20">{crop.category}</span></div><div className="p-3"><h3 className="font-bold text-gray-900 dark:text-white truncate">{crop.name}</h3><p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1"><Sun className="w-3 h-3" /> {crop.climate}</p></div></div>))}</div>
      {selectedCrop && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedCrop(null)}>
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg sm:rounded-3xl rounded-t-[32px] overflow-hidden shadow-2xl relative max-h-[90vh] overflow-y-auto animate-slide-up" onClick={e => e.stopPropagation()}>
              <div className="relative h-64"><img src={selectedCrop.image} alt={selectedCrop.name} className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div><button onClick={() => setSelectedCrop(null)} className="absolute top-4 right-4 bg-black/30 backdrop-blur-md p-2 rounded-full text-white hover:bg-white hover:text-black transition-all"><XCircle className="w-6 h-6" /></button><div className="absolute bottom-0 left-0 p-6 w-full"><span className="text-leaf-300 text-xs font-bold uppercase tracking-wider mb-1 block">{selectedCrop.category}</span><h2 className="text-3xl font-bold text-white mb-2">{selectedCrop.name}</h2><div className="flex gap-3 text-white/80 text-sm font-medium"><span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10">{selectedCrop.duration}</span><span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10">{selectedCrop.sowingTime}</span></div></div></div>
              <div className="p-6 space-y-6">
                 <div className="grid grid-cols-2 gap-4"><div className="bg-blue-50 dark:bg-slate-800 p-4 rounded-2xl border border-blue-100 dark:border-slate-700"><span className="text-xs font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider block mb-1">Water</span><span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Droplets className="w-4 h-4 text-blue-500" /> {selectedCrop.water}</span></div><div className="bg-amber-50 dark:bg-slate-800 p-4 rounded-2xl border border-amber-100 dark:border-slate-700"><span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block mb-1">Soil</span><span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Activity className="w-4 h-4 text-amber-500" /> {selectedCrop.soil}</span></div></div>
                 <div><h3 className="font-bold text-gray-900 dark:text-white text-lg mb-3 flex items-center gap-2"><Sprout className="w-5 h-5 text-leaf-600" /> Farming Steps</h3><div className="space-y-3 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-200 dark:before:bg-slate-700">{selectedCrop.steps.map((step, idx) => (<div key={idx} className="flex gap-4 relative"><div className="w-6 h-6 rounded-full bg-leaf-500 border-4 border-white dark:border-slate-900 z-10 shrink-0"></div><p className="text-gray-700 dark:text-gray-300 font-medium pt-0.5">{step}</p></div>))}</div></div>
                 <div className="bg-gray-50 dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700"><h3 className="font-bold text-gray-900 dark:text-white mb-2 text-sm uppercase tracking-wider">Fertilizer Recommendation</h3><p className="text-gray-600 dark:text-gray-300">{selectedCrop.fertilizer}</p></div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// 7. WEATHER MODULE
const WeatherModule: React.FC = () => {
  const [tips, setTips] = useState<string>("Loading personalized tips...");
  useEffect(() => { getAIWeatherTips(MOCK_WEATHER).then(setTips); }, []);
  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-leaf-900 dark:text-white drop-shadow-sm flex items-center gap-2"><CloudSun className="w-6 h-6"/> Weather Forecast</h2>
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-[32px] p-8 shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 right-0 p-8 opacity-20 animate-pulse"><Sun className="w-40 h-40 text-yellow-300" /></div>
         <div className="relative z-10"><div className="flex justify-between items-start mb-8"><div><h3 className="text-2xl font-bold mb-1">{MOCK_WEATHER.location}</h3><p className="text-blue-100 text-sm font-medium">{new Date().toDateString()}</p></div><div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/20"><span className="font-bold">{MOCK_WEATHER.condition}</span></div></div><div className="flex items-center gap-6 mb-8"><span className="text-8xl font-bold tracking-tighter">{MOCK_WEATHER.temp}°</span><div className="space-y-2"><div className="flex items-center gap-2 text-blue-100"><Droplets className="w-5 h-5" /><span className="font-medium">{MOCK_WEATHER.humidity}% Humidity</span></div><div className="flex items-center gap-2 text-blue-100"><Wind className="w-5 h-5" /><span className="font-medium">{MOCK_WEATHER.windSpeed} km/h Wind</span></div></div></div></div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg border border-gray-100 dark:border-slate-700 relative overflow-hidden"><div className="absolute top-0 left-0 w-1.5 h-full bg-leaf-500"></div><h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2"><Sparkles className="w-5 h-5 text-leaf-500" /> AI Farming Advisory</h3><div className="prose dark:prose-invert prose-sm max-w-none text-gray-600 dark:text-gray-300 leading-relaxed bg-leaf-50/50 dark:bg-slate-700/30 p-4 rounded-xl">{tips}</div></div>
    </div>
  );
};

// 8. PROFILE & PREMIUM
const Profile: React.FC<{ user: User, onUpgrade: () => void, onLogout: () => void, onUpdateUser: (u: User) => void }> = ({ user, onUpgrade, onLogout, onUpdateUser }) => {
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({ notifications: true, darkMode: localStorage.getItem('theme') === 'dark', location: true });
  
  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => {
      const newVal = !prev[key];
      if (key === 'darkMode') {
        if (newVal) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); } 
        else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
      }
      return { ...prev, [key]: newVal };
    });
  };
  
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);

  const handleSaveProfile = () => {
    // Update local DB
    const users = getStoredUsers();
    const currentUserWithPass = users.find(u => u.email === user.email);
    if (currentUserWithPass) {
       const updated: StoredUser = { ...currentUserWithPass, name: editName, email: editEmail };
       updateUserInDB(updated);
       onUpdateUser({ ...user, name: editName, email: editEmail });
       setShowEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-leaf-900 dark:text-white drop-shadow-sm">My Profile</h2>
      <div className="bg-white/95 dark:bg-slate-800 backdrop-blur-sm rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-leaf-50 dark:bg-leaf-900 rounded-full blur-3xl opacity-50 -mr-10 -mt-10"></div>
        <div className="bg-gradient-to-br from-leaf-100 to-leaf-200 dark:from-leaf-800 dark:to-leaf-900 p-1 rounded-full shadow-inner relative z-10"><div className="w-16 h-16 rounded-full bg-leaf-500 flex items-center justify-center text-3xl font-bold text-white shadow-md">{user.name.charAt(0)}</div></div>
        <div className="relative z-10"><h3 className="font-bold text-xl text-gray-900 dark:text-white">{user.name}</h3><p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">{user.email}</p><div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm ${user.tier === UserTier.PREMIUM ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 border border-amber-200' : 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-gray-300 border border-gray-200 dark:border-slate-600'}`}>{user.tier === UserTier.PREMIUM ? '💎 PREMIUM MEMBER' : 'FREE PLAN'}</div></div>
      </div>
      {user.tier === UserTier.FREE && (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-3xl p-6 text-white shadow-xl shadow-amber-200/50 relative overflow-hidden group border border-amber-400">
           <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
           <div className="relative z-10"><h3 className="text-2xl font-bold mb-2 flex items-center gap-2">Upgrade to Premium 💎</h3><p className="text-amber-100 mb-6 text-sm font-medium">Get access to expert pesticide recommendations, select preference for Organic/Chemical, and 24/7 AI chat support.</p><button onClick={onUpgrade} className="w-full bg-white text-amber-600 font-bold py-3.5 rounded-xl shadow-lg hover:bg-amber-50 transition-colors transform hover:scale-[1.02]">Upgrade Now - ₹499/Year</button></div>
        </div>
      )}
      <div className="space-y-3">
        <button onClick={() => setShowEdit(true)} className="w-full bg-white dark:bg-slate-800 p-4 rounded-2xl text-left font-bold text-gray-800 dark:text-white shadow-sm border border-gray-100 dark:border-slate-700 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-700 hover:shadow-md transition-all group"><span className="flex items-center gap-3"><div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors"><Edit2 className="w-5 h-5 text-blue-500 dark:text-blue-400" /></div> Edit Profile</span> <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" /></button>
         <button onClick={() => setShowPassword(true)} className="w-full bg-white dark:bg-slate-800 p-4 rounded-2xl text-left font-bold text-gray-800 dark:text-white shadow-sm border border-gray-100 dark:border-slate-700 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-700 hover:shadow-md transition-all group"><span className="flex items-center gap-3"><div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg group-hover:bg-purple-100 dark:group-hover:bg-purple-900/50 transition-colors"><Lock className="w-5 h-5 text-purple-500 dark:text-purple-400" /></div> Change Password</span> <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-500 transition-colors" /></button>
         <button onClick={() => setShowSettings(true)} className="w-full bg-white dark:bg-slate-800 p-4 rounded-2xl text-left font-bold text-gray-800 dark:text-white shadow-sm border border-gray-100 dark:border-slate-700 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-700 hover:shadow-md transition-all group"><span className="flex items-center gap-3"><div className="p-2 bg-gray-50 dark:bg-slate-700 rounded-lg group-hover:bg-gray-100 dark:group-hover:bg-slate-600 transition-colors"><Settings className="w-5 h-5 text-gray-500 dark:text-gray-400" /></div> App Settings</span> <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-500 transition-colors" /></button>
        <button onClick={onLogout} className="w-full bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl text-left font-bold text-red-600 dark:text-red-400 shadow-sm border border-red-100/50 dark:border-red-900/50 flex justify-between items-center hover:bg-red-100 dark:hover:bg-red-900/30 mt-6 transition-all group"><span className="flex items-center gap-3"><div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg"><LogOut className="w-5 h-5 text-red-600 dark:text-red-400" /></div> Sign Out</span></button>
      </div>

      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
           <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl transform scale-100 transition-all">
              <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white">Edit Profile</h3>
              <div className="space-y-4">
                <div><label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">Full Name</label><input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full border-2 border-gray-100 dark:border-slate-600 rounded-xl p-3 mt-1 focus:border-leaf-500 focus:ring-0 outline-none font-medium dark:bg-slate-700 dark:text-white" /></div>
                <div><label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">Email</label><input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="w-full border-2 border-gray-100 dark:border-slate-600 rounded-xl p-3 mt-1 focus:border-leaf-500 focus:ring-0 outline-none font-medium dark:bg-slate-700 dark:text-white" /></div>
              </div>
              <div className="flex justify-end gap-3 mt-8"><button onClick={() => setShowEdit(false)} className="text-gray-500 dark:text-gray-400 font-bold px-4 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors">Cancel</button><button onClick={handleSaveProfile} className="bg-leaf-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-leaf-700 shadow-lg shadow-leaf-200 transition-all">Save Changes</button></div>
           </div>
        </div>
      )}

      {showPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
           <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl">
              <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white">Change Password</h3>
              <div className="space-y-4">
                 <input type="password" placeholder="Current Password" className="w-full border-2 border-gray-100 dark:border-slate-600 rounded-xl p-3 focus:border-leaf-500 focus:ring-0 outline-none font-medium dark:bg-slate-700 dark:text-white" />
                 <input type="password" placeholder="New Password" className="w-full border-2 border-gray-100 dark:border-slate-600 rounded-xl p-3 focus:border-leaf-500 focus:ring-0 outline-none font-medium dark:bg-slate-700 dark:text-white" />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                 <button onClick={() => setShowPassword(false)} className="text-gray-500 dark:text-gray-400 font-bold px-4 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors">Cancel</button>
                 <button onClick={() => setShowPassword(false)} className="bg-leaf-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-leaf-700 shadow-lg shadow-leaf-200 transition-all">Update</button>
              </div>
           </div>
        </div>
      )}

      {showSettings && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
           <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl">
              <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white">App Settings</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                    <span className="font-medium text-gray-700 dark:text-gray-200">Dark Mode</span>
                    <button onClick={() => toggleSetting('darkMode')} className={`w-12 h-6 rounded-full p-1 transition-colors relative ${settings.darkMode ? 'bg-leaf-600' : 'bg-gray-300'}`}>
                       <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${settings.darkMode ? 'translate-x-6' : ''}`} />
                    </button>
                 </div>
                 <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                    <span className="font-medium text-gray-700 dark:text-gray-200">Notifications</span>
                    <button onClick={() => toggleSetting('notifications')} className={`w-12 h-6 rounded-full p-1 transition-colors relative ${settings.notifications ? 'bg-leaf-600' : 'bg-gray-300'}`}>
                       <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${settings.notifications ? 'translate-x-6' : ''}`} />
                    </button>
                 </div>
              </div>
              <div className="flex justify-end mt-6">
                 <button onClick={() => setShowSettings(false)} className="bg-leaf-600 text-white font-bold px-6 py-2 rounded-xl shadow-lg">Done</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// 9. APP COMPONENT
const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('LANDING');
  const [showPayment, setShowPayment] = useState(false);

  // Load session
  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
      setUser(JSON.parse(session));
      setCurrentView('DASHBOARD');
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser));
    setCurrentView('DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    setCurrentView('LANDING');
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
  };
  
  const handleUpgrade = () => {
     setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
     if (user) {
        const updatedUser = { ...user, tier: UserTier.PREMIUM };
        // Update local mock DB
        const users = getStoredUsers();
        const idx = users.findIndex(u => u.email === user.email);
        if (idx !== -1) {
           users[idx].tier = UserTier.PREMIUM;
           localStorage.setItem(DB_KEY, JSON.stringify(users));
        }
        
        handleUpdateUser(updatedUser);
        setShowPayment(false);
     }
  };

  const renderView = () => {
    switch (currentView) {
      case 'LANDING': return <LandingPage onGetStarted={() => setCurrentView('AUTH')} />;
      case 'AUTH': return <AuthScreen onLogin={handleLogin} />;
      case 'DASHBOARD': return user ? <Dashboard user={user} onChangeView={setCurrentView} /> : <AuthScreen onLogin={handleLogin} />;
      case 'DETECTOR': return user ? <Detector user={user} onUpgrade={handleUpgrade} /> : <AuthScreen onLogin={handleLogin} />;
      case 'FORUM': return user ? <Forum user={user} /> : <AuthScreen onLogin={handleLogin} />;
      case 'CHATBOT': return <ChatBot />;
      case 'LIBRARY': return <CropLibrary />;
      case 'WEATHER': return <WeatherModule />;
      case 'PROFILE': return user ? <Profile user={user} onUpgrade={handleUpgrade} onLogout={handleLogout} onUpdateUser={handleUpdateUser} /> : <AuthScreen onLogin={handleLogin} />;
      default: return <LandingPage onGetStarted={() => setCurrentView('AUTH')} />;
    }
  };

  return (
    <>
      <Layout 
        user={user} 
        onNavigate={setCurrentView} 
        onLogout={handleLogout}
        onChangeView={setCurrentView}
        currentView={currentView}
      >
        {renderView()}
      </Layout>
      
      {user && currentView !== 'LANDING' && currentView !== 'AUTH' && (
        <Navigation currentView={currentView} onChangeView={setCurrentView} />
      )}

      {showPayment && (
        <PaymentModal onClose={() => setShowPayment(false)} onPay={handlePaymentSuccess} />
      )}
    </>
  );
};

export default App;