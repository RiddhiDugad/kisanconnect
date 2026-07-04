import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in your Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parser for APIs
  app.use(express.json());

  // 1. Voice post cleaning API
  app.post("/api/clean-post", async (req, res) => {
    try {
      const { rawVoiceTranscript } = req.body;
      if (!rawVoiceTranscript || typeof rawVoiceTranscript !== "string") {
        res.status(400).json({ error: "rawVoiceTranscript must be a string." });
        return;
      }

      const ai = getAI();
      const prompt = `You are an advanced linguistic assistant for an agritech professional social network. A farmer has used voice-to-text to dictate a post, resulting in a messy, unstructured, or colloquial transcript. Your job is to transform this into a professional, compelling business update.

<raw_transcript>
"${rawVoiceTranscript}"
</raw_transcript>

Please follow these editing instructions:
1. Fix grammar, clear up disjointed speech, and elevate the tone to be professional yet authentic to a business-owning farmer.
2. If the text contains regional terms or broken phrasing, translate/format it into crisp, clear business language while strictly preserving vital facts (crop quantities, variants, locations, prices).
3. Structure the output with a bold headline, a concise body paragraph, and 3 high-traffic agricultural hashtags.
4. Return ONLY the final post content. Do not include any introductory remarks, conversational commentary, or formatting wrappers.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const cleanedContent = response.text || "Failed to generate professional post. Please try again.";
      res.json({ text: cleanedContent });
    } catch (err: any) {
      console.error("Error cleaning post with Gemini:", err);
      res.status(500).json({ error: err.message || "An error occurred with the AI service." });
    }
  });

  // 2. Smart Matchmaker API
  app.post("/api/matchmaker", async (req, res) => {
    try {
      const { userBio, mockProfiles } = req.body;
      if (!userBio || !mockProfiles || !Array.isArray(mockProfiles)) {
        res.status(400).json({ error: "Missing userBio or mockProfiles array." });
        return;
      }

      const ai = getAI();
      const prompt = `You are the core backend matching engine for a B2B agricultural networking platform. Your task is to match a target farmer with the single best business profile from a provided JSON list based on mutual utility (e.g., matching a tomato farmer with a vegetable wholesaler or cold storage provider).

<target_farmer_bio>
"${userBio}"
</target_farmer_bio>

<available_profiles>
${JSON.stringify(mockProfiles)}
</available_profiles>

Please adhere strictly to the following execution instructions:
1. Analyze the target farmer's crop type, location, and immediate business constraint or need.
2. Cross-reference this intent against the list of available business profiles.
3. Output your response exactly in the following raw format. Do not use markdown syntax, markdown code blocks, or preamble text.

MATCHED_ID: [Insert the exact ID string of the matching profile here]
REASON: [Insert a 1-sentence, high-impact business justification explaining why this connection is lucrative for the farmer]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const textOutput = response.text || "";
      console.log("Matchmaker response text:", textOutput);

      // Parse the output: MATCHED_ID and REASON
      const matchedIdMatch = textOutput.match(/MATCHED_ID:\s*(.*)/i);
      const reasonMatch = textOutput.match(/REASON:\s*(.*)/i);

      const matchedId = matchedIdMatch ? matchedIdMatch[1].trim() : "";
      const reason = reasonMatch ? reasonMatch[1].trim() : "Best matching business based on current crop yields and logistics alignment.";

      res.json({ matchedId, reason });
    } catch (err: any) {
      console.error("Error matching B2B profiles:", err);
      res.status(500).json({ error: err.message || "An error occurred with the B2B Matching engine." });
    }
  });

  // 3. Negotiator Advisory API
  app.post("/api/negotiate", async (req, res) => {
    try {
      const { cropType, buyerOffer } = req.body;
      if (!cropType || !buyerOffer) {
        res.status(400).json({ error: "Missing cropType or buyerOffer." });
        return;
      }

      const ai = getAI();
      const prompt = `You are an expert agricultural business consultant and negotiation strategist. A farmer has received a potentially unfair, low-ball financial offer from a middleman or buyer for their harvest and needs a tactical counter-proposal.

<negotiation_details>
- Crop Type: ${cropType}
- Buyer's Current Offer: ${buyerOffer}
</negotiation_details>

Please follow these operational instructions:
1. Draft a firm, highly respectful, and persuasive counter-proposal message tailored for messaging apps like WhatsApp or SMS.
2. Politely communicate that the current offer falls below standard valuation benchmarks for this specific crop and quality tier.
3. Suggest an optimized, slightly higher counter-rate that positions the farmer as an informed market participant.
4. Keep the message brief, actionable, and culturally appropriate for professional agricultural trade.
5. Output ONLY the ready-to-send text message. Do not include any surrounding text or explanations.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const proposal = response.text || "Failed to generate counter-proposal. Please try again.";
      res.json({ proposal });
    } catch (err: any) {
      console.error("Error creating negotiation strategy:", err);
      res.status(500).json({ error: err.message || "An error occurred with the Negotiation engine." });
    }
  });

  // 4. Weather and Harvest Advisory API
  app.post("/api/weather-harvest", async (req, res) => {
    try {
      const { latitude, longitude, locationName, cropType } = req.body;
      const lat = latitude || 20.00; // Default to Nashik
      const lon = longitude || 73.78;
      const locName = locationName || "Nashik, Maharashtra";
      const crop = cropType || "Tomato";

      // Fetch live weather from Open-Meteo
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum&timezone=auto`;
      
      let weatherData: any = null;
      try {
        const response = await fetch(weatherUrl);
        if (response.ok) {
          weatherData = await response.json();
        }
      } catch (err) {
        console.warn("Failed to fetch live weather from Open-Meteo, using smart fallback", err);
      }

      // Prepare values for AI
      const currentTemp = weatherData?.current_weather?.temperature ?? 28.5;
      const currentRain = weatherData?.current_weather?.rain ?? 0.0;
      const weatherCode = weatherData?.current_weather?.weathercode ?? 0;
      const dailyRain = weatherData?.daily?.rain_sum ?? [0.0, 1.2, 8.5];
      const dailyMinTemp = weatherData?.daily?.temperature_2m_min ?? [22.0, 21.5, 20.0];
      const dailyMaxTemp = weatherData?.daily?.temperature_2m_max ?? [31.0, 32.5, 33.0];

      const ai = getAI();
      const prompt = `You are an expert agronomist advising a professional farmer.
Analyze these real-time weather conditions and 3-day forecast data for ${locName} where the primary crop is ${crop}:

Current Temp: ${currentTemp}°C
Current Rain sum: ${currentRain} mm
WMO Weather Code: ${weatherCode} (e.g. 0=Clear, 1-3=Partly cloudy, 51-67=Drizzle/Rain, 71-77=Snow, 80-82=Rain showers, 95-99=Thunderstorm)
3-Day Daily Rain Forecast (mm): [${dailyRain.join(", ")}]
3-Day Daily Min Temp (°C): [${dailyMinTemp.join(", ")}]
3-Day Daily Max Temp (°C): [${dailyMaxTemp.join(", ")}]

Provide a structured, high-value agricultural recommendation tailored to this specific crop and the weather conditions (e.g., tomato skin split warnings for rain, high heat causing fast ripening, frost risk, or optimal calm picking conditions).

Output your response exactly in the following raw JSON format. Return ONLY the raw JSON string, no markdown wrappers, no \`\`\`json, and no conversational preamble.

{
  "alertLevel": "High" | "Moderate" | "Low",
  "alertTitle": "A 3-5 word high-impact title",
  "alertDescription": "A precise 1-sentence warning of how the upcoming weather directly impacts this crop's harvest timing.",
  "cropAdvocateAction": "A specific, actionable crop harvest recommendation (e.g., 'Harvest mature fruits before Thursday evening rain to avoid skin splitting'). Max 18 words.",
  "idealHarvestWindow": "A specific timeframe (e.g., 'Next 24 Hours', 'Delay by 3 Days', or 'Safe to proceed')."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      let jsonText = response.text || "{}";
      // Clean up markdown wrapper just in case
      jsonText = jsonText.replace(/```json/gi, "").replace(/```/g, "").trim();

      let parsedAdvice = {
        alertLevel: "Moderate",
        alertTitle: "Monitor Moisture Levels",
        alertDescription: "Variable weather conditions might impact skin firmness and crop storage stability.",
        cropAdvocateAction: "Inspect field drainage and pick ripe crops early in the morning to capture maximum freshness.",
        idealHarvestWindow: "Next 48 Hours"
      };

      try {
        const parsed = JSON.parse(jsonText);
        if (parsed.alertLevel && parsed.alertTitle) {
          parsedAdvice = parsed;
        }
      } catch (parseErr) {
        console.warn("Failed to parse Gemini weather advice JSON, using static default", parseErr, jsonText);
      }

      res.json({
        location: locName,
        coordinates: { lat, lon },
        weather: {
          currentTemp,
          currentRain,
          weatherCode,
          dailyRain,
          dailyMinTemp,
          dailyMaxTemp
        },
        advice: parsedAdvice
      });
    } catch (err: any) {
      console.error("Error generating weather and harvest alerts:", err);
      res.status(500).json({ error: err.message || "An error occurred with the Weather & Harvest Advisor engine." });
    }
  });

  // Serve Vite assets in Development, or Static files in Production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KisanLink Server running on http://localhost:${PORT}`);
  });
}

startServer();
