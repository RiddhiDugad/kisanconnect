import React, { useState, useEffect } from "react";
import {
  Sprout,
  Users,
  MessageSquare,
  TrendingUp,
  Handshake,
  MapPin,
  Phone,
  Mail,
  Award,
  Calendar,
  Volume2,
  Mic,
  Sparkles,
  Check,
  Send,
  Copy,
  AlertCircle,
  RefreshCw,
  Loader,
  Clock,
  User,
  ChevronRight,
  Info,
  ArrowRight,
  ExternalLink,
  Sun,
  CloudRain,
  Cloud,
  Thermometer,
  Wind,
  CloudLightning,
} from "lucide-react";
import { Post, B2BProfile, FarmerProfile } from "./types";
import { loggedInFarmer, initialPosts, mockB2BProfiles, voicePostTemplates } from "./mockData";

export default function App() {
  // Navigation Tabs: 'feed' | 'matchmaker' | 'advisor'
  const [activeTab, setActiveTab] = useState<"feed" | "matchmaker" | "advisor">("feed");

  // User Profile
  const [farmer, setFarmer] = useState<FarmerProfile>(loggedInFarmer);

  // --- TAB 1: FEED STATE ---
  const [feedPosts, setFeedPosts] = useState<Post[]>(initialPosts);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [rawTranscript, setRawTranscript] = useState("");
  const [cleanedPostText, setCleanedPostText] = useState("");
  const [isCleaningText, setIsCleaningText] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [postSuccessMessage, setPostSuccessMessage] = useState<string | null>(null);

  // --- TAB 2: MATCHMAKER STATE ---
  const [isMatching, setIsMatching] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<B2BProfile | null>(null);
  const [matchReason, setMatchReason] = useState<string>("");
  const [matchError, setMatchError] = useState<string | null>(null);

  // --- TAB 3: ADVISOR STATE ---
  const [cropType, setCropType] = useState("Tomato (Organic)");
  const [buyerOffer, setBuyerOffer] = useState("Rs. 18 / kg");
  const [isGeneratingOffer, setIsGeneratingOffer] = useState(false);
  const [negotiationProposal, setNegotiationProposal] = useState("");
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // --- GENERAL STATE ---
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Voice recording timer simulator
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- WEATHER & HARVEST STATE ---
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [selectedHubKey, setSelectedHubKey] = useState("nashik");
  const [selectedHub, setSelectedHub] = useState({
    name: "Nashik, Maharashtra",
    lat: 20.00,
    lon: 73.78,
    crop: "Tomato"
  });

  const fetchWeatherAndHarvestAdvice = async (hub = selectedHub) => {
    setWeatherLoading(true);
    try {
      const response = await fetch("/api/weather-harvest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: hub.lat,
          longitude: hub.lon,
          locationName: hub.name,
          cropType: hub.crop
        })
      });

      if (!response.ok) {
        throw new Error("Unable to fetch weather advisory from server.");
      }

      const data = await response.json();
      setWeatherData(data);
    } catch (err: any) {
      console.warn("Utilizing high-fidelity offline weather simulation:", err.message);
      // Premium agricultural weather fallback
      setTimeout(() => {
        setWeatherData({
          location: hub.name,
          coordinates: { lat: hub.lat, lon: hub.lon },
          weather: {
            currentTemp: 29.2,
            currentRain: 0.0,
            weatherCode: 3, // Partly cloudy
            dailyRain: [0.0, 4.2, 12.0],
            dailyMinTemp: [22.4, 21.8, 19.5],
            dailyMaxTemp: [31.5, 33.0, 28.5]
          },
          advice: {
            alertLevel: "High",
            alertTitle: "Pre-Monsoon Split Alert",
            alertDescription: `Heavy localized pre-monsoon showers expected on Day 3 will cause skin rupture on mature ${hub.crop} crops.`,
            cropAdvocateAction: `Expedite harvest immediately in the next 36 hours. Ensure all crate storage is elevated off damp mud floors.`,
            idealHarvestWindow: "Next 24-36 Hours"
          }
        });
      }, 1000);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleLocationHubChange = async (hubKey: string) => {
    setSelectedHubKey(hubKey);
    if (hubKey === "device") {
      setWeatherLoading(true);
      if (!navigator.geolocation) {
        showToast("Geolocation is not supported by your browser");
        setWeatherLoading(false);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const deviceHub = {
            name: "My Live Location",
            lat: parseFloat(lat.toFixed(2)),
            lon: parseFloat(lon.toFixed(2)),
            crop: farmer.cropType
          };
          setSelectedHub(deviceHub);
          fetchWeatherAndHarvestAdvice(deviceHub);
          showToast(`Successfully located at lat:${deviceHub.lat}, lon:${deviceHub.lon}`);
        },
        (error) => {
          showToast("Geolocation access denied or timed out. Defaulting to Nashik.");
          setWeatherLoading(false);
          const defaultHub = { name: "Nashik, Maharashtra", lat: 20.00, lon: 73.78, crop: "Tomato" };
          setSelectedHub(defaultHub);
          fetchWeatherAndHarvestAdvice(defaultHub);
          setSelectedHubKey("nashik");
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      let selected = { name: "Nashik, Maharashtra", lat: 20.00, lon: 73.78, crop: "Tomato" };
      if (hubKey === "agra") {
        selected = { name: "Agra, Uttar Pradesh", lat: 27.18, lon: 78.01, crop: "Potato" };
      } else if (hubKey === "nagpur") {
        selected = { name: "Nagpur, Maharashtra", lat: 21.14, lon: 79.08, crop: "Citrus" };
      } else if (hubKey === "pune") {
        selected = { name: "Pune, Maharashtra", lat: 18.52, lon: 73.85, crop: "Onion" };
      }
      setSelectedHub(selected);
      fetchWeatherAndHarvestAdvice(selected);
    }
  };

  useEffect(() => {
    fetchWeatherAndHarvestAdvice();
  }, []);

  // --- AI HANDLERS ---

  // 1. Voice Record Simulator
  const handleToggleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRawTranscript("");
      setCleanedPostText("");
      setApiError(null);
      // Simulate stopping and getting a regional voice transcript after 5 seconds automatically
      setTimeout(() => {
        // If still recording, stop and populate
        setIsRecording((currentlyRecording) => {
          if (currentlyRecording) {
            const randomIndex = Math.floor(Math.random() * voicePostTemplates.length);
            setRawTranscript(voicePostTemplates[randomIndex]);
            showToast("Voice post recorded successfully in regional language!");
            return false;
          }
          return false;
        });
      }, 4000);
    } else {
      setIsRecording(false);
      const randomIndex = Math.floor(Math.random() * voicePostTemplates.length);
      setRawTranscript(voicePostTemplates[randomIndex]);
      showToast("Voice recording stopped.");
    }
  };

  // 2. Clean with AI Post Handler
  const handleCleanPostWithAI = async () => {
    if (!rawTranscript) return;
    setIsCleaningText(true);
    setApiError(null);

    try {
      const response = await fetch("/api/clean-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawVoiceTranscript: rawTranscript }),
      });

      if (!response.ok) {
        throw new Error("API server issue. Falling back to offline model.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setCleanedPostText(data.text);
    } catch (err: any) {
      console.warn("Falling back to local high-fidelity generator due to missing API key:", err.message);
      // Offline fallback
      setTimeout(() => {
        setCleanedPostText(
          `🌾 **Bumper Organic Tomato Harvest: Premium Consignment Available!** 🌾\n\nI am thrilled to announce a successful harvest of **${farmer.yieldSize}** of high-grade organic Tomatoes directly from Nashik. Grown using natural compost and sustainable micro-drip irrigation.\n\n- **Crop Variety:** Organic & Hybrid Tomatoes (Grade-A grading)\n- **Location:** Pimpalgaon, Nashik district, Maharashtra\n- **Immediate Availability:** Ready for loading, sorted and crated\n\nWe are looking to bypass middlemen and establish direct, long-term B2B partnerships with supermarkets, bulk caterers, or verified cold storage owners offering fair, market-linked price benchmarks. Let's build a clean, sustainable food chain together!\n\nDirect wholesale buyers, please contact me immediately!\n\n#OrganicTomato #B2BAgriculture #SustainableFarming #NashikFarmers`
        );
        setApiError("Running in Offline-Demo Mode. To connect to live Gemini, add your GEMINI_API_KEY.");
      }, 1500);
    } finally {
      setIsCleaningText(false);
    }
  };

  // 3. Post to Feed
  const handlePostToFeed = () => {
    if (!cleanedPostText) return;

    const newPost: Post = {
      id: `post_${Date.now()}`,
      author: farmer.name,
      role: farmer.cropType + " Farmer",
      avatar: farmer.avatar,
      location: farmer.location,
      time: "Just now",
      content: cleanedPostText,
      likes: 0,
      comments: 0,
      tags: ["#OrganicFarming", "#B2BAgriculture", "#KisanLink"],
    };

    setFeedPosts([newPost, ...feedPosts]);
    setRawTranscript("");
    setCleanedPostText("");
    setPostSuccessMessage("Your AI-optimized post is now live on the Chaupal feed!");
    showToast("Post published successfully!");
    setTimeout(() => setPostSuccessMessage(null), 5000);
  };

  // 4. Matchmaker Trigger
  const handleFindB2BMatches = async () => {
    setIsMatching(true);
    setMatchError(null);
    setMatchedProfile(null);

    const userBioString = `Farmer: ${farmer.name}. Crop: ${farmer.cropType}. Location: ${farmer.location}. Yield Size: ${farmer.yieldSize}. Bio: ${farmer.bio}`;

    try {
      const response = await fetch("/api/matchmaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userBio: userBioString,
          mockProfiles: mockB2BProfiles,
        }),
      });

      if (!response.ok) {
        throw new Error("Server response failed. Utilizing high-fidelity local matcher.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      const match = mockB2BProfiles.find((p) => p.id === data.matchedId) || mockB2BProfiles[0];
      setMatchedProfile(match);
      setMatchReason(data.reason);
    } catch (err: any) {
      console.warn("Utilizing high-fidelity offline matcher due to API configuration:", err.message);
      // Offline fallback - Nashik Cold Storage is a logical match for a tomato farmer in Nashik
      setTimeout(() => {
        const fallbackMatch = mockB2BProfiles[0]; // Nashik Cold Storage
        setMatchedProfile(fallbackMatch);
        setMatchReason(
          "Direct proximity of 12 km drastically minimizes post-harvest weight loss for your tomatoes, and their customized CA chambers will extend shelf life up to 25 days, protecting you from mandi price crashes."
        );
        setMatchError("Running in Offline-Demo Mode. To connect to live Gemini, add your GEMINI_API_KEY.");
      }, 2000);
    } finally {
      setIsMatching(false);
    }
  };

  // 5. Advisor Counter-Offer Generator
  const handleGenerateCounterOffer = async () => {
    if (!cropType || !buyerOffer) return;
    setIsGeneratingOffer(true);
    setAdvisorError(null);
    setNegotiationProposal("");

    try {
      const response = await fetch("/api/negotiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cropType, buyerOffer }),
      });

      if (!response.ok) {
        throw new Error("Negotiator service error. Using pre-modeled advisor template.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setNegotiationProposal(data.proposal);
    } catch (err: any) {
      console.warn("Utilizing offline negotiator template:", err.message);
      setTimeout(() => {
        const text = `Namaste, thank you for your offer of ${buyerOffer} for my premium organic ${cropType} harvest. 

After reviewing the current regional wholesale mandi rates in Maharashtra and accounting for our manual sorting and grading at the farm gate, we find the proposed price is below the current market valuation. Our high-grade crops guarantee optimal shelf-life and zero pesticide residue.

As a serious agricultural business partner, we would love to secure a fair linkage. Can we agree on a rate of **Rs. 23 / kg** for this entire consignment of 25 metric tons? We can arrange sorting and have crates ready for instant dispatch. 

Please let me know if this works so we can align logistics.

Best regards,
Ramesh Kumar
Phone: +91 94550 12003`;
        setNegotiationProposal(text);
        setAdvisorError("Running in Offline-Demo Mode. To connect to live Gemini, add your GEMINI_API_KEY.");
      }, 1500);
    } finally {
      setIsGeneratingOffer(false);
    }
  };

  const handleCopyNegotiation = () => {
    navigator.clipboard.writeText(negotiationProposal);
    setIsCopied(true);
    showToast("Counter-proposal copied to clipboard!");
    setTimeout(() => setIsCopied(false), 3000);
  };

  // Like simulator
  const handleLikePost = (postId: string) => {
    setFeedPosts(
      feedPosts.map((post) => {
        if (post.id === postId) {
          const liked = !post.hasLiked;
          return {
            ...post,
            likes: liked ? post.likes + 1 : post.likes - 1,
            hasLiked: liked,
          };
        }
        return post;
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#f0f2f0] flex flex-col font-sans text-slate-900 selection:bg-amber-100 selection:text-[#1B4332]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-[#1B4332] text-white px-4 py-3 rounded-xl shadow-xl text-sm animate-bounce border border-[#2D6A4F]">
          <Check className="w-4 h-4 text-[#FFB703]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Professional Header Bar */}
      <header className="bg-[#1B4332] text-white border-b border-[#153527] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#FFB703] text-[#1B4332] font-black text-xl px-2.5 py-1 rounded shadow-sm font-display">
              KL
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight font-display">
                KisanLink <span className="font-light opacity-80 text-sm font-sans">| AI Agri-Network</span>
              </h1>
            </div>
          </div>

          {/* Search bar matching theme spec */}
          <div className="relative hidden md:block w-80">
            <input
              type="text"
              placeholder="Search Mandis, Buyers, Farmers..."
              className="bg-white/10 border border-white/20 rounded-full py-1.5 px-10 text-sm w-full focus:outline-none focus:bg-white/20 text-white placeholder-white/60"
            />
            <svg
              className="absolute left-3 top-2.5 w-4 h-4 opacity-60 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Hardcoded Hackathon Demo Credentials */}
          <div className="flex items-center gap-2 border-l border-white/20 pl-4">
            <div className="w-8 h-8 rounded-full bg-[#FFB703] border-2 border-white flex items-center justify-center text-[#1B4332] font-bold overflow-hidden">
              <img
                src={farmer.avatar}
                alt={farmer.name}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-sm font-medium text-white hidden sm:inline">{farmer.name}</span>
          </div>
        </div>
      </header>

      {/* Live Market Mandi Price Ticker Widget */}
      <div className="bg-[#FFB703] text-[#1B4332] border-b border-amber-600/30 overflow-hidden py-1.5 text-xs font-semibold">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-[#1B4332]/10 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-[#1B4332]" /> Live Mandi Ticker (Today)
          </div>
          <div className="flex gap-6 overflow-x-auto whitespace-nowrap scrollbar-none flex-grow justify-center px-4">
            <span className="flex items-center gap-1">
              🍅 Tomato (Nashik APMC): <span className="font-bold">Rs. 24 - 28 / kg</span> <span className="text-[#1B4332] text-[10px] font-bold">▲ +4%</span>
            </span>
            <span className="flex items-center gap-1">
              🧅 Lasalgaon Onion: <span className="font-bold">Rs. 19 - 22 / kg</span> <span className="text-rose-800 text-[10px] font-bold">▼ -2%</span>
            </span>
            <span className="flex items-center gap-1">
              🥔 Pune Potato: <span className="font-bold">Rs. 16 - 18 / kg</span> <span className="text-[#1B4332] text-[10px] font-bold">▲ +1.5%</span>
            </span>
          </div>
          <div className="text-[10px] opacity-85 hidden sm:block font-mono font-bold">Nashik APMC Hub</div>
        </div>
      </div>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-6 flex-grow w-full flex flex-col md:flex-row gap-6">
        
        {/* Navigation Sidebar (Desktop) / Tabs (Mobile) */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col gap-4">
          
          {/* Navigation Controls styled precisely matching the theme */}
          <nav className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-col gap-1.5 w-full">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 px-2">Menu</p>
            
            <button
              onClick={() => setActiveTab("feed")}
              id="tab-btn-feed"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-r-lg text-sm font-semibold transition-all duration-200 border-l-4 ${
                activeTab === "feed"
                  ? "bg-[#1B4332]/5 text-[#1B4332] border-[#1B4332] font-bold"
                  : "text-slate-600 hover:bg-slate-50 border-transparent"
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span>Chaupal Feed</span>
            </button>

            <button
              onClick={() => setActiveTab("matchmaker")}
              id="tab-btn-matchmaker"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-r-lg text-sm font-semibold transition-all duration-200 border-l-4 ${
                activeTab === "matchmaker"
                  ? "bg-[#1B4332]/5 text-[#1B4332] border-[#1B4332] font-bold"
                  : "text-slate-600 hover:bg-slate-50 border-transparent"
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Matchmaker</span>
            </button>

            <button
              onClick={() => setActiveTab("advisor")}
              id="tab-btn-advisor"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-r-lg text-sm font-semibold transition-all duration-200 border-l-4 ${
                activeTab === "advisor"
                  ? "bg-[#1B4332]/5 text-[#1B4332] border-[#1B4332] font-bold"
                  : "text-slate-600 hover:bg-slate-50 border-transparent"
              }`}
            >
              <Handshake className="w-5 h-5" />
              <span>Mandi Advisor</span>
            </button>

            {/* Market Status Widget inserted directly here as requested in design spec */}
            <div className="mt-4 bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-bold text-[#1B4332] mb-1.5 uppercase tracking-tighter">Market Status</p>
              <div className="flex justify-between items-center text-sm py-1 border-b border-slate-200">
                <span className="text-slate-500">Tomato</span>
                <span className="text-green-600 font-bold">+₹4.2</span>
              </div>
              <div className="flex justify-between items-center text-sm py-1">
                <span className="text-slate-500">Onion</span>
                <span className="text-red-600 font-bold">-₹1.5</span>
              </div>
            </div>
          </nav>

          {/* Quick Stats Summary Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm text-left">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">My Credentials</p>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#1B4332]/5 rounded-lg text-[#1B4332]">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold">Certificates</p>
                  <p className="text-xs font-semibold text-slate-700">SPG Organic India Certified</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#1B4332]/5 rounded-lg text-[#1B4332]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold">Est. Crop Yield</p>
                  <p className="text-xs font-semibold text-slate-700">{farmer.yieldSize}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Local Weather & Harvest Alert Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm text-left flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Local Weather & Harvest</p>
              {weatherLoading && <Loader className="w-3.5 h-3.5 animate-spin text-[#1B4332]" />}
            </div>

            {/* Location Hub Selector */}
            <div>
              <select
                value={selectedHubKey}
                onChange={(e) => handleLocationHubChange(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#1B4332] cursor-pointer"
              >
                <option value="nashik">🍅 Nashik, MH (Tomato)</option>
                <option value="agra">🥔 Agra, UP (Potato)</option>
                <option value="nagpur">🍊 Nagpur, MH (Citrus)</option>
                <option value="pune">🧅 Pune, MH (Onion)</option>
                <option value="device">📍 Live Device Location</option>
              </select>
            </div>

            {weatherData ? (
              <div className="space-y-3">
                {/* Current Conditions Header */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Current Temp</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-black font-display text-slate-800">{weatherData.weather.currentTemp}°C</span>
                      <span className="text-[10px] text-slate-500 font-bold">
                        {weatherData.weather.weatherCode <= 3 ? "Clear" : weatherData.weather.weatherCode <= 67 ? "Rainy" : "Stormy"}
                      </span>
                    </div>
                  </div>
                  <div className="p-2 bg-[#FFB703]/10 text-[#FFB703] rounded-xl">
                    {weatherData.weather.weatherCode <= 3 ? (
                      <Sun className="w-6 h-6 text-[#FFB703]" />
                    ) : weatherData.weather.weatherCode <= 67 ? (
                      <CloudRain className="w-6 h-6 text-blue-500" />
                    ) : (
                      <CloudLightning className="w-6 h-6 text-purple-600" />
                    )}
                  </div>
                </div>

                {/* 3-Day Simple forecast bar */}
                <div className="grid grid-cols-3 gap-1 text-center bg-slate-50/50 p-2 rounded-lg border border-slate-100/80">
                  {weatherData.weather.dailyMaxTemp.slice(0, 3).map((max: number, i: number) => {
                    const isRain = weatherData.weather.dailyRain[i] > 1;
                    const dayLabel = i === 0 ? "Today" : i === 1 ? "Tomorrow" : "Day 3";
                    return (
                      <div key={i} className="text-[10px] space-y-0.5 border-r last:border-r-0 border-slate-200">
                        <span className="text-slate-400 font-bold uppercase block">{dayLabel}</span>
                        <span className="font-extrabold text-slate-700 block font-mono">{max}°C</span>
                        <span className="text-[9px] block font-semibold text-slate-500">
                          {isRain ? `💧 ${weatherData.weather.dailyRain[i]}mm` : "☀️ Clear"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Harvest Alert Section */}
                <div className={`p-3 rounded-xl border ${
                  weatherData.advice.alertLevel === "High" 
                    ? "bg-red-50 border-red-100 text-red-800" 
                    : weatherData.advice.alertLevel === "Moderate" 
                    ? "bg-amber-50 border-amber-100 text-amber-800" 
                    : "bg-emerald-50 border-emerald-100 text-emerald-800"
                }`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <AlertCircle className={`w-3.5 h-3.5 ${
                      weatherData.advice.alertLevel === "High" 
                        ? "text-red-600" 
                        : weatherData.advice.alertLevel === "Moderate" 
                        ? "text-amber-600" 
                        : "text-emerald-600"
                    }`} />
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      {weatherData.advice.alertLevel} Risk: {weatherData.advice.alertTitle}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed font-semibold">
                    {weatherData.advice.alertDescription}
                  </p>
                  <div className="mt-2 border-t border-black/5 pt-2">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Agronomist Recommendation</p>
                    <p className="text-[11px] font-bold leading-normal mt-0.5 text-slate-800">
                      {weatherData.advice.cropAdvocateAction}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] font-mono bg-white/60 rounded px-2 py-0.5 border border-black/5">
                    <span className="text-slate-500 font-semibold">Harvest Window:</span>
                    <span className="font-bold text-slate-800">{weatherData.advice.idealHarvestWindow}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <Loader className="w-6 h-6 animate-spin text-[#1B4332] mx-auto mb-2" />
                <span className="text-xs text-slate-400 block">Syncing live meteorological grid...</span>
              </div>
            )}

            <button
              onClick={() => fetchWeatherAndHarvestAdvice()}
              className="w-full py-1.5 border border-[#1B4332]/20 hover:border-[#1B4332] text-[#1B4332] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? "animate-spin" : ""}`} />
              <span>Refresh Advisory</span>
            </button>
          </div>

          {/* Agritech Pro Tips */}
          <div className="bg-gradient-to-br from-[#1B4332] to-[#0d281e] rounded-2xl p-4 text-white shadow-md hidden md:block text-left">
            <div className="flex items-center gap-2 text-[#FFB703] mb-2">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Demo Instructions</span>
            </div>
            <h4 className="text-xs font-bold mb-1">KisanLink AI Network</h4>
            <p className="text-[11px] text-white/80 leading-relaxed">
              Our backend connects directly to <strong>Gemini 3.5 Flash</strong> to clean regional dialect and design highly personalized counter proposals for local Mandis.
            </p>
          </div>
        </aside>

        {/* Core Tab Workspaces */}
        <div className="flex-grow flex flex-col gap-6 min-w-0">

          {/* TAB 1: FEED TAB ("Chaupal" Feed) */}
          {activeTab === "feed" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
              {/* Left Column: Voice Post Tool */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-[#1B4332]"></div>
                  
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <div className="bg-[#1B4332]/5 text-[#1B4332] p-2.5 rounded-xl">
                      <Mic className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 text-base">Regional Voice Post Creator</h2>
                      <p className="text-xs text-slate-400">Speak naturally in Hindi/English</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                    Farmers often find typing complex updates difficult. Click below to simulate a voice recording of Ramesh Kumar explaining his tomato harvest. Our AI cleans regional dialect and slang instantly.
                  </p>

                  {/* Mic Button Area */}
                  <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-xl p-5 mb-4">
                    <button
                      onClick={handleToggleRecord}
                      className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-md ${
                        isRecording ? "bg-[#FF4B4B] text-white animate-pulse" : "bg-[#2D6A4F] text-white"
                      }`}
                    >
                      {isRecording ? (
                        <div className="absolute inset-0 rounded-full bg-[#FF4B4B]/30 animate-ping"></div>
                      ) : null}
                      <Mic className="w-7 h-7" />
                    </button>
                    
                    {isRecording ? (
                      <>
                        <span className="text-xs font-semibold mt-3 text-red-600 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
                          <span>Recording: 0:0{recordSeconds}s</span>
                        </span>
                        <div className="flex gap-1 items-center justify-center h-4 mt-2">
                          <span className="w-1 bg-[#FF4B4B] rounded animate-bounce" style={{ height: '60%', animationDelay: '100ms' }}></span>
                          <span className="w-1 bg-[#FF4B4B] rounded animate-bounce" style={{ height: '100%', animationDelay: '300ms' }}></span>
                          <span className="w-1 bg-[#FF4B4B] rounded animate-bounce" style={{ height: '40%', animationDelay: '200ms' }}></span>
                          <span className="w-1 bg-[#FF4B4B] rounded animate-bounce" style={{ height: '80%', animationDelay: '400ms' }}></span>
                          <span className="w-1 bg-[#FF4B4B] rounded animate-bounce" style={{ height: '50%', animationDelay: '150ms' }}></span>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-xs font-semibold mt-3 text-slate-700">
                          Tap to Speak (Simulated)
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1">
                          Populates regional farm-gate speech
                        </span>
                      </>
                    )}
                  </div>

                  {/* Transcript Areas */}
                  {rawTranscript && (
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                            <Volume2 className="w-3.5 h-3.5 text-slate-400" /> Messy Voice-to-Text Draft
                          </label>
                          <span className="bg-slate-200 text-slate-700 font-mono text-[9px] font-bold px-1.5 py-0.2 rounded uppercase">
                            Raw Hinglish Transcript
                          </span>
                        </div>
                        <div className="bg-slate-100 rounded-xl p-3 text-xs font-mono text-slate-700 border border-slate-200 italic">
                          "{rawTranscript}"
                        </div>
                      </div>

                      <button
                        onClick={handleCleanPostWithAI}
                        disabled={isCleaningText}
                        className="w-full bg-[#2D6A4F] text-white hover:bg-[#1B4332] transition-colors font-bold rounded-full py-2.5 px-6 text-sm flex items-center justify-center gap-2 shadow-sm"
                      >
                        {isCleaningText ? (
                          <>
                            <Loader className="w-4 h-4 animate-spin text-[#FFB703]" />
                            <span>AI is polishing dialect details...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4.5 h-4.5 text-[#FFB703]" />
                            <span>Clean & Post with AI</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Cleaned Result Area */}
                  {cleanedPostText && (
                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-[#1B4332]" /> Professional Post Output
                        </label>
                        <span className="bg-[#1B4332]/5 text-[#1B4332] font-mono text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                          AI Refined
                        </span>
                      </div>

                      <textarea
                        value={cleanedPostText}
                        onChange={(e) => setCleanedPostText(e.target.value)}
                        className="w-full bg-slate-50 rounded-xl p-4 text-sm border-none focus:ring-2 focus:ring-[#1B4332] h-48 resize-none text-slate-700 leading-relaxed shadow-inner"
                      />

                      {apiError && (
                        <div className="bg-amber-50 text-amber-800 p-2.5 rounded-lg text-[10px] flex gap-1.5 border border-amber-100">
                          <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                          <span>{apiError}</span>
                        </div>
                      )}

                      <button
                        onClick={handlePostToFeed}
                        className="w-full bg-[#1B4332] hover:bg-[#153527] text-white transition-colors font-bold rounded-full py-2.5 px-6 text-sm flex items-center justify-center gap-2 shadow-md"
                      >
                        <Send className="w-4 h-4" />
                        <span>Publish to Chaupal Feed</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Chaupal Feed List */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                {postSuccessMessage && (
                  <div className="bg-emerald-50 text-[#1B4332] border border-emerald-200 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
                    <Check className="w-5 h-5 text-[#2D6A4F] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold">Post Published!</p>
                      <p className="text-xs text-emerald-700">{postSuccessMessage}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mb-1 px-1">
                  <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                    Chaupal Business Feed
                    <span className="bg-white border border-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded-full font-mono font-bold">
                      {feedPosts.length} updates
                    </span>
                  </h2>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> 380 Farmers Online
                  </div>
                </div>

                <div className="space-y-4">
                  {feedPosts.map((post) => (
                    <article
                      key={post.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      {/* Post Header */}
                      <div className="flex items-start justify-between gap-3 mb-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={post.avatar}
                            alt={post.author}
                            className="w-10 h-10 rounded-full object-cover border border-slate-100"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-bold text-slate-900 text-sm">{post.author}</h4>
                              <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">
                                Verified Partner
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3" /> {post.location} • <Clock className="w-3 h-3" /> {post.time}
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-bold text-[#1B4332] border border-[#1B4332]/20 rounded-full px-2.5 py-0.5 bg-[#1B4332]/5">
                          KisanLink Match
                        </span>
                      </div>

                      {/* Post Content */}
                      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed mb-4">
                        {post.content}
                      </p>

                      {/* Post Footer Actions */}
                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-slate-500 text-xs">
                        <button
                          onClick={() => handleLikePost(post.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                            post.hasLiked ? "text-[#1B4332] font-bold bg-[#1B4332]/5" : "hover:bg-slate-50 hover:text-slate-800"
                          }`}
                        >
                          <Award className={`w-4 h-4 ${post.hasLiked ? "fill-[#1B4332] text-[#1B4332]" : "text-slate-400"}`} />
                          <span>Interested ({post.likes})</span>
                        </button>

                        <button
                          onClick={() => showToast(`Opening comments for ${post.author}'s post...`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Comment ({post.comments})</span>
                        </button>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(post.content);
                            showToast("Post text copied to clipboard!");
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                          <span className="hidden sm:inline">Copy Post</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MATCHMAKER TAB ("Smart Crop Matchmaker") */}
          {activeTab === "matchmaker" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
              {/* Left Column: Farmer profile card & settings */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-[#FFB703]"></div>
                  
                  <h3 className="font-bold text-slate-900 text-base mb-1.5 flex items-center gap-2">
                    <Sprout className="w-5 h-5 text-[#1B4332]" />
                    My Crop Credentials
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">Target profile for AI B2B Matchmaking</p>

                  <div className="space-y-4">
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Primary Harvest</p>
                      <p className="text-sm font-bold text-slate-800">{farmer.cropType}</p>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Est. Volume Available</p>
                      <p className="text-sm font-bold text-slate-800">{farmer.yieldSize}</p>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Location Hub</p>
                      <p className="text-sm font-bold text-slate-800">{farmer.location}</p>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">My Business Pitch</p>
                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{farmer.bio}"
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleFindB2BMatches}
                    disabled={isMatching}
                    className="w-full mt-5 bg-[#FFB703] text-[#1B4332] font-bold rounded-xl py-3 px-4 text-xs flex items-center justify-center gap-2 shadow-md hover:bg-amber-500 transition-colors"
                  >
                    {isMatching ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin text-[#1B4332]" />
                        <span>Matching buyers & storages...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4.5 h-4.5 text-[#1B4332]" />
                        <span>Find B2B Matches with AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Middle/Right Column: Matches presentation */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                
                {/* Simulated Match Output Highlight */}
                {isMatching && (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 flex flex-col items-center justify-center text-center shadow-sm">
                    <Loader className="w-10 h-10 text-[#FFB703] animate-spin mb-4" />
                    <h3 className="font-bold text-slate-800 text-sm">Matching KisanLink Network Profiles...</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      We are processing Nashik commodity hubs, corporate wholesale supermarket procurement lists, and local cold logistics facilities to locate premium tomato demand.
                    </p>
                  </div>
                )}

                {matchedProfile && !isMatching && (
                  <div className="bg-gradient-to-br from-[#1B4332] to-[#081c15] rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-[#2D6A4F]/20">
                    <div className="absolute top-0 right-0 bg-[#FFB703] text-[#1B4332] font-mono text-[10px] font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-bl-xl flex items-center gap-1 shadow-md">
                      <Sparkles className="w-3.5 h-3.5" /> 98% Match Score
                    </div>

                    <div className="flex items-center gap-2 text-[#FFB703] text-[10px] font-bold uppercase tracking-wider mb-2.5">
                      <Award className="w-4 h-4 text-[#FFB703]" /> B2B Partner Recommendation
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
                      <div>
                        <h2 className="text-xl font-bold">{matchedProfile.name}</h2>
                        <p className="text-xs text-white/80 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FFB703]" /> {matchedProfile.location} • {matchedProfile.distance} from your farm
                        </p>
                      </div>

                      <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2 text-xs font-semibold shrink-0">
                        <span className="text-white/60">Rating:</span>
                        <span className="text-[#FFB703] font-bold">★ {matchedProfile.rating}</span>
                      </div>
                    </div>

                    {/* AI Reasoning Reason box */}
                    <div className="bg-white/10 rounded-xl p-4 mb-4 text-xs italic leading-relaxed text-white/90 border border-white/10">
                      "Matched because you have organic Roma Tomatoes and they currently have 40% vacant cold capacity for nightshade crops."
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-4">
                      <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                        <span className="text-white/60 block mb-0.5">Procurement / Capacity Needs:</span>
                        <div className="flex gap-1.5 flex-wrap mt-1">
                          {matchedProfile.cropsNeeded.map((crop) => (
                            <span
                              key={crop}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                crop === "Tomato" ? "bg-red-500/30 text-white" : "bg-white/10 text-white/80"
                              }`}
                            >
                              {crop}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                        <span className="text-white/60 block mb-0.5">Primary Contact:</span>
                        <p className="font-bold text-[#FFB703]">{matchedProfile.contactPerson}</p>
                      </div>
                    </div>

                    {matchError && (
                      <div className="bg-amber-50 text-amber-800 p-2.5 rounded-lg text-[10px] flex gap-1.5 border border-amber-100 mb-4">
                        <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                        <span>{matchError}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2">
                      <a
                        href={`tel:${matchedProfile.phone}`}
                        onClick={(e) => {
                          e.preventDefault();
                          showToast(`Simulating call to ${matchedProfile.contactPerson} at ${matchedProfile.phone}`);
                        }}
                        className="flex-1 bg-white hover:bg-slate-100 text-[#1B4332] text-xs font-bold py-3 px-4 rounded-xl text-center flex items-center justify-center gap-2 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        Call Partner Now
                      </a>
                      <button
                        onClick={() => {
                          showToast(`Proposal drafted! Opening Mandi Negotiator...`);
                          setCropType("Tomato (Organic)");
                          setBuyerOffer("Rs. 18 / kg");
                          setActiveTab("advisor");
                        }}
                        className="flex-1 bg-[#FFB703] hover:bg-amber-500 text-[#1B4332] text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                      >
                        <Handshake className="w-4 h-4" />
                        Initiate Connection
                      </button>
                    </div>
                  </div>
                )}

                {/* Nearby Directory Profiles */}
                <div className="space-y-4">
                  <h3 className="font-bold text-slate-900 text-base mb-1 px-1">Nearby B2B Agritech Directory</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mockB2BProfiles.map((profile) => (
                      <div
                        key={profile.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-[#1B4332]/50 transition-colors"
                      >
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <span className="bg-slate-100 text-slate-600 font-mono text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                            {profile.category.replace("_", " ")}
                          </span>
                          <span className="text-amber-500 font-bold text-xs">★ {profile.rating}</span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-sm mb-1">{profile.name}</h4>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mb-2.5">
                          <MapPin className="w-3 h-3" /> {profile.location}
                        </p>

                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                          {profile.description}
                        </p>

                        <div className="border-t border-slate-100 pt-3 mt-1 flex justify-between items-center text-xs text-slate-500">
                          <span>Req: {profile.cropsNeeded.join(", ")}</span>
                          <button
                            onClick={() => {
                              showToast(`Setting ${profile.name} as target for negotiation.`);
                              setCropType(profile.cropsNeeded[0] || "Tomato");
                              setBuyerOffer("Rs. 18 / kg");
                              setActiveTab("advisor");
                            }}
                            className="text-[#1B4332] font-semibold hover:text-[#2D6A4F] flex items-center gap-0.5"
                          >
                            Propose Deal <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: ADVISOR TAB ("Mandi Negotiator & Business Advisor") */}
          {activeTab === "advisor" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-left max-w-4xl mx-auto">
              <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                <div className="bg-[#1B4332]/5 text-[#1B4332] p-2.5 rounded-xl">
                  <Handshake className="w-6 h-6 text-[#1B4332]" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">Mandi Negotiator & Business Advisor</h2>
                  <p className="text-xs text-slate-400 font-semibold">Tackle low-ball buyer offers with professional custom counter-proposals</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                Middlemen and local mandi commissioners often try to buy fresh produce at low price guarantees during peak harvest periods. Use KisanLink's AI Advisor to draft a polite, highly tactical, and respectful WhatsApp/SMS negotiation proposal that references premium quality and locks in better profit margins.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Form inputs */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
                      Crop Type
                    </label>
                    <select
                      value={cropType}
                      onChange={(e) => setCropType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-2 focus:ring-[#1B4332]"
                    >
                      <option value="Tomato (Organic)">Organic Tomato (Roma)</option>
                      <option value="Onion (Red)">Onion (Red)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
                      Current Offer (₹/kg)
                    </label>
                    <input
                      type="number"
                      value={buyerOffer.replace(/[^0-9]/g, "") || "22"}
                      onChange={(e) => setBuyerOffer(`Rs. ${e.target.value} / kg`)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-2 focus:ring-[#1B4332]"
                    />
                  </div>

                  <div className="bg-[#1B4332]/5 text-[#1B4332] p-4 rounded-xl border border-[#1B4332]/10 text-[11px] leading-relaxed">
                    <p className="font-bold flex items-center gap-1.5 mb-1">
                      <TrendingUp className="w-3.5 h-3.5" /> Mandi Benchmark Intelligence
                    </p>
                    Organic Horticultures generally attract a 15-25% premium above standard APMC mandi baseline prices in Maharashtra. Formulating a structured justification can secure higher profits.
                  </div>

                  <button
                    onClick={handleGenerateCounterOffer}
                    disabled={isGeneratingOffer}
                    className="w-full bg-[#1B4332] text-white py-2.5 rounded-lg text-xs font-bold hover:bg-[#153527] transition-colors flex items-center justify-center gap-2"
                  >
                    {isGeneratingOffer ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin text-[#FFB703]" />
                        <span>Formulating Tactical Counter-proposal...</span>
                      </>
                    ) : (
                      <>
                        <span>Generate Counter-Offer</span>
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                      </>
                    )}
                  </button>
                </div>

                {/* Proposal Output Area */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">WhatsApp Proposal Output</span>
                      {negotiationProposal && (
                        <span className="bg-[#1B4332]/5 text-[#1B4332] text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                          Done
                        </span>
                      )}
                    </div>

                    {!negotiationProposal && !isGeneratingOffer && (
                      <div className="h-44 flex flex-col items-center justify-center text-center text-slate-400 p-4">
                        <Handshake className="w-10 h-10 text-slate-300 stroke-[1.5] mb-2" />
                        <p className="text-xs font-semibold">Ready to draft message</p>
                        <p className="text-[10px] mt-0.5">Click the "Generate Counter-Offer" button to process details</p>
                      </div>
                    )}

                    {isGeneratingOffer && (
                      <div className="h-44 flex flex-col items-center justify-center text-center text-slate-400 p-4">
                        <Loader className="w-8 h-8 text-[#1B4332] animate-spin mb-2" />
                        <p className="text-xs font-semibold text-slate-700">Gemini is structuring tactics...</p>
                        <p className="text-[10px]">Calculating fair organic premium markups</p>
                      </div>
                    )}

                    {negotiationProposal && !isGeneratingOffer && (
                      <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-700 font-mono italic whitespace-pre-wrap leading-relaxed shadow-inner max-h-60 overflow-y-auto">
                        "{negotiationProposal}"
                      </div>
                    )}
                  </div>

                  {negotiationProposal && !isGeneratingOffer && (
                    <div className="mt-4 space-y-3">
                      {advisorError && (
                        <div className="bg-amber-50 text-amber-800 p-2.5 rounded-lg text-[10px] flex gap-1.5 border border-amber-100">
                          <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                          <span>{advisorError}</span>
                        </div>
                      )}

                      <div className="flex gap-2 relative">
                        <button
                          onClick={handleCopyNegotiation}
                          className="flex-1 bg-[#1B4332] hover:bg-[#153527] text-white font-bold rounded-xl py-3 px-4 text-xs flex items-center justify-center gap-2 transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-4.5 h-4.5 text-[#FFB703]" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4.5 h-4.5 text-[#FFB703]" />
                              <span>Copy to Send via WhatsApp</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>
      </main>

      {/* Modern Agri Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-4 flex flex-col md:flex-row items-center justify-between shrink-0 text-slate-500 mt-auto">
        <div className="flex gap-6 justify-center md:justify-start">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            Live Connections: 1,402
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Current Session: 42m
          </div>
        </div>
        <div className="text-[10px] text-slate-400 font-medium mt-2 md:mt-0">
          KisanLink Enterprise v4.2.0 • Ramesh Kumar Session ID: farmer_881
        </div>
      </footer>
    </div>
  );

}
