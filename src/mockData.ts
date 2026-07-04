import { FarmerProfile, Post, B2BProfile } from "./types";

export const loggedInFarmer: FarmerProfile = {
  name: "Ramesh Kumar",
  cropType: "Tomato (Organic & Hybrid)",
  location: "Nashik, Maharashtra",
  bio: "A leading horticulturist cultivating organic tomatoes and high-yield hybrid variants on 15 acres. Looking for robust B2B linkages with temperature-controlled cold storages and direct wholesale supermarket buyers to bypass middlemen and reduce post-harvest tomato losses.",
  yieldSize: "25 Metric Tons (Harvest starting in 2 weeks)",
  experience: "12 Years in Horticulture",
  avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80",
};

export const initialPosts: Post[] = [
  {
    id: "post_1",
    author: "Suresh Patil",
    role: "Pomegranate & Sweet Corn Farmer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    location: "Pune, Maharashtra",
    time: "2 hours ago",
    content: "Just completed sowing of hybrid sweet corn on 5 acres using sub-surface drip irrigation. This technique has helped save nearly 40% water this season! Sowing during high heat is tough but soil nutrition is peak. Anyone looking for direct contract buyback agreements for November harvests? Let's connect.",
    likes: 24,
    comments: 8,
    tags: ["#SmartIrrigation", "#SweetCorn", "#AgriInnovation"],
  },
  {
    id: "post_2",
    author: "Ananya Sharma",
    role: "FreshMart Retail Procurement Lead",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    location: "Mumbai, Maharashtra",
    time: "4 hours ago",
    content: "🌾 DIRECT PROCUREMENT ALERT 🌾\nOur supermarket hubs are expanding and we are urgently procuring high-grade red Tomatoes (Grade A, uniform sizing) and Capsicum for our retail outlets across Mumbai and Pune. Direct transport support available from farm gate. Minimum lot size: 5 Metric Tons. Daily payouts completed digitally.",
    likes: 89,
    comments: 31,
    tags: ["#B2BRetail", "#TomatoBuyers", "#ContractFarming"],
  },
  {
    id: "post_3",
    author: "Nashik Cold Chain & Logistics",
    role: "Warehousing & Supply Chain Partner",
    avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=150&auto=format&fit=crop&q=80",
    location: "Pimpalgaon, Nashik",
    time: "1 day ago",
    content: "Prevent tomato distress selling! We have open slots in our state-of-the-art humidity-controlled storage halls starting this weekend. Keep your tomatoes fresh at 12°C for up to 25 days and sell only when the mandi prices spike. Verified grade sorting and transport dispatch services available at our yard.",
    likes: 56,
    comments: 18,
    tags: ["#ColdStorage", "#ValueChain", "#HorticultureNashik"],
  }
];

export const mockB2BProfiles: B2BProfile[] = [
  {
    id: "nashik_cold_storage",
    name: "Nashik Cold Storage & Logistics",
    category: "cold_storage",
    location: "Pimpalgaon, Nashik (12 km away)",
    distance: "12 km",
    cropsNeeded: ["Tomato", "Onion", "Grapes", "Potato"],
    contactPerson: "Rajeev Mehta (Facility Manager)",
    phone: "+91 98230 44521",
    email: "rajeev.mehta@nashikcoldchain.com",
    rating: 4.9,
    description: "Premium cold chain logistics specializing in perishable horticultures. Features 12 customized controlled atmosphere chambers ideal for tomatoes, minimizing weight loss and skin wrinkling.",
  },
  {
    id: "freshmart_wholesale",
    name: "FreshMart Wholesale Supermarkets Ltd",
    category: "wholesaler",
    location: "Vashi APMC Market, Mumbai (140 km away)",
    distance: "140 km",
    cropsNeeded: ["Tomato", "Capsicum", "Chilli", "Onion"],
    contactPerson: "Ankit Shah (Direct Sourcing)",
    phone: "+91 99300 11223",
    email: "a.shah@freshmartcorp.in",
    rating: 4.7,
    description: "Corporate retail giant serving 90+ high-end grocery outlets in metropolitan areas. Guarantees stable floor prices and clear visual sorting benchmarks.",
  },
  {
    id: "mumbai_veggie_coop",
    name: "Mumbai Progressive Farmers & Retail Co-op",
    category: "retailer",
    location: "Thane, Maharashtra (115 km away)",
    distance: "115 km",
    cropsNeeded: ["Tomato", "Leafy Greens", "Cauliflower", "Brinjal"],
    contactPerson: "Meenakshi Joshi (Co-op Organizer)",
    phone: "+91 96190 22445",
    email: "mumbaiveggie@cooperative.org",
    rating: 4.5,
    description: "A collaborative logistics system distributing farm-fresh goods directly to over 150 apartment complexes in Mumbai, maximizing profit margins for participating farmers.",
  },
  {
    id: "mahindra_agri_exports",
    name: "Mahindra Agri-Exports Hub",
    category: "exporter",
    location: "Navi Mumbai Export Port Area",
    distance: "148 km",
    cropsNeeded: ["Grapes", "Pomegranate", "Tomato", "Mango"],
    contactPerson: "Vikram Rathore (Export Manager)",
    phone: "+91 97660 88990",
    email: "v.rathore@mahindraexports.com",
    rating: 4.8,
    description: "Leading shipping and compliance agency delivering premium Indian produce to retail chains across the UK and Gulf. Requires strict GlobalGAP residue-free certifications.",
  }
];

export const voicePostTemplates = [
  "arre Suresh bhai, standard grade hybrid tamatar tayyar ho gaya hai, lagbhag bees ton hai, Nashik market me buyer rate bahut kam de rahe hai, humein cold storage dhoondna padega ya direct corporate buyer chahiye jo theek rate de sake. please contact karo.",
  "bhaiya is saal organic tamatar ka crop bahut badhiya hua hai, humne chemical fertilizer bilkul nahi dala, size bhi bahut badhiya hai aur quality premium hai. 15 metric ton ka yield hai, Pune ya Mumbai ke supermarkets direct purchase ke liye deal kar sakte hain kya?",
  "Tamatar ka harvest shuru ho chuka hai, lagbhag pachis metric ton tamatar hai, hume transport aur high-grade packaging solutions chahiye jo direct APMC mandis tak safely pahunchaye bina nuksan ke. Koi expert transporter ho toh jaldi connect karein."
];
