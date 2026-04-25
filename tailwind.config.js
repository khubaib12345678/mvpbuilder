@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

:root {
  --bg:        #0a0b0f;
  --bg2:       #0f1117;
  --surface:   #13151c;
  --surface2:  #1a1d27;
  --surface3:  #1f2230;
  --border:    #1e2130;
  --border2:   #252840;
  --text:      #eef0f8;
  --text2:     #7c82a0;
  --text3:     #3d4160;
  --blue:      #3b82f6;
  --cyan:      #06b6d4;
  --green:     #39e87a;
  --green2:    #22c55e;
  --grad:      linear-gradient(135deg, #3b82f6 0%, #06b6d4 45%, #39e87a 100%);
  --grad-soft: linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(6,182,212,0.1) 45%, rgba(57,232,122,0.15) 100%);
}

* { box-sizing: border-box; }

html, body {
  background: var(--bg);
  color: var(--text);
  font-family: 'DM Sans', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
}

h1, h2, h3, h4 { font-family: 'Syne', sans-serif; }

::selection { background: rgba(57,232,122,0.2); color: var(--green); }

::-webkit-scrollbar { width: 3px; height: 3px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }

/* Gradient text */
.grad-text {
  background: var(--grad);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Animated gradient border */
.grad-border {
  position: relative;
  border-radius: 14px;
}
.grad-border::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: 15px;
  background: var(--grad);
  z-index: -1;
  opacity: 0;
  transition: opacity 0.3s;
}
.grad-border:hover::before { opacity: 1; }

/* Glow effects */
.glow-green { box-shadow: 0 0 30px rgba(57,232,122,0.2), 0 0 60px rgba(57,232,122,0.08); }
.glow-blue  { box-shadow: 0 0 30px rgba(59,130,246,0.2), 0 0 60px rgba(59,130,246,0.08); }

/* Animations */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pulse-ring {
  0%   { transform: scale(1); opacity: 0.6; }
  100% { transform: scale(1.5); opacity: 0; }
}
@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position: 200% center; }
}
@keyframes spin-slow {
  to { transform: rotate(360deg); }
}
@keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }

.fade-up { animation: fadeUp 0.5s ease forwards; }
.fade-up-1 { animation: fadeUp 0.5s 0.1s ease both; }
.fade-up-2 { animation: fadeUp 0.5s 0.2s ease both; }
.fade-up-3 { animation: fadeUp 0.5s 0.3s ease both; }

.shimmer-text {
  background: linear-gradient(90deg, var(--text2) 0%, var(--text) 40%, var(--green) 50%, var(--text) 60%, var(--text2) 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 3s linear infinite;
}

.cursor-blink { animation: blink 1s step-end infinite; }

/* Glass card */
.glass {
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(12px);
}
.glass:hover { border-color: var(--border2); }
