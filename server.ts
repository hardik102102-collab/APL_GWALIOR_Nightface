import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Lazy-loaded unique Gemini Client to prevent crash when GEMINI_API_KEY is not defined
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      return null;
    }
    try {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (e) {
      console.error('Error initializing Gemini client:', e);
      return null;
    }
  }
  return aiClient;
}

// Helper for calling Gemini to generate formatted text/JSON
async function callGemini(prompt: string, systemInstruction: string, isJson: boolean = false, schemaJson?: any) {
  const client = getGeminiClient();
  if (!client) {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }

  const configObj: any = {
    systemInstruction,
    temperature: 0.7,
  };

  if (isJson) {
    configObj.responseMimeType = 'application/json';
    if (schemaJson) {
      configObj.responseSchema = schemaJson;
    }
  }

  const response = await client.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: prompt,
    config: configObj,
  });

  return response.text;
}

// API Endpoint 1: Analyze match parameters and generate a full, cinematic highlight timeline
app.post('/api/match/analyze', async (req, res) => {
  const { teamA, teamB, venue, overs, tournament, matchType } = req.body;
  
  const prompt = `Analyze this cricket match metadata and generate a high-fidelity cinematic highlights sequence.
  Team A: ${teamA || 'India'}
  Team B: ${teamB || 'Australia'}
  Venue: ${venue || 'Wankhede Stadium, Mumbai'}
  Overs: ${overs || '20 Overs (T20)'}
  Tournament: ${tournament || 'IPL Final'}
  Match Type: ${matchType || 'Men T20'}

  Create a full timeline of key highlights including at least:
  - An opening/national anthem excitement teaser.
  - 2 critical fours with dramatic dynamic descriptions.
  - 2 spectacular sixes (one with crowds cheering, one helicopter shot or massive pulling).
  - 2 crucial wickets (one clean bowled, one spectacular diving catch).
  - A dramatic last-over climax.
  - Post-match celebrations and player of the match.
  
  Each event MUST have:
  - timestamp (string like "0:15", "1:10")
  - duration (number of seconds, e.g. 8, 12)
  - type ('boundary_four' | 'boundary_six' | 'wicket' | 'celebration' | 'intro' | 'climax')
  - title (catchy string)
  - description (cinematic commentary-like description, 1 sentence)
  - excitementScore (color weight / height meter out of 100, e.g. 95)
  - impactPlayer (the name of the player who did it)
  - cameraAngle (e.g. 'Spidercam Zoom', 'Wicket-to-Wicket', 'Crowd reaction tracking')

  Also generate:
  - A summary excitation curve array of 12 numbers tracking match momentum shifts.
  - Hype stats (Crowd max noise in dB, Player high impact rating, overall reel suitability index).
  - Team scores (e.g., Team A 184/6 in 20.0 Overs, Team B 182/9 in 20 Overs).
  - Suggested background soundtracks (e.g. "Stadium Beat Synth", "Adrenaline Pulse").`;

  const systemInstruction = "You are OverCut AI, a cinematic sports video post-production editing agent. You convert match details into dramatic sequences. Always answer with clean JSON only.";

  const schemaObj = {
    type: Type.OBJECT,
    properties: {
      teamAScore: { type: Type.STRING },
      teamBScore: { type: Type.STRING },
      winner: { type: Type.STRING },
      playerOfTheMatch: { type: Type.STRING },
      overallExcitement: { type: Type.NUMBER },
      momentsCount: { type: Type.INTEGER },
      timeline: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            timestamp: { type: Type.STRING },
            duration: { type: Type.INTEGER },
            type: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            excitementScore: { type: Type.INTEGER },
            impactPlayer: { type: Type.STRING },
            cameraAngle: { type: Type.STRING },
          },
          required: ['timestamp', 'duration', 'type', 'title', 'description', 'excitementScore', 'impactPlayer']
        }
      },
      momentumCurve: {
        type: Type.ARRAY,
        items: { type: Type.NUMBER }
      },
      hypeMetrics: {
        type: Type.OBJECT,
        properties: {
          maxNoiseDb: { type: Type.NUMBER },
          avgExcitement: { type: Type.NUMBER },
          socialViralPrompt: { type: Type.STRING }
        }
      }
    },
    required: ['teamAScore', 'teamBScore', 'winner', 'overallExcitement', 'timeline', 'momentumCurve']
  };

  try {
    const client = getGeminiClient();
    if (!client) {
      // Offline fallback mock data
      return res.json(getMockAnalysis(teamA, teamB, venue, tournament));
    }
    const result = await callGemini(prompt, systemInstruction, true, schemaObj);
    res.json(JSON.parse(result || '{}'));
  } catch (error: any) {
    console.warn('Gemini Match Analysis API fell back due to error:', error.message);
    res.json(getMockAnalysis(teamA, teamB, venue, tournament));
  }
});

// API Endpoint 2: Generate energetic voice-over commentator scripts based on the match situation
app.post('/api/commentary/generate', async (req, res) => {
  const { eventType, player, eventTitle, style } = req.body;

  const styleNames: Record<string, string> = {
    hindi: 'Hindi Energetic (Ravi Shastri/Harsha Bhogle inspired dynamic flow with Desi metaphors and absolute roars)',
    english: 'English Professional (Sky Sports standard, classy, rich vocabulary, dramatic building structure)',
    meme: 'Meme/Sarcastic Mode (Funny, hilarious internet banter, casual slang, dramatic over-exaggeration)',
  };

  const chosenStyle = styleNames[style] || styleNames.english;
  const prompt = `Generate a cinematic commentaries script for the following cricket moment:
  Event: ${eventTitle}
  Key Player: ${player || 'The batsman'}
  Event Type: ${eventType}
  Commentary Dialect/Style: ${chosenStyle}

  Provide:
  1. A primary commentary roar (suitable for loud voice acting, 1-2 sentences in all caps or highly animated punctuation).
  2. A secondary breakdown segment (the standard post-shot replay description, 2-3 sentences).
  3. Dynamic commentary triggers (3 quick punchy alternative shoutouts).`;

  const systemInstruction = "You are an award-winning IPL and World Cup lead commentator. Your voice contains high octane adrenaline. Always reply with clean JSON matching the requested fields.";

  const schemaObj = {
    type: Type.OBJECT,
    properties: {
      primaryRoar: { type: Type.STRING },
      secondaryAnalysis: { type: Type.STRING },
      alternativeShouts: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      simulatedPitchHz: { type: Type.NUMBER },
      vocalEnergyRating: { type: Type.NUMBER },
    },
    required: ['primaryRoar', 'secondaryAnalysis', 'alternativeShouts', 'vocalEnergyRating']
  };

  try {
    const client = getGeminiClient();
    if (!client) {
      return res.json(getMockCommentaryByStyle(style, player, eventTitle, eventType));
    }
    const result = await callGemini(prompt, systemInstruction, true, schemaObj);
    res.json(JSON.parse(result || '{}'));
  } catch (error: any) {
    console.warn('Gemini Commentary API fell back due to error:', error.message);
    res.json(getMockCommentaryByStyle(style, player, eventTitle, eventType));
  }
});

// API Endpoint 3: Generate Reels, Shorts, Titles, Caption, Hashtags & Thumbnail layouts
app.post('/api/social/generate', async (req, res) => {
  const { teamA, teamB, winner, tournament, criticalMoments } = req.body;

  const prompt = `Create a matching Social Media Release Pack for the cricket highlight of a match between ${teamA} vs ${teamB} (${tournament}).
  Winner was: ${winner}.
  Critical moments discussed: ${JSON.stringify(criticalMoments || [])}.

  Generate:
  - An engaging YouTube Shorts/Instagram Reels Script (Time-stamped, incorporating split views, dynamic transitions, text-on-screen, sound effects indicators, and visual descriptions).
  - 3 Viral high-CTR video titles.
  - A comprehensive Instagram/TikTok description with sporty copywriting, linebreaks, and a list of high-reach cricket hashtags.
  - An AI image-generation prompt for the match poster/thumbnail (highly detailed epic illustration prompt describing key action, glowing background elements, and cinematic visual styling).`;

  const systemInstruction = "You are a master social media manager for leading sports channels like Star Sports and ESPN Cricinfo. You optimize content for maximum virality and dynamic rhythm. Provide clean JSON only.";

  const schemaObj = {
    type: Type.OBJECT,
    properties: {
      titles: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      caption: { type: Type.STRING },
      hashtags: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      reelScript: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time: { type: Type.STRING },
            visualDescription: { type: Type.STRING },
            audioFX: { type: Type.STRING },
            onScreenText: { type: Type.STRING },
          },
          required: ['time', 'visualDescription', 'audioFX', 'onScreenText']
        }
      },
      thumbnailPrompt: { type: Type.STRING }
    },
    required: ['titles', 'caption', 'hashtags', 'reelScript', 'thumbnailPrompt']
  };

  try {
    const client = getGeminiClient();
    if (!client) {
      return res.json(getMockSocialPack(teamA, teamB, winner, tournament));
    }
    const result = await callGemini(prompt, systemInstruction, true, schemaObj);
    res.json(JSON.parse(result || '{}'));
  } catch (error: any) {
    console.warn('Gemini Social pack API fell back due to error:', error.message);
    res.json(getMockSocialPack(teamA, teamB, winner, tournament));
  }
});

// API Endpoint 4: Generate custom cricket memes
app.post('/api/memes/generate', async (req, res) => {
  const { teamA, teamB, eventInfo } = req.body;

  const prompt = `Generate 3 cricket memes and situational jokes corresponding to a match between ${teamA || 'India'} and ${teamB || 'Australia'}.
  Current situation or highlight: ${eventInfo || 'spectacular wicket or batting drop'}.
  Each meme should include:
  - The meme template reference (classic internet templates, e.g. "Distracted Boyfriend", "Expanding Brain", "Drake Hotline", "Panik Kalm", "Cricket disappointed guy").
  - Top text / Context.
  - Bottom text / Punchline.
  - Why it is funny for cricket fans (1 short sentence).`;

  const systemInstruction = "You are a sport meme lord, super active on Cricket Reddit and Instagram. Your memes are witty, slightly sarcastic but extremely friendly. Respond with clean JSON only.";

  const schemaObj = {
    type: Type.OBJECT,
    properties: {
      memes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            template: { type: Type.STRING },
            topText: { type: Type.STRING },
            bottomText: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ['template', 'topText', 'bottomText', 'explanation']
        }
      }
    },
    required: ['memes']
  };

  try {
    const client = getGeminiClient();
    if (!client) {
      return res.json(getMockMemes(teamA, teamB));
    }
    const result = await callGemini(prompt, systemInstruction, true, schemaObj);
    res.json(JSON.parse(result || '{}'));
  } catch (error: any) {
    console.warn('Gemini Meme generator fell back due to error:', error.message);
    res.json(getMockMemes(teamA, teamB));
  }
});


// Express Mock Utilities to maintain stunning experience even without a configured key
function getMockAnalysis(teamA: string, teamB: string, venue: string, tournament: string) {
  const tA = teamA || 'India';
  const tB = teamB || 'Australia';
  const rawVenue = venue || 'Narendra Modi Stadium, Ahmedabad';
  const tourn = tournament || 'ICC World Cup Final';
  
  return {
    teamAScore: `${tA} 210/3 (20.0)`,
    teamBScore: `${tB} 206/7 (20.0)`,
    winner: tA,
    playerOfTheMatch: `Virat Kohli (${tA})`,
    overallExcitement: 94,
    momentsCount: 7,
    timeline: [
      {
        timestamp: "0:02",
        duration: 9,
        type: "intro",
        title: "National Anthems & Match Day Vibe",
        description: `Stunning aerial overhead camera reveals a record-shattering packed crowd at ${rawVenue} for the ${tourn}!`,
        excitementScore: 75,
        impactPlayer: "Crowd",
        cameraAngle: "Spidercam Drone Slow Glide"
      },
      {
        timestamp: "0:12",
        duration: 8,
        type: "boundary_four",
        title: "Glorious cover drive to the fence!",
        description: `Elegant wristwork guides a bullet delivery beautifully between extra cover and mid-off. Majestic classic shot!`,
        excitementScore: 82,
        impactPlayer: `Rohit Sharma (${tA})`,
        cameraAngle: "Wicket-to-Wicket Ground level"
      },
      {
        timestamp: "0:22",
        duration: 11,
        type: "wicket",
        title: "Stumps Rattled! Absolute corker!",
        description: `A pinpoint late-swinging yorker slides right under the bat. The middle stump gets sent cartwheeling into the air!`,
        excitementScore: 96,
        impactPlayer: `Jasprit Bumrah (${tA})`,
        cameraAngle: "Stump Cam Zoom"
      },
      {
        timestamp: "0:35",
        duration: 12,
        type: "boundary_six",
        title: "Massive Helicopter Shot! Long on boundary!",
        description: `Unbelievable bottom hand power! Sent 102 meters deep into the second tier. Crowd goes wild!`,
        excitementScore: 98,
        impactPlayer: `Hardik Pandya (${tA})`,
        cameraAngle: "High Stand Crowd Zoom-In"
      },
      {
        timestamp: "0:49",
        duration: 10,
        type: "wicket",
        title: "Unbelievable Diving Catch at Point!",
        description: `An absolute rocket is sliced. The fielder leaps full-stretch parallel to the ground to pluck it out of thin air!`,
        excitementScore: 95,
        impactPlayer: `Glenn Maxwell (${tB})`,
        cameraAngle: "Mid-Wicket Slomo Follow"
      },
      {
        timestamp: "1:01",
        duration: 14,
        type: "climax",
        title: "Thriller Finish! Needed 6 off 1 deliver!",
        description: `Unbelievable tension! A slow ball bouncer is hooked. It gets caught right on the boundary line, inches from a six!`,
        excitementScore: 99,
        impactPlayer: `Mitchell Starc (${tB})`,
        cameraAngle: "Boundary Cushion Tracking Cam"
      },
      {
        timestamp: "1:18",
        duration: 10,
        type: "celebration",
        title: "Clutch Victory & Emotional Fireworks!",
        description: `Players sprint onto the field. Wild embraces, stadium lasers light up the night, and fans are cheering in supreme tears!`,
        excitementScore: 94,
        impactPlayer: `Team ${tA}`,
        cameraAngle: "Steadicam Circle around Players"
      }
    ],
    momentumCurve: [45, 60, 85, 55, 75, 95, 65, 80, 50, 92, 99, 94],
    hypeMetrics: {
      maxNoiseDb: 118,
      avgExcitement: 87,
      socialViralPrompt: `${tA} pulls off a miraculous heist against ${tB} in the final over at ${rawVenue}! Epic sports cinematography.`
    }
  };
}

function getMockCommentaryByStyle(style: string, player: string, eventTitle: string, eventType: string) {
  const pName = player || "The Legend";
  const evTitle = eventTitle || "The Helicopter Over-boundary";
  const evType = eventType || "boundary_six";

  if (style === 'hindi') {
    return {
      primaryRoar: `BHAAGIYE BHAAGIYE! DEREK-BOMB CHAL GAYA! ${pName.toUpperCase()} NE GEHND KO BHEJ DIYA HAI ANTAKRIKS MEIN! KYA SHOT HAI!`,
      secondaryAnalysis: `Seemarekha ke bahar 105 meter par darshak bane feilder aur feilder bane darshak! Yeh helicopter shot sirf ${pName} hi khel sakte hain, gazab ka kalaayi ka upyog kiya yaha par aur ball seedhe stadium ke chhat pe jaa giri!`,
      alternativeShouts: [
        "MAMMA MIA! Yeh toh gazab ho gaya bhai!",
        "Chhakka nahi, yeh toh hawai qila hai!",
        "Stump ukhad ke hawa mein naachne laga hai!"
      ],
      simulatedPitchHz: 280,
      vocalEnergyRating: 98
    };
  } else if (style === 'meme') {
    return {
      primaryRoar: `BRUH! ${pName.toUpperCase()} JUST SHATTERED PHYSICS! NEWTON LEFT THE CHAT ENTIRELY!`,
      secondaryAnalysis: `The bowler is literally reconsidering all life choices. Look at that bowler, he wants to disappear into a portal. ${pName} just hit it so hard, it qualifies for NASA airspace clearance! Absolute absolute absolute dynamic visual!`,
      alternativeShouts: [
        "Bowler is down bad!",
        "Calculated. Calculated. Calculated.",
        "That delivery got sent back to 2011 on speed dial!"
      ],
      simulatedPitchHz: 160,
      vocalEnergyRating: 88
    };
  } else {
    return {
      primaryRoar: `OUTSTANDING! WHAT A SPECTACLE! ${pName.toUpperCase()} WRITES AN ABSOLUTE SPORTS CLASSIC WITH THAT!`,
      secondaryAnalysis: `It's of the highest caliber of timing here. A stunning follow-through of the bat, absolutely perfect leverage. Under extreme high-intensity pressure, that is what separates elite champions from the rest.`,
      alternativeShouts: [
        "Unbelievable power and elegance combined!",
        "Surgical precision into the gap!",
        "Absolute scenes at the stadium, absolute madness!"
      ],
      simulatedPitchHz: 200,
      vocalEnergyRating: 92
    };
  }
}

function getMockSocialPack(teamA: string, teamB: string, winner: string, tournament: string) {
  return {
    titles: [
      `😱 THE MOMENT EVERY CRICKET FAN LOST THEIR MIND! | ${teamA} vs ${teamB}`,
      `Dhoni Who? Watch this clutch boundary that changed the ${tournament}! 🔥`,
      `Last Ball Thriller! ${winner} pull off the most impossible cricket win in decades 🏆`
    ],
    caption: `Can we talk about that final over?! 🤯\n\n${teamA} and ${teamB} gave us an absolute roller-coaster in the ${tournament}! From incredible wickets by Bumrah to that sky-high cinematic six, this match had it all. Proud of how ${winner} stayed extremely calm under pressure.\n\nRate that shot from 1 to 10 in the comments below! 👇`,
    hashtags: [
      "Cricket", `${teamA}Vs${teamB}`, "OverCutAI", "IPLHighlights", "Cricinfo", "BestWickets", "Sixes", "EpicFinishes", "SportsViral", "CricketInsta"
    ],
    reelScript: [
      {
        time: "0:00 - 0:05",
        visualDescription: "Split Screen showing the anxious captain biting his nails and the cheering stadium lights glowing purple.",
        audioFX: "Swoosh transition into intense mechanical clock ticking.",
        onScreenText: "MOST INTENSE OVER IN IPL HISTORY? 😱"
      },
      {
        time: "0:05 - 0:15",
        visualDescription: "Slow motion closeup of the yorker crashing the stumps, sparklers shooting up from stumps.",
        audioFX: "Massive stadium roar layered with cinematic 'whoosh' sound effects.",
        onScreenText: "BUMRAH DOES THE IMPOSSIBLE! ⚡"
      },
      {
        time: "0:15 - 0:25",
        visualDescription: "Tracking camera following a helicopter six 110m high as crowd reacts with open-mouthed awe.",
        audioFX: "Glass shatter effect, hyper-tempo synth kicks in.",
        onScreenText: "105 METERS OUT OF THE PARK 🚀"
      },
      {
        time: "0:25 - 0:30",
        visualDescription: "Fast montage of ecstatic players sliding on grass, lasers flashing, trophy lift.",
        audioFX: "Uplifting energetic EDM track climax. High-pitched commentator scream.",
        onScreenText: "OVERCUT AI EDITOR OVER"
      }
    ],
    thumbnailPrompt: `An ultra-dynamic cinematic cricket poster depicting a batsman in dark futuristic jersey playing a helicopter shot, with neon cyan and glowing purple electric energy lines wrapping the bat. The ball leaves a high-speed neon light trail behind. Wankhede stadium floodlights casting dramatic stadium spotlights, detailed stadium crowd blurred in negative space, neon 3D sports typography overlay saying 'CLUTCH VICTORY' in glowing sans-serif style.`
  };
}

function getMockMemes(teamA: string, teamB: string) {
  return {
    memes: [
      {
        template: "Disappointed Pakistani Fan (or Cricket Guy)",
        topText: "Bowler bowls a perfect swinging delivery beating the bat",
        bottomText: "The ultra-edge shows a flatline but the umpire still gives it Out because of crowd cheering noise.",
        explanation: "Relatable for viewers who hate controversial DRS calls over stadium roar."
      },
      {
        template: "Drake Hotline",
        topText: "Uploading a massive 4-hour match recording and clipping highlights manually",
        bottomText: "Letting OverCut AI highlight yorkers, wickets, and reverse sweeps in 12 seconds flat.",
        explanation: "Highlights the primary strength of manual editing versus automatic AI agency editing."
      },
      {
        template: "Panik / Kalm",
        topText: "Needed 18 runs off the final 3 balls. (PANIK)\nVirat Kohli is on strike. (KALM)\nHe gets a slower-ball bounce. (PANIK)",
        bottomText: "He hits it straight back over his head for an unbelievable six! (EXTREME KALM & HYPED)",
        explanation: "Pokes friendly fun at the wild emotional oscillation of true loyal cricket lovers during T20 final overs."
      }
    ]
  };
}

function getMockSearchResults(query: string) {
  return {
    success: true,
    isMock: true,
    text: `### Search Results for "${query}" (Offline Demo Mode)

Because the **GEMINI_API_KEY** is not configured, we are showing an interactive demo search result. In production, this pulls real-time live scorecards and match timings from Google Search!

#### 🏏 CSK vs RCB IPL 2024 (Opening Match Resonance)
* **Status**: Completed
* **Team A (CSK)**: 176/4 (18.4 Overs)
* **Team B (RCB)**: 173/6 (20 Overs)
* **Winner**: Chennai Super Kings won by 6 wickets
* **Venue**: MA Chidambaram Stadium, Chennai
* **Tournament**: IPL 2024
* **Match Type**: IPL Regular
* **Highlights**: Mustafizur Rahman starred with a brilliant 4-wicket haul (4/29), rattling RCB's top-order. Splendid counter-attack from Dinesh Karthik (38*) and Anuj Rawat (48) took RCB to a fighting total of 173. CSK chased it down comfortably with Shivam Dube's calm finishing.`,
    sources: [
      { title: "IPL 2024 CSK vs RCB Live Scorecard - ESPNcricinfo", uri: "https://www.espncricinfo.com" },
      { title: "CSK vs RCB Match Highlights - IPLT20.com", uri: "https://www.iplt20.com" }
    ],
    matchDetails: {
      teamA: "CSK",
      teamB: "RCB",
      venue: "MA Chidambaram Stadium, Chennai",
      overs: "20 Overs (T20)",
      tournament: "IPL 2024",
      matchType: "IPL Regular"
    }
  };
}

// API Endpoint 4: Search for a match via Google Search Grounding & auto-derive parameters
app.post('/api/match/search', async (req, res) => {
  const { query } = req.body;
  if (!query || query.trim() === '') {
    return res.status(400).json({ error: 'Search query is required.' });
  }

  try {
    const client = getGeminiClient();
    if (!client) {
      console.log('Gemini client not initialized for search. Returning mock results.');
      return res.json(getMockSearchResults(query));
    }

    // Call Gemini with googleSearch grounding
    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Search Google for the following cricket match or general query: "${query}". Provide a highly informative summary including final team scores, key events, players, venue, and series context.`,
      config: {
        systemInstruction: 'You are OverCut Search Assistant. Search Google for accurate and detailed real-time/historic cricket statistics and summaries. Formulate a cohesive and clean markdown match brief.',
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || '';
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .map((chunk: any) => ({
        title: chunk.web?.title || 'Web Search Link',
        uri: chunk.web?.uri || '',
      }))
      .filter((src: any) => src.uri);

    // Now extract structured match parameters
    let matchDetails = null;
    try {
      const extractionPrompt = `From this text, extract structural match information for OverCut AI form:
"${text}"

Provide a clean JSON block matching the required schema. If any field is completely unfound, make a highly sensible guess based on the contest features (e.g. if IPL CSK vs RCB, tournament is 'IPL 2024' or 'IPL', overs is '20 Overs (T20)', matchType is 'IPL Regular').`;

      const extractionSchema = {
        type: Type.OBJECT,
        properties: {
          teamA: { type: Type.STRING, description: "Name/Abbreviation of Team A (first batting or home team)" },
          teamB: { type: Type.STRING, description: "Name/Abbreviation of Team B (chasing or away team)" },
          venue: { type: Type.STRING, description: "Stadium and city name" },
          overs: { type: Type.STRING, description: "e.g. '20 Overs (T20)' or '50 Overs' or 'Days'" },
          tournament: { type: Type.STRING, description: "e.g. 'ICC Men World Cup 2024' or 'IPL 2024' or 'Ashes'" },
          matchType: { type: Type.STRING, description: "Must be one of: 'Men T20', 'IPL Regular', 'Men One-day', 'Men Test'" }
        },
        required: ['teamA', 'teamB']
      };

      const extractResponse = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: extractionPrompt,
        config: {
          systemInstruction: 'You are a precise data parser. Always output valid JSON strictly aligning with the schema.',
          responseMimeType: 'application/json',
          responseSchema: extractionSchema,
        },
      });

      if (extractResponse.text) {
        matchDetails = JSON.parse(extractResponse.text);
      }
    } catch (err: any) {
      console.warn('Extraction of structural match parameters failed:', err.message);
    }

    res.json({
      success: true,
      text,
      sources,
      matchDetails,
    });
  } catch (error: any) {
    console.error('OverCut search API error:', error);
    res.status(500).json({ error: error.message || 'Failed to complete search operation' });
  }
});


// Setup Vite integration
const isProd = process.env.NODE_ENV === 'production' || process.env.DISABLE_HMR === 'true';

if (isProd) {
  const distPath = path.join(__dirname, 'dist');
  console.log('Running in PRODUCTION. Serving static files from:', distPath);
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  console.log('Running in DEVELOPMENT. Incorporating Vite dev middleware.');
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
}

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`OverCut AI Server running on http://0.0.0.0:${PORT}`);
  console.log(`Gemini API Initialized Status: ${process.env.GEMINI_API_KEY ? 'ACTIVE' : 'MOCK/DEACTIVATED'}`);
});
