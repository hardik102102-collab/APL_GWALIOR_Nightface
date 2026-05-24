/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Tv, Sparkles, Sliders, BarChart2, Share2, Layers, Cpu, Music2, 
  PlayCircle, Plus, ChevronRight, Check, Trash2, Edit3, Zap, 
  AlertCircle, UploadCloud, Volume2, Flame, RefreshCw, Copy, 
  TrendingUp, Compass, Monitor, Award, Heart, Shield, Play, Pause,
  Users, HelpCircle, FileText, Search, Globe
} from 'lucide-react';

// Type definitions for match highlights sequence
interface HighlightMoment {
  timestamp: string;
  duration: number;
  type: string; // 'boundary_four' | 'boundary_six' | 'wicket' | 'celebration' | 'intro' | 'climax'
  title: string;
  description: string;
  excitementScore: number;
  impactPlayer: string;
  cameraAngle: string;
}

interface MatchData {
  teamAScore: string;
  teamBScore: string;
  winner: string;
  playerOfTheMatch: string;
  overallExcitement: number;
  momentsCount: number;
  timeline: HighlightMoment[];
  momentumCurve: number[];
  hypeMetrics: {
    maxNoiseDb: number;
    avgExcitement: number;
    socialViralPrompt: string;
  };
}

interface CommentaryData {
  primaryRoar: string;
  secondaryAnalysis: string;
  alternativeShouts: string[];
  simulatedPitchHz: number;
  vocalEnergyRating: number;
}

interface SocialPack {
  titles: string[];
  caption: string;
  hashtags: string[];
  reelScript: {
    time: string;
    visualDescription: string;
    audioFX: string;
    onScreenText: string;
  }[];
  thumbnailPrompt: string;
}

interface MemeData {
  template: string;
  topText: string;
  bottomText: string;
  explanation: string;
}

export default function App() {
  // Navigation State
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [activeTab, setActiveTab] = useState<'upload' | 'engine' | 'commentary' | 'editor' | 'socials' | 'analytics' | 'agents'>('upload');

  // Match State
  const [teamA, setTeamA] = useState('India');
  const [teamB, setTeamB] = useState('Australia');
  const [venue, setVenue] = useState('Wankhede Stadium, Mumbai');
  const [overs, setOvers] = useState('20 Overs (T20)');
  const [tournament, setTournament] = useState('IPL Final');
  const [matchType, setMatchType] = useState('Men T20');

  const [matchData, setMatchData] = useState<MatchData | null>(null);
  
  // Upload and Analysis Simulation State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive Simulated Video Player State
  const [currentMomentIndex, setCurrentMomentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  // AI Commentary State
  const [commentaryStyle, setCommentaryStyle] = useState<'hindi' | 'english' | 'meme'>('english');
  const [generatedCommentary, setGeneratedCommentary] = useState<CommentaryData | null>(null);
  const [isGeneratingCommentary, setIsGeneratingCommentary] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Soundwave canvas references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  // Highlights Editor custom soundtrack
  const [selectedSoundtrack, setSelectedSoundtrack] = useState('adrenaline_pulse');
  const [customTimeline, setCustomTimeline] = useState<HighlightMoment[]>([]);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Social & Meme State
  const [socialPack, setSocialPack] = useState<SocialPack | null>(null);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState(false);
  const [memes, setMemes] = useState<MemeData[]>([]);
  const [isGeneratingMemes, setIsGeneratingMemes] = useState(false);
  const [memeIndex, setMemeIndex] = useState(0);

  // Spotlight active index
  const [spotlightPlayer, setSpotlightPlayer] = useState<string | null>(null);

  // Google Search Matches state
  const [matchQuery, setMatchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<{
    text: string;
    sources: { title: string; uri: string }[];
    matchDetails: {
      teamA: string;
      teamB: string;
      venue: string;
      overs: string;
      tournament: string;
      matchType: string;
    } | null;
  } | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  // States for search and filter of clips in the Match Sequence List
  const [clipSearchQuery, setClipSearchQuery] = useState('');
  const [selectedClipCategory, setSelectedClipCategory] = useState<'all' | 'wicket' | 'boundary' | 'celebration'>('all');
  const [webClipsLoading, setWebClipsLoading] = useState(false);
  const [webClipsResult, setWebClipsResult] = useState<{
    text: string;
    sources: { title: string; uri: string }[];
  } | null>(null);
  const [webClipsError, setWebClipsError] = useState<string | null>(null);

  const processingSteps = [
    { label: "Parsing raw ball-by-ball video feed (240fps)", durationMs: 2500, agent: "Event Detection Agent" },
    { label: "Tracking boundary hits, stump rattles, and catches using OCR", durationMs: 2200, agent: "Video Editing Agent" },
    { label: "Measuring spectator decibel changes & emotional spikes", durationMs: 2000, agent: "Crowd Noise Enhancer" },
    { label: "Drafting dynamic multi-channel commentary narratives", durationMs: 2400, agent: "Commentary Agent" },
    { label: "Rendering 3D overlay scoreboard and cinematic transitions", durationMs: 1800, agent: "Composition Agent" }
  ];

  // Voice synthesis implementation
  const speakCommentary = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Select appropriate speech dynamics depending on dialet style
      if (commentaryStyle === 'hindi') {
        utterance.lang = 'hi-IN';
        utterance.rate = 1.15;
        utterance.pitch = 1.25;
      } else if (commentaryStyle === 'meme') {
        utterance.lang = 'en-US';
        utterance.rate = 1.1;
        utterance.pitch = 0.95;
      } else {
        utterance.lang = 'en-GB';
        utterance.rate = 1.05;
        utterance.pitch = 1.1;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        drawSoundwave();
      };
      
      utterance.onend = () => {
        setIsSpeaking(false);
        if (animationFrameId.current) {
          cancelAnimationFrame(animationFrameId.current);
        }
        clearCanvas();
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        if (animationFrameId.current) {
          cancelAnimationFrame(animationFrameId.current);
        }
        clearCanvas();
      };

      window.speechSynthesis.speak(utterance);
    } else {
      showToast("Web Speech is not supported in this frame. Listening simulated.");
      setIsSpeaking(true);
      setTimeout(() => {
        setIsSpeaking(false);
      }, 5000);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
    clearCanvas();
  };

  // Soundwave canvas drawing logic
  const drawSoundwave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    let bars = 44;
    let spacing = 4;
    let barWidth = (width - spacing * (bars - 1)) / bars;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < bars; i++) {
        // Create realistic voice oscillation waves
        const amplitude = Math.sin(Date.now() * 0.015 + i * 0.15) * Math.cos(Date.now() * 0.007 + i * 0.3) * (height / 2.2);
        const y = height / 2;
        const barHeight = Math.max(4, Math.abs(amplitude) + (Math.random() * 6));
        
        // Gradient color based on athletic mood (cyan to purple)
        const grad = ctx.createLinearGradient(0, y - barHeight, 0, y + barHeight);
        grad.addColorStop(0, '#00f2fe'); // Cyan
        grad.addColorStop(0.5, '#7f00ff'); // Purple
        grad.addColorStop(1, '#00f2fe');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(i * (barWidth + spacing), y - barHeight, barWidth, barHeight * 2, 4);
        ctx.fill();
      }
      animationFrameId.current = requestAnimationFrame(render);
    };
    render();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw tiny flatlines
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    let bars = 44;
    let spacing = 4;
    let barWidth = (canvas.width - spacing * (bars - 1)) / bars;
    const y = canvas.height / 2;
    for (let i = 0; i < bars; i++) {
      ctx.beginPath();
      ctx.roundRect(i * (barWidth + spacing), y - 2, barWidth, 4, 2);
      ctx.fill();
    }
  };

  // Triggers secondary functions on moment focus changings
  useEffect(() => {
    if (matchData && matchData.timeline.length > 0) {
      const activeMoment = matchData.timeline[currentMomentIndex];
      // Autoplay new commentary script
      fetchAICommentary(activeMoment);
    }
  }, [currentMomentIndex, matchData, commentaryStyle]);

  // Handle keyframe playback increments
  useEffect(() => {
    let interval: any;
    if (isPlaying && matchData) {
      interval = setInterval(() => {
        setVideoProgress((prev) => {
          if (prev >= 100) {
            // Loop or advance to next highlight moment
            setIsPlaying(false);
            if (currentMomentIndex < matchData.timeline.length - 1) {
              setCurrentMomentIndex((idx) => idx + 1);
              setIsPlaying(true);
            } else {
              setCurrentMomentIndex(0);
            }
            return 0;
          }
          const activeMoment = matchData.timeline[currentMomentIndex];
          const increment = 100 / (activeMoment.duration * 5); // 200 ms check rates
          return prev + increment;
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentMomentIndex, matchData]);

  // Fetch AI commentary based on dynamic moment parameter
  const fetchAICommentary = async (moment: HighlightMoment) => {
    setIsGeneratingCommentary(true);
    try {
      const res = await fetch('/api/commentary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: moment.type,
          player: moment.impactPlayer,
          eventTitle: moment.title,
          style: commentaryStyle
        })
      });
      const data = await res.json();
      setGeneratedCommentary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingCommentary(false);
    }
  };

  // Google Search for Cricket Match Details and parameters
  const handleSearchMatch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!matchQuery.trim()) return;

    setSearchLoading(true);
    setSearchError(null);
    setSearchResult(null);

    try {
      const res = await fetch('/api/match/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: matchQuery })
      });
      if (!res.ok) {
        throw new Error(`Server returned status: ${res.status}`);
      }
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setSearchResult(data);
      showToast("Search complete! Grounded data retrieved. 🏏");
    } catch (err: any) {
      console.error('Match search fail:', err);
      setSearchError(err.message || 'An error occurred during search.');
    } finally {
      setSearchLoading(false);
    }
  };

  const autofillFromSearch = () => {
    if (!searchResult || !searchResult.matchDetails) {
      showToast("No structured details available to autofill.");
      return;
    }
    const details = searchResult.matchDetails;
    if (details.teamA) setTeamA(details.teamA);
    if (details.teamB) setTeamB(details.teamB);
    if (details.venue) setVenue(details.venue);
    if (details.overs) setOvers(details.overs);
    if (details.tournament) setTournament(details.tournament);
    if (details.matchType) setMatchType(details.matchType);
    showToast("🪄 Match configuration autofilled from Google Search results!");
  };

  // Google Search for finding corresponding real-world match clips or footage
  const handleSearchWebClips = async (clipTitle: string) => {
    if (!clipTitle) return;
    setWebClipsLoading(true);
    setWebClipsError(null);
    setWebClipsResult(null);

    const searchQuery = `${teamA} vs ${teamB} ${tournament} ${clipTitle} video highlights clips`;

    try {
      const res = await fetch('/api/match/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery })
      });
      if (!res.ok) {
        throw new Error(`Server returned status: ${res.status}`);
      }
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setWebClipsResult(data);
      showToast(`Located footage sources for: "${clipTitle}"`);
    } catch (err: any) {
      console.error('Web clips search fail:', err);
      setWebClipsError(err.message || 'Failed to search web clips.');
    } finally {
      setWebClipsLoading(false);
    }
  };

  // Generate Match highlights sequence trigger
  const runHighlightAnalysis = async (customConfig?: {
    tA: string, tB: string, v: string, o: string, tN: string, mT: string
  }) => {
    setIsProcessing(true);
    setUploadProgress(0);
    setProcessingStep(0);
    setErrorMsg(null);

    // Dynamic configuration variables
    const activeTeamA = customConfig ? customConfig.tA : teamA;
    const activeTeamB = customConfig ? customConfig.tB : teamB;
    const activeVenue = customConfig ? customConfig.v : venue;
    const activeOvers = customConfig ? customConfig.o : overs;
    const activeTourn = customConfig ? customConfig.tN : tournament;
    const activeType = customConfig ? customConfig.mT : matchType;

    // Simulate upload percentages
    const uploadInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(uploadInterval);
          // Start actual AI processing sequences
          runProcessingStages(activeTeamA, activeTeamB, activeVenue, activeOvers, activeTourn, activeType);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  // Progressive simulated pipeline loaders
  const runProcessingStages = async (tA: string, tB: string, v: string, o: string, tN: string, mT: string) => {
    // Stage 1
    setTimeout(() => setProcessingStep(1), 1200);
    // Stage 2
    setTimeout(() => setProcessingStep(2), 2400);
    // Stage 3
    setTimeout(() => setProcessingStep(3), 3600);
    // Stage 4
    setTimeout(() => setProcessingStep(4), 4800);
    
    // Complete and fetch real/mock content of match details
    setTimeout(async () => {
      try {
        const response = await fetch('/api/match/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ teamA: tA, teamB: tB, venue: v, overs: o, tournament: tN, matchType: mT })
        });
        const data = await response.json();
        
        setMatchData(data);
        setCustomTimeline([...data.timeline]);
        setCurrentMomentIndex(0);
        setIsProcessing(false);
        setActiveTab('engine'); // Route safely to the visual editor/player
        showToast("AI Highlight sequence synthesized successfully! ⚡");

        // Preload general memes & social structures in the background 
        fetchSocialCampaign(data);
        fetchMemesCampaign(tA, tB, data.timeline[3]?.title || "boundary hit");
      } catch (err: any) {
        setErrorMsg("Failed to synthesize highlights metadata: " + err.message);
        setIsProcessing(false);
      }
    }, 6200);
  };

  // Load preset dynamic demo datasets instantly
  const loadDemoMatch = (presetIndex: number) => {
    const presets = [
      { tA: "India", tB: "Pakistan", v: "Narendra Modi Stadium, Ahmedabad", o: "20 Overs", tN: "World T20 Climax", mT: "Men T20" },
      { tA: "Chennai Super Kings", tB: "Royal Challengers Bengaluru", v: "M. Chinnaswamy Stadium, Bengaluru", o: "20 Overs", tN: "IPL El Clasico Match", mT: "T20" },
      { tA: "Australia", tB: "England", v: "Lord's, London", o: "Test Day 5", tN: "Ashes Cup", mT: "Men Test" }
    ];

    const chosen = presets[presetIndex];
    setTeamA(chosen.tA);
    setTeamB(chosen.tB);
    setVenue(chosen.v);
    setOvers(chosen.o);
    setTournament(chosen.tN);
    setMatchType(chosen.mT);

    runHighlightAnalysis(chosen);
  };

  // Background social package triggers
  const fetchSocialCampaign = async (currentMatch: MatchData) => {
    setIsGeneratingSocial(true);
    try {
      const resp = await fetch('/api/social/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamA: teamA,
          teamB: teamB,
          winner: currentMatch.winner,
          tournament: tournament,
          criticalMoments: currentMatch.timeline.map(m => m.title)
        })
      });
      const data = await resp.json();
      setSocialPack(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingSocial(false);
    }
  };

  // Background memes loader
  const fetchMemesCampaign = async (tA: string, tB: string, extra: string) => {
    setIsGeneratingMemes(true);
    try {
      const resp = await fetch('/api/memes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamA: tA, teamB: tB, eventInfo: extra })
      });
      const data = await resp.json();
      setMemes(data.memes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingMemes(false);
    }
  };

  // Utility toast dispatcher
  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4500);
  };

  // Form handle for file drop upload simulator
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    runHighlightAnalysis();
  };

  // Editor: Delete custom event
  const removeTimelineMoment = (index: number) => {
    const updated = [...customTimeline];
    updated.splice(index, 1);
    setCustomTimeline(updated);
    showToast("Moment clipped and trimmed from sequence.");
  };

  // Editor: Move event up/down
  const moveMoment = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === customTimeline.length - 1) return;
    
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...customTimeline];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    
    setCustomTimeline(updated);
    showToast("Rearranged sequence timeline successfully.");
  };

  // Helper theme icons mapping based on type
  const getMomentIcon = (type: string) => {
    switch(type) {
      case 'boundary_four': return <Flame className="h-5 w-5 text-emerald-400" />;
      case 'boundary_six': return <TrendingUp className="h-5 w-5 text-cyan-400" />;
      case 'wicket': return <Zap className="h-5 w-5 text-red-500" />;
      case 'climax': return <Award className="h-5 w-5 text-yellow-400" />;
      case 'celebration': return <Heart className="h-5 w-5 text-purple-400" />;
      default: return <Tv className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#141416] text-zinc-300 font-sans selection:bg-white selection:text-black overflow-x-hidden relative">
      
      {/* Absolute futuristic cosmic light spotlights */}
      <div className="absolute top-0 right-0 w-[50vw] h-[50vh] bg-gradient-to-br from-white/[0.05] to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-0 w-[45vw] h-[45vh] bg-gradient-to-tr from-zinc-350/[0.04] to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-[15%] w-[40vw] h-[40vh] bg-gradient-to-u from-white/[0.02] to-transparent blur-[100px] pointer-events-none" />

      {/* Global Toast notifications */}
      {successToast && (
        <div id="toast" className="fixed bottom-6 right-6 z-50 animate-bounce cursor-pointer flex items-center gap-3 bg-zinc-900/80 border border-white/15 text-white px-5 py-3 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-xl" onClick={() => setSuccessToast(null)}>
          <Sparkles className="h-5 w-5 text-white animate-spin" />
          <span className="text-sm font-semibold tracking-wider font-mono">{successToast}</span>
        </div>
      )}

      {/* Header element */}
      <header className="sticky top-0 z-40 bg-[#141416]/75 backdrop-blur-xl border-b border-white/[0.08] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-white via-zinc-400 to-zinc-650 p-[1px] shadow-[0_8px_32px_0_rgba(255,255,255,0.05)] flex items-center justify-center">
            <div className="h-full w-full bg-zinc-950/60 rounded-[10px] flex items-center justify-center border border-white/10 backdrop-blur-lg">
              <Tv className="h-5 w-5 text-zinc-300 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent">
              OverCut<span className="text-white text-xs font-mono tracking-tighter ml-1">AI</span>
            </h1>
            <p className="text-[10px] text-zinc-400 tracking-widest font-mono uppercase">AI-Powered Cricket Highlights</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {view === 'landing' ? (
            <button 
              id="header_cta_btn"
              onClick={() => {
                setView('dashboard');
                // Preload mock data if none is set to ensure pristine initial state
                if (!matchData) {
                  loadDemoMatch(1); // Auto-load CSK vs RCB IPL demo so it's ready
                }
              }} 
              className="bg-white/[0.08] hover:bg-white/[0.15] backdrop-blur-md text-white border border-white/20 hover:border-white/30 px-5 py-2 rounded-lg font-bold text-xs tracking-wider uppercase shadow-[0_8px_32px_rgba(0,0,0,0.2)] transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Launch Dashboard
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-zinc-400 bg-zinc-900/60 border border-white/10 py-1 px-3 rounded-md flex items-center gap-2 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-ping" />
                Live Workspace
              </span>
              <button 
                id="header_back_landing"
                onClick={() => setView('landing')} 
                className="text-xs text-zinc-400 hover:text-white tracking-widest uppercase font-semibold hover:underline"
              >
                Back To Lobby
              </button>
            </div>
          )}
        </div>
      </header>

      {/* LANDING PAGE COMPONENT */}
      {view === 'landing' && (
        <div className="relative">
          {/* Hero segment */}
          <section className="relative px-6 pt-20 pb-24 text-center max-w-5xl mx-auto z-10">
            <div className="inline-flex items-center gap-2 bg-white/[0.04] border border-white/10 px-4 py-1.5 rounded-full mb-6 shadow-2xl backdrop-blur-xl">
              <span className="flex h-2 w-2 rounded-full bg-zinc-400 animate-pulse" />
              <span className="text-xs font-semibold tracking-widest uppercase text-zinc-300 font-mono">Next-Gen Cricket Highlights Orchestrator</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-sans font-black tracking-tight leading-tight uppercase mb-6 text-zinc-100">
              Turn Every Match <br />Into{" "}
              <span className="bg-gradient-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent underline decoration-white/20 relative">
                IPL-Style Highlights
              </span>{" "}
              Using AI
            </h1>
            
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed mb-10">
              Our cooperative multi-agent architecture ingests dry match records, isolates boundaries, parses crowd mood fluctuations, and generates dynamic reels paired with energetic commentators instantly.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-16">
              <button 
                id="landing_enter_btn"
                onClick={() => {
                  setView('dashboard');
                  if (!matchData) {
                    loadDemoMatch(0); // Load default IND vs PAK final
                  }
                }}
                className="w-full sm:w-auto px-8 py-4 bg-white/[0.07] hover:bg-white/[0.14] border border-white/20 hover:border-white/35 backdrop-blur-xl text-white font-black text-sm tracking-widest uppercase rounded-xl transition-all duration-300 transform hover:scale-105 shadow-[0_12px_40px_rgba(0,0,0,0.3)] flex items-center justify-center gap-2"
              >
                <Zap className="h-4 w-4 fill-current text-white" />
                Launch Demo Stadium
              </button>
              
              <button 
                id="landing_upload_redirect"
                onClick={() => {
                  setView('dashboard');
                  setActiveTab('upload');
                }}
                className="w-full sm:w-auto px-8 py-4 bg-zinc-900/50 hover:bg-zinc-850/50 border border-white/[0.08] backdrop-blur-lg text-zinc-300 hover:text-white font-bold text-sm tracking-widest uppercase rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
              >
                <UploadCloud className="h-4 w-4 text-zinc-400" />
                Upload Match File
              </button>
            </div>

            {/* Simulated Live Broadcast Stream Previewer Frame */}
            <div className="relative max-w-4xl mx-auto rounded-2xl overflow-hidden bg-zinc-950/40 border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.5)] p-2 backdrop-blur-xl">
              <div className="absolute top-4 left-6 right-6 flex items-center justify-between z-10 pointer-events-none">
                <span className="bg-zinc-850 text-white font-mono font-black text-[10px] px-2.5 py-1 rounded border border-white/10 uppercase tracking-widest flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04]">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-ping" />
                  REPLAY CAM 04
                </span>
                <span className="font-mono text-zinc-300 text-xs font-bold tracking-wider bg-zinc-950/75 px-3 py-1 rounded border border-white/[0.08] backdrop-blur-md">
                  DECIBELS: 114.5 dB (HYPE PEAK)
                </span>
              </div>

              {/* Dynamic abstract grid canvas indicating tracking overlays */}
              <div className="relative aspect-video bg-[#111113] overflow-hidden rounded-xl flex items-center justify-center border border-white/[0.06]">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#141416_100%)] z-[2]" />
                
                {/* Cyber lines and pitch tracker graphics */}
                <svg className="absolute inset-0 h-full w-full opacity-30 select-none pointer-events-none z-[1]">
                  <line x1="10%" y1="10%" x2="90%" y2="10%" stroke="gray" strokeDasharray="5,5" />
                  <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
                  <circle cx="50%" cy="50%" r="20%" stroke="rgba(255,255,255,0.15)" fill="none" strokeDasharray="3,3" />
                  {/* Ball path light trail simulated path */}
                  <path d="M 10 90 Q 50 15 90 85" stroke="#ffffff" strokeWidth="3" fill="none" className="animate-pulse" />
                </svg>

                {/* Simulated dynamic player intro graphic popup */}
                <div className="absolute bottom-5 left-5 bg-zinc-950/65 border border-l-[3px] border-l-white/40 border-white/[0.08] p-4 rounded-r-lg shadow-2xl z-10 max-w-sm text-left backdrop-blur-xl">
                  <div className="text-[10px] font-mono tracking-widest text-zinc-400 font-extrabold uppercase">SPOTLIGHT MATCH EVENT</div>
                  <h4 className="text-white text-md font-black tracking-wide uppercase mt-1">Virat Kohli's Helicopter Pull</h4>
                  <p className="text-zinc-400 text-xs font-light mt-1">Slick boundary that sent 100 meters down into deep mid-wicket. Generated Excitement index at 98.4%.</p>
                  <div className="flex gap-4 items-center mt-3">
                    <span className="text-[10px] bg-white/[0.04] text-zinc-200 border border-white/10 px-2 py-0.5 rounded font-mono font-bold">104M OUT</span>
                    <span className="text-[10px] bg-white/[0.04] text-zinc-200 border border-white/10 px-2 py-0.5 rounded font-mono font-bold">REPLAY SPEED: 0.25X</span>
                  </div>
                </div>

                {/* Score ticker floating overlay */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none animate-pulse">
                  <div className="bg-white/[0.04] border border-white/20 px-8 py-3 rounded-xl shadow-2xl backdrop-blur-md text-white font-semibold uppercase tracking-widest text-lg font-mono flex items-center gap-2">
                    <TrendingUp className="h-6 w-6 text-zinc-300 animate-spin" />
                    +6 EXCITEMENT SURGE
                  </div>
                </div>

                {/* Animated cricket vector graphic loop or placeholder */}
                <div className="flex flex-col items-center gap-1.5 text-center text-zinc-500 select-none relative z-0">
                  <Flame className="h-16 w-16 text-zinc-450/20 animate-bounce mb-2" />
                  <span className="text-xs font-mono tracking-widest">OVERCUT VISUAL REPLAYING ENGINE</span>
                </div>
              </div>
            </div>
          </section>

          {/* Feature Grid Section */}
          <section className="px-6 py-20 bg-zinc-950/[0.15] border-t border-b border-white/[0.08] relative z-10">
            <h3 className="text-center font-mono text-zinc-400 text-xs tracking-widest uppercase font-bold mb-3">Modular Engine Suite</h3>
            <h2 className="text-center text-3xl font-black uppercase mb-12 text-zinc-100">Engineered For Ultra High Adrenaline Video Clips</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Event Detection */}
              <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 hover:border-white/20 transition-all duration-300 shadow-2xl">
                <div className="h-12 w-12 rounded-xl bg-zinc-800/80 border border-white/10 flex items-center justify-center mb-5">
                  <Cpu className="h-6 w-6 text-zinc-300" />
                </div>
                <h4 className="text-lg font-bold uppercase mb-2 text-zinc-200">OCR Event Detectors</h4>
                <p className="text-zinc-400 text-sm font-light leading-relaxed">
                  Instantly scan audio triggers, umpire sweeps, and ball physics trails to clip sixes, fours, wickets, and dynamic match milestones automatically.
                </p>
              </div>

              {/* Commentary generation */}
              <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 hover:border-white/20 transition-all duration-300 shadow-2xl">
                <div className="h-12 w-12 rounded-xl bg-zinc-800/80 border border-white/10 flex items-center justify-center mb-5">
                  <Volume2 className="h-6 w-6 text-zinc-300 animate-pulse" />
                </div>
                <h4 className="text-lg font-bold uppercase mb-2 text-zinc-200">Energetic Commentary Roar</h4>
                <p className="text-zinc-400 text-sm font-light leading-relaxed">
                  Engage cricket audiences with deep Indian style comments, professional analysis, or meme narratives scripted elegantly by server-side Gemini 3.5.
                </p>
              </div>

              {/* Social Content creation */}
              <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 hover:border-white/20 transition-all duration-300 shadow-2xl">
                <div className="h-12 w-12 rounded-xl bg-zinc-800/80 border border-white/10 flex items-center justify-center mb-5">
                  <Share2 className="h-6 w-6 text-zinc-300" />
                </div>
                <h4 className="text-lg font-bold uppercase mb-2 text-zinc-200">Social Reel Formats</h4>
                <p className="text-zinc-400 text-sm font-light leading-relaxed">
                  Convert landscape boundaries to vertical 9:16 reels, script hooks, copy captions, and render customized poster layout prompts with a single click.
                </p>
              </div>
            </div>
          </section>

          {/* Quick Start Launcher Presets Panel */}
          <section className="px-6 py-20 max-w-4xl mx-auto z-10 relative">
            <div className="bg-zinc-900/20 border border-white/[0.12] rounded-3xl p-8 md:p-12 text-center relative overflow-hidden backdrop-blur-2xl shadow-2xl">
              <div className="absolute top-0 right-0 h-24 w-24 bg-white/[0.02] rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 h-24 w-24 bg-white/[0.02] rounded-full blur-2xl pointer-events-none" />

              <h3 className="text-xl font-bold uppercase mb-3 text-zinc-300 tracking-wider">Are you evaluating or judging OverCut AI?</h3>
              <p className="text-zinc-400 text-sm max-w-xl mx-auto mb-8 font-light">
                No raw file to upload? No problem! Instantly build a dynamic dataset from top historic cricket final matches using our demo launcher, and test every section.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button 
                  id="launcher_ind_pak"
                  onClick={() => loadDemoMatch(0)} 
                  className="bg-white/[0.03] border border-white/[0.08] hover:border-white/25 hover:bg-white/[0.08] p-4 rounded-xl text-left group transition-all backdrop-blur-md"
                >
                  <div className="text-xs text-zinc-500 font-mono">WORLD CUP FINAL</div>
                  <div className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">IND vs PAK Thriller</div>
                  <div className="text-[10px] text-zinc-400 mt-2">Virat Kohli's peak six chase</div>
                </button>

                <button 
                  id="launcher_csk_rcb"
                  onClick={() => loadDemoMatch(1)} 
                  className="bg-white/[0.03] border border-white/[0.08] hover:border-white/25 hover:bg-white/[0.08] p-4 rounded-xl text-left group transition-all backdrop-blur-md"
                >
                  <div className="text-xs text-zinc-500 font-mono">IPL EL CLASICO</div>
                  <div className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">CSK vs RCB Match</div>
                  <div className="text-[10px] text-zinc-400 mt-2">Dhoni's legendary finish over</div>
                </button>

                <button 
                  id="launcher_ashes"
                  onClick={() => loadDemoMatch(2)} 
                  className="bg-white/[0.03] border border-white/[0.08] hover:border-white/25 hover:bg-white/[0.08] p-4 rounded-xl text-left group transition-all backdrop-blur-md"
                >
                  <div className="text-xs text-zinc-500 font-mono">THE ASHES SERIES</div>
                  <div className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">ENG vs AUS Test</div>
                  <div className="text-[10px] text-zinc-400 mt-2">Dramatics of final over chases</div>
                </button>
              </div>
            </div>
          </section>

          {/* Footer content */}
          <footer className="text-center py-12 text-zinc-600 border-t border-white/[0.08] text-xs font-mono relative z-10 max-w-4xl mx-auto">
            <p className="mb-2">© 2026 OverCut AI Corp. Built for Global Esports and AI Hackathons.</p>
            <p>Powering next-generation sports broadcast virtualization with Gemini 3.5. Strictly client persistent.</p>
          </footer>
        </div>
      )}

      {/* DASHBOARD INTEGRATED MODE (MULTI-SCREEN SIDEBAR WORKSPACE) */}
      {view === 'dashboard' && (
        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-73px)] relative z-10">
          
          {/* Dashboard Left Sidebar */}
          <aside className="w-full lg:w-72 bg-zinc-950/40 border-b lg:border-r border-white/[0.08] p-4 flex flex-col gap-6 backdrop-blur-2xl">
            
            {/* Quick Match stats Card */}
            {matchData ? (
              <div className="bg-white/[0.04] border border-white/[0.12] rounded-xl p-4 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-md">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[9px] font-mono tracking-widest text-zinc-300 uppercase font-black">Synthesized Match</span>
                  <span className="bg-zinc-800 text-zinc-300 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono font-bold">T20</span>
                </div>
                <h4 className="text-sm font-bold text-white uppercase truncate tracking-wide">
                  {teamA} VS {teamB}
                </h4>
                <p className="text-[10px] font-mono text-zinc-400 truncate mt-1">
                  🏆 {tournament}
                </p>
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/[0.08]">
                  <div>
                    <div className="text-[9px] text-zinc-500 font-mono uppercase">EXCITEMENT</div>
                    <div className="text-xs font-bold font-mono text-zinc-100">{matchData.overallExcitement}%</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-zinc-500 font-mono uppercase">CLIPS</div>
                    <div className="text-xs font-bold font-mono text-zinc-400">{matchData.momentsCount} segments</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-zinc-950/40 border border-dashed border-white/10 rounded-xl p-4 text-center">
                <p className="text-xs text-zinc-500">No match loaded yet. Proceed to upload raw clips or load a demo sequence.</p>
              </div>
            )}

            {/* Sidebar navigation items */}
            <nav className="flex flex-col gap-1.5 flex-1">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest font-mono mb-2 px-2">Work Areas</span>
              
              <button 
                id="sidebar_tab_upload"
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${activeTab === 'upload' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <UploadCloud className="h-4 w-4" />
                Upload & Ingest Match
              </button>

              <button 
                id="sidebar_tab_engine"
                disabled={!matchData}
                onClick={() => setActiveTab('engine')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${!matchData ? 'opacity-40 cursor-not-allowed' : ''} ${activeTab === 'engine' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <Tv className="h-4 w-4" />
                AI Highlight engine
              </button>

              <button 
                id="sidebar_tab_commentary"
                disabled={!matchData}
                onClick={() => setActiveTab('commentary')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${!matchData ? 'opacity-40 cursor-not-allowed' : ''} ${activeTab === 'commentary' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <Volume2 className="h-4 w-4" />
                AI Commentary Generator
              </button>

              <button 
                id="sidebar_tab_editor"
                disabled={!matchData}
                onClick={() => setActiveTab('editor')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${!matchData ? 'opacity-40 cursor-not-allowed' : ''} ${activeTab === 'editor' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <Sliders className="h-4 w-4" />
                Highlights Editor
              </button>

              <button 
                id="sidebar_tab_socials"
                disabled={!matchData}
                onClick={() => setActiveTab('socials')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${!matchData ? 'opacity-40 cursor-not-allowed' : ''} ${activeTab === 'socials' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <Share2 className="h-4 w-4" />
                Reels & Social Content
              </button>

              <button 
                id="sidebar_tab_analytics"
                disabled={!matchData}
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${!matchData ? 'opacity-40 cursor-not-allowed' : ''} ${activeTab === 'analytics' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <BarChart2 className="h-4 w-4" />
                Analytics & Momentum
              </button>

              <button 
                id="sidebar_tab_agents"
                onClick={() => setActiveTab('agents')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs tracking-wider uppercase font-semibold transition-all ${activeTab === 'agents' ? 'bg-white/[0.08] border-l-[3px] border-zinc-200 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
              >
                <Cpu className="h-4 w-4" />
                AI Agent Architecture
              </button>
            </nav>

            {/* Quick API Key Notification Status */}
            <div className="bg-white/[0.03] border border-white/[0.08] p-3 rounded-lg text-[10px] text-zinc-500 font-mono flex flex-col gap-1 mt-auto">
              <span className="font-extrabold uppercase text-zinc-400">Environment Credentials</span>
              <span>Gemini Model: <span className="text-zinc-300">gemini-3.5-flash</span></span>
              <span>Endpoint Security: <span className="text-zinc-400">Secure proxy active</span></span>
            </div>
          </aside>

          {/* Central Workspace Canvas Content */}
          <main className="flex-1 bg-zinc-900/[0.15] p-6 overflow-y-auto">
            
            {/* 1. UPLOAD & INGEST MATCH TAB */}
            {activeTab === 'upload' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
                <div>
                  <h2 className="text-2xl font-black uppercase text-white">Ingest Dry Commentary or Match Footage</h2>
                  <p className="text-sm text-zinc-400 mt-1 font-light">Input match metadata and let our multi-agent pipeline compile highlights sequences instantly.</p>
                </div>

                {isProcessing ? (
                  /* Processing Sequence State Loader */
                  <div className="bg-zinc-900/30 border border-white/[0.12] rounded-3xl p-8 text-center space-y-8 shadow-[0_12px_45px_rgba(0,0,0,0.5)] backdrop-blur-xl relative">
                    <div className="absolute top-4 right-6 text-xs font-mono text-zinc-400 animate-pulse">
                      Synthesizing reel sequence...
                    </div>

                    <div className="max-w-xs mx-auto">
                      {/* Interactive glowing visual radar circle indicator */}
                      <div className="relative h-28 w-28 mx-auto flex items-center justify-center mb-6">
                        <div className="absolute inset-0 rounded-full border border-white/10 animate-ping" />
                        <div className="absolute inset-2 rounded-full border-2 border-dashed border-zinc-500/40 animate-spin" />
                        <div className="absolute inset-5 rounded-full bg-gradient-to-tr from-white to-zinc-500 p-[1px] flex items-center justify-center">
                          <div className="h-full w-full bg-[#111113] rounded-full flex items-center justify-center">
                            <Tv className="h-8 w-8 text-zinc-300 animate-pulse" />
                          </div>
                        </div>
                      </div>
                      
                      {uploadProgress < 100 ? (
                        <div className="space-y-2">
                          <label className="text-xs uppercase font-mono tracking-widest text-zinc-200 font-bold">Uploading Raw Match Feed</label>
                          <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                            <div className="bg-gradient-to-r from-zinc-300 to-zinc-100 h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                          </div>
                          <span className="text-xs text-zinc-500 font-mono font-bold leading-none">{uploadProgress}% Transfer rate complete</span>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="text-xs uppercase font-mono tracking-widest text-zinc-300 font-bold flex items-center justify-center gap-1">
                            <Check className="h-4 w-4 text-zinc-300" /> Upload Ready
                          </div>
                          
                          <div className="bg-black/30 border border-white/[0.08] p-4 rounded-xl text-left space-y-3 font-mono text-[11px] leading-relaxed backdrop-blur-md">
                            {processingSteps.map((step, idx) => (
                              <div key={idx} className={`flex items-start gap-2.5 transition-all duration-300 ${processingStep < idx ? 'opacity-20 text-zinc-650' : 'opacity-100 text-zinc-300'}`}>
                                <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-bold font-mono ${processingStep > idx ? 'bg-white text-zinc-950' : processingStep === idx ? 'bg-zinc-400 text-zinc-950 animate-pulse' : 'bg-zinc-800 text-zinc-500'}`}>
                                  {processingStep > idx ? '✓' : idx + 1}
                                </span>
                                <div className="flex-1">
                                  <div className="font-extrabold text-zinc-350 uppercase tracking-wide">{step.agent}</div>
                                  <div className="text-zinc-400 font-light text-[10px] mt-0.5">{step.label}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Google Search Matches Assistant */}
                    <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 shadow-2xl space-y-4 mb-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Search className="h-5 w-5 text-zinc-400" />
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-200">Google Search Assistant</h3>
                            <p className="text-[11px] text-zinc-500 font-light">Search historic scorecards or real-time matches to auto-fill configurations below.</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono tracking-wide">
                          <Globe className="h-3 w-3 text-zinc-400" />
                          <span>LIVE SEARCH ENABLED</span>
                        </div>
                      </div>

                      <form onSubmit={handleSearchMatch} className="flex gap-2">
                        <input 
                          type="text" 
                          value={matchQuery}
                          onChange={(e) => setMatchQuery(e.target.value)}
                          placeholder="e.g., Match scores IND vs PAK T20 Final, CSK vs RCB IPL 2024..."
                          className="flex-1 bg-zinc-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-650 focus:outline-none focus:border-white/30"
                        />
                        <button 
                          type="submit"
                          disabled={searchLoading || !matchQuery.trim()}
                          className="bg-white hover:bg-zinc-200 text-zinc-950 px-5 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 shadow"
                        >
                          {searchLoading ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin text-zinc-950" />
                          ) : (
                            <Search className="h-3.5 w-3.5 text-zinc-950" />
                          )}
                          <span>{searchLoading ? "Searching..." : "Search"}</span>
                        </button>
                      </form>

                      {searchError && (
                        <div className="bg-red-950/20 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs text-left">
                          ⚠️ Feed error: {searchError}
                        </div>
                      )}

                      {searchResult && (
                        <div className="bg-zinc-950/40 border border-white/[0.04] rounded-xl p-4 space-y-4 animate-fade-in text-left">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            
                            {/* Matches Grounded text */}
                            <div className="md:col-span-2 space-y-2">
                              <h4 className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold">Search Summary</h4>
                              <div className="text-xs text-zinc-350 leading-relaxed font-light whitespace-pre-wrap max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                {searchResult.text}
                              </div>
                            </div>

                            {/* Controls & Citations Column */}
                            <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/[0.08] pt-4 md:pt-0 md:pl-4 flex flex-col justify-between">
                              
                              {/* Autofill visual matches preview */}
                              {searchResult.matchDetails && (
                                <div className="space-y-2 bg-zinc-900/40 p-3 rounded-lg border border-white/[0.04]">
                                  <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-300 font-bold block mb-1">🪄 Detected Parameters</span>
                                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10px]">
                                    <div>
                                      <span className="text-zinc-500 font-mono text-[8px] block uppercase">Team A</span>
                                      <span className="text-zinc-300 font-bold truncate block">{searchResult.matchDetails.teamA}</span>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 font-mono text-[8px] block uppercase">Team B</span>
                                      <span className="text-zinc-300 font-bold truncate block">{searchResult.matchDetails.teamB}</span>
                                    </div>
                                    <div className="col-span-2">
                                      <span className="text-zinc-500 font-mono text-[8px] block uppercase">Tournament</span>
                                      <span className="text-zinc-300 truncate block">{searchResult.matchDetails.tournament}</span>
                                    </div>
                                  </div>

                                  <button 
                                    onClick={autofillFromSearch}
                                    className="w-full mt-3 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-white/20 text-white rounded-md py-1.5 text-[10px] font-bold uppercase transition-all tracking-wider text-center block"
                                  >
                                    ⚡ Autofill Form
                                  </button>
                                </div>
                              )}

                              {/* Citations links */}
                              {searchResult.sources && searchResult.sources.length > 0 && (
                                <div className="space-y-1.5">
                                  <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 font-bold block">Verified Sources</span>
                                  <div className="space-y-1 max-h-24 overflow-y-auto">
                                    {searchResult.sources.map((src, i) => (
                                      <a 
                                        key={i}
                                        href={src.uri} 
                                        target="_blank" 
                                        rel="noreferrer" 
                                        className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1 hover:underline truncate"
                                      >
                                        <Globe className="h-2.5 w-2.5 text-zinc-500" />
                                        <span className="truncate">{src.title}</span>
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}

                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    /* Standard form panel configuration and loaders */
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 bg-zinc-900/20 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 space-y-6 shadow-2xl">
                      <div className="flex items-center gap-2 mb-2">
                        <Monitor className="h-4 w-4 text-zinc-400" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-200">1. Configure Match Parameters</h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs text-zinc-400 font-mono tracking-wider">TEAM A NAME</label>
                          <input 
                            type="text" 
                            value={teamA} 
                            onChange={(e) => setTeamA(e.target.value)} 
                            className="w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-white/30" 
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs text-zinc-400 font-mono tracking-wider">TEAM B NAME</label>
                          <input 
                            type="text" 
                            value={teamB} 
                            onChange={(e) => setTeamB(e.target.value)} 
                            className="w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-white/30" 
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs text-zinc-400 font-mono tracking-wider">VENUE LOCATION</label>
                          <input 
                            type="text" 
                            value={venue} 
                            onChange={(e) => setVenue(e.target.value)} 
                            className="w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-white/30" 
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs text-zinc-400 font-mono tracking-wider">REGISTRATION / OVERS</label>
                          <input 
                            type="text" 
                            value={overs} 
                            onChange={(e) => setOvers(e.target.value)} 
                            className="w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-white/30" 
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs text-zinc-400 font-mono tracking-wider">TOURNAMENT TITLE</label>
                          <input 
                            type="text" 
                            value={tournament} 
                            onChange={(e) => setTournament(e.target.value)} 
                            className="w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-white/30" 
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs text-zinc-400 font-mono tracking-wider">MATCH TYPE</label>
                          <select 
                            value={matchType} 
                            onChange={(e) => setMatchType(e.target.value)}
                            className="w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-white/30"
                          >
                            <option value="Men T20">Men T20 International</option>
                            <option value="IPL Regular">IPL T20 Regular</option>
                            <option value="Men One-day">One Day Match</option>
                            <option value="Men Test">Test Match Day 5</option>
                          </select>
                        </div>
                      </div>

                      {/* Drop File simulator */}
                      <div 
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        onClick={() => runHighlightAnalysis()}
                        className="bg-zinc-950/40 border border-dashed border-white/10 hover:border-white/25 rounded-xl p-8 text-center cursor-pointer transition-all space-y-3 group"
                      >
                        <div className="h-10 w-10 mx-auto rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center group-hover:bg-white/[0.04] transition-colors">
                          <UploadCloud className="h-5 w-5 text-zinc-400 group-hover:text-zinc-200 transition-colors" />
                        </div>
                        <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">Drag & Drop Match Video Clip</div>
                        <p className="text-[10px] text-zinc-500 leading-relaxed max-w-sm mx-auto">Click here or slide any high-definition recording file. Our Event Detection agent will automatically parse middle stumps speed and commentary spikes.</p>
                      </div>

                      <div className="flex justify-end">
                        <button 
                          id="submit_parameters_btn"
                          onClick={() => runHighlightAnalysis()}
                          className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 hover:border-white/35 backdrop-blur-xl text-white px-6 py-2.5 rounded-lg text-xs font-bold tracking-wider uppercase flex items-center gap-2 transform active:scale-95 transition-all shadow-mdC hover:shadow-lg"
                        >
                          <Plus className="h-4 w-4 text-white" /> Synthesize Complete Match Reels
                        </button>
                      </div>
                    </div>

                    {/* Quick Judge Presets Sidebar selector inside uploads */}
                    <div className="space-y-6">
                      <div className="bg-zinc-900/30 border border-white/[0.12] rounded-2xl p-6 backdrop-blur-xl shadow-2xl">
                        <div className="flex items-center gap-2 mb-4">
                          <Award className="h-5 w-5 text-zinc-300" />
                          <h4 className="text-sm font-bold uppercase text-zinc-100 tracking-wide">OverCut Preset Launcher</h4>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                          Pre-simulate full analyzed match data including 7 interactive wickets & commentary blocks. Designed for immediate evaluate.
                        </p>

                        <div className="space-y-3">
                          <button 
                            id="preset_btn_1"
                            onClick={() => loadDemoMatch(0)} 
                            className="w-full bg-zinc-950/50 border border-white/[0.08] hover:bg-white/[0.04] hover:border-white/20 p-3 rounded-xl transition-all text-left block"
                          >
                            <span className="text-[9px] text-zinc-500 font-mono">OCTANE WORLD CUP</span>
                            <span className="block text-xs font-bold text-zinc-200 mt-1 uppercase">IND vs PAK Epic Thriller</span>
                          </button>

                          <button 
                            id="preset_btn_2"
                            onClick={() => loadDemoMatch(1)} 
                            className="w-full bg-zinc-950/50 border border-white/[0.08] hover:bg-white/[0.04] hover:border-white/20 p-3 rounded-xl transition-all text-left block"
                          >
                            <span className="text-[9px] text-zinc-500 font-mono">IPL BROADCAST PRESET</span>
                            <span className="block text-xs font-bold text-zinc-200 mt-1 uppercase">CSK vs RCB El Clasico</span>
                          </button>

                          <button 
                            id="preset_btn_3"
                            onClick={() => loadDemoMatch(2)} 
                            className="w-full bg-zinc-950/50 border border-white/[0.08] hover:bg-white/[0.04] hover:border-white/20 p-3 rounded-xl transition-all text-left block"
                          >
                            <span className="text-[9px] text-zinc-500 font-mono">CRICINFO TEST MODE</span>
                            <span className="block text-xs font-bold text-zinc-200 mt-1 uppercase">Ashes Ashes Day 5 Finish</span>
                          </button>
                        </div>
                      </div>

                      {/* AI instructions disclaimer */}
                      <div className="bg-zinc-900/30 border border-white/[0.08] p-4 rounded-xl flex items-start gap-3 backdrop-blur-md">
                        <AlertCircle className="h-5 w-5 text-zinc-400 shrink-0 mt-0.5" />
                        <div className="text-[11px] text-zinc-400 leading-relaxed">
                          Our system utilizes <strong className="text-zinc-300">Gemini 3.5</strong> server-side. Ensure your API Key is specified inside the Secrets panel if you wish to run real real-time commentary scripts!
                        </div>
                      </div>
                    </div>
                  </div>
                </>
                )}
              </div>
            )}

            {/* 2. AI HIGHLIGHT ENGINE TAB */}
            {activeTab === 'engine' && matchData && (
              <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
                
                {/* Scoreboard overlay ribbon */}
                <div className="bg-zinc-900/40 border border-white/[0.12] rounded-2xl px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-400 animate-pulse" />
                    <div>
                      <span className="text-[9px] font-mono tracking-widest text-zinc-300 uppercase font-black uppercase">LIVE HIGHLIGHTS BOARD</span>
                      <h4 className="text-sm font-bold uppercase text-white mt-0.5">{teamA} vs {teamB} - {tournament}</h4>
                    </div>
                  </div>
                  <div className="flex gap-4 items-center">
                    <div className="text-center bg-zinc-950/50 border border-white/[0.08] px-4 py-1.5 rounded-md">
                      <div className="text-[8px] text-zinc-500 font-mono uppercase">{teamA} Score</div>
                      <div className="text-xs font-mono font-bold text-zinc-300">{matchData.teamAScore}</div>
                    </div>
                    <div className="text-center bg-zinc-950/50 border border-white/[0.08] px-4 py-1.5 rounded-md">
                      <div className="text-[8px] text-zinc-500 font-mono uppercase">{teamB} Score</div>
                      <div className="text-xs font-mono font-bold text-zinc-300">{matchData.teamBScore}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Interactive Video simulated Player segment (Left block) */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="relative aspect-video bg-[#111113] overflow-hidden rounded-2xl border border-white/[0.12] shadow-2xl flex items-center justify-center relative">
                      
                      {/* Stadium overlay light flare */}
                      <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
                      
                      {/* Interactive visual overlays synced with Moment settings */}
                      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
                        <svg className="absolute inset-0 h-full w-full opacity-20 pointer-events-none">
                          <circle cx="50%" cy="50%" r="30%" stroke="gray" strokeDasharray="4,4" fill="none" />
                          <line x1="10%" y1="50%" x2="90%" y2="50%" stroke="rgba(255,255,255,0.1)" />
                        </svg>
                      </div>

                      {/* Display Score overlay and Replay stamps dynamically */}
                      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none font-mono">
                        <span className="bg-white/[0.06] text-white border border-white/10 text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider backdrop-blur-md">
                          <Flame className="h-3 w-3 fill-white" />
                          REPLAY FX 0.5X
                        </span>
                        
                        <div className="text-right bg-zinc-950/80 border border-white/[0.08] px-3 py-1 rounded text-[10px] space-y-0.5 backdrop-blur-md">
                          <div className="text-zinc-400">CAMERA Angle: {matchData.timeline[currentMomentIndex]?.cameraAngle}</div>
                          <div className="text-zinc-200">Match Momentum: +{matchData.timeline[currentMomentIndex]?.excitementScore}%</div>
                        </div>
                      </div>

                      {/* Centered big visual graphics based on segment */}
                      <div className="text-center z-10 max-w-lg px-6 flex flex-col items-center">
                        <div className="h-16 w-16 mb-4 rounded-full bg-white/[0.05] border border-white/20 flex items-center justify-center shadow-lg relative cursor-pointer hover:bg-white/[0.1] hover:scale-105 transition-all text-white">
                          {isPlaying ? (
                            <Pause className="h-8 w-8 text-white" onClick={() => setIsPlaying(false)} />
                          ) : (
                            <Play className="h-8 w-8 text-white fill-white" onClick={() => setIsPlaying(true)} />
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-300 font-mono uppercase tracking-widest">
                          CLIP [{currentMomentIndex + 1}/{matchData.timeline.length}] @ {matchData.timeline[currentMomentIndex]?.timestamp}
                        </span>
                        <h3 className="text-white text-lg md:text-xl font-black uppercase mt-1">
                          {matchData.timeline[currentMomentIndex]?.title}
                        </h3>
                        <p className="text-xs text-zinc-400 font-light tracking-wide mt-2 text-center leading-relaxed max-w-sm">
                          "{matchData.timeline[currentMomentIndex]?.description}"
                        </p>
                        
                        {/* Dynamic Floating Score Indicator */}
                        {isPlaying && matchData.timeline[currentMomentIndex]?.type === 'boundary_six' && (
                          <div className="absolute -top-12 animate-bounce bg-white/[0.06] text-white font-mono border border-white/20 px-6 py-2 rounded-xl text-xl font-black mt-24 backdrop-blur-md">
                            ★ SIX OVER BOUNDARY ★
                          </div>
                        )}
                        {isPlaying && matchData.timeline[currentMomentIndex]?.type === 'wicket' && (
                          <div className="absolute -top-12 animate-bounce bg-white/[0.06] text-white font-mono border border-white/20 px-6 py-2 rounded-xl text-xl font-black mt-24 backdrop-blur-md font-bold text-red-400">
                            ★ OUT! WICKET! ★
                          </div>
                        )}
                        {isPlaying && matchData.timeline[currentMomentIndex]?.type === 'boundary_four' && (
                          <div className="absolute -top-12 animate-bounce bg-white/[0.06] text-white font-mono border border-white/20 px-6 py-2 rounded-xl text-xl font-black mt-24 backdrop-blur-md">
                            ★ BEAUTIFUL FOUR ★
                          </div>
                        )}
                      </div>

                      {/* Video Player Slider Timeline Control Bar */}
                      <div className="absolute bottom-4 left-4 right-4 bg-zinc-950/75 border border-white/[0.08] p-3 rounded-xl z-10 flex items-center gap-4 backdrop-blur-md">
                        <button 
                          id="play_pause_video_btn"
                          onClick={() => setIsPlaying(!isPlaying)} 
                          className="text-zinc-400 hover:text-white shrink-0"
                        >
                          {isPlaying ? <Pause className="h-5 w-5 text-white" /> : <Play className="h-5 w-5 text-white fill-current" />}
                        </button>
                        
                        <div className="flex-1 space-y-1">
                          <div className="w-full bg-zinc-800 rounded-full h-1 relative overflow-hidden">
                            <div className="bg-zinc-300 h-full" style={{ width: `${videoProgress}%` }} />
                          </div>
                          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500">
                            <span>0:0{Math.floor((matchData.timeline[currentMomentIndex]?.duration * videoProgress) / 100)} / 0:0{matchData.timeline[currentMomentIndex]?.duration}s</span>
                            <span className="text-zinc-400">CINEMATIC TIMELINE RECONSTRUCTION MODE</span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Spotlight Segment Player profile */}
                    {matchData.timeline[currentMomentIndex]?.impactPlayer && (
                      <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl px-6 py-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 shadow-xl">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-zinc-850 flex items-center justify-center text-zinc-300 font-mono font-bold border border-white/10">
                            {matchData.timeline[currentMomentIndex]?.impactPlayer.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-[9px] font-mono text-zinc-500 uppercase">Impact Player Spotlight</div>
                            <h4 className="text-sm font-bold text-white uppercase">{matchData.timeline[currentMomentIndex]?.impactPlayer}</h4>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap justify-center sm:justify-end">
                          <button 
                            id="spotlight_analyser"
                            onClick={() => {
                              setSpotlightPlayer(matchData.timeline[currentMomentIndex]?.impactPlayer);
                              showToast(`Loaded analytics focus on ${matchData.timeline[currentMomentIndex]?.impactPlayer}`);
                            }}
                            className="text-xs bg-white/[0.03] border border-white/10 px-3 py-2 rounded-lg hover:border-white/30 text-zinc-300 hover:text-white transition-all backdrop-blur-sm"
                          >
                            Explore Player DB
                          </button>
                          <button 
                            id="soundtrack_increaser"
                            onClick={() => {
                              setActiveTab('commentary');
                            }}
                            className="text-xs bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white px-3 py-2 rounded-lg font-semibold transition-all shadow-md"
                          >
                            Listen Voice
                          </button>
                          <button 
                            id="find_footage_btn"
                            onClick={() => handleSearchWebClips(matchData.timeline[currentMomentIndex]?.title)}
                            disabled={webClipsLoading}
                            className="text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-950 px-3 py-2 rounded-lg font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {webClipsLoading ? (
                              <RefreshCw className="h-3 w-3 animate-spin text-zinc-950" />
                            ) : (
                              <Search className="h-3 w-3 text-zinc-950" />
                            )}
                            Find Footage
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Live Footage Search Results */}
                    {(webClipsLoading || webClipsResult || webClipsError) && (
                      <div className="bg-zinc-950/60 border border-white/[0.12] rounded-2xl p-5 shadow-inner mt-4 animate-fade-in text-left">
                        <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/[0.06]">
                          <div className="flex items-center gap-2">
                            <Search className="h-4 w-4 text-zinc-200" />
                            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">Grounded Footage Tracker</h4>
                          </div>
                          <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-widest">GOOGLE SEARCH GROUNDING</span>
                        </div>

                        {webClipsLoading ? (
                          <div className="flex items-center gap-3 py-4 text-zinc-400 text-xs">
                            <RefreshCw className="h-4 w-4 animate-spin text-zinc-300" />
                            <span>Searching live web databases for "{matchData.timeline[currentMomentIndex]?.title}" clips...</span>
                          </div>
                        ) : webClipsError ? (
                          <div className="text-red-400 text-xs py-2">
                            ⚠️ Search failed: {webClipsError}
                          </div>
                        ) : webClipsResult ? (
                          <div className="space-y-4">
                            <div className="text-xs text-zinc-350 leading-relaxed font-light whitespace-pre-wrap max-h-40 overflow-y-auto pr-1">
                              {webClipsResult.text}
                            </div>
                            
                            {webClipsResult.sources && webClipsResult.sources.length > 0 && (
                              <div className="space-y-1.5">
                                <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 font-bold block">Footage Source Links</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {webClipsResult.sources.slice(0, 4).map((src, idx) => (
                                    <a 
                                      key={idx}
                                      href={src.uri}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-2 rounded-lg bg-zinc-900/40 border border-white/[0.04] hover:bg-white/[0.03] hover:border-white/10 text-[10px] text-zinc-300 flex items-center gap-2 transition-all truncate"
                                    >
                                      <Globe className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                                      <span className="truncate hover:underline font-medium text-zinc-200">{src.title}</span>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>

                  {/* Highlight Items Timeline sequence lists (Right block) */}
                  <div className="space-y-4">
                    <div className="bg-zinc-900/40 border border-white/[0.12] rounded-2xl p-4 space-y-4 backdrop-blur-xl shadow-2xl">
                      <div className="flex justify-between items-center border-b border-white/[0.08] pb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">Match Sequence List</span>
                        <span className="bg-white/[0.04] text-zinc-300 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border border-white/10">
                          {
                            matchData.timeline.filter(moment => {
                              const q = clipSearchQuery.trim().toLowerCase();
                              if (selectedClipCategory !== 'all') {
                                if (selectedClipCategory === 'wicket' && moment.type !== 'wicket') return false;
                                if (selectedClipCategory === 'boundary' && moment.type !== 'boundary_four' && moment.type !== 'boundary_six') return false;
                                if (selectedClipCategory === 'celebration' && moment.type !== 'celebration') return false;
                              }
                              if (!q) return true;
                              return (
                                moment.title.toLowerCase().includes(q) ||
                                moment.description.toLowerCase().includes(q) ||
                                (moment.impactPlayer && moment.impactPlayer.toLowerCase().includes(q)) ||
                                moment.type.toLowerCase().includes(q)
                              );
                            }).length
                          } / {matchData.timeline.length} clips
                        </span>
                      </div>

                      {/* Interactive Client-Side Clip Search Bar */}
                      <div className="relative">
                        <input 
                          type="text"
                          value={clipSearchQuery}
                          onChange={(e) => setClipSearchQuery(e.target.value)}
                          placeholder="Search clips by player, event, title..."
                          className="w-full bg-zinc-950/60 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-550 focus:outline-none focus:border-white/30"
                        />
                        <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-2.5 top-2" />
                        {clipSearchQuery && (
                          <button 
                            onClick={() => setClipSearchQuery('')}
                            className="bg-white/10 hover:bg-white/20 text-zinc-400 hover:text-white rounded px-1 absolute right-2 top-1.5 text-[8px] font-mono"
                          >
                            CLEAR
                          </button>
                        )}
                      </div>

                      {/* Interactive Categorized filter pills */}
                      <div className="flex gap-1.5 flex-wrap">
                        {(['all', 'wicket', 'boundary', 'celebration'] as const).map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setSelectedClipCategory(cat)}
                            className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider transition-all border ${selectedClipCategory === cat ? 'bg-white text-zinc-950 border-white font-black' : 'bg-zinc-950/40 border-white/[0.04] text-zinc-400 hover:text-white'}`}
                          >
                            {cat === 'all' && "All Clips 📺"}
                            {cat === 'wicket' && "Wickets ⚡"}
                            {cat === 'boundary' && "Boundaries 🏏"}
                            {cat === 'celebration' && "Celebrations 🎉"}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                        {matchData.timeline
                          .map((moment, idx) => ({ ...moment, originalIndex: idx }))
                          .filter((moment) => {
                            // Filter logic
                            if (selectedClipCategory !== 'all') {
                              if (selectedClipCategory === 'wicket' && moment.type !== 'wicket') return false;
                              if (selectedClipCategory === 'boundary' && moment.type !== 'boundary_four' && moment.type !== 'boundary_six') return false;
                              if (selectedClipCategory === 'celebration' && moment.type !== 'celebration') return false;
                            }
                            const query = clipSearchQuery.trim().toLowerCase();
                            if (!query) return true;
                            return (
                              moment.title.toLowerCase().includes(query) ||
                              moment.description.toLowerCase().includes(query) ||
                              (moment.impactPlayer && moment.impactPlayer.toLowerCase().includes(query)) ||
                              moment.type.toLowerCase().includes(query)
                            );
                          })
                          .map((moment) => (
                            <div 
                              key={moment.originalIndex}
                              onClick={() => {
                                setCurrentMomentIndex(moment.originalIndex);
                                setVideoProgress(0);
                              }}
                              className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2 justify-between ${currentMomentIndex === moment.originalIndex ? 'bg-white/[0.07] border-white/20 shadow-lg' : 'bg-zinc-950/50 border-white/[0.04] hover:bg-white/[0.03]'}`}
                            >
                              <div className="flex items-start gap-2">
                                <span className="mt-0.5 shrink-0 bg-zinc-900 h-7 w-7 rounded-lg flex items-center justify-center border border-white/[0.08]">
                                  {getMomentIcon(moment.type)}
                                </span>
                                <div className="truncate">
                                  <h4 className={`text-xs font-bold uppercase truncate ${currentMomentIndex === moment.originalIndex ? 'text-white' : 'text-zinc-300'}`}>{moment.title}</h4>
                                  <p className="text-[9px] text-zinc-500 font-mono mt-0.5 truncate">{moment.timestamp} • {moment.duration}s • {moment.cameraAngle}</p>
                                </div>
                              </div>
                              <span className="bg-zinc-900 border border-white/[0.08] px-1 py-0.5 rounded text-[8px] font-mono text-zinc-400 font-bold shrink-0">{moment.excitementScore} pts</span>
                            </div>
                          ))}

                        {/* Empty state list helper */}
                        {matchData.timeline
                          .filter((moment) => {
                            if (selectedClipCategory !== 'all') {
                              if (selectedClipCategory === 'wicket' && moment.type !== 'wicket') return false;
                              if (selectedClipCategory === 'boundary' && moment.type !== 'boundary_four' && moment.type !== 'boundary_six') return false;
                              if (selectedClipCategory === 'celebration' && moment.type !== 'celebration') return false;
                            }
                            const query = clipSearchQuery.trim().toLowerCase();
                            if (!query) return true;
                            return (
                              moment.title.toLowerCase().includes(query) ||
                              moment.description.toLowerCase().includes(query) ||
                              (moment.impactPlayer && moment.impactPlayer.toLowerCase().includes(query)) ||
                              moment.type.toLowerCase().includes(query)
                            );
                          }).length === 0 && (
                            <div className="text-center py-8 text-zinc-500 text-xs">
                              <Search className="h-5 w-5 mx-auto mb-2 text-zinc-700 animate-pulse" />
                              No matching highlight clips found.
                            </div>
                          )}
                      </div>
                    </div>

                    {/* Extra auto-generate trailer card under list */}
                    <div className="bg-zinc-900/40 border border-white/[0.12] p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-2xl backdrop-blur-xl">
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-bold uppercase tracking-wider font-mono">
                          <Flame className="h-4 w-4 animate-pulse text-zinc-300" /> Auto-Trailer Generator
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-light">
                          Synthesize three key spectacular wickets and a six climax into a highly dramatic IPL cinematic teaser video ready for distribution.
                        </p>
                      </div>
                      <button 
                        id="generate_trailer_btn"
                        onClick={() => {
                          showToast("Generating Cinematic IPL trailer package...");
                          setTimeout(() => {
                            showToast("IPL trailer package compiled! Head to Social Content Hub.");
                            setActiveTab('socials');
                          }, 2500);
                        }}
                        className="w-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white font-bold text-xs tracking-wider uppercase py-2.5 rounded-lg mt-4 transition-all shadow-md"
                      >
                        Generate IPL-Style Trailer
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* 3. AI COMMENTARY STUDIO TAB */}
            {activeTab === 'commentary' && matchData && (
              <div className="max-w-4xl mx-auto space-y-6 animate-fade-in divide-y divide-white/[0.08]">
                
                <div>
                  <h2 className="text-2xl font-black uppercase text-white">AI Commentary Broadcast Studio</h2>
                  <p className="text-sm text-zinc-400 mt-1 font-light">Transform actions into rich vocal scripts and hear automated commentary utilizing browser vocal synthesis.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  
                  {/* Select commentary preset dialets */}
                  <div className="space-y-4">
                    <div className="bg-zinc-900/30 border border-white/[0.08] rounded-2xl p-5 space-y-4 backdrop-blur-xl shadow-2xl">
                      <h4 className="text-zinc-300 font-bold text-xs uppercase tracking-wider font-mono">1. Choose dialect style</h4>
                      
                      <div className="space-y-2">
                        <button 
                          id="commentary_style_english"
                          onClick={() => setCommentaryStyle('english')}
                          className={`w-full p-3 rounded-xl border text-left block transition-all ${commentaryStyle === 'english' ? 'bg-white/[0.07] border-white/20' : 'bg-zinc-950/50 border-white/[0.04]'}`}
                        >
                          <div className="text-xs font-bold text-zinc-200">English Professional</div>
                          <div className="text-[9px] text-zinc-500 mt-0.5">Rich vocabulary, Sky Sports style build</div>
                        </button>

                        <button 
                          id="commentary_style_hindi"
                          onClick={() => setCommentaryStyle('hindi')}
                          className={`w-full p-3 rounded-xl border text-left block transition-all ${commentaryStyle === 'hindi' ? 'bg-white/[0.07] border-white/20' : 'bg-zinc-950/50 border-white/[0.04]'}`}
                        >
                          <div className="text-xs font-bold text-zinc-200">Hindi Energetic (Ravi Shastri)</div>
                          <div className="text-[9px] text-zinc-500 mt-0.5">High power roars, Desi terms & excitement</div>
                        </button>

                        <button 
                          id="commentary_style_meme"
                          onClick={() => setCommentaryStyle('meme')}
                          className={`w-full p-3 rounded-xl border text-left block transition-all ${commentaryStyle === 'meme' ? 'bg-white/[0.07] border-white/20' : 'bg-zinc-950/50 border-white/[0.04]'}`}
                        >
                          <div className="text-xs font-bold text-zinc-200">Internet Meme/Sarcastic</div>
                          <div className="text-[9px] text-zinc-500 mt-0.5">Casual internet slang, physics breaking laughs</div>
                        </button>
                      </div>
                    </div>

                    {/* Active focus moment summary */}
                    <div className="bg-zinc-950/60 border border-white/[0.04] p-4 rounded-xl font-mono text-[11px] space-y-2 backdrop-blur-md">
                      <div className="text-zinc-500 uppercase">Focus State:</div>
                      <div className="text-zinc-300 font-bold font-sans uppercase text-xs">{matchData.timeline[currentMomentIndex]?.title}</div>
                      <div className="text-zinc-400 font-normal leading-relaxed">Player: {matchData.timeline[currentMomentIndex]?.impactPlayer}</div>
                      <div className="text-zinc-400 font-normal">Action Index: {matchData.timeline[currentMomentIndex]?.timestamp}</div>
                    </div>
                  </div>

                  {/* Generated scripts and synthesiser player (Middle and Right blocks) */}
                  <div className="md:col-span-2 space-y-4">
                    
                    {isGeneratingCommentary ? (
                      <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-12 text-center space-y-4 shadow-2xl">
                        <RefreshCw className="h-8 w-8 text-zinc-400 animate-spin mx-auto" />
                        <div className="text-xs font-mono uppercase text-zinc-400">Gemini model scripting live commentaries...</div>
                      </div>
                    ) : generatedCommentary ? (
                      <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 space-y-6 shadow-2xl">
                        {/* Audio Synthesizer wave module board */}
                        <div className="bg-zinc-900/20 border border-white/[0.12] p-5 rounded-2xl flex flex-col items-center justify-between gap-4 shadow-xl">
                          <div className="w-full flex justify-between items-center select-none">
                            <span className="text-[9px] font-mono tracking-widest text-[#d4d4d8] shrink-0 font-extrabold">LIVE COMMENTATOR WAVE</span>
                            <span className="text-[9px] font-mono text-zinc-300 font-bold bg-white/[0.04] border border-white/10 px-2 py-0.5 rounded uppercase">Vocal Energy: {generatedCommentary.vocalEnergyRating}/100</span>
                          </div>

                          {/* Sound wave visualizer node */}
                          <div className="w-full flex items-center justify-center p-2 bg-zinc-950/40 border border-white/[0.04] rounded-xl backdrop-blur-md animate-pulse">
                            <canvas ref={canvasRef} width={400} height={80} className="w-full h-20" />
                          </div>

                          <div className="w-full flex flex-col sm:flex-row gap-3 items-center justify-between">
                            <p className="text-[10px] text-zinc-500 leading-normal max-w-sm text-left">
                              Select "Hear Voice Over" to trigger speech synthesis from browser engine in the chosen dialect context.
                            </p>
                            <div className="flex gap-2">
                              {isSpeaking ? (
                                <button 
                                  id="stop_speach_btn"
                                  onClick={stopSpeaking} 
                                  className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs tracking-wider uppercase px-4 py-2 rounded-lg flex items-center gap-1.5 border border-white/10"
                                >
                                  Stop Vocal
                                </button>
                              ) : (
                                <button 
                                  id="start_speach_btn"
                                  onClick={() => speakCommentary(generatedCommentary.primaryRoar)} 
                                  className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white font-black text-xs tracking-wider uppercase px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-md"
                                >
                                  <Volume2 className="h-4 w-4" /> Hear Voice Over
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Script Segment Blocks */}
                        <div className="space-y-4">
                          <div className="space-y-1.1">
                            <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-extrabold uppercase">Vocal Climax Roar:</span>
                            <div className="bg-zinc-950 p-4 border border-l-2 border-l-zinc-350 border-white/5 rounded-r-lg font-bold text-sm text-white leading-relaxed font-mono">
                              "{generatedCommentary.primaryRoar}"
                            </div>
                          </div>

                          <div className="space-y-1.1">
                            <span className="text-[10px] font-mono tracking-widest text-zinc-500 font-extrabold uppercase">Replay Technical breakdown:</span>
                            <p className="text-zinc-400 text-xs font-light leading-relaxed">
                              {generatedCommentary.secondaryAnalysis}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-mono tracking-widest text-zinc-500 font-extrabold uppercase">Alternate shoutouts:</span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {generatedCommentary.alternativeShouts.map((shout, shIdx) => (
                                <div key={shIdx} className="bg-zinc-950 p-2.5 rounded border border-white/5 text-[10px] italic text-zinc-400 font-mono text-center">
                                  "{shout}"
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="bg-[#111113] border border-white/[0.08] rounded-2xl p-12 text-center mb-6 shadow-xl">
                        <p className="text-xs text-zinc-500 font-mono">Choose dynamic target highlight actions above to compile dynamic speech voice overs.</p>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

            {/* 4. CLINICAL EDITOR TAB */}
            {activeTab === 'editor' && matchData && (
              <div className="max-w-4xl mx-auto space-y-6 animate-fade-in divide-y divide-white/[0.08]">
                
                <div>
                  <h2 className="text-2xl font-black uppercase text-white">Interactive Highlights Editor</h2>
                  <p className="text-sm text-zinc-400 mt-1 font-light">Clip boundaries, append adrenaline audio tracks, and reconstruct cinematic overlay filters manually.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  
                  {/* Select high intensity tracks (Left block) */}
                  <div className="space-y-4 bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-5 shadow-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Music2 className="h-4 w-4 text-zinc-400 animate-spin" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">1. Choose Sport soundtrack</h4>
                    </div>

                    <div className="space-y-2">
                      {[
                        { id: 'adrenaline_pulse', text: 'Adrenaline Pulse Boost', desc: 'Electronic beats for T20 wickets' },
                        { id: 'electronic_crowd', text: 'Sizzling Stadium Arena', desc: 'Slight white noise with EDM mix' },
                        { id: 'orchestra_trailer', text: 'Ochestral Trailer Boom', desc: 'Dramatic cinematic strings' },
                      ].map((track) => (
                        <button 
                          id={`soundtrack_${track.id}`}
                          key={track.id}
                          onClick={() => {
                            setSelectedSoundtrack(track.id);
                            showToast(`Soundtrack target set to: ${track.text}`);
                          }}
                          className={`w-full p-3 rounded-lg border text-left block transition-all ${selectedSoundtrack === track.id ? 'bg-white/[0.07] border-white/20 text-white' : 'bg-zinc-950/50 border-white/[0.04] text-zinc-400'}`}
                        >
                          <div className="text-xs font-bold">{track.text}</div>
                          <div className="text-[9px] text-zinc-550 mt-0.5">{track.desc}</div>
                        </button>
                      ))}
                    </div>

                    {/* Score animations toggler */}
                    <div className="border-t border-white/[0.08] pt-4 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-mono">2. Render overlays</h4>
                      <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                        <input type="checkbox" defaultChecked className="accent-zinc-350" />
                        Dynamic Score Overlay
                      </label>
                      <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                        <input type="checkbox" defaultChecked className="accent-zinc-350" />
                        Slow-motion Zoom in on yorker
                      </label>
                      <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                        <input type="checkbox" className="accent-zinc-350" />
                        Crowd Noise Enhancer filter active
                      </label>
                    </div>

                  </div>

                  {/* Highlights timeline drag lists (Middle and Right blocks) */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="bg-[#111113] border border-white/[0.1] rounded-2xl p-6 space-y-4 shadow-2xl backdrop-blur-xl">
                      <div className="flex justify-between items-center border-b border-white/[0.08] pb-2">
                        <h4 className="text-xs font-bold uppercase text-white">Interactive Drag-and-Rearrange timeline</h4>
                        <span className="text-[10px] text-zinc-500 font-mono">Move highlight blocks up or down</span>
                      </div>

                      {customTimeline.length === 0 ? (
                        <div className="p-12 text-center text-zinc-650 text-xs font-mono">Timeline empty. Restart to refresh presets.</div>
                      ) : (
                        <div className="space-y-3">
                          {customTimeline.map((moment, idx) => (
                            <div key={idx} className="bg-zinc-950/50 border border-white/[0.04] rounded-xl p-3 flex justify-between items-center gap-4 hover:border-white/10 transition-all hover:bg-white/[0.01]">
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-mono font-bold text-zinc-400 bg-zinc-900 border border-white/[0.08] h-6 w-6 rounded-full flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <div>
                                  <div className="text-xs font-bold text-zinc-200 uppercase">{moment.title}</div>
                                  <div className="text-[9px] text-zinc-500 font-mono mt-0.5">{moment.timestamp} • Duration: {moment.duration}s • {moment.cameraAngle}</div>
                                </div>
                              </div>

                              <div className="flex gap-1.5 items-center">
                                <button 
                                  id={`move_up_${idx}`}
                                  onClick={() => moveMoment(idx, 'up')}
                                  className="p-1 rounded bg-zinc-900 hover:text-white text-zinc-500 transition-all text-[11px]"
                                >
                                  ▲
                                </button>
                                <button 
                                  id={`move_down_${idx}`}
                                  onClick={() => moveMoment(idx, 'down')}
                                  className="p-1 rounded bg-zinc-900 hover:text-white text-zinc-500 transition-all text-[11px]"
                                >
                                  ▼
                                </button>
                                <button 
                                  id={`delete_moment_${idx}`}
                                  onClick={() => removeTimelineMoment(idx)}
                                  className="p-1 rounded bg-red-950/20 hover:text-red-400 text-zinc-500 ml-2 transition-all"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-end pt-4 border-t border-white/[0.08]">
                        <button 
                          id="export_timeline_btn"
                          onClick={() => {
                            showToast("Exporting custom cinematic cuts payload...");
                            setTimeout(() => {
                              showToast("Reel compiled and exported to Downloads! 🏆");
                            }, 2500);
                          }}
                          className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white px-5 py-2.5 rounded-lg text-xs font-bold tracking-wider uppercase shadow-xl transition-all"
                        >
                          Export Custom Cut
                        </button>
                      </div>

                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 5. REELS & SOCIAL CONTENT TAB */}
            {activeTab === 'socials' && matchData && (
              <div className="max-w-4xl mx-auto space-y-6 animate-fade-in divide-y divide-white/[0.08]">
                
                <div>
                  <h2 className="text-2xl font-black uppercase text-white">Reels & Social Content Hub</h2>
                  <p className="text-sm text-zinc-400 mt-1 font-light">Generate copy-ready viral descriptions, Instagram script hooks, and detailed thumbnail concepts.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  
                  {/* Left Column: Instagram Reels viewer simulator */}
                  <div className="space-y-4">
                    <div className="bg-[#111113] border border-white/[0.12] p-4 rounded-3xl relative overflow-hidden aspect-[9/16] max-w-[280px] mx-auto flex flex-col justify-between shadow-[0_24px_50px_rgba(0,0,0,0.6)] relative">
                      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/95 z-0" />
                      
                      {/* Live preview dynamic indicator of Reel scripts */}
                      <div className="flex justify-between items-center relative z-10 font-mono">
                        <span className="bg-white/[0.06] text-[8px] font-black px-1.5 py-0.5 rounded tracking-widest text-white flex items-center gap-1 uppercase border border-white/10 backdrop-blur-md">
                          <Flame className="h-2.5 w-2.5 fill-white" /> 9:16 vertical
                        </span>
                        <span className="text-[9px] text-zinc-300 font-bold bg-zinc-950/60 px-2 py-0.5 rounded border border-white/[0.06] backdrop-blur-md">REEL LIVE PREVIEW</span>
                      </div>

                      {/* Middle mock icon simulation of wicket or ball */}
                      <div className="flex flex-col items-center gap-1 relative z-10 text-center scale-95 select-none my-auto">
                        <div className="h-12 w-12 rounded-full border border-dashed border-white/10 flex items-center justify-center">
                          <Tv className="h-5 w-5 text-zinc-400 animate-pulse" />
                        </div>
                        <span className="text-[9px] text-zinc-500 font-mono tracking-widest">REAL-TIME OVERLAYS BOUND</span>
                      </div>

                      {/* Overlay vertical scripts */}
                      <div className="space-y-3 relative z-10 pb-2">
                        <div className="bg-zinc-950/85 border border-white/[0.06] p-3 rounded-xl space-y-1 text-left font-mono backdrop-blur-md">
                          <span className="text-[8px] text-zinc-300 font-extrabold uppercase">HOOK: 😱 105 METERS CHASE OMG</span>
                          <p className="text-[10px] text-zinc-300 font-light leading-snug">
                            {socialPack ? socialPack.reelScript[2]?.onScreenText : "CAN YOU BELIEVE HE HIT THAT?!"}
                          </p>
                        </div>

                        <div className="flex justify-between items-center text-xs text-white">
                          <div className="flex gap-2 items-center">
                            <div className="h-6 w-6 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center font-bold text-[9px] font-mono text-zinc-300">OC</div>
                            <span className="text-[10px] font-bold">@overcut.ai</span>
                          </div>
                          <span className="text-[9px] font-mono font-bold text-zinc-500">7s</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Social copies & dynamic details */}
                  <div className="md:col-span-2 space-y-6">
                    {isGeneratingSocial ? (
                      <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-12 text-center space-y-4 shadow-2xl">
                        <RefreshCw className="h-8 w-8 text-zinc-400 animate-spin mx-auto" />
                        <div className="text-xs font-mono uppercase text-zinc-200">Gemini model scripting social media pack...</div>
                      </div>
                    ) : socialPack ? (
                      <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-6 space-y-6 shadow-2xl">
                        
                        {/* High CTR Titles */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono tracking-widest text-zinc-300 font-extrabold uppercase">Highly Viral Youtube Titles (Top CTR):</span>
                          <div className="space-y-2">
                            {socialPack.titles.map((tit, tIdx) => (
                              <div key={tIdx} className="bg-zinc-950/50 border border-white/[0.04] px-4 py-2.5 rounded-lg flex justify-between items-center gap-4 text-xs font-bold text-white hover:border-white/10 transition-all font-mono">
                                <span>{tit}</span>
                                <button className="text-zinc-500 hover:text-white shrink-0" onClick={() => {
                                  navigator.clipboard.writeText(tit);
                                  showToast("Title copied to clipboard!");
                                }}>
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Caption Copies */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center select-none">
                            <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-extrabold uppercase">Instagram/Tiktok caption copy:</span>
                            <button className="text-zinc-500 hover:text-white shrink-0 flex items-center gap-1.5 text-[10px] font-mono" onClick={() => {
                              navigator.clipboard.writeText(socialPack.caption);
                              showToast("Caption copied to clipboard!");
                            }}>
                              <Copy className="h-3.5 w-3.5" /> Copy Text
                            </button>
                          </div>
                          <div className="bg-zinc-950/60 p-4 border border-white/[0.04] rounded-lg text-xs leading-relaxed text-zinc-300 font-mono whitespace-pre-line max-h-36 overflow-y-auto">
                            {socialPack.caption}
                          </div>
                        </div>

                        {/* Hashtags lists */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono tracking-widest text-zinc-450 font-extrabold uppercase">Hashtag Target Pack:</span>
                          <div className="flex flex-wrap gap-2">
                            {socialPack.hashtags.map((tag, tagIdx) => (
                              <span key={tagIdx} className="bg-white/[0.05] border border-white/10 text-zinc-300 font-mono text-[9px] font-bold px-2 py-1 rounded">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* AI Thumbnail Prompt description */}
                        <div className="space-y-2 border-t border-white/[0.08] pt-4">
                          <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-extrabold uppercase tracking-wider font-mono">
                            <Sparkles className="h-4 w-4 text-zinc-400 animate-spin" /> Auto-Thumbnail Image Prompt generator:
                          </div>
                          <p className="text-[10px] text-zinc-500 leading-relaxed font-light mt-1">
                            Copy this prompt to generate your custom cinematic match poster on Midjourney or Imagen:
                          </p>
                          <div className="bg-zinc-950/60 p-3 border-l-2 border-zinc-400 border-white/[0.04] rounded-r text-[10px] italic leading-normal text-zinc-300 font-mono max-h-24 overflow-y-auto">
                            "{socialPack.thumbnailPrompt}"
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="bg-[#111113] border border-white/[0.08] rounded-2xl p-12 text-center shadow-xl">
                        <p className="text-xs text-zinc-500 font-mono">Synthesize active match parameters inside Upload tab to create dynamic social packages.</p>
                      </div>
                    )}

                    {/* AI Cricket Memes builder segment */}
                    <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl p-6 rounded-2xl space-y-4 shadow-2xl">
                      <div className="flex items-center gap-2">
                        <Tv className="h-5 w-5 text-zinc-400 animate-bounce" />
                        <h4 className="text-sm font-extrabold uppercase text-white font-sans tracking-wide">AI Meme generator (Hackathon crowd-favourite)</h4>
                      </div>

                      {isGeneratingMemes ? (
                        <div className="text-center p-6 text-xs font-mono text-zinc-400">Slicing dynamic sports humor patterns...</div>
                      ) : memes.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                          <div className="bg-zinc-950/60 p-4 border border-white/[0.04] rounded-xl space-y-3 shadow-md">
                            <div className="text-[10px] font-mono text-zinc-500">TEMPLATE FORMAT: {memes[memeIndex]?.template}</div>
                            <div className="bg-zinc-900/30 border border-white/[0.04] p-3 rounded uppercase font-bold text-center text-[11px] text-zinc-300 font-mono leading-relaxed">
                              "{memes[memeIndex]?.topText}"
                            </div>
                            <div className="text-center font-black uppercase text-zinc-500 text-[10px] py-1">★ [MEME GRAPHIC COMPILER] ★</div>
                            <div className="bg-zinc-900/30 border border-white/[0.04] p-3 rounded uppercase font-bold text-center text-[11px] text-zinc-300 font-mono leading-relaxed" style={{ contentVisibility: 'auto' }}>
                              "{memes[memeIndex]?.bottomText}"
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <p className="text-xs text-zinc-400 leading-normal font-light">
                              <strong className="text-zinc-300 block mb-1">Why this meme hits hard:</strong>
                              "{memes[memeIndex]?.explanation}"
                            </p>
                            <div className="flex gap-2">
                              <button 
                                id="meme_re_selector"
                                onClick={() => {
                                  setMemeIndex((prev) => (prev + 1) % memes.length);
                                  showToast("Swapped situational cricket memes!");
                                }}
                                className="text-[10px] tracking-wider uppercase font-extrabold bg-white/[0.06] border border-white/10 text-zinc-400 hover:text-white px-3 py-1.5 rounded transition-all shadow-md cursor-pointer"
                              >
                                Swap Meme ({memeIndex + 1}/{memes.length})
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-500">Meme database loaded. Submit active match configs to trigger humorous internet items.</p>
                      )}
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* 6. STATISTICAL ANALYTICS TAB */}
            {activeTab === 'analytics' && matchData && (
              <div className="max-w-4xl mx-auto space-y-6 animate-fade-in divide-y divide-white/[0.08]">
                
                <div>
                  <h2 className="text-2xl font-black uppercase text-white">Statistical Analytics & Match Momentum</h2>
                  <p className="text-sm text-zinc-400 mt-1 font-light">Examine raw crowd decibels, moment escalation parameters, and dynamic charts compiled at 240fps.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  
                  {/* Key overall stats (Left block) */}
                  <div className="space-y-4">
                    <div className="bg-zinc-900/30 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-5 space-y-4 shadow-2xl">
                      <h4 className="text-zinc-300 font-bold text-xs uppercase tracking-wider font-mono">Athletic Escalation ratings</h4>
                      
                      <div className="space-y-3">
                        <div className="bg-zinc-950/60 p-3 rounded-xl border border-white/[0.04] backdrop-blur-md shadow-md">
                          <div className="text-[9px] text-zinc-500 font-mono">PEAK SPECTATOR DECIBEL SOUNDS</div>
                          <div className="text-xl font-bold font-mono text-zinc-205 mt-0.5">{matchData.hypeMetrics.maxNoiseDb} dB</div>
                        </div>

                        <div className="bg-zinc-950/60 p-3 rounded-xl border border-white/[0.04] backdrop-blur-md shadow-md">
                          <div className="text-[9px] text-zinc-500 font-mono">AVERAGE EXCITEMENT THRESHOLD</div>
                          <div className="text-xl font-bold font-mono text-zinc-300 mt-0.5">{matchData.hypeMetrics.avgExcitement}% rating</div>
                        </div>

                        <div className="bg-zinc-950/60 p-3 rounded-xl border border-white/[0.04] backdrop-blur-md shadow-md">
                          <div className="text-[9px] text-zinc-500 font-mono">PLAYER OF THE MATCH IMPACT index</div>
                          <div className="text-sm font-bold text-white uppercase mt-0.5">{matchData.playerOfTheMatch}</div>
                        </div>
                      </div>
                    </div>

                    {/* Spotlight indicator focused on a single key player */}
                    {spotlightPlayer && (
                      <div className="bg-zinc-900/40 border border-white/[0.1] p-4 rounded-xl space-y-2 backdrop-blur-md shadow-2xl">
                        <div className="text-[10px] text-zinc-400 font-mono uppercase font-black">Database Focus active</div>
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">{spotlightPlayer}</h4>
                        <p className="text-[10px] text-zinc-500 leading-normal">
                          This player was detected across 3 unique visual keyframe indices. Estimated social highlight virality multiplier at 1.45X.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Excitement Graph momentum visual canvas (Middle & Right blocks) */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="bg-[#111113] border border-white/[0.1] rounded-2xl p-6 space-y-6 shadow-2xl backdrop-blur-xl">
                      <div className="flex justify-between items-center border-b border-white/[0.08] pb-2">
                        <h4 className="text-xs font-bold uppercase text-white">Match Excitement Momentum Tracker</h4>
                        <span className="text-[10px] text-zinc-400 font-mono leading-none">Ball-by-ball analysis</span>
                      </div>

                      {/* Stunning high-fidelity SVG graphic curve representing momentum */}
                      <div className="relative h-64 w-full bg-zinc-950/80 border border-white/[0.06] rounded-xl p-4 flex flex-col justify-end shadow-md">
                        <div className="absolute top-2 left-4 text-[9px] font-mono text-zinc-500">100 - MAX EXCITEMENT</div>
                        <div className="absolute bottom-10 left-4 text-[9px] font-mono text-zinc-500">0 - FLAT CHASE</div>
                        
                        {/* Dynamic SVG graphic plotting */}
                        <svg className="h-44 w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="gradient-glow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>

                          {/* Excitement Area shading */}
                          <path 
                            d={`M 0 100 L 0 ${100 - matchData.momentumCurve[0]} L 10 ${100 - matchData.momentumCurve[1]} L 20 ${100 - matchData.momentumCurve[2]} L 30 ${100 - matchData.momentumCurve[3]} L 40 ${100 - matchData.momentumCurve[4]} L 50 ${100 - matchData.momentumCurve[5]} L 60 ${100 - matchData.momentumCurve[6]} L 70 ${100 - matchData.momentumCurve[7]} L 80 ${100 - matchData.momentumCurve[8]} L 90 ${100 - matchData.momentumCurve[9]} L 100 ${100 - matchData.momentumCurve[10]} L 100 100 Z`} 
                            fill="url(#gradient-glow)" 
                          />

                          {/* Dynamic momentum shift wave line */}
                          <path 
                            d={`M 0 ${100 - matchData.momentumCurve[0]} Q 10 ${100 - matchData.momentumCurve[1]} 20 ${100 - matchData.momentumCurve[2]} T 40 ${100 - matchData.momentumCurve[4]} T 60 ${100 - matchData.momentumCurve[6]} T 80 ${100 - matchData.momentumCurve[8]} T 100 ${100 - matchData.momentumCurve[10]}`} 
                            stroke="url(#gradient-glow)" 
                            strokeWidth="3.5" 
                            fill="none" 
                            className="stroke-zinc-300"
                          />

                          {/* Glowing dot coordinates on best moments */}
                          <circle cx="20" cy={100 - matchData.momentumCurve[2]} r="2" fill="#ffffff" className="animate-ping" />
                          <circle cx="60" cy={100 - matchData.momentumCurve[6]} r="2" fill="#ffffff" className="animate-ping" />
                        </svg>

                        {/* Coordinate labels aligned */}
                        <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 mt-4 border-t border-white/[0.08] pt-2 select-none">
                          <span>1st Over</span>
                          <span>Powerplay</span>
                          <span>Middle Overs</span>
                          <span>Last climax over</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-zinc-400 leading-relaxed font-light mt-2 font-mono">
                        💡 <strong className="text-white">OverCut AI Observation:</strong> Peak sports excitement observed near 118 decibels during Bumrah yorker stumps shatter trigger. Recommend creating vertical YouTube Shorts highlights focusing specifically on this timeframe.
                      </p>

                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 7. AI AGENTS BLUEPRINT DIAGRAMS */}
            {activeTab === 'agents' && (
              <div className="max-w-4xl mx-auto space-y-6 animate-fade-in divide-y divide-white/[0.08]">
                
                <div>
                  <h2 className="text-2xl font-black uppercase text-white font-sans tracking-wide">AI Multi-Agent Architecture</h2>
                  <p className="text-sm text-zinc-400 mt-1 font-light">Understand how our specialized cooperative agents workflow to deliver cinematic content in seconds.</p>
                </div>

                <div className="pt-6 relative">
                  {/* Glowing background container grid panels */}
                  <div className="bg-[#111113] border border-white/[0.1] shadow-2xl backdrop-blur-xl p-8 rounded-3xl relative overflow-hidden flex flex-col items-center">
                    
                    {/* Visual node blueprint line links */}
                    <div className="absolute inset-0 bg-zinc-950/40 pointer-events-none select-none opacity-40" />

                    <div className="w-full max-w-2xl relative space-y-12">
                      
                      {/* Event Detection Agent Node */}
                      <div className="flex flex-col sm:flex-row items-center gap-6 relative">
                        <div className="h-16 w-16 shrink-0 bg-zinc-900 border-2 border-zinc-400 rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(255,255,255,0.15)]">
                          <Cpu className="h-7 w-7 text-zinc-300" />
                          <div className="absolute top-1/2 left-full w-12 h-0.5 bg-gradient-to-r from-zinc-400 to-transparent hidden sm:block" />
                        </div>
                        <div className="bg-zinc-950/60 p-4 border border-white/[0.04] backdrop-blur-md rounded-xl flex-1 text-left shadow-md">
                          <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-black">AGENT NO: 01</span>
                          <h4 className="text-sm font-bold uppercase text-white mt-0.5">Event Detection Agent</h4>
                          <p className="text-xs text-zinc-450 font-light mt-1">
                            Analyzes audio frequencies and crowd soundtrack peaks to isolate wickets, dramatic stumps, boundary impacts, and emotional celebrations.
                          </p>
                        </div>
                      </div>

                      {/* Video Cutting / Composition Agent Node */}
                      <div className="flex flex-col sm:flex-row-reverse items-center gap-6 relative">
                        <div className="h-16 w-16 shrink-0 bg-zinc-900 border-2 border-zinc-500 rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(255,255,255,0.15)]">
                          <Sliders className="h-7 w-7 text-zinc-400 animate-pulse" />
                          <div className="absolute top-1/2 right-full w-12 h-0.5 bg-gradient-to-l from-zinc-500 to-transparent hidden sm:block" />
                        </div>
                        <div className="bg-zinc-950/60 p-4 border border-white/[0.04] backdrop-blur-md rounded-xl flex-1 text-left shadow-md">
                          <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-black">AGENT NO: 02</span>
                          <h4 className="text-sm font-bold uppercase text-white mt-0.5">Video Cutting & Composition Agent</h4>
                          <p className="text-xs text-zinc-450 font-light mt-1">
                            Slices boundaries to 9:16 portrait formats, appends transitions, score ticker visual updates, and syncs high octane soundtrack files.
                          </p>
                        </div>
                      </div>

                      {/* AI Commentary Agent Node */}
                      <div className="flex flex-col sm:flex-row items-center gap-6 relative">
                        <div className="h-16 w-16 shrink-0 bg-zinc-900 border-2 border-zinc-400 rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(255,255,255,0.15)]">
                          <Volume2 className="h-7 w-7 text-zinc-300 animate-bounce" />
                          <div className="absolute top-1/2 left-full w-12 h-0.5 bg-gradient-to-r from-zinc-450 to-transparent hidden sm:block" />
                        </div>
                        <div className="bg-zinc-950/60 p-4 border border-white/[0.04] backdrop-blur-md rounded-xl flex-1 text-left shadow-md">
                          <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-black">AGENT NO: 03</span>
                          <h4 className="text-sm font-bold uppercase text-white mt-0.5">Commentary & Script Agent</h4>
                          <p className="text-xs text-zinc-450 font-light mt-1">
                            Utilizes server-side Gemini models to script custom commentaries of cricket elements in three dynamic dialect styles or models.
                          </p>
                        </div>
                      </div>

                      {/* Social Captioneer & Thumbnail Node */}
                      <div className="flex flex-col sm:flex-row-reverse items-center gap-6 relative">
                        <div className="h-16 w-16 shrink-0 bg-zinc-900 border-2 border-zinc-400 rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(255,255,255,0.15)]">
                          <Sparkles className="h-7 w-7 text-zinc-300" />
                          <div className="absolute top-1/2 right-full w-12 h-0.5 bg-gradient-to-l from-zinc-450 to-transparent hidden sm:block" />
                        </div>
                        <div className="bg-zinc-950/60 p-4 border border-white/[0.04] backdrop-blur-md rounded-xl flex-1 text-left shadow-md">
                          <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-black">AGENT NO: 04</span>
                          <h4 className="text-sm font-bold uppercase text-white mt-0.5">Social Captioneer & Artwork Agent</h4>
                          <p className="text-xs text-zinc-450 font-light mt-1">
                            Generates copyable YouTube descriptions, high impact sports titles, and paints detailed Midjourney vector prompt ideas.
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>
            )}

          </main>
        </div>
      )}

    </div>
  );
}
