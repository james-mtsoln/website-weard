"use client";

import { createPortal } from "react-dom";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { m, AnimatePresence, LazyMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useLocale, useMessages, useTranslations } from "next-intl";
import ROSTER_STATS from "./roster-stats.json";
import { ASIANCY_COPY, ASIANCY_LANGS } from "./asiancy-i18n.js";
import { PAGE_PATHS, isChineseLocale, localizedPath, siteLocale } from "./routes.js";
import { T, TranslationProvider, useText } from "../i18n/T.jsx";
import { PRIVACY_POLICY_LAST_UPDATED } from "../seo/content.js";
import { Instagram, Mail, ArrowRight, ArrowUp, Menu, X, Youtube, UploadCloud, ShieldCheck } from "lucide-react";
// Simple TikTok icon (outline) to match lucide style
const loadMotionFeatures = () => import("./motion-features.js").then((module) => module.default);

const TikTokIcon = ({ size = 16, className = "" }) =>
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 256 256"
  width={size}
  height={size}
  className={className}
  fill="currentColor"
>
    <path d="M220.1 82.1c-26.4 0-47.8-21.4-47.8-47.8V28h-30v124.4c0 15.8-12.9 28.7-28.7 28.7s-28.7-12.9-28.7-28.7 12.9-28.7 28.7-28.7c5.5 0 10.6 1.6 14.9 4.2V101c-4.8-0.7-9.7-1.1-14.9-1.1-31.8 0-57.7 25.8-57.7 57.7s25.8 57.7 57.7 57.7 57.7-25.8 57.7-57.7V102c12.6 9.3 27.7 14.8 44.4 14.8V82.1z" />
  </svg>;



/**
 * WEARD Management - Vite + React + Tailwind
 * Final consolidated version with:
 * - Title-case hero copy
 * - Disruptive "Who We Are" copy
 * - Global nav helper (window.weardNav)
 * - Roster "Submit profile" + About "Join the roster" -> Contact page
 * - Clickable social stat tiles + image header links to default profile
 * - Followers set for Sophia, animated count-up + totals
 * - Hover video playback on cards
 * - Brands intro update
 * - Contact forms -> mailto prefill
 */

const ScrollToTopButton = ({ elevated = false }) => {
  const tr = useText();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 420);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`scroll-top-btn fixed right-4 z-40 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/90 px-4 py-2 text-sm font-semibold text-neutral-800 shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-neutral-700 dark:bg-neutral-900/90 dark:text-neutral-100 dark:hover:bg-neutral-900 sm:right-6 ${
      elevated ? "bottom-28" : "bottom-6"}`
      }
      aria-label={tr("Scroll back to top")}
    >
      <ArrowUp size={16} aria-hidden="true" /><T text=" Back to top " />

    </button>);

};
// ======= CONFIG =======
const CONTACT_API_URL = "/api/contact";
const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "";
const EMAIL_HANDOFF = !FORMSPREE_ENDPOINT && process.env.NEXT_PUBLIC_CONTACT_MODE === "mailto";

// Accurate country flags
const FLAG_SRC = {
  "United Kingdom": "https://flagcdn.com/gb.svg",
  "Hong Kong": "https://flagcdn.com/hk.svg",
  Thailand: "https://flagcdn.com/th.svg"
};

// Accent utilities
const GRADIENT = "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600";
const TEXT_GRAD = "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent";
const INPUT_CLS =
"w-full px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";
const BTN_PRIMARY_CLS = `${GRADIENT} inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500`;
const TALENT_STATS_MAX_FILES = 3;
const TALENT_STATS_MAX_FILE_SIZE = 1024 * 1024;
const TALENT_STATS_ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const CONSENT_STORAGE_KEY = "weard-cookie-consent";
const HUBSPOT_SCRIPT_ID = "hs-script-loader";
const HUBSPOT_SCRIPT_SRC = "https://js-eu1.hs-scripts.com/147478125.js";
const APOLLO_SCRIPT_ID = "apollo-website-tracker";
const APOLLO_APP_ID = "69f0a9a653fc2700218bc76e";
const APOLLO_SCRIPT_SRC =
"https://assets.apollo.io/micro/website-tracker/tracker.iife.js";

const loadExternalScript = ({ id, src, onLoad }) => {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.type = "text/javascript";
  script.id = id;
  script.async = true;
  script.defer = true;
  script.referrerPolicy = "strict-origin-when-cross-origin";
  script.src = src;
  if (onLoad) script.onload = onLoad;
  document.body.appendChild(script);
};

const loadHubspotScript = () =>
loadExternalScript({ id: HUBSPOT_SCRIPT_ID, src: HUBSPOT_SCRIPT_SRC });

const loadApolloScript = () =>
loadExternalScript({
  id: APOLLO_SCRIPT_ID,
  src: `${APOLLO_SCRIPT_SRC}?nocache=${Math.random().toString(36).substring(7)}`,
  onLoad: () => {
    window.trackingFunctions?.onLoad?.({ appId: APOLLO_APP_ID });
  }
});

const SAFE_URL_PROTOCOLS = new Set(["https:", "mailto:"]);

const getSafeExternalUrl = (url) => {
  if (!url || typeof url !== "string") return undefined;
  try {
    const parsed = new URL(url, "https://weardmgmt.com");
    return SAFE_URL_PROTOCOLS.has(parsed.protocol) ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};

const shouldAvoidVideo = () => typeof window !== "undefined" && (
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData
);

const normalizeTextField = (value, maxLength = 1200) =>
String(value || "").
replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").
trim().
slice(0, maxLength);

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatFileSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const fileToBase64 = (file) =>
new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result || ""));
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

// Media placeholders (swap with real assets when ready)
const MEDIA = {
  creators: {
    Alissa: {
      hero: "/media/creators/Alissa/alissa-hero.jpg",
      poster: "/media/creators/Alissa/alissa-poster-v3.jpg",
      video: "/media/creators/Alissa/alissa-hover-v2.mp4"
    },
    Sophia: {
      hero: "/media/creators/sophia/sophia-hero-v3.jpg", // main profile image
      poster: "/media/creators/sophia/sophia-poster-v2.jpg", // still frame before hover
      video: "/media/creators/sophia/sophia-hover-v2.mp4" // hover video (sunset clip, Nov 2026)
    },
    Josefine: {
      hero: "/media/creators/josefine/josefine-photo-v4.jpg",
      poster: "/media/creators/josefine/josefine-photo-v4.jpg",
      video: "/media/creators/josefine/josefine-hover-v4.mp4" // black outfit clip, 1080p source, Dec 2026
    },

    OliveTreeFamily: {
      hero: "/media/creators/theolivetreefamily/olivetreefamily-hero.jpg",
      poster: "/media/creators/theolivetreefamily/olivetreefamily-poster.jpg",
      video: "/media/creators/theolivetreefamily/olivetreefamily-hover-v2.mp4"
    },
    VeryBritishKorean: {
      hero: "/media/creators/verybritishkorean/verybritishkorean-hero.jpg",
      poster: "/media/creators/verybritishkorean/verybritishkorean-poster-v2.jpg",
      video: "/media/creators/verybritishkorean/verybritishkorean-hover-v2.mp4"
    },
    VeryBritishProblems: {
      hero: "/media/creators/verybritishproblems/verybritishproblems-hero.jpg",
      poster: "/media/creators/verybritishproblems/verybritishproblems-poster-v2.jpg",
      video: "/media/creators/verybritishproblems/verybritishproblems-hover-v2.mp4"
    },
    Yen: {
      hero: "/media/creators/Yen/yen-poster.jpg",
      poster: "/media/creators/Yen/yen-poster-v2.jpg",
      video: "/media/creators/Yen/yen-hover-v2.mp4"
    },
    Hungry: {
      hero: "/media/creators/Hungry/jenna-poster -hero.jpg",
      poster: "/media/creators/Hungry/jenna-poster-v2.jpg",
      video: "/media/creators/Hungry/jenna-hover-v2.mp4"
    },
    Immi: {
      hero: "/media/creators/immi/immi-poster-v2.jpg",
      poster: "/media/creators/immi/immi-poster-v2.jpg",
      video: "/media/creators/immi/immi-hover-v2.mp4"
    },
    Sarah: {
      hero: "/media/creators/sarah/sarah-photo.jpg",
      poster: "/media/creators/sarah/sarah-photo.jpg",
      video: "/media/creators/sarah/sarah-hover.mp4"
    },
    Skeat: {
      hero: "/media/creators/skeat/skeat-photo.jpg",
      poster: "/media/creators/skeat/skeat-photo.jpg",
      video: "/media/creators/skeat/skeat-hover.mp4"
    },
    Joshua: {
      hero: "/media/creators/joshua/joshua-poster.jpg",
      poster: "/media/creators/joshua/joshua-poster.jpg",
      video: "/media/creators/joshua/joshua-hover.mp4"
    },
    JNO: {
      hero: "/media/creators/JNO/JNO-poster-hero.jpg",
      poster: "/media/creators/JNO/jno-poster-v2.jpg",
      video: "/media/creators/JNO/jno-hover-v2.mp4"
    }
  }
};

// ======= BRAND LOGOS =======
const BRAND_LOGOS = [
{ src: "/media/logos/amazon.png", alt: "Amazon" },
{ src: "/media/logos/beautyplus.png", alt: "BeautyPlus" },
{ src: "/media/logos/bella-barnett.png", alt: "Bella Barnett" },
{ src: "/media/logos/haruharu-wonder.svg", alt: "haruharu wonder" },
{ src: "/media/logos/heypolo.png", alt: "HeyPolo" },
{ src: "/media/logos/disney.png", alt: "Disney" },
{ src: "/media/logos/iamgia.svg", alt: "I.AM.GIA" },
{ src: "/media/logos/mediheal.png", alt: "Mediheal" },
{ src: "/media/logos/monzo.svg", alt: "Monzo" },
{ src: "/media/logos/mowi-scotland.svg", alt: "MOWI Scotland" },
{ src: "/media/logos/showpo.svg", alt: "Showpo" },
{ src: "/media/logos/skin-plus-me.svg", alt: "Skin+Me" },
{ src: "/media/logos/capcut.svg", alt: "CapCut" },
{ src: "/media/logos/the-ordinary.svg", alt: "The Ordinary" },
{ src: "/media/logos/the-week-junior.svg", alt: "The Week Junior" },
{ src: "/media/logos/tiger-mist.png", alt: "Tiger Mist" },
{ src: "/media/logos/time-phoria.png", alt: "Timephoria" },
{ src: "/media/logos/tresemme.png", alt: "TRESemmé" },
{ src: "/media/logos/edikted.png", alt: "Edikted" },
{ src: "/media/logos/wolf-head.png", alt: "Darc Sport" },
{ src: "/media/logos/first-table.svg", alt: "first table" },
{ src: "/media/logos/persil.png", alt: "Persil" },
{ src: "/media/logos/yepoda.png", alt: "Yepoda" },
{ src: "/media/logos/simify.png", alt: "simify" },
{ src: "/media/logos/ikea.png", alt: "IKEA" },
{ src: "/media/logos/autorader.png", alt: "Auto Trader" },
{ src: "/media/logos/byd.png", alt: "BYD" },
{ src: "/media/logos/fussy.png", alt: "Fussy" },
{ src: "/media/logos/hellofresh.png", alt: "HelloFresh" },
{ src: "/media/logos/heytea.png", alt: "HEYTEA" },
{ src: "/media/logos/kitchen-joy.png", alt: "Kitchen Joy" },
{ src: "/media/logos/nous.png", alt: "NOUS" },
{ src: "/media/logos/stena-line.png", alt: "Stena Line" },
{ src: "/media/logos/transpennine-express.png", alt: "TransPennine Express" },
{ src: "/media/logos/vinted.png", alt: "Vinted" },
{ src: "/media/logos/vita-coco.png", alt: "Vita Coco" },
{ src: "/media/logos/yfood.png", alt: "yfood" },
// Added from Monday signed/complete deals (Nov 2026). Nomad only has an icon, so its name sits beside it (label).
{ src: "/media/logos/surfshark.svg", alt: "Surfshark" },
{ src: "/media/logos/oral-b.svg", alt: "Oral-B" },
{ src: "/media/logos/klook.svg", alt: "Klook" },
{ src: "/media/logos/katkin.png", alt: "KatKin" },
{ src: "/media/logos/huckleberry.png", alt: "Huckleberry" },
{ src: "/media/logos/e45.png", alt: "E45" },
{ src: "/media/logos/universal-pictures.svg", alt: "Universal Pictures" },
{ src: "/media/logos/darry-ring.svg", alt: "Darry Ring" },
{ src: "/media/logos/burger-beyond.svg", alt: "Burger & Beyond" },
{ src: "/media/logos/lothian-buses.png", alt: "Lothian Buses" },
{ src: "/media/logos/safetywing.png", alt: "SafetyWing" },
{ src: "/media/logos/nomad.png", alt: "Nomad eSIM", label: "Nomad" },
{ src: "/media/logos/on-running.png", alt: "On" },
{ src: "/media/logos/wondershare.svg", alt: "Wondershare" },
{ src: "/media/logos/singha.png", alt: "Singha" },
{ src: "/media/logos/central.svg", alt: "Central Department Store" },
{ src: "/media/logos/12go.png", alt: "12Go" }];


const WEARE_WORDS = ["DIFFERENT", "DISRUPTIVE", "DYNAMIC", "DISTINCT", "DRIVEN", "DECISIVE", "DEFIANT"];
// Short 480px clips (10s each); cards only load a clip once it scrolls into view.
const HERO_VIDEOS = [
"/assets/videos/video-28.VBP.mp4",
"/assets/videos/video-17.mp4",
"/assets/videos/video-02.mp4",
"/assets/videos/video-11.mp4",
"/assets/videos/video-27.mp4",
"/assets/videos/video-24.mp4",
"/assets/videos/video-19.mp4",
"/assets/videos/video-29.VBP.mp4",
"/assets/videos/video-25.mp4",
"/assets/videos/video-14.mp4",
"/assets/videos/video-10.mp4",
"/assets/videos/video-26.mp4",
"/assets/videos/video-06.mp4",
"/assets/videos/video-09.mp4",
"/assets/videos/video-30.VBK.mp4",
"/assets/videos/video-31.alissa.mp4",
"/assets/videos/video-32.otf.mp4",
"/assets/videos/video-33.jenna.mp4",
"/assets/videos/video-34.jenna.mp4",
"/assets/videos/video-36.jenna.mp4",
"/assets/videos/video-37.jenna.mp4",
"/assets/videos/video-38.jenna.mp4",
"/assets/videos/video-39.sophia.mp4",
"/assets/videos/video-40.josefine.mp4",
"/assets/videos/video-41.olivetree.mp4",
"/assets/videos/video-42.olivetree.mp4",
"/assets/videos/video-43.olivetree.mp4",
"/assets/videos/video-44.jno.mp4"];

const HERO_LANES = [
{ seed: 0, speed: 54, pulse: 0.18 },
{ seed: 2, speed: 68, pulse: 0.22 },
{ seed: 4, speed: 46, pulse: 0.2 }];


const CREATOR_ALIASES = {
  "alissa-eady": ["justalissahere", "JustAlissaHere", "Alissa Eady"],
  "sophia-price": ["sophiapriceyyy", "XsophiapriceyX", "xsophiapriceyx", "Sophia Price"],
  "josefine-uddman": [
  "josefine.ku.ud",
  "Josefine uddman",
  "Josefine Kuanroethai Uddman",
  "Bakhamnoi"],

  "immi-faith": ["immifaith", "imogenfaith__", "Imogen Faith", "Imogen Faith Reid", "Immi"],
  "joshua-chima": ["itsjoshuachima", "Joshua Chima"],
  "sarah-trigg": ["sarahtrigg96", "Sarah Trigg", "Sarah | Cardiff Mum Life"],
  "skeatcardiff": ["skeatcardiff", "Sarah & Kieran Eats Cardiff", "SKEAT Cardiff"],
  "the-olive-tree-family": ["theolivetreefamily", "W Ken | Lynsay | Chung Family", "TheOliveTreeFamily"]
};

const STARTER_CREATORS = [
{
  name: "Alissa Eady",
  rosterName: "Alissa",
  rosterHandle: "justalissahere",
  category: "Lifestyle",
  instagram: "https://www.instagram.com/justalissahere/",
  tiktok: "https://www.tiktok.com/@justalissahere",
  email: "Alissa@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.Alissa.hero,
  photo: MEDIA.creators.Alissa.poster,
  video: MEDIA.creators.Alissa.video,
  tags: ["Lifestyle", "Cooking", "Fashion", "Beauty", "Model", "Food", "Travel"],
  bio: "Alissa Eady is a UK-based lifestyle and cooking creator who invites her audience into the moments that make everyday life feel considered, comforting and full of personality. From approachable recipes and relaxed kitchen content to beauty routines, fashion finds and candid slices of daily life, Alissa creates polished yet relatable storytelling that feels like a recommendation from a trusted friend. Her warm on-camera presence and modelling background give brands a versatile partner for food, home, lifestyle, beauty and fashion campaigns.",
  seoDescription: "Alissa Eady (@justalissahere), UK lifestyle and cooking creator represented by WEARD Management for food, home, beauty and fashion campaigns.",
  interests: ["Music", "Food", "Cooking", "Arts & crafts", "Nature", "Fashion", "Photography", "Figure skating", "Singing"],
  top_audience: ["United Kingdom", "United States", "Thailand"],
  audience_insights: {
    top_location: { name: "United Kingdom", pct: 36.39 },
    second_location: { name: "United States", pct: 22.1 },
    gender_split: { female: 47.2, male: 52.8 },
    top_city: "Bangkok",
    age_range: "25-34",
    top_countries: [
    { name: "United Kingdom", pct: 36.39 },
    { name: "United States", pct: 22.1 },
    { name: "Thailand", pct: 12.1 }],

    top_cities: [
    { name: "Bangkok", pct: 19.6 },
    { name: "London", pct: 10.9 }]

  },
  collaboration_groups: [
  { category: "Featured", brands: ["Timberland", "OMODA"] },
  { category: "Beauty", brands: ["Rare Beauty", "Carolina Herrera", "Giorgio Armani", "Flower Knows"] },
  { category: "Fashion", brands: ["Oh Polly", "House of CB", "WISKII Activewear", "NA-KD Apparel"] }],

  recent_campaigns: []
},
{
  name: "Sophia Price",
  rosterName: "Sophia",
  category: "Fashion",
  instagram: "https://www.instagram.com/xsophiapriceyx",
  tiktok: "https://www.tiktok.com/@sophiapriceyyy",
  youtube: "https://www.youtube.com/channel/UCKDFGIM9V-KRGxlISDODpPQ",
  email: "sophia@weardmgmt.com",
  location: "Thailand",
  profile_image: MEDIA.creators.Sophia.hero, // static profile image
  photo: MEDIA.creators.Sophia.poster, // still frame before hover
  tags: ["Fashion", "Beauty", "Travel"],
  video: MEDIA.creators.Sophia.video,
  bio: "Sophia is a Thai-British creator with a photographer’s instinct and a fashion-forward eye that resonates across global style audiences. She blends aspirational fashion, honest beauty content, and elevated lifestyle moments into a feed that feels premium and genuinely relatable. Her storytelling is polished, culturally fluent, and commercially strong for brands seeking elevated campaigns with authentic relevance.",
  top_audience: ["Thailand", "APAC"],
  audience_insights: {
    top_location: { name: "Thailand", pct: 60 },
    second_location: { name: "APAC", pct: 30 },
    gender_split: { female: 70, male: 30 },
    top_city: "Bangkok",
    age_range: "18-24"
  },
  recent_campaigns: [
  { brand: "Mediheal", platforms: "Instagram + TikTok", campaign_type: "Beauty launch", result: "High save-rate skincare reels", year: "2025" },
  { brand: "Tiger Mist", platforms: "Instagram", campaign_type: "Fashion styling", result: "Strong click-through from story sets", year: "2025" }]


},
{ name: "Josefine Uddman",
  rosterName: "Josefine",
  category: "Beauty",
  instagram: "https://www.instagram.com/josefine.ku.ud/",
  tiktok: "https://www.tiktok.com/@josefine.ku.ud",
  email: "josefine@weardmgmt.com",
  location: "Thailand",
  profile_image: MEDIA.creators.Josefine.hero, // static profile image
  photo: MEDIA.creators.Josefine.poster, // still frame before hover
  tags: ["Beauty", "Fashion"],
  video: MEDIA.creators.Josefine.video,
  bio: "Josefine is a Swedish-Thai creator based in Thailand whose content sits at the intersection of K-influenced beauty, soft lifestyle aesthetics, and skincare-first recommendations that drive genuine purchase decisions. Her voice feels editorial yet approachable, balancing premium visuals with practical credibility in a way that makes beauty and wellness partnerships feel naturally integrated.",
  top_audience: ["Thailand", "Sweden"],
  audience_insights: {
    top_location: { name: "Thailand", pct: 78 },
    second_location: { name: "Sweden", pct: 10 },
    gender_split: { female: 72, male: 28 },
    top_city: "Bangkok",
    age_range: "18-24"
  },
  recent_campaigns: [
  { brand: "TRESemmé", platforms: "TikTok + Instagram", campaign_type: "Haircare routine", result: "Consistent engagement across short-form", year: "2025" },
  { brand: "Timephoria", platforms: "Instagram", campaign_type: "Lifestyle integration", result: "Strong audience sentiment in comments", year: "2025" }]

},
{
  name: "The Olive Tree Family",
  category: "Family",
  instagram: "https://www.instagram.com/theolivetreefamily",
  tiktok: "https://www.tiktok.com/@theolivetreefamily",
  youtube: "https://www.youtube.com/@theolivetreefamily",
  email: "theolivetreefamily@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.OliveTreeFamily.hero,
  photo: MEDIA.creators.OliveTreeFamily.poster,
  video: MEDIA.creators.OliveTreeFamily.video,
  tags: ["Family", "Lifestyle", "Travel", "Food"],
  bio: "Ken, Lynsay and their two sons are a Scotland-based family who create warm, everyday storytelling content inspired by their Scottish life and the experiences of raising a young family. From countryside walks and coastal weekends to home cooking, school-run mornings and the meaningful moments in between, their content brings audiences along on their family adventures in an authentic and relatable way. Rooted in a strong sense of place and genuine connection, their recommendations are trusted, natural, and highly engaging to the community they have built around their family and lifestyle content.",
  top_audience: ["UK", "APAC"],
  audience_insights: {
    top_location: { name: "UK", pct: 80 },
    second_location: { name: "APAC", pct: 3.81 },
    gender_split: { female: 65, male: 35 },
    top_city: "Glasgow",
    age_range: "18-34"
  },
  recent_campaigns: [
  { brand: "Amazon", platforms: "Instagram + TikTok", campaign_type: "Family lifestyle", result: "Multi-format content with strong completion", year: "2025" },
  { brand: "Monzo", platforms: "Instagram", campaign_type: "Family finance storytelling", result: "High relevance with parent audience", year: "2024" }]

},
{
  name: "Very British Korean",
  rosterName: "Sumin",
  rosterHandle: "verybritishkorean",
  category: "Lifestyle",
  instagram: "https://www.instagram.com/verybritishkorean/?hl=en",
  tiktok: "https://www.tiktok.com/@verybritishkorean",
  location: "UK",
  profile_image: MEDIA.creators.VeryBritishKorean.hero,
  photo: MEDIA.creators.VeryBritishKorean.poster,
  video: MEDIA.creators.VeryBritishKorean.video,
  tags: ["Lifestyle", "Comedy", "Beauty", "Entertainment"],
  bio: "She moved to the UK and started noticing things that British people have completely stopped seeing. That observational gap, between how British culture looks from the outside and how it actually functions, is where her best content lives. Equal parts warm and deadpan, her videos about British friends, Korean food, and small cultural collisions have built a dedicated community across TikTok and Instagram. She is a strong fit for brands reaching multicultural UK audiences and growing interest in Korean culture, food, and beauty.",
  top_audience: ["UK", "APAC"],
  audience_insights: {
    top_location: { name: "UK", pct: 59 },
    second_location: { name: "APAC", pct: 5 },
    gender_split: { female: 60, male: 40 },
    top_city: "Manchester",
    age_range: "18-34"
  },
  recent_campaigns: [
  { brand: "Samsung", platforms: "TikTok + Instagram", campaign_type: "Tech-lifestyle crossover", result: "Strong retention on skit format", year: "2025" },
  { brand: "haruharu wonder", platforms: "Instagram", campaign_type: "K-beauty product integration", result: "High engagement from UK beauty audience", year: "2025" }]

},

{
  name: "Yen",
  category: "Lifestyle",
  instagram: "https://www.instagram.com/loch_yen",
  tiktok: "https://www.tiktok.com/@lochyen",
  email: "yen@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.Yen.hero,
  photo: MEDIA.creators.Yen.poster,
  video: MEDIA.creators.Yen.video,
  tags: ["Lifestyle", "Entertainment", "Gaming"],
  bio: "Yen is a Hong Kong-Scottish creator who's gone viral for her unmistakable Scottish accent, blending streaming, behind-the-scenes content from her life as an actress, lifestyle moments, and wholesome fun with her mum into a feed that's funny, family-friendly, and unmistakably hers.",
  top_audience: ["UK", "APAC"],
  audience_insights: {
    top_location: { name: "UK", pct: 58 },
    second_location: { name: "APAC", pct: 5 },
    gender_split: { female: 42, male: 58 },
    top_city: "Glasgow",
    age_range: "18-34"
  },
  recent_campaigns: [
  { brand: "haruharu wonder", platforms: "Instagram", campaign_type: "Featured partnership", result: "Strong engagement from UK beauty audience", year: "2025" }]

},

{
  name: "JNO PWNR",
  slug: "jno-pwnr",
  rosterName: "JNO",
  rosterHandle: "jno_pwnr",
  category: "Finance",
  instagram: "https://www.instagram.com/jno_pwnr/",
  tiktok: "https://www.tiktok.com/@jno_pwnr/",
  location: "UK",
  email: "JNO@weardmgmt.com",
  profile_image: MEDIA.creators.JNO.hero,
  photo: MEDIA.creators.JNO.poster,
  video: MEDIA.creators.JNO.video,
  tags: ["Finance", "Budgeting", "Lifestyle", "Travel"],
  bio: "JNO makes money make sense. Through sharp, entertaining budgeting challenges, how far £30 really stretches in London, where the value actually is, what's worth it and what isn't, he's built a young UK audience that trusts him on spending decisions. It's finance without the lecture: practical, funny and genuinely useful, with TikTok-led reach and strong engagement.",
  seoDescription: "JNO (@JNO_PWNR), UK finance and budgeting creator represented by WEARD Management. 105K+ engaged audience for fintech, banking, retail and value-brand campaigns.",
  top_audience: ["Singapore", "UK", "Indonesia"],
  audience_insights: {
    // TikTok audience, 28 days to 2 Sep 2026 (from the WEARD hub)
    top_location: { name: "UK & Singapore", pct: 73 },
    second_location: { name: "Indonesia", pct: 6 },
    gender_split: { female: 59, male: 40 },
    top_city: "London",
    age_range: "25-34",
    top_countries: [
    { name: "Singapore", pct: 41.2 },
    { name: "United Kingdom", pct: 31.7 },
    { name: "Indonesia", pct: 6 }]

  },
  recent_campaigns: [
  { brand: "Fintech & banking", category: "Featured partnership category", year: "2026" },
  { brand: "Budgeting & money apps", category: "Featured partnership category", year: "2026" },
  { brand: "Retail & value brands", category: "Featured partnership category", year: "2026" },
  { brand: "Value dining (food & drink)", category: "Featured partnership category", year: "2026" },
  { brand: "Budget travel", category: "Featured partnership category", year: "2026" }]

},
{
  name: "I'm Hungry In London",
  slug: "imhungryinlondon",
  rosterName: "Jenna",
  rosterHandle: "imhungryinlondon",
  category: "Food",
  instagram: "https://www.instagram.com/imhungryinlondon/",
  tiktok: "https://www.tiktok.com/@imhungryinlondon/",
  location: "UK",
  email: "jenna@weardmgmt.com",
  profile_image: MEDIA.creators.Hungry.hero,
  photo: MEDIA.creators.Hungry.poster,
  video: MEDIA.creators.Hungry.video,
  tags: ["Food", "Lifestyle", "Travel", "Pets", "Entertainment"],
  bio: "Jenna is London’s go-to guide for where to eat, what to do, and what’s worth discovering next. Through I’m Hungry In London, she curates the city’s best restaurants, new openings, hidden neighbourhood gems, and must-visit experiences into highly trusted recommendations that her audience actively saves, shares, and books. Her content naturally extends into travel, lifestyle, and destination discovery, giving brands access to a warm, high-intent London audience that looks to her for inspiration and genuinely values her recommendations.",
  seoDescription: "I'm Hungry In London (Jenna), London food, travel and lifestyle creator represented by WEARD Management. 35K+ engaged UK audience for hospitality, restaurant and destination campaigns.",
  top_audience: ["United Kingdom"],
  audience_insights: {
    top_location: { name: "UK", pct: 81.4 },
    gender_split: { female: 69, male: 31 },
    top_city: "London",
    age_range: "25-35",
    top_countries: [{ name: "United Kingdom", pct: 81.4 }]
  },
  recent_campaigns: [
  { brand: "Hospitality & restaurants", category: "Ideal partnership category", year: "2026" },
  { brand: "Food & drink brands", category: "Ideal partnership category", year: "2026" },
  { brand: "Tourism & destination marketing", category: "Ideal partnership category", year: "2026" },
  { brand: "Experiences & lifestyle retail", category: "Ideal partnership category", year: "2026" }]

},
{
  name: "Immi Faith",
  slug: "immi-faith",
  rosterName: "Immi",
  rosterHandle: "immifaith",
  category: "Entertainment",
  instagram: "https://www.instagram.com/imogenfaith__/",
  tiktok: "https://www.tiktok.com/@immifaith",
  email: "jade@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.Immi.hero,
  photo: MEDIA.creators.Immi.poster,
  video: MEDIA.creators.Immi.video,
  tags: ["Entertainment", "Acting", "Beauty", "Lifestyle"],
  bio: "Immi is a London-based actress and creator with 2.4 million followers and more than 41 million likes on TikTok. Best known as the lead in Hulu's Good American Family, she brings audiences behind the scenes of her acting life alongside mukbangs, soft ASMR, makeup and \"what's in my bag\" moments. Her content feels intimate and unpolished in the best way, giving brands a warm, highly engaged audience across entertainment, beauty, food and lifestyle.",
  seoDescription: "Immi Faith (@immifaith), London actress and creator with 2.4M TikTok followers, represented by WEARD Management for entertainment, beauty, food and lifestyle campaigns.",
  top_audience: ["UK"],
  recent_campaigns: [
  { brand: "Entertainment & streaming", category: "Ideal partnership category", year: "2026" },
  { brand: "Food & snacks", category: "Ideal partnership category", year: "2026" },
  { brand: "Beauty & makeup", category: "Ideal partnership category", year: "2026" },
  { brand: "Lifestyle & accessories", category: "Ideal partnership category", year: "2026" }]

},
{
  name: "Very British Problems",
  rosterName: "Rob",
  rosterHandle: "verybritishproblemsofficial",
  category: "Lifestyle",
  instagram: "https://www.instagram.com/verybritishproblemsofficial/?hl=en",
  tiktok: "https://www.tiktok.com/@verybritishproblems",
  youtube: "https://www.youtube.com/@verybritishproblems",
  email: "verybritishproblems@weardmgmt.com",
  facebook: "https://www.facebook.com/soverybritish/?locale=en_GB",
  location: "UK",
  profile_image: MEDIA.creators.VeryBritishProblems.hero,
  photo: MEDIA.creators.VeryBritishProblems.poster,
  video: MEDIA.creators.VeryBritishProblems.video,
  tags: ["Comedy", "Lifestyle", "Entertainment"],
  bio: "Rob turns the silent agony of British daily life into comedy that feels like a shared confession, from self-checkouts to passive-aggressive emails and the classic \"you too\" moment at restaurants. His tone is unmistakably local yet broadly relatable, making his content highly shareable and commercially effective. Brands that feel distinctly British, or want to, benefit from his trust-led storytelling and cultural precision.",
  top_audience: ["UK", "APAC"],
  audience_insights: {
    top_location: { name: "UK", pct: 67 },
    second_location: { name: "APAC", pct: 9 },
    gender_split: { female: 73, male: 27 },
    top_city: "Greater London",
    age_range: "18-34"
  },
  recent_campaigns: [
  { brand: "Fairy", platforms: "Facebook + Instagram", campaign_type: "Comedy native ad", result: "High share rate with UK households", year: "2025" },
  { brand: "Surfshark", platforms: "TikTok + Instagram", campaign_type: "Integrated sponsor skit", result: "Strong sponsor recall in comments", year: "2024" }]

},
{
  name: "Sarah & Kieran Eats Cardiff",
  slug: "skeatcardiff",
  rosterName: "Sarah & Kieran",
  rosterHandle: "skeatcardiff",
  category: "Family",
  instagram: "https://www.instagram.com/skeatcardiff/",
  tiktok: "https://www.tiktok.com/@sarahtrigg96",
  email: "skeats@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.Skeat.hero,
  photo: MEDIA.creators.Skeat.poster,
  video: MEDIA.creators.Skeat.video,
  tags: ["Family", "Food", "Lifestyle", "Pets"],
  bio: "Sarah and Kieran are the Cardiff couple behind Sarah & Kieran Eats Cardiff, sharing the best family-friendly places, days out, staycations and food spots across South Wales. New parents with their little one and a dachshund in tow, they show what a great day out really looks like for a young family, from Sunday roasts and brunch to pumpkin patches and Christmas light trails. Brands get a warm, trusted local audience of families and foodies who come to them for where to go next.",
  seoDescription: "Sarah & Kieran Eats Cardiff (@skeatcardiff), Cardiff family, food and lifestyle creators represented by WEARD Management for family days out, hospitality, food and pet campaigns across South Wales.",
  top_audience: ["United Kingdom"],
  audience_insights: {
    top_location: { name: "UK", pct: 97.6 },
    gender_split: { female: 70, male: 30 },
    top_city: "Cardiff",
    age_range: "25-44",
    top_countries: [{ name: "United Kingdom", pct: 97.6 }]
  },
  recent_campaigns: [
  { brand: "Family days out & attractions", category: "Ideal partnership category", year: "2026" },
  { brand: "Restaurants & hospitality", category: "Ideal partnership category", year: "2026" },
  { brand: "Baby & parenting brands", category: "Ideal partnership category", year: "2026" },
  { brand: "Pet brands & services", category: "Ideal partnership category", year: "2026" }]

},
{
  name: "Joshua Chima",
  slug: "joshua-chima",
  rosterName: "Joshua",
  rosterHandle: "itsjoshuachima",
  category: "Finance",
  instagram: "https://www.instagram.com/itsjoshuachima/",
  tiktok: "https://www.tiktok.com/@itsjoshuachima",
  email: "itsjoshuachima@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.Joshua.hero,
  photo: MEDIA.creators.Joshua.poster,
  video: MEDIA.creators.Joshua.video,
  tags: ["Finance", "Careers", "Lifestyle", "Travel"],
  bio: "Joshua's journey runs Bradford to Oxford to London. An Oxford law graduate, he makes funny, honest videos about money, careers and working life, from how he graduated with zero student debt to the realities of corporate life and tipping culture abroad. Featured by BBC Africa, The Times and Tatler, his Instagram reached 2.3M views in a single month, with an audience that is two-thirds UK and strongly London-based.",
  seoDescription: "Joshua Chima (@itsjoshuachima), Oxford-educated UK creator on money, careers and working life, represented by WEARD Management for finance, careers, education, travel and lifestyle campaigns.",
  top_audience: ["United Kingdom", "United States", "Nigeria"],
  audience_insights: {
    // Instagram audience, 8 Nov to 8 Dec 2026 (from the WEARD hub)
    top_location: { name: "UK", pct: 66.2 },
    second_location: { name: "United States", pct: 11.5 },
    gender_split: { female: 54, male: 46 },
    top_city: "London",
    age_range: "18-44",
    top_countries: [
    { name: "United Kingdom", pct: 66.2 },
    { name: "United States", pct: 11.5 },
    { name: "Nigeria", pct: 3.9 }]

  },
  recent_campaigns: [
  { brand: "Banking & money apps", category: "Ideal partnership category", year: "2026" },
  { brand: "Careers, graduate & education", category: "Ideal partnership category", year: "2026" },
  { brand: "Travel & eSIM", category: "Ideal partnership category", year: "2026" },
  { brand: "Tech & lifestyle", category: "Ideal partnership category", year: "2026" }]

},
{
  name: "Sarah Trigg",
  slug: "sarah-trigg",
  rosterName: "Sarah",
  rosterHandle: "sarahtrigg96",
  category: "Lifestyle",
  instagram: "https://www.instagram.com/skeatcardiff/",
  tiktok: "https://www.tiktok.com/@sarahtrigg96",
  email: "skeats@weardmgmt.com",
  location: "UK",
  profile_image: MEDIA.creators.Sarah.hero,
  photo: MEDIA.creators.Sarah.poster,
  video: MEDIA.creators.Sarah.video,
  tags: ["Lifestyle", "Family", "Food", "Pets"],
  bio: "Sarah is a Cardiff foodie and new mum sharing family life, days out and the best places to eat across South Wales, with 26K followers and more than 600K likes on TikTok. From toddler-friendly trips and cosy days at home with their dachshund to new restaurant openings and dessert spots, her content feels honest and relatable. That makes her a natural fit for family, food, hospitality, pet and lifestyle brands looking to reach young parents.",
  seoDescription: "Sarah Trigg (@sarahtrigg96), Cardiff mum, foodie and lifestyle creator represented by WEARD Management for family, food, hospitality and pet campaigns.",
  top_audience: ["United Kingdom"],
  recent_campaigns: [
  { brand: "Baby & parenting brands", category: "Ideal partnership category", year: "2026" },
  { brand: "Food & drink", category: "Ideal partnership category", year: "2026" },
  { brand: "Family days out & attractions", category: "Ideal partnership category", year: "2026" },
  { brand: "Pet brands & services", category: "Ideal partnership category", year: "2026" }]

}];


const CATEGORIES = [
{ key: "Beauty", label: "Beauty" },
{ key: "Entertainment", label: "Entertainment" },
{ key: "Family", label: "Family" },
{ key: "Fashion", label: "Fashion" },
{ key: "Finance", label: "Finance" },
{ key: "Food", label: "Food" },
{ key: "Lifestyle", label: "Lifestyle" },
{ key: "Pets", label: "Pets" },
{ key: "Sport", label: "Sport" },
{ key: "Travel", label: "Travel" },
{ key: "Other", label: "Other" }];


const FOLLOWER_RANGES = [
{ label: "All", min: 0, max: Infinity },
{ label: "10-50K", min: 10000, max: 50000 },
{ label: "50-100K", min: 50000, max: 100000 },
{ label: "100K-250K", min: 100000, max: 250000 },
{ label: "250K-500K", min: 250000, max: 500000 },
{ label: "500K-1M", min: 500000, max: 1000000 },
{ label: "1M+", min: 1000000, max: Infinity }];



const CREATOR_ARCHETYPE_FILTERS = [
"Beauty",
"Entertainment",
"Family",
"Fashion",
"Finance",
"Food",
"Lifestyle",
"Pets",
"Sport",
"Travel",
"Other"];


const REGION_FILTERS = ["All", "UK", "Asia"];

const SOCIAL_PLATFORM_FILTERS = ["All", "Instagram", "TikTok", "YouTube", "Facebook"];

const SOCIAL_FOLLOWER_FIELDS = [
"instagram_followers",
"tiktok_followers",
"youtube_subscribers",
"facebook_followers"];


const creatorMatchesArchetype = (creator, archetype) => {
  if (archetype === "All") return true;
  const target = archetype.toLowerCase();
  const categoryMatch = String(creator.category || "").toLowerCase() === target;
  const tags = Array.isArray(creator.tags) ? creator.tags : [];
  return categoryMatch || tags.some((tag) => String(tag).toLowerCase() === target);
};

const creatorMatchesRegion = (creator, selectedRegion) => {
  if (selectedRegion === "All") return true;
  const loc = creator.location?.toLowerCase() || "";
  if (selectedRegion === "UK") return loc.includes("uk") || loc.includes("united kingdom");
  if (selectedRegion === "Asia") {
    return (
      loc.includes("thailand") ||
      loc.includes("hong kong") ||
      loc.includes("china") ||
      loc.includes("asia"));

  }
  return true;
};

const creatorHasIndividualFollowingInRange = (creator, rangeLabel) => {
  if (rangeLabel === "All") return true;
  const activeRange = FOLLOWER_RANGES.find((range) => range.label === rangeLabel);
  if (!activeRange) return true;

  return SOCIAL_FOLLOWER_FIELDS.some((field) => {
    const count = cleanNum(creator[field]) ?? 0;
    return count >= activeRange.min && count < activeRange.max;
  });
};

const creatorMatchesSocialPlatform = (creator, platform) => {
  if (platform === "All") return true;
  if (platform === "Instagram") return Boolean(creator.instagram || cleanNum(creator.instagram_followers));
  if (platform === "TikTok") return Boolean(creator.tiktok || cleanNum(creator.tiktok_followers));
  if (platform === "YouTube") return Boolean(creator.youtube || cleanNum(creator.youtube_subscribers));
  if (platform === "Facebook") return Boolean(creator.facebook || cleanNum(creator.facebook_followers));
  return true;
};

// ======= UTIL =======
const cn = (...c) => c.filter(Boolean).join(" ");
const shuffleWithSeed = (items, seed = 0) => {
  const arr = [...items];
  let state = seed + 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    state = (state * 9301 + 49297) % 233280;
    const j = Math.floor(state / 233280 * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const cleanNum = (v) => {
  if (v == null || v === "") return null;
  const n = Number(String(v).replace(/[^0-9.]/g, ""));
  return isFinite(n) ? n : null;
};

const shortFormat = (n) => {
  if (n == null) return "-";
  if (n < 1_000) return String(n);
  if (n < 1_000_000) return `${(n / 1_000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
  return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
};
const slugify = (value = "") =>
value.
toLowerCase().
replace(/[^a-z0-9]+/g, "-").
replace(/^-+|-+$/g, "");
const creatorSlug = (creator = {}) => creator.slug || slugify(creator.name || "creator");

// Follower counts live in roster-stats.json, refreshed by scripts/refresh-followers.mjs.
STARTER_CREATORS.forEach((creator) => Object.assign(creator, ROSTER_STATS.creators[creatorSlug(creator)] || {}));

// Lightweight intersection observer for lazy loading
function useInView(options) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return () => {};
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      });
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
      // The observer can miss an element that is already on screen while the page fades in,
      // so check once shortly after mounting as well.
      const check = setTimeout(() => {
        const r = ref.current?.getBoundingClientRect();
        if (r && r.top < window.innerHeight + 200 && r.bottom > -200) setInView(true);
      }, 60);
      return () => {clearTimeout(check);observer.disconnect();};
    }
    return () => observer.disconnect();
  }, [options]);

  return [ref, inView];
}


function getUsernameFromUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    let path = (u.pathname || "").replace(/\/+$/, "");
    const parts = path.split("/").filter(Boolean);
    if (!parts.length) return null;

    // YouTube: @handle preferred; else first segment (channel/c/custom)
    if (/youtube\.com$/i.test(u.hostname)) {
      const first = parts[0];
      if (first.startsWith("@")) return first.slice(1).toLowerCase();
      return null;
    }

    // IG/TikTok (strip leading @)
    const first = parts[0].replace(/^@/, "");
    return first.toLowerCase();
  } catch {
    // fallback for plain strings that may not be valid URLs
    const m = String(url).match(
      /(?:instagram\.com|tiktok\.com|youtube\.com)\/(?:@)?([A-Za-z0-9_.-]+)/i
    );
    return m ? m[1].toLowerCase().replace(/^@/, "") : null;
  }
}

function CountTo({ to = 0, format = (x) => x.toLocaleString() }) {
  // Keep the meaningful value in the initial HTML. Motion must never hide data
  // from crawlers, reduced-motion users, or a quickly captured screenshot.
  const v = to;
  return <><T>{format(v)}</T></>;
}

function NotFound({ onNav }) {
  const t = useTranslations("common.notFound");
  return (
    <section className="flex min-h-[65vh] items-center justify-center px-4 py-16 text-center">
      <div className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.35em] text-indigo-600 dark:text-indigo-400">
          <T>{t("label")}</T>
        </p>
        <h1 className="mt-5 text-5xl font-black tracking-tight sm:text-7xl"><T>{t("title")}</T></h1>
        <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-neutral-600 dark:text-neutral-300">
          <T>{t("body")}</T>
        </p>
        <button
          type="button"
          onClick={() => onNav("home")}
          className={`${BTN_PRIMARY_CLS} mt-8 rounded-full px-6 py-3`}
        >
          <T>{t("action")}</T> <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>);

}

// ======= APP =======
// ======= SHORTLIST =======
// Brands tick creators on the roster or a profile, then send one enquiry listing all of them.
// Saved in this browser only (localStorage), so it survives page changes and reloads.
const SHORTLIST_KEY = "weard-shortlist";
const ShortlistContext = React.createContext({ slugs: [], has: () => false, toggle: () => {}, clear: () => {} });
const useShortlist = () => React.useContext(ShortlistContext);
const listNames = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

function ShortlistButton({ creator, className = "" }) {
  const tr = useText();
  const { has, toggle } = useShortlist();
  const on = has(creator);
  const name = creator.rosterName || creator.name;
  return (
    <button
      type="button"
      onClick={(e) => {e.preventDefault();e.stopPropagation();toggle(creator);}}
      aria-pressed={on}
      aria-label={on ? tr("Remove ${name} from your shortlist", { name }) : tr("Add ${name} to your shortlist", { name })}
      className={cn("shortlist-toggle", on && "is-on", className)}
    >
      <span aria-hidden="true"><T>{on ? "✓" : "+"}</T></span> <T>{on ? "Shortlisted" : "Shortlist"}</T>
    </button>);

}

function ShortlistBar({ creators, onEnquire }) {
  const tr = useText();
  const { slugs, toggle, clear } = useShortlist();
  const picked = slugs.map((slug) => creators.find((c) => creatorSlug(c) === slug)).filter(Boolean);
  if (!picked.length) return null;
  return (
    <div className="shortlist-bar" role="region" aria-label={tr("Your shortlist")}>
      <div className="shortlist-bar__inner">
        <div className="shortlist-bar__people">
          <span className="shortlist-bar__label"><T text="Your shortlist · " /><T>{picked.length}</T></span>
          <ul>
            <T>{picked.map((c) =>
              <li key={creatorSlug(c)}>
                <img src={c.photo || c.profile_image} alt="" />
                <span><T>{c.rosterName || c.name}</T></span>
                <button type="button" onClick={() => toggle(c)} aria-label={tr("Remove ${c.name}", { "c.name": c.name })}><X size={12} /></button>
              </li>
              )}</T>
          </ul>
        </div>
        <div className="shortlist-bar__actions">
          <button type="button" className="shortlist-bar__clear" onClick={clear}><T text="Clear" /></button>
          <button type="button" className={`shortlist-bar__go ${GRADIENT}`} onClick={() => onEnquire(picked.map((c) => c.name))}><T text=" Enquire about " /><T>{
              picked.length === 1 ? picked[0].rosterName || picked[0].name : `all ${picked.length}`}</T> <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>);

}

// Creators temporarily hidden from the roster page and home spotlight (profile URLs still work).
const HIDDEN_FROM_ROSTER = [];

export default function App({ initialRoute: serverRoute }) {
  const router = useRouter();
  const creators = STARTER_CREATORS;
  const route = serverRoute || { page: "home", creatorSlug: null, asiancyLang: "en", path: "/" };
  const [activePage, setActivePage] = useState(route.page);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState(() => creators.find((creator) => creatorSlug(creator) === route.creatorSlug) || null);
  const [enquiryCreator, setEnquiryCreator] = useState("");
  const [enquiryList, setEnquiryList] = useState([]);
  const [asiancyLang, setAsiancyLang] = useState(route.asiancyLang || "en");
  const [contactMode, setContactMode] = useState(route.contactMode || "default");
  const [shortlist, setShortlist] = useState([]);
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(SHORTLIST_KEY) || "[]");
      if (Array.isArray(saved)) setShortlist(saved.filter((slug) => typeof slug === "string").slice(0, 20));
    } catch {/* private mode */}
  }, []);
  useEffect(() => {
    try {window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));} catch {/* private mode */}
  }, [shortlist]);
  const shortlistValue = useMemo(() => ({
    slugs: shortlist,
    has: (creator) => shortlist.includes(creatorSlug(creator)),
    toggle: (creator) => {
      const slug = creatorSlug(creator);
      setShortlist((list) => list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
    },
    clear: () => setShortlist([])
  }), [shortlist]);
  const [cookieConsent, setCookieConsent] = useState(null);
  useEffect(() => {
    try {setCookieConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));} catch {/* private mode */}
  }, []);
  const navigate = (k, options = {}) => {
    const basePath = options.path || PAGE_PATHS[k] || "/";
    const targetLocale = k === "asiancy" ?
    options.lang || (isChineseLocale(route.locale) ? route.locale : "en") :
    siteLocale(route.locale);
    let path = localizedPath(basePath, targetLocale);
    if (k === "contact" && options.mode === "talent") path += "?mode=talent";
    setActivePage(k);
    if (k !== "profile") setSelectedCreator(null);
    if (k === "asiancy") setAsiancyLang(targetLocale);
    setMenuOpen(false);
    if (k === "contact") {
      setEnquiryCreator(options.creatorName || "");
      setEnquiryList(options.creatorNames || []);
      setContactMode(options.mode || "default");
    }
    if (options.replace) router.replace(path, { scroll: false });else
    router.push(path, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // expose simple global nav + openProfile
  useEffect(() => {
    window.weardNav = (k) => navigate(k);
    window.weardOpenProfile = (creator) => {
      if (!creator) return;
      const slug = creatorSlug(creator);
      setSelectedCreator(creator);
      navigate("profile", { path: `/creators/${slug}` });
    };
    return () => {
      delete window.weardNav;
      delete window.weardOpenProfile;
    };
  }, []);

  useEffect(() => {
    setActivePage(route.page);
    setSelectedCreator(creators.find((creator) => creatorSlug(creator) === route.creatorSlug) || null);
    setAsiancyLang(route.asiancyLang || "en");
    setContactMode(route.contactMode || "default");
    setMenuOpen(false);
    document.documentElement.lang = route.htmlLang || "en-GB";
  }, [route.page, route.creatorSlug, route.asiancyLang, route.htmlLang, route.path, route.contactMode]);

  useEffect(() => {
    if (cookieConsent !== "accepted") return;
    loadHubspotScript();
    loadApolloScript();
  }, [cookieConsent]);

  const handleCookieConsent = (value) => {
    setCookieConsent(value);
    try {window.localStorage.setItem(CONSENT_STORAGE_KEY, value);} catch {/* Consent still applies for this visit. */}
  };


  return (
    <TranslationProvider>
    <LazyMotion features={loadMotionFeatures} strict>
    <ShortlistContext.Provider value={shortlistValue}>
    <div id="root" className={cn("min-h-screen bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 transition-colors", shortlist.length > 0 && activePage !== "contact" && "has-shortlist")}>
      <a className="skip-link" href="#main-content"><T text=" Skip to content " />

          </a>
      <Header route={route} onNav={navigate} active={activePage} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main id="main-content" tabIndex={-1}>
        <AnimatePresence mode="wait">
          <T>{activePage === "home" &&
                <m.section key="home" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <Home onExploreRoster={() => navigate("roster")} onWorkWithUs={() => navigate("contact")} onNav={navigate} />
            </m.section>}</T>

          <T>{activePage === "about" &&
                <m.section key="about" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <About onNav={navigate} />
            </m.section>}</T>

          <T>{activePage === "roster" &&
                <m.section key="roster" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <Roster creators={creators.filter((c) => !HIDDEN_FROM_ROSTER.includes(creatorSlug(c)))} onNav={navigate} initialSearch={route.searchQuery || ""} />
            </m.section>}</T>

          <T>{activePage === "contact" &&
                <m.section key="contact" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <Contact
                    key={`${contactMode}-${enquiryCreator}-${enquiryList.join("|")}`}
                    creatorName={enquiryList.length ? listNames(enquiryList) : enquiryCreator}
                    creatorNames={enquiryList}
                    initialMode={contactMode}
                  />
            </m.section>}</T>

          <T>{activePage === "asiancy" &&
                <m.section key="asiancy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Asiancy onNav={navigate} lang={asiancyLang} onLang={(code) => navigate("asiancy", { lang: code })} />
            </m.section>}</T>

          <T>{activePage === "privacy" &&
                <m.section
                  key="privacy" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                >
    <PrivacyPolicy />
  </m.section>}</T>

          <T>{activePage === "terms" &&
                <m.section key="terms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Terms />
            </m.section>}</T>

          <T>{activePage === "profile" &&
                <m.section
                  key="profile"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
    <CreatorProfile
                    creator={selectedCreator}
                    onBack={() => navigate("roster")}
                    onEnquire={(creatorName) => navigate("contact", { creatorName })}
                    onJoin={() => navigate("contact", { mode: "talent" })}
                  />
  </m.section>}</T>

          <T>{activePage === "not-found" &&
                <m.section key="not-found" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <NotFound onNav={navigate} />
            </m.section>}</T>

        </AnimatePresence>
      </main>
      <T>{activePage !== "contact" &&
            <ShortlistBar creators={creators} onEnquire={(creatorNames) => navigate("contact", { creatorNames })} />}</T>

      <T>{(!shortlist.length || activePage === "contact") && <StickyMobileCta onNav={navigate} />}</T>
            <ScrollToTopButton elevated={cookieConsent == null} />

      <T>{cookieConsent == null &&
            <div className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/95 px-4 py-4 shadow-lg backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 text-sm text-neutral-700 dark:text-neutral-200 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="font-semibold text-neutral-900 dark:text-neutral-100"><T text="Cookies & analytics" /></p>
              <p><T text=" We use cookies to understand site traffic and improve your experience. You can accept or decline analytics cookies. Review our" /><T>{

                      " "}</T>
                <SiteLink
                      to="privacy"
                      onNav={navigate}
                      className="font-semibold text-indigo-600 underline underline-offset-4 dark:text-indigo-300"
                    ><T text=" Privacy Policy " />

                    </SiteLink><T text=" . " />

                  </p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <button
                    type="button"
                    onClick={() => handleCookieConsent("declined")}
                    className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-neutral-500"
                  ><T text=" Decline " />

                  </button>
              <button
                    type="button"
                    onClick={() => handleCookieConsent("accepted")}
                    className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                  ><T text=" Accept " />

                  </button>
            </div>
          </div>
        </div>}</T>

      <Footer onNav={navigate} />
    </div>
    </ShortlistContext.Provider>
    </LazyMotion>
    </TranslationProvider>);

}

function LocaleSwitcher({ route, mobile = false }) {
  const tr = useText();
  if (!route || route.page === "not-found" || route.page === "asiancy") return null;
  const locales = [
  { code: "en", label: "EN", language: "English" },
  { code: "zh-hans", label: "简", language: "简体中文" },
  { code: "zh-hant", label: "繁", language: "繁體中文" }];

  return (
    <nav className={mobile ? "mt-6 flex items-center gap-2 border-t border-white/15 pt-5" : "hidden lg:flex items-center gap-1"} aria-label={tr("Language")}>
      <T>{locales.map((item) =>
        <a
          key={item.code}
          href={localizedPath(route.path === "/card" ? "/" : route.basePath || "/", item.code)}
          hrefLang={item.code === "en" ? "en-GB" : item.code === "zh-hans" ? "zh-Hans" : "zh-Hant"}
          lang={item.code === "en" ? "en-GB" : item.code === "zh-hans" ? "zh-Hans" : "zh-Hant"}
          aria-label={item.language}
          aria-current={route.locale === item.code ? "page" : undefined}
          className={mobile ?
          `rounded-full border px-3 py-2 text-xs font-semibold ${route.locale === item.code ? "border-white bg-white text-neutral-900" : "border-white/20 text-white"}` :
          `rounded-full px-2 py-1 text-[11px] font-semibold transition ${route.locale === item.code ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-900/5 hover:text-neutral-900"}`}
        >
          <T>{item.label}</T>
        </a>
        )}</T>
    </nav>);

}

function Header({ route, onNav, active, menuOpen, setMenuOpen }) {
  const t = useTranslations("common.navigation");
  const [isScrolled, setIsScrolled] = useState(false);
  const nav = [
  { k: "home", label: t("home") },
  { k: "about", label: t("about") },
  { k: "roster", label: t("roster") },
  { k: "asiancy", label: t("asiancy"), isNew: true },
  { k: "contact", label: t("contact") }];


  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return undefined;
    }

    const drawer = document.getElementById("mobile-nav");
    const previousFocus = document.activeElement;
    const focusable = () => [...drawer.querySelectorAll('a[href], button:not([disabled])')];
    focusable()[0]?.focus();
    const appRoot = document.getElementById("root");
    if (appRoot) appRoot.inert = true;
    const handleKeyDown = (event) => {
      if (event.key === "Tab") {
        const elements = focusable();
        const first = elements[0],last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {event.preventDefault();last?.focus();} else
        if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus();}
      }
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
      if (appRoot) appRoot.inert = false;
      previousFocus?.focus();
    };
  }, [menuOpen, setMenuOpen]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b text-neutral-800 backdrop-blur transition-all duration-300",
        isScrolled ?
        "border-neutral-200/80 bg-white/92 shadow-[0_10px_40px_rgba(15,23,42,0.12)]" :
        "border-black/10 bg-white/88"
      )}
    >
      <div className={cn("max-w-7xl mx-auto px-4 flex items-center justify-between transition-all duration-300", isScrolled ? "py-2.5" : "py-3.5")}>
        <div className="flex items-center gap-3">
          <span className={cn("font-black tracking-widest text-xl sm:text-2xl", TEXT_GRAD)}><T text="WEARD" /></span>
          <span className="text-xs sm:text-sm uppercase tracking-[0.25em] text-neutral-600"><T text="Management" /></span>
        </div>
        <nav className="hidden md:flex items-center gap-4 xl:gap-6" aria-label="Primary">
          <T>{nav.map((n) =>
            <SiteLink
              key={n.k}
              to={n.k}
              onNav={onNav}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                active === n.k ?
                "bg-neutral-900 font-bold text-white shadow-[0_8px_20px_rgba(15,23,42,0.22)]" :
                "text-neutral-500 hover:bg-neutral-900/5 hover:text-neutral-800"
              )}
              aria-current={active === n.k ? "page" : undefined}
            >
              <span className="relative inline-flex items-center">
                <T>{n.isNew && <span className="nav-new-badge" aria-label={t("new")}><T>{t("new")}</T></span>}</T>
                <T>{n.label}</T>
                <T>{active === n.k && <span className="ml-2 h-1.5 w-1.5 rounded-full bg-lime-300" aria-hidden="true" />}</T>
              </span>
            </SiteLink>
            )}</T>
          <LocaleSwitcher route={route} />
          <SiteLink
            to="contact"
            onNav={onNav}
            className={cn(
              `inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white ${GRADIENT}`,
              active === "contact" && "ring-2 ring-neutral-900 ring-offset-2"
            )}
            aria-current={active === "contact" ? "page" : undefined}
          >
            <T>{t("startCampaign")}</T> <ArrowRight size={14} />
          </SiteLink>
        </nav>
        <div className="md:hidden flex items-center gap-2">
          <SiteLink
            to="contact"
            onNav={onNav}
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-2 text-xs font-semibold",
              active === "contact" ?
              "border-neutral-900 bg-neutral-900 text-white" :
              "border-neutral-300 text-neutral-700"
            )}
            aria-current={active === "contact" ? "page" : undefined}
          >
            <T>{t("contact")}</T>
          </SiteLink>
          <button
            aria-label={t("openMenu")}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen(true)}
            className="p-2 rounded-full border border-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>
      <T>{typeof document !== "undefined" && createPortal(<AnimatePresence>
        <T>{menuOpen &&
            <m.div
              key="drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className="fixed inset-y-0 right-0 z-50 w-[86%] max-w-sm bg-neutral-900 text-white border-l border-black/20 p-6"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              id="mobile-nav"
            >
            <div className="flex items-center justify-between">
              <div className="font-black tracking-widest text-white"><T text="WEARD" /></div>
              <button
                  aria-label={t("closeMenu")}
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-full border border-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                <X size={18} />
              </button>
            </div>
            <div className="mt-6 grid gap-3">
              <T>{nav.map((n) =>
                  <SiteLink
                    key={n.k}
                    to={n.k}
                    onNav={onNav}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-indigo-500",
                      active === n.k ?
                      "bg-white text-neutral-900 font-semibold border-white" :
                      "bg-neutral-800 text-neutral-200 border-white/15 hover:bg-neutral-800/80"
                    )}
                    aria-current={active === n.k ? "page" : undefined}
                  >
                  <span className="flex items-center justify-between gap-3">
                    <T>{n.label}</T>
                    <T>{n.isNew && <span className="rounded-full bg-lime-300 px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em] text-neutral-950"><T>{t("new")}</T></span>}</T>
                  </span>
                </SiteLink>
                  )}</T>
              <SiteLink
                  to="contact"
                  onNav={onNav}
                  className={`mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white ${GRADIENT}`}
                >
                <T>{t("startCampaign")}</T> <ArrowRight size={14} />
              </SiteLink>
            </div>
            <LocaleSwitcher route={route} mobile />
          </m.div>}</T>

      </AnimatePresence>, document.body)}</T>
    </header>);

}
function CreatorProfile({ creator, onBack, onEnquire, onJoin }) {
  const locale = useLocale();
  const tr = useText();
  // If no creator selected
  if (!creator) {
    return (
      <section className="max-w-5xl mx-auto px-4 pt-10 pb-20">
        <button onClick={onBack} className="text-sm underline"><T text="← Back to roster" /></button>
        <h2 className="mt-6 text-2xl font-bold"><T text="Profile not found" /></h2>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400"><T text=" Please return to the roster and open a creator again. " />

        </p>
      </section>);

  }

  const {
    name,
    tags = [],
    photo,
    video,
    instagram,
    tiktok,
    youtube, // NEW
    email,
    location,
    bio,
    instagram_followers,
    tiktok_followers,
    youtube_subscribers, // NEW
    top_audience = [],
    recent_campaigns = [],
    audience_insights,
    performance_insights = [],
    interests = [],
    collaboration_groups = []
  } = creator;

  const [mediaRef, mediaInView] = useInView({ rootMargin: "200px" });
  const mediaVideoRef = useRef(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  useEffect(() => {
    if (mediaInView && video && !shouldAvoidVideo()) setShouldLoadVideo(true);
  }, [mediaInView, video]);
  useEffect(() => {
    if (!shouldLoadVideo || !mediaInView || !video || videoUnavailable || shouldAvoidVideo()) return;
    if (isVideoPaused) mediaVideoRef.current?.pause();
    else mediaVideoRef.current?.play().catch(() => {});
  }, [shouldLoadVideo, mediaInView, video, videoUnavailable, isVideoPaused]);
  const toggleProfileVideo = () => {
    const element = mediaVideoRef.current;
    if (!element) return;
    if (element.paused) {
      element.play().catch(() => {});
      setIsVideoPaused(false);
    } else {
      element.pause();
      setIsVideoPaused(true);
    }
  };

  const ig = cleanNum(instagram_followers) ?? 0;
  const tt = cleanNum(tiktok_followers) ?? 0;
  const yt = cleanNum(youtube_subscribers) ?? 0; // NEW
  const total = ig + tt + yt; // NEW
  const collabName =
  name === "Very British Problems" ?
  "Rob" :
  name === "Very British Korean" ?
  "Sumin" :
  name === "The Olive Tree Family" ?
  "The Olives" :
  name === "I'm Hungry In London" ?
  "Jenna" :
  name === "JNO PWNR" ?
  "JNO" :
  name === "Sarah & Kieran Eats Cardiff" ?
  "Sarah & Kieran" :
  name.split(" ")[0];
  const whyBrandsCollabCopy = {
    "Sophia Pricey": [
    "A sunny, half-British half-Thai voice that celebrates the joy of growing up between two worlds, giving brands a heartfelt place in stories of heritage, family and belonging.",
    "Sunshine-soaked, beachy aesthetic that audiences genuinely look forward to scrolling, naturally placing brands inside aspirational summer moments and happy holiday memories.",
    "A warm, family-anchored creator whose grandma and loved ones appear in her content, letting brands sit alongside the small, real, intergenerational moments that make life feel lovely."],

    Josefine: [
    "A bright, feel-good Thai voice that turns everyday self-care into something joyful, naturally placing brands as the little upgrade that makes a busy day feel a bit more beautiful.",
    "A trusted beauty and lifestyle storyteller whose audience genuinely looks to her for recommendations, giving brands a kind, friend-to-friend introduction rather than an ad.",
    "A bridge for global and Thai brands wanting authentic SEA relevance, helping them show up in the Thai market with warmth, confidence and cultural fluency."],

    Rob: [
    "A daily dose of gentle, knowing humour that brings people together over the small joys and quirks of British life, making brands part of a shared smile rather than an interruption.",
    "A truly all-ages, all-audiences voice, loved by grandparents, parents and Gen Z alike, giving brands a warm and welcoming home where everyone feels in on the joke.",
    "Celebrates the everyday in a way that feels comforting and familiar, helping brands tap into nostalgia, belonging and the simple pleasures of being British."],

    Sumin: [
    "A joyful celebration of UK and Korean culture coming together, helping brands tell stories of curiosity, openness and the beauty of cross-cultural connection.",
    "A warm, encouraging community built on genuine kindness and shared discovery, where brand moments feel like recommendations from a trusted friend.",
    "Champions representation and cultural pride in a way that uplifts audiences on both sides of the world, giving brands a meaningful, feel-good role in the K-wave story."],

    Jenna: [
    "London food authority, a trusted local voice with genuine influence over where her audience eats, drinks and visits.",
    "High-intent, decision-ready audience, 81% UK and London-concentrated, ideal for driving real footfall and bookings, not just views.",
    "Premium visual storytelling with a consistent, appetising brand tone that makes venues and products look their best.",
    "Valuable 25 to 35 demographic, female-led (69%), strong fit for hospitality, food & drink, travel and lifestyle launches."],

    Immi: [
    "Massive TikTok reach, 2.4M followers and 41M+ likes, with the scale to put a brand in front of millions in a single post.",
    "Screen credibility as the lead in Hulu's Good American Family, a rare mix of screen actress and creator in one partner.",
    "Intimate, low-key formats (mukbangs, ASMR, get-ready-with-me, what's in my bag) that make product moments feel personal rather than scripted.",
    "Strong fit for film, TV and streaming launches, beauty, makeup, food and lifestyle brands."],

    "Sarah & Kieran": [
    "A real young family on camera, new parents with their little one and a dachshund, so family, baby and pet brands fit naturally.",
    "Highly local audience, 97.6% UK with Cardiff, Newport and Bridgend as the top cities, ideal for driving real visits across South Wales.",
    "Prime family-spending demographic, 65% aged 25 to 44 and 70% women, with reels that have passed a million views.",
    "Strong fit for attractions, restaurants and hospitality, baby and parenting, pet and lifestyle brands."],

    Sarah: [
    "Relatable Cardiff mum and foodie voice, 26K TikTok followers and 600K+ likes, with 78% of her viewers women.",
    "Everyday family life with a toddler and a dachshund, making parenting, baby and pet products feel genuine on screen.",
    "Food and dessert content with proven reach, her Urban Chocolatier video passed 750K views.",
    "Ideal for baby and parenting, food and drink, family attractions, pet and lifestyle brands."],

    Joshua: [
    "A credible, relatable money and careers voice, an Oxford law graduate from Bradford who explains student debt, salaries and working life without the lecture.",
    "Proven reach, 2.3M Instagram views in a single month and 2.2M+ likes on TikTok, with press features from BBC Africa, The Times and Tatler.",
    "Young-professional audience, two-thirds UK with London the top city, 71% aged 18 to 44 and a near-even gender split.",
    "Strong fit for banking and money apps, graduate employers and education, travel and eSIM, tech and lifestyle brands."],

    JNO: [
    "Trusted money voice - real credibility on value and spending, the hardest kind of influence to fake.",
    "Fast-growing reach, 105K+ combined following across Instagram and TikTok, with more than half his TikTok audience aged 25 to 34.",
    "Purchase-decision framing, his \"is it worth it?\" format naturally showcases value, making him a strong fit for pricing-led and challenger brands.",
    "UK and Southeast Asian audience (UK and Singapore make up 73% of TikTok viewers), ideal for fintech, banking, budgeting apps, retail, travel and value-driven food and drink."]

  };
  const whyBrandsCollabTitle = collabName === "The Olives" ? "The Olives" : collabName;
  const primaryCollabCta = `Collab with ${collabName}`;
  const whyBrandsCollabItems = whyBrandsCollabCopy[collabName] || [
  `Strong ${audience_insights?.top_location?.name || top_audience[0] || "global"} audience relevance`,
  "Premium visual storytelling and consistent brand tone",
  "Conversion-friendly content across fashion, beauty, and lifestyle",
  "Internationally accessible communication style"];



  return (
    <section className="max-w-7xl mx-auto px-4 pt-10 pb-20">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm underline underline-offset-4 hover:opacity-80"
      ><T text=" ← Back to Roster " />

      </button>

      <div className="mt-8 grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-10 lg:gap-14 items-start">
        {/* Media */}
        <div className="flex flex-col gap-4">
          <div
            ref={mediaRef}
            className="relative overflow-hidden rounded-[2rem] bg-neutral-100/80 dark:bg-neutral-900/90 shadow-[0_30px_80px_-40px_rgba(17,24,39,0.55)]"
          >
            <div className="relative aspect-[4/5] sm:aspect-[3/4]">
              <Image
                src={photo || creator.profile_image}
                alt={`${name} - WEARD Management creator`}
                fill
                quality={80}
                className="absolute inset-0 h-full w-full object-cover scale-[1.01] transition-transform duration-[1200ms] group-hover:scale-[1.04]"
                loading="lazy"
                decoding="async"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <T>{video &&
                <video
                  ref={mediaVideoRef}
                  src={shouldLoadVideo ? video : undefined}
                  poster={photo || creator.profile_image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="none"
                  className="absolute inset-0 h-full w-full object-cover opacity-100 transition duration-700 ease-out hover:scale-[1.03]"
                  onError={() => setVideoUnavailable(true)}
                />}</T>
              <T>{video && shouldLoadVideo && !videoUnavailable &&
                <button
                  type="button"
                  onClick={toggleProfileVideo}
                  className="absolute right-4 top-4 z-10 rounded-full bg-black/65 px-3 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-white"
                  aria-label={isVideoPaused ? tr("Play video") : tr("Pause video")}
                ><T>{isVideoPaused ? tr("Play") : tr("Pause")}</T></button>}</T>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
              {/* phones: name sits on the photo so it's visible without scrolling */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white lg:hidden" aria-hidden="true">
                <p className="text-4xl font-semibold leading-none tracking-tight drop-shadow-md"><T>{name}</T></p>
                <T>{location && <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/80"><T>{location}</T></p>}</T>
              </div>
            </div>
          </div>

          <div className="profile-stats">
            <T>{tt > 0 &&
              <div className="stat-card rounded-2xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
                <div className="text-3xl sm:text-4xl font-extrabold">
                  <CountTo to={tt} format={shortFormat} />
                </div>
                <div className="mt-2 text-sm sm:text-base font-semibold text-neutral-600 dark:text-neutral-300"><T text="TikTok Followers" /></div>
              </div>}</T>


            <T>{ig > 0 &&
              <div className="stat-card rounded-2xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
                <div className="text-3xl sm:text-4xl font-extrabold">
                  <CountTo to={ig} format={shortFormat} />
                </div>
                <div className="mt-2 text-sm sm:text-base font-semibold text-neutral-600 dark:text-neutral-300"><T text="Instagram Followers" /></div>
              </div>}</T>


            <T>{yt > 0 &&
              <div className="stat-card rounded-2xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
                <div className="text-3xl sm:text-4xl font-extrabold">
                  <CountTo to={yt} format={shortFormat} />
                </div>
                <div className="mt-2 text-sm sm:text-base font-semibold text-neutral-600 dark:text-neutral-300"><T text="YouTube Subscribers" /></div>
              </div>}</T>

          </div>
        </div>

        {/* Meta */}
        <div>
          {/* Tags + socials */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <T>{tags.slice(0, 3).map((t) =>
              <span
                key={t}
                className="text-[11px] uppercase tracking-[0.24em] text-neutral-500"
              >
                <T>{t}</T>
              </span>
              )}</T>
            <div className="flex items-center gap-2 ml-auto">
              <T>{tiktok &&
                <a
                  className="h-9 w-9 rounded-full bg-neutral-100 dark:bg-neutral-800 grid place-items-center"
                  href={getSafeExternalUrl(tiktok)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open TikTok"
                  title="TikTok"
                >
                  <TikTokIcon />
                </a>}</T>

              <T>{instagram &&
                <a
                  className="h-9 w-9 rounded-full bg-neutral-100 dark:bg-neutral-800 grid place-items-center"
                  href={getSafeExternalUrl(instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Instagram"
                  title="Instagram"
                >
                  <Instagram size={16} />
                </a>}</T>

      <T>{youtube &&
                <a
                  className="h-9 w-9 rounded-full bg-neutral-100 dark:bg-neutral-800 grid place-items-center"
                  href={getSafeExternalUrl(youtube)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open YouTube"
                  title="YouTube"
                >
    <Youtube size={16} />
  </a>}</T>

              <T>{email &&
                <a
                  className="h-9 px-3 rounded-full bg-neutral-100 dark:bg-neutral-800 grid place-items-center text-xs"
                  href={`mailto:${email}`}
                  aria-label="Email"
                  title="Email"
                >
                  <Mail size={14} className="mr-1 inline" /><T text=" Email " />
                </a>}</T>

            </div>
          </div>

          <h1 className="mt-5 text-5xl sm:text-6xl font-semibold leading-[0.98] tracking-tight">
            <T>{name}</T>
          </h1>

          <T>{location && <div className="mt-3 text-sm tracking-[0.14em] uppercase text-neutral-500"><T>{location}</T></div>}</T>

          {/* CTA */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              className={BTN_PRIMARY_CLS}
              onClick={() => onEnquire?.(collabName)}
            >
              <T>{primaryCollabCta}</T> <ArrowRight size={16} />
            </button>
            <ShortlistButton creator={creator} className="shortlist-toggle--large" />
            <T>{email &&
              <a
                href={`mailto:${email}`}
                className="text-sm sm:text-base font-medium text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white underline underline-offset-4"
              >
                <T>{email}</T>
              </a>}</T>

          </div>

          <div className="mt-4 text-neutral-700 dark:text-neutral-300 space-y-4">
            <p><T>{bio}</T></p>
          </div>

          <T>{interests.length > 0 &&
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-500"><T text="Interests & Expertise" /></p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${name}'s interests and expertise`}>
                <T>{interests.map((interest) =>
                  <li key={interest} className="rounded-full border border-neutral-200 bg-white/60 px-3 py-1.5 text-sm dark:border-neutral-800 dark:bg-white/[0.03]">
                    <T>{interest}</T>
                  </li>
                  )}</T>
              </ul>
            </div>}</T>


          <T>{performance_insights.length > 0 &&
            <div className="mt-9">
              <div className="text-[11px] uppercase tracking-[0.32em] text-neutral-500"><T text="Recent Performance" /></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <T>{performance_insights.map((report) =>
                  <div key={`${report.platform}-${report.period}`} className="rounded-2xl border border-black/5 bg-white/60 p-5 shadow-[0_8px_28px_-20px_rgba(0,0,0,0.6)] dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-base font-semibold"><T>{report.platform}</T></p>
                      <p className="text-xs text-neutral-500"><T>{report.period}</T></p>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                      <T>{report.metrics.map((metric) =>
                        <div key={metric.label}>
                          <dd className="text-xl font-semibold tracking-tight"><T>{metric.value}</T></dd>
                          <dt className="text-[11px] leading-tight text-neutral-500"><T>{metric.label}</T></dt>
                        </div>
                        )}</T>
                    </dl>
                  </div>
                  )}</T>
              </div>
            </div>}</T>


          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <T>{!audience_insights?.top_location ?
              <div className="px-1">
                <div className="text-[11px] uppercase tracking-[0.32em] text-neutral-500"><T text="Audience Insights" /></div>
                <div className="mt-4 rounded-2xl border border-black/5 bg-white/60 px-5 py-5 shadow-[0_8px_28px_-20px_rgba(0,0,0,0.6)] dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="text-base font-medium"><T text="Full audience breakdown available on request." /></p>
                  <p className="mt-2 text-sm text-neutral-500"><T text="Ask us for " /><T>{collabName}</T><T text="'s latest demographics, top markets and campaign results." /></p>
                </div>
              </div> :

              <div className="px-1">
              <div className="text-[11px] uppercase tracking-[0.32em] text-neutral-500"><T text="Audience Insights" /></div>
              <div className="mt-4 rounded-2xl border border-black/5 bg-white/60 px-5 py-5 shadow-[0_8px_28px_-20px_rgba(0,0,0,0.6)] backdrop-blur-[2px] dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-6xl font-semibold leading-none tracking-tight"><T>{audience_insights?.top_location?.pct || 0}</T><T text="%" /></p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-500"><T text="of audience from" /></p>
                <p className="mt-2 text-2xl font-medium leading-tight tracking-tight"><T>{audience_insights?.top_location?.name || top_audience[0] || "UK"}</T></p>
                <div className="mt-4 space-y-1.5 text-sm text-neutral-500">
                  <p><span className="text-neutral-600 dark:text-neutral-300"><T text="Top City:" /></span> <span className="text-neutral-700 dark:text-neutral-200"><T>{audience_insights?.top_city || "-"}</T></span></p>
                  <T>{(audience_insights?.second_location?.name || top_audience[1]) &&
                      <p><span className="text-neutral-600 dark:text-neutral-300"><T text="Secondary audience:" /></span> <span className="text-neutral-700 dark:text-neutral-200"><T>{audience_insights?.second_location?.name || top_audience[1]}</T></span></p>}</T>

                  <p><span className="text-neutral-600 dark:text-neutral-300"><T text="Age:" /></span> <span className="text-neutral-700 dark:text-neutral-200"><T>{audience_insights?.age_range || "-"}</T></span></p>
                </div>
              </div>
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-neutral-500"><T text="Gender Split" /></span>
                  <span className="text-sm text-neutral-600 dark:text-neutral-300"><T>{audience_insights?.gender_split?.female || 0}</T><T text="% Female • " /><T>{audience_insights?.gender_split?.male || 0}</T><T text="% Male" /></span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-neutral-200/70 dark:bg-neutral-800">
                  <div className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" style={{ width: `${audience_insights?.gender_split?.female || 0}%` }} />
                </div>
              </div>
              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500"><T text="Top Markets" /></p>
                <div className="mt-2 space-y-2">
                <T>{(audience_insights?.top_countries || [
                      { name: audience_insights?.second_location?.name || top_audience[1] || "APAC", pct: audience_insights?.second_location?.pct || 0 },
                      { name: top_audience[2] || "Global", pct: Math.max(0, 100 - ((audience_insights?.top_location?.pct || 0) + (audience_insights?.second_location?.pct || 0))) }]).
                      filter((market) => market.name && Number(market.pct) > 0).map((market) =>
                      <div key={market.name} className="flex items-center justify-between rounded-full bg-neutral-100/80 dark:bg-neutral-900/70 px-4 py-2 text-sm">
                    <span><T>{market.name}</T></span>
                    <span className="font-medium"><T>{Number(market.pct).toFixed(2).replace(/\.00$/, "")}</T><T text="%" /></span>
                  </div>
                      )}</T>
                </div>
              </div>
            </div>}</T>


            <div className="px-1">
              <div className="text-[11px] uppercase tracking-[0.32em] text-neutral-500">
                <T>{name === "I'm Hungry In London" ? "Ideal Brand Partnerships" : "Featured Partnerships"}</T>
              </div>
              <T>{collaboration_groups.length > 0 &&
                <div className="mt-4 space-y-5">
                  <T>{collaboration_groups.map((group) =>
                    <div key={group.category}>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500"><T>{group.category}</T></p>
                      <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${group.category} collaborations`}>
                        <T>{group.brands.map((brand) =>
                          <li key={brand} className="rounded-full border border-black/5 bg-white/60 px-3 py-1.5 text-sm shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
                            <T>{brand}</T>
                          </li>
                          )}</T>
                      </ul>
                    </div>
                    )}</T>
                </div>}</T>

              <div className={`${collaboration_groups.length > 0 ? "mt-5" : "mt-4"} grid gap-3`}>
                <T>{recent_campaigns.map((campaign) =>
                  <div key={`${campaign.brand}-${campaign.year}`} className="group rounded-2xl border border-black/5 bg-white/60 px-4 py-4 shadow-[0_8px_28px_-20px_rgba(0,0,0,0.6)] backdrop-blur-[2px] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-24px_rgba(0,0,0,0.65)] dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="mt-2 text-base font-semibold"><T>{campaign.brand}</T></p>
                    <p className="text-xs text-neutral-500"><T>{campaign.category || "Brand partnership"}</T></p>
                  </div>
                  )}</T>
              </div>
              <div className="mt-7">
                <p className="text-[11px] uppercase tracking-[0.32em] text-neutral-500"><T text=" why brands collab with " /><T>{
                    whyBrandsCollabTitle}</T>
                </p>

                <ul className="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                  <T>{whyBrandsCollabItems.map((item) =>
                    <li key={item}><T text="• " /><T>{item}</T></li>
                    )}</T>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <T>{onJoin &&
        <div className="profile-join">
          <p><strong><T text="Are you a creator?" /></strong><T text=" Tell us about you and what you want to build next." /></p>
          <a href={`${localizedPath("/contact", siteLocale(locale))}?mode=talent`} onClick={(e) => {if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;e.preventDefault();onJoin();}}><T text=" Join the roster " />
            <ArrowRight size={16} />
          </a>
        </div>}</T>

    </section>);

}

function SiteLink({ to, onNav, className, children, navOptions = {}, ...linkProps }) {
  const locale = useLocale();
  const basePath = PAGE_PATHS[to] || to;
  const baseHref = localizedPath(basePath, to === "asiancy" ? locale : siteLocale(locale));
  const href = navOptions.mode === "talent" ? `${baseHref}?mode=talent` : baseHref;
  const pageKey = PAGE_PATHS[to] ?
  to :
  Object.entries(PAGE_PATHS).find(([, path]) => path === href)?.[0];
  return (
    <a
      href={href}
      onClick={(event) => {
        if (!onNav || !pageKey) return;
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNav(pageKey, navOptions);
      }}
      className={className}
      {...linkProps}
    >
      <T>{children}</T>
    </a>);

}

function StickyMobileCta({ onNav }) {
  const t = useTranslations("common.navigation");
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 p-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95 md:hidden">
      <SiteLink
        to="contact"
        onNav={onNav}
        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-semibold text-white ${GRADIENT}`}
      >
        <T>{t("startYourCampaign")}</T> <ArrowRight size={16} />
      </SiteLink>
    </div>);

}


// ======= HOME =======
function Asiancy({ onNav, lang = "en", onLang }) {
  const messages = useMessages();
  const messageLocale = useLocale();
  const t = messageLocale === lang ? messages.asiancy : ASIANCY_COPY[lang] || ASIANCY_COPY.en;
  const services = t.services.map(([title, body], i) => [`0${i + 1}`, title, body]);
  const { steps, deliverables, campaignServices } = t;

  return (
    <section className="dark asiancy-page culture-page">
      <div className="asiancy-noise" aria-hidden="true" />
      <div className="asiancy-orb asiancy-orb--one" aria-hidden="true" />
      <div className="asiancy-orb asiancy-orb--two" aria-hidden="true" />
      <div className="asiancy-shell" lang={(ASIANCY_LANGS.find((l) => l.code === lang) || ASIANCY_LANGS[0]).htmlLang}>
        <nav className="asiancy-langs" aria-label={t.languageLabel}>
          <span aria-hidden="true"><T text="文 A" /></span>
          <T>{ASIANCY_LANGS.map((l) =>
            <a
              key={l.code}
              href={l.path}
              hrefLang={l.htmlLang}
              lang={l.htmlLang}
              aria-current={l.code === lang ? "true" : undefined}
              className={l.code === lang ? "is-active" : undefined}
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !onLang) return;
                e.preventDefault();
                onLang(l.code);
              }}
            >
              <T>{l.label}</T>
            </a>
            )}</T>
        </nav>
        <m.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="asiancy-hero"
        >
          <div className="asiancy-kicker"><span /> <T>{t.kicker}</T></div>
          <div className="asiancy-hero__stamp" aria-hidden="true"><T text="APAC" /><br /><T text="↔ UK" /></div>
          <h1 className="asiancy-wordmark" aria-label="Asiancy"><T text="Asiancy" /><span><T text="." /></span></h1>
          <div className="asiancy-intro">
            <p><T>{t.introLines[0]}</T><br /><T>{t.introLines[1]}</T></p>
            <div className="asiancy-intro__copy">
              <p><T>{t.introCopy}</T></p>
              <button type="button" onClick={() => onNav("contact")}><T>{t.introCta}</T> <ArrowRight size={16} /></button>
            </div>
          </div>
        </m.div>

        <div className="asiancy-ticker">
          <div><T>{t.ticker.map((item, i) => <React.Fragment key={item}><T>{i > 0 && <i><T text="✦" /></i>}</T><span><T>{item}</T></span></React.Fragment>)}</T></div>
        </div>

        <T>{t.whoLine && <p className="asiancy-who"><T>{t.whoLine}</T></p>}</T>

        <div className="asiancy-statement">
          <p className="asiancy-section-label"><T>{t.statementLabel}</T></p>
          <h2><T>{t.statementTitle[0]}</T><em><T>{t.statementTitle[1]}</T></em></h2>
          <p><T>{t.statementBody}</T></p>
        </div>

        <T>{t.ukLaunch &&
          <section className="asiancy-deliverables asiancy-launch" aria-labelledby="asiancy-launch-title">
            <div>
              <p className="asiancy-section-label"><T>{t.ukLaunch.label}</T></p>
              <h2 id="asiancy-launch-title"><T>{t.ukLaunch.title[0]}</T><br /><T>{t.ukLaunch.title[1]}</T></h2>
            </div>
            <div>
              <p className="asiancy-deliverables__intro"><T>{t.ukLaunch.answer}</T></p>
              <ol>
                <T>{t.ukLaunch.steps.map(([title, body]) => <li key={title}><strong><T>{title}</T></strong><span><T>{body}</T></span></li>)}</T>
              </ol>
            </div>
          </section>}</T>


        <div className="asiancy-services">
          <T>{services.map(([number, title, body], index) =>
            <m.article
              key={number}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: index * 0.1 }}
              className="asiancy-service"
            >
              <span><T>{number}</T></span>
              <h3><T>{title}</T></h3>
              <p><T>{body}</T></p>
            </m.article>
            )}</T>
        </div>

        <m.section
          className="asiancy-deliverables"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          aria-labelledby="asiancy-campaigns-title"
        >
          <div>
            <p className="asiancy-section-label"><T>{t.campaignsLabel}</T></p>
            <h2 id="asiancy-campaigns-title"><T>{t.campaignsTitle[0]}</T><br /><T>{t.campaignsTitle[1]}</T></h2>
          </div>
          <div>
            <p className="asiancy-deliverables__intro"><T>{t.campaignsIntro}</T></p>
            <ul>
              <T>{campaignServices.map((service) => <li key={service}><T>{service}</T></li>)}</T>
            </ul>
          </div>
        </m.section>

        <m.section
          className="asiancy-deliverables"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          aria-labelledby="asiancy-deliverables-title"
        >
          <div>
            <p className="asiancy-section-label"><T>{t.teamLabel}</T></p>
            <h2 id="asiancy-deliverables-title"><T>{t.teamTitle[0]}</T><br /><T>{t.teamTitle[1]}</T></h2>
          </div>
          <div>
            <p className="asiancy-deliverables__intro"><T>{t.teamIntro}</T></p>
            <ul>
              <T>{deliverables.map((deliverable) => <li key={deliverable}><T>{deliverable}</T></li>)}</T>
            </ul>
          </div>
        </m.section>

        <div className="asiancy-playbook">
          <div className="asiancy-playbook__head">
            <p className="asiancy-section-label"><T>{t.playbookLabel}</T></p>
            <h2><T>{t.playbookTitle[0]}</T><br /><T>{t.playbookTitle[1]}</T></h2>
          </div>
          <div className="asiancy-steps">
            <T>{steps.map(([eyebrow, title, body], index) =>
              <m.article key={eyebrow} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * .08 }}>
                <span><T>{eyebrow}</T></span><h3><T>{title}</T></h3><p><T>{body}</T></p>
              </m.article>
              )}</T>
          </div>
        </div>

        <T>{t.faq &&
          <section className="asiancy-faq" aria-labelledby="asiancy-faq-title">
            <p className="asiancy-section-label"><T>{t.faqLabel}</T></p>
            <h2 id="asiancy-faq-title"><T>{t.faqTitle}</T></h2>
            <T>{t.faq.map(([q, a]) =>
              <details key={q}>
                <summary><T>{q}</T></summary>
                <p><T>{a}</T></p>
              </details>
              )}</T>
          </section>}</T>


        <div className="asiancy-proof">
          <T>{t.proof.map((line) => <p key={line}><T>{line}</T></p>)}</T>
        </div>

        <div className="asiancy-cta">
          <div><span><T>{t.ctaLabel}</T></span><p><T>{t.ctaLines[0]}</T><br /><T>{t.ctaLines[1]}</T></p></div>
          <button type="button" onClick={() => onNav("contact")}>
            <T>{t.ctaButton}</T> <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>);

}

function Home({ onExploreRoster, onWorkWithUs, onNav }) {
  return (
    <section className="relative overflow-hidden">
      <HeroCarousel onExploreRoster={onExploreRoster} onWorkWithUs={onWorkWithUs} />
      <div className="min-h-[82vh] sm:min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <p className="rounded-full border border-neutral-200/70 bg-white/80 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-neutral-500 shadow-sm"><T text=" Influencer marketing for ambitious brands " />

        </p>
        <h2 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight"><T text=" WE ARE " />
          <RotatingWords words={WEARE_WORDS} />
        </h2>
        <p className="mt-5 text-base sm:text-lg leading-7 text-neutral-700 dark:text-neutral-200 max-w-3xl"><T text=" WEARD is a modern influencer management and brand partnership agency connecting diverse creators with ambitious brands. We build culturally sharp campaigns that perform across the UK and Asia. " />



        </p>
        <RosterReach />
        <h2 className="mt-8 max-w-3xl text-xl font-bold sm:text-2xl"><T text=" Talent management for creators who have a story to tell. " />

        </h2>
        <div className="mt-6 grid w-full max-w-5xl gap-4 text-left sm:gap-5">
          <button
            onClick={onExploreRoster}
            className="group rounded-[1.6rem] border border-neutral-200 bg-neutral-950 px-5 py-5 text-white shadow-2xl transition hover:-translate-y-1 hover:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:px-7 sm:py-6"
          >
            <span className="block text-[clamp(2.5rem,9vw,6.2rem)] font-black uppercase leading-[0.9] tracking-[-0.08em]"><T text=" We are talent management " />

            </span>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-white/70 group-hover:text-white"><T text=" View the roster " />
              <ArrowRight size={16} />
            </span>
          </button>
          <article className="group relative overflow-hidden rounded-[1.6rem] border border-neutral-200 bg-white px-5 py-5 text-neutral-950 shadow-xl transition hover:-translate-y-1 hover:border-neutral-950 dark:bg-neutral-100 sm:px-7 sm:py-6">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.28em] text-neutral-600 dark:text-neutral-300"><T text=" Introducing our agency division · " />
              <span className="text-indigo-600"><T text="Asiancy" /></span>
            </p>
            <span className="block text-[clamp(2.5rem,9vw,6.2rem)] font-black uppercase leading-[0.9] tracking-[-0.08em]"><T text=" We are influencer marketing " />

            </span>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={() => onNav?.("asiancy")}
                className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 transition hover:text-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              ><T text=" Explore campaign services with Asiancy " />
                <ArrowRight size={16} />
              </button>
            </div>
          </article>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-16">
        <div className="roster-promise">
          <div>
            <p><T text="Curated by WEARD" /></p>
            <h2><T text="A boutique roster," /><br /><T text="built with intention." /></h2>
          </div>
          <div className="roster-promise__aside">
            <p><T text="Distinct voices. Long-term careers. Partnerships that make sense for the person, not just the platform." /></p>
            <button type="button" onClick={onExploreRoster}><T text=" Meet our creators " />
              <ArrowRight size={16} />
            </button>
          </div>
          <RosterSpotlight onExploreRoster={onExploreRoster} />
        </div>
      </div>

      <BrandPartnerships onNav={onNav} />
    </section>);

}

// Headline numbers under the home intro, worked out from roster-stats.json (kept fresh by
// scripts/refresh-followers.mjs), so they never need editing by hand.
function RosterReach() {
  const tr = useText();
  const total = STARTER_CREATORS.reduce((sum, c) => sum + creatorReach(c), 0);
  const stats = [
  [`${(Math.floor(total / 1e5) / 10).toFixed(1)}M+`, "combined followers"],
  [STARTER_CREATORS.length, "creators on the roster"],
  ["UK ↔ Asia", "audiences we reach"]];

  return (
    <dl className="roster-reach" aria-label={tr("${shortFormat(total)}+ combined followers across ${STARTER_CREATORS.length} creators", { "shortFormat(total)": shortFormat(total), "STARTER_CREATORS.length": STARTER_CREATORS.length })}>
      <T>{stats.map(([value, label]) =>
        <div key={label}>
          <dt><T>{label}</T></dt>
          <dd><T>{value}</T></dd>
        </div>
        )}</T>
    </dl>);

}

// ======= HOME: ROSTER SPOTLIGHT =======
// A fanned hand of creator cards inside the "boutique roster" block. Hover (or focus) lifts a
// card and plays its clip; click opens the profile.
const SPOTLIGHT_SLUGS = ["immi-faith", "very-british-problems", "sophia-price", "very-british-korean", "the-olive-tree-family", "jno-pwnr"];

const creatorReach = (c) =>
SOCIAL_FOLLOWER_FIELDS.reduce((sum, field) => sum + (cleanNum(c[field]) ?? 0), 0);

const biggestPlatform = (c) => {
  const options = [
  ["TikTok", cleanNum(c.tiktok_followers)],
  ["Instagram", cleanNum(c.instagram_followers)],
  ["YouTube", cleanNum(c.youtube_subscribers)]].
  filter(([, n]) => n);
  return options.sort((a, b) => b[1] - a[1])[0] || ["", 0];
};

function SpotlightCard({ creator, index }) {
  const videoRef = useRef(null);
  const [platform, count] = biggestPlatform(creator);
  const name = creator.rosterName || creator.name;
  const play = () => {
    const v = videoRef.current;
    if (!v || !creator.video || shouldAvoidVideo()) return;
    if (!v.src) v.src = creator.video;
    v.play().catch(() => {});
  };
  const stop = () => videoRef.current?.pause();

  return (
    <button
      type="button"
      className="spotlight-card"
      style={{ "--i": index }}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
      onClick={() => window.weardOpenProfile?.(creator)}
      aria-label={`${creator.name}: ${shortFormat(count)} ${platform} followers. View profile`}
    >
      <Image src={creator.photo || creator.profile_image} alt="" fill sizes="(max-width: 640px) 38vw, 190px" quality={70} loading="lazy" decoding="async" />
      <T>{creator.video && <video ref={videoRef} muted loop playsInline preload="none" aria-hidden="true" />}</T>
      <span className="spotlight-card__shade" aria-hidden="true" />
      <span className="spotlight-card__count" aria-hidden="true">
        <T>{shortFormat(count)}</T>
        <small><T>{platform}</T></small>
      </span>
      <span className="spotlight-card__name" aria-hidden="true">
        <T>{name}</T>
        <small><T>{creator.category}</T></small>
      </span>
    </button>);

}

function RosterSpotlight({ onExploreRoster }) {
  const tr = useText();
  const picks = SPOTLIGHT_SLUGS.filter((slug) => !HIDDEN_FROM_ROSTER.includes(slug)).map((slug) => STARTER_CREATORS.find((c) => creatorSlug(c) === slug)).filter(Boolean);
  const totalReach = STARTER_CREATORS.reduce((sum, c) => sum + creatorReach(c), 0);

  return (
    <div className="roster-spotlight">
      <div className="roster-spotlight__hand">
        <T>{picks.map((creator, i) =>
          <SpotlightCard key={creatorSlug(creator)} creator={creator} index={i} />
          )}</T>
      </div>
      <div className="roster-spotlight__meta">
        <p>
          {tr("${shortFormat(totalReach)}+ combined followers across ${STARTER_CREATORS.length} creators", { "shortFormat(totalReach)": shortFormat(totalReach), "STARTER_CREATORS.length": STARTER_CREATORS.length })}
        </p>
        <button type="button" onClick={onExploreRoster}><T text=" See the full roster " />
          <ArrowRight size={16} />
        </button>
      </div>
    </div>);

}

function HeroCarousel({ onExploreRoster, onWorkWithUs }) {
  const trackRefs = useRef([]);
  const containerRef = useRef(null);
  const shuffleSeed = 0;
  const baseOrder = useMemo(() => shuffleWithSeed(HERO_VIDEOS, shuffleSeed), [shuffleSeed]);
  const laneOrders = useMemo(
    () => HERO_LANES.map((_, laneIndex) =>
    baseOrder.filter((__, videoIndex) => videoIndex % HERO_LANES.length === laneIndex)
    ),
    [baseOrder]
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
    const state = HERO_LANES.map((lane, index) => {
      const track = trackRefs.current[index];
      const startOffset = lane.seed * 179 % 900 + Math.random() * 320;
      return {
        track,
        speed: lane.speed,
        pulse: lane.pulse,
        phase: Math.random() * Math.PI * 2,
        y: startOffset,
        loopAt: 1
      };
    });

    const measureLoop = () => {
      state.forEach((s) => {
        if (s.track) {
          s.loopAt = Math.max(1, s.track.scrollHeight / 2);
        }
      });
    };

    measureLoop();

    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureLoop, 120);
    };
    window.addEventListener("resize", handleResize);

    let last = performance.now();
    let raf;
    const normaliseY = (y, loopAt) => {
      let next = y % loopAt;
      if (next < 0) next += loopAt;
      return next;
    };

    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;

      state.forEach((s) => {
        if (!s.track) return;
        const freq = 0.55 + s.pulse * 0.6;
        const wobble =
        1 +
        Math.sin(now / 1000 * (Math.PI * 2) * freq + s.phase) * s.pulse;
        s.y = normaliseY(s.y + s.speed * wobble * dt, s.loopAt);
        s.track.style.transform = `translate3d(0, ${-s.y}px, 0)`;
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="weard-hero" ref={containerRef}>
      <div className="weard-hero__lanes">
        <T>{HERO_LANES.map((lane, laneIndex) => {
            const ordered = laneOrders[laneIndex] || HERO_VIDEOS;
            return (
              <div
                key={lane.seed}
                className="weard-hero__lane"
                data-seed={lane.seed}
                data-speed={lane.speed}
                data-pulse={lane.pulse}
              >
              <div
                  className="weard-hero__track"
                  ref={(el) => {
                    trackRefs.current[laneIndex] = el;
                  }}
                >
                <T>{ordered.map((src, index) =>
                    <HeroCard key={`${src}-${index}-a`} src={src} />
                    )}</T>
                <T>{ordered.map((src, index) =>
                    <HeroCard key={`${src}-${index}-b`} src={src} />
                    )}</T>
              </div>
            </div>);

          })}</T>
      </div>

      <div className="weard-hero__grain" />

      <div className="weard-hero__overlay">
        <div className="weard-hero__glass">
          <h1 className="weard-hero__title">
            <span className="weard-hero__brand"><T text="WEARD" /></span>
            <span className="weard-hero__descriptor"><T text="Talent Management Agency" /></span>
            <span className="sr-only"><T text=" for creators and brands in the UK and Asia" /></span>
          </h1>
          <p><T text="Distinctive creators. Culturally sharp campaigns. UK to Asia." /></p>
          <div className="weard-hero__actions">
            <button type="button" onClick={onExploreRoster}><T text="Meet our creators " /><ArrowRight size={16} /></button>
            <button type="button" onClick={onWorkWithUs}><T text="Brief us " /><ArrowRight size={16} /></button>
          </div>
        </div>
      </div>
    </section>);

}

// Each clip has a still at /assets/videos/posters/<name>.jpg (scripts/make-video-posters.mjs),
// shown straight away so the wall never sits black while a clip loads.
const heroPoster = (src) => src.replace("/assets/videos/", "/assets/videos/posters/").replace(/\.mp4$/, ".jpg");

function HeroCard({ src }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return undefined;

    if (!window.IntersectionObserver) {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.01, rootMargin: "25% 0px 25% 0px" }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (shouldLoad) videoRef.current?.play().catch(() => {});
  }, [shouldLoad]);

  return (
    <div className="weard-hero__card" ref={cardRef}>
      <T>{shouldLoad ?
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload="none"
          poster={heroPoster(src)}
          onError={() => setHasError(true)}
        /> :

        <img src={heroPoster(src)} alt="" loading="lazy" decoding="async" />}</T>

      <T>{hasError && <img className="weard-hero__fallback-still" src={heroPoster(src)} alt="" />}</T>
    </div>);

}

function RotatingWords({ words }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % words.length), 2200);
    return () => clearInterval(id);
  }, [words.length]);
  return (
    <span className="inline-block ml-2">
      <AnimatePresence mode="wait">
        <m.span
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28 }}
          className={TEXT_GRAD}
        >
          <T>{words[i]}</T>
        </m.span>
      </AnimatePresence>
    </span>);

}

// ======= ABOUT =======
function About({ onNav }) {
  const tr = useText();
  const [activePillar, setActivePillar] = useState(0);
  // On phones the list reflows when a pillar opens, so bring the chosen one back into view.
  const openPillar = (i) => {
    setActivePillar(i);
    if (window.matchMedia("(max-width: 860px)").matches) {
      requestAnimationFrame(() => document.getElementById(`pillar-tab-${i}`)?.scrollIntoView({ block: "start", behavior: "smooth" }));
    }
  };
  const pillars = [
  {
    label: "01",
    title: "Distinct by nature",
    subtitle: "We represent creators people remember.",
    body: ["Our roster is built on individuality, not volume.", "WEARD represents creators with distinctive personalities, perspectives, communities and ideas — talent who bring something recognisable to the table and give audiences a reason to keep watching.", "That individuality is what makes content work harder: better creative, stronger partnerships and more memorable campaigns."],
    signoff: "Standout talent creates standout work."
  },
  {
    label: "02",
    title: "Culturally fluent",
    subtitle: "We understand the culture behind the audience.",
    body: ["Culture shapes what people find funny, interesting, relevant and worth sharing.", "Our creators bring their own experiences, communities and perspectives into their work, giving brands campaigns that feel original, considered and culturally relevant.", "We read the people behind the numbers, so the work lands with the audience it was made for."],
    signoff: "Different perspectives make better ideas."
  },
  {
    label: "03",
    title: "Built for the long term",
    subtitle: "We build careers, not moments.",
    body: ["A creator's career is bigger than their next campaign, and we plan it that way.", "From positioning and partnerships to pricing, audience development and new markets, we help creators make decisions that compound over time.", "It's the same instinct that makes us good partners for brands: we invest in relationships we want to repeat, not one-off bookings."],
    signoff: "Every opportunity should lead somewhere."
  },
  {
    label: "04",
    title: "Global by mindset",
    subtitle: "We think beyond one market.",
    body: ["Creators, audiences and brands are increasingly global.", "With roots and relationships across the UK and Asia, WEARD connects talent and opportunities across markets while understanding the cultural differences between them.", "We're particularly focused on building stronger links between the UK and APAC, opening up new brands, audiences and opportunities as a creator's career develops.", "Our focus is the right opportunities in the right markets — wherever a creator's career goes next."],
    signoff: "Local understanding. Global ambition."
  }];


  return (
    <section className="dark about-page culture-page">
      <div className="about-shell">
        <div className="about-hero">
          <div className="about-hero__eyebrow"><span><T text="Independent. International. Intentionally different." /></span><span><T text="Est. in London" /></span></div>
          <h1><T text="We work with creators" /><br /><T text="that " /><em><T text="move culture." /></em></h1>
          <div className="about-hero__footer">
            <p><T text="WEARD is a cross-border talent and creative company representing the people shaping what the world watches, wears, tastes, and talks about." /></p>
          </div>
        </div>

        <div className="about-pillars-intro">
          <img className="about-dragon-nod" src="/media/dragon-mark.png" alt="" aria-hidden="true" loading="lazy" />
          <p className="about-label"><T text="Our pillars" /></p>
          <div>
            <h2><T text="We. Are. Different." /></h2>
            <p className="about-pillars-intro__lead"><T text="WEARD represents creators who stand out." /></p>
            <p><T text="Distinct voices, original perspectives and creators with something people genuinely want to follow." /></p>
            <p><T text="Our approach combines cultural understanding, long-term career development and international thinking to connect exceptional talent with the right opportunities." /></p>
          </div>
        </div>

        {/* Pillars: pick one on the left (desktop) or tap to open in place (phones) */}
        <div className="pillars-ui">
          <T>{pillars.map((pillar, i) => {
              const open = i === activePillar;
              return (
                <React.Fragment key={pillar.label}>
                <button
                    type="button"
                    id={`pillar-tab-${i}`}
                    className="pillars-ui__tab"
                    aria-expanded={open}
                    aria-controls={`pillar-panel-${i}`}
                    onClick={() => openPillar(i)}
                  >
                  <span className="pillars-ui__num"><T>{pillar.label}</T></span>
                  <span className="pillars-ui__name"><T>{pillar.title}</T></span>
                  <span className="pillars-ui__sub"><T>{pillar.subtitle}</T></span>
                </button>
                <m.article
                      key={pillar.label}
                      id={`pillar-panel-${i}`}
                      hidden={!open}
                      role="region"
                      aria-labelledby={`pillar-tab-${i}`}
                      className="pillars-ui__panel"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                    <span className="pillars-ui__bignum" aria-hidden="true"><T>{pillar.label}</T></span>
                    <h3><T>{pillar.title}</T></h3>
                    <h4><T>{pillar.subtitle}</T></h4>
                    <T>{pillar.body.map((paragraph) => <p key={paragraph}><T>{paragraph}</T></p>)}</T>
                    <strong><T>{pillar.signoff}</T></strong>
                    <button
                        type="button"
                        className="pillars-ui__next"
                        onClick={() => openPillar((i + 1) % pillars.length)}
                      >
                      <T>{i + 1 < pillars.length ? tr("Next: ${pillars[i + 1].title}", { "pillars[i + 1].title": tr(pillars[i + 1].title) }) : tr("Back to ${pillars[0].title}", { "pillars[0].title": tr(pillars[0].title) })}</T> <ArrowRight size={16} />
                    </button>
                  </m.article>

              </React.Fragment>);

            })}</T>
        </div>

        <div className="about-approach">
          <p className="about-label"><T text="Our approach" /></p>
          <div>
            <h2><T text="Strong representation matters." /></h2>
            <p><T text="Creativity has value, and we believe it should be properly represented." /></p>
            <p><T text="We approach every partnership with a clear understanding of the value our creators bring through their ideas, content, audience and influence." /></p>
            <p><T text="That means negotiating properly, protecting creator value and making sure opportunities work creatively, commercially and strategically." /></p>
            <p><T text="We want brands and creators to build great work together on terms that respect both sides." /></p>
            <strong><T text="Great talent deserves great representation." /></strong>
          </div>
        </div>

      <div className="about-partners mt-20 border-y border-white/20 py-12 sm:py-16">
        <div className="text-center text-white">
          <p className="text-xs uppercase tracking-[0.35em] text-white/60"><T text="Brand partners" /></p>
          <h3 className="mt-3 text-2xl sm:text-3xl font-semibold"><T text="Brands our creators have partnered with" /></h3>
          <p className="mt-2 text-sm text-white/70"><T text=" An evolving mix of partnerships spanning beauty, lifestyle, food, finance, and entertainment. " />

            </p>
        </div>
        <div className="mt-6">
          <LogoCarousel />
        </div>
      </div>
      <WhereWeWork />
      <div className="about-final">
        <p><T text="For creators who move culture." /><br /><T text="For brands that want to move with it." /></p>
        <button type="button" onClick={() => onNav?.("contact")}><T text="Let's make it matter " /><ArrowRight size={18} /></button>
      </div>
      </div>
    </section>);

}

// ======= Flags =======
const CountryFlagIcon = ({ country }) =>
<img
  src={FLAG_SRC[country]}
  alt={`${country} flag`}
  className="w-8 h-8 rounded-full ring-1 ring-black/10 object-cover"
  loading="lazy"
  decoding="async"
/>;


// ======= WHERE WE WORK =======
function WhereWeWork() {
  const offices = [
  { country: "United Kingdom", city: "London", coords: [-0.1276, 51.5072] },
  { country: "Hong Kong", city: "Hong Kong", coords: [114.1694, 22.3193] },
  { country: "Thailand", city: "Bangkok / Phuket", coords: [100.5018, 13.7563] }];

  const [hoverCountry, setHoverCountry] = useState(null);

  return (
    <div className="mt-12">
      <h3 className="text-[22px] sm:text-2xl font-semibold"><T text="Our Growing Reach" /></h3>
      <p className="mt-1 text-xs text-neutral-500"><T text="United Kingdom · Hong Kong · Thailand" /></p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <T>{offices.map((o) =>
          <button
            key={o.country}
            onMouseEnter={() => setHoverCountry(o.country)}
            onMouseLeave={() => setHoverCountry(null)}
            className={cn(
              "p-4 rounded-2xl border text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500",
              hoverCountry === o.country ?
              "border-transparent bg-gradient-to-r from-blue-500/10 to-purple-500/10" :
              "border-neutral-200 dark:border-neutral-800"
            )}
          >
              <div className="flex items-start gap-3">
                <CountryFlagIcon country={o.country} />
                <div>
                  <div className="text-sm font-semibold"><T>{o.country}</T></div>
                  <div className="text-xs text-neutral-500"><T>{o.city}</T></div>
                </div>
              </div>
            </button>
          )}</T>
        </div>
    </div>);

}



function BrandPartnerships({ onNav }) {
  const featuredBrands = [
  { name: "Amazon", logo: "/media/logos/amazon.png" },
  { name: "Disney", logo: "/media/logos/disney.png" },
  { name: "Monzo", logo: "/media/logos/monzo.svg" },
  { name: "The Ordinary", logo: "/media/logos/the-ordinary.svg" }];


  return (
    <section className="brand-proof" aria-labelledby="home-brand-proof">
      <div className="brand-proof__inner">
        <div className="brand-proof__heading">
          <p><T text="Chosen company" /></p>
          <h2 id="home-brand-proof"><T text="Trusted by brands" /><br /><T text="that shape culture." /></h2>
          <p><T text="Our creators build considered partnerships across beauty, entertainment, lifestyle and beyond." /></p>
        </div>
        <div className="brand-proof__logos">
          <T>{featuredBrands.map((brand) =>
            <div key={brand.name} className="brand-proof__logo-card">
              <img src={brand.logo} alt={`${brand.name} logo`} loading="lazy" decoding="async" />
            </div>
            )}</T>
        </div>
        <button type="button" onClick={() => onNav?.("contact")} className="brand-proof__cta"><T text=" Start a partnership " />
          <ArrowRight size={16} />
        </button>
      </div>
    </section>);

}

// ======= ROSTER =======
function Roster({ creators, onNav, initialSearch = "" }) {
  const tr = useText();
  const creatorsData = creators ?? [];
  const visibleCreators = useMemo(
    () => creatorsData.filter((creator) => creator.rosterVisible !== false),
    [creatorsData]
  );

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tab, setTab] = useState("All");
  const [region, setRegion] = useState("All");
  const [followingRange, setFollowingRange] = useState("All");
  const [socialPlatform, setSocialPlatform] = useState("All");
  const [search, setSearch] = useState(initialSearch);
  useEffect(() => setSearch(initialSearch), [initialSearch]);

  const availableArchetypes = useMemo(() => {
    return CREATOR_ARCHETYPE_FILTERS.filter((archetype) =>
    visibleCreators.some(
      (creator) =>
      creatorMatchesArchetype(creator, archetype) &&
      creatorMatchesRegion(creator, region) &&
      creatorHasIndividualFollowingInRange(creator, followingRange) &&
      creatorMatchesSocialPlatform(creator, socialPlatform)
    )
    );
  }, [visibleCreators, region, followingRange, socialPlatform]);

  const archetypeOptions = useMemo(() => ["All", ...availableArchetypes], [availableArchetypes]);

  const availableRegions = useMemo(() => {
    return REGION_FILTERS.filter((regionOption) =>
    visibleCreators.some(
      (creator) =>
      creatorMatchesArchetype(creator, tab) &&
      creatorMatchesRegion(creator, regionOption) &&
      creatorHasIndividualFollowingInRange(creator, followingRange) &&
      creatorMatchesSocialPlatform(creator, socialPlatform)
    )
    );
  }, [visibleCreators, tab, followingRange, socialPlatform]);

  const availableFollowerRanges = useMemo(() => {
    return FOLLOWER_RANGES.filter((range) =>
    visibleCreators.some(
      (creator) =>
      creatorMatchesArchetype(creator, tab) &&
      creatorMatchesRegion(creator, region) &&
      creatorHasIndividualFollowingInRange(creator, range.label) &&
      creatorMatchesSocialPlatform(creator, socialPlatform)
    )
    );
  }, [visibleCreators, tab, region, socialPlatform]);

  useEffect(() => {
    if (tab !== "All" && !availableArchetypes.includes(tab)) setTab("All");
  }, [tab, availableArchetypes]);

  useEffect(() => {
    if (!availableRegions.includes(region)) setRegion("All");
  }, [region, availableRegions]);

  const availableSocialPlatforms = useMemo(() => {
    return SOCIAL_PLATFORM_FILTERS.filter((platform) =>
    visibleCreators.some(
      (creator) =>
      creatorMatchesArchetype(creator, tab) &&
      creatorMatchesRegion(creator, region) &&
      creatorHasIndividualFollowingInRange(creator, followingRange) &&
      creatorMatchesSocialPlatform(creator, platform)
    )
    );
  }, [visibleCreators, tab, region, followingRange]);

  useEffect(() => {
    if (!availableFollowerRanges.some((range) => range.label === followingRange)) {
      setFollowingRange("All");
    }
  }, [followingRange, availableFollowerRanges]);

  useEffect(() => {
    if (!availableSocialPlatforms.includes(socialPlatform)) setSocialPlatform("All");
  }, [socialPlatform, availableSocialPlatforms]);

  const resetFilters = () => {
    setTab("All");
    setRegion("All");
    setFollowingRange("All");
    setSocialPlatform("All");
  };

  const activeFilterCount = [tab !== "All", region !== "All", followingRange !== "All", socialPlatform !== "All"].filter(Boolean).length;

  // Filter creators
  const filtered = useMemo(() => {
    let data = [...visibleCreators];

    data = data.filter((creator) => creatorMatchesArchetype(creator, tab));
    data = data.filter((creator) => creatorMatchesRegion(creator, region));
    data = data.filter((creator) => creatorHasIndividualFollowingInRange(creator, followingRange));
    data = data.filter((creator) => creatorMatchesSocialPlatform(creator, socialPlatform));

    const query = search.trim().toLowerCase();
    const normalizedQuery = query.replace(/[^a-z0-9]/g, "");
    if (query) {
      data = data.filter((c) => {
        const names = [c.name, c.rosterName, c.rosterHandle].
        filter(Boolean).
        map((value) => String(value).toLowerCase());
        const nameMatch = names.some((name) => {
          const normalizedName = name.replace(/[^a-z0-9]/g, "");
          return name.includes(query) ||
          normalizedQuery && normalizedName.includes(normalizedQuery);
        });
        const handles = [
        c.rosterHandle,
        getUsernameFromUrl(c.instagram),
        getUsernameFromUrl(c.tiktok),
        getUsernameFromUrl(c.youtube)].

        filter(Boolean).
        map((handle) => handle.toLowerCase());
        const handleMatch =
        handles.some((handle) => handle.includes(query)) ||
        normalizedQuery &&
        handles.some((handle) => handle.replace(/[^a-z0-9]/g, "").includes(normalizedQuery));
        return nameMatch || handleMatch;
      });
    }

    data = data.sort((a, b) =>
    (a.rosterName || a.name || "").localeCompare(b.rosterName || b.name || "", undefined, {
      sensitivity: "base"
    })
    );

    return data;
  }, [tab, region, followingRange, socialPlatform, visibleCreators, search]);

  return (
    <section className="dark culture-page roster-page weard-section max-w-7xl mx-auto px-4 pt-12 sm:pt-16 pb-28 md:pb-20">
      <div className="relative z-10 flex items-center justify-between flex-wrap gap-3 sm:gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-neutral-400"><T text="Talent" /></p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold"><T text="Roster" /></h1>
          <p className="mt-2 text-base leading-7 text-neutral-500 dark:text-neutral-400 max-w-xl"><T text=" A handpicked roster of diverse creators selected for cultural relevance, creative quality, and campaign performance. " />

          </p>
        </div>
        <div className="w-full max-w-sm">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400"><T text=" Search " />

          </label>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={tr("Search creators…")}
            className={cn(INPUT_CLS, "mt-2")}
          />
        </div>
      </div>

      <div className="relative z-10 mt-6 rounded-[2rem] border border-neutral-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-neutral-800/80 dark:bg-neutral-950/70">
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          className={cn(
            "flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500",
            filtersOpen || activeFilterCount > 0 ?
            cn("text-white", GRADIENT, "border-transparent") :
            "border-neutral-300 bg-white text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          )}
          aria-expanded={filtersOpen}
          aria-controls="roster-filters"
        >
          <span><T text="Filter creators" /><T>{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</T></span>
          <span aria-hidden="true"><T>{filtersOpen ? "−" : "+"}</T></span>
        </button>

        <T>{filtersOpen &&
          <div id="roster-filters" className="mt-4 grid gap-5 lg:grid-cols-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-600"><T text="Content category" /></p>
              <div className="mt-2 flex flex-wrap gap-2">
                <T>{archetypeOptions.map((option) =>
                  <FilterPill key={option} active={tab === option} onClick={() => setTab(option)}>
                    <T>{option}</T>
                  </FilterPill>
                  )}</T>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-600"><T text="Following size" /></p>
              <div className="mt-2 flex flex-wrap gap-2">
                <T>{FOLLOWER_RANGES.map((range) =>
                  <FilterPill key={range.label} active={followingRange === range.label} onClick={() => setFollowingRange(range.label)}>
                    <T>{range.label}</T>
                  </FilterPill>
                  )}</T>
              </div>
              <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400"><T text="Matched against each social platform individually, not combined reach." /></p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-600"><T text="Region" /></p>
              <div className="mt-2 flex flex-wrap gap-2">
                <T>{availableRegions.map((option) =>
                  <FilterPill key={option} active={region === option} onClick={() => setRegion(option)}>
                    <T>{option}</T>
                  </FilterPill>
                  )}</T>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-600"><T text="Social platform" /></p>
              <div className="mt-2 flex flex-wrap gap-2">
                <T>{availableSocialPlatforms.map((option) =>
                  <FilterPill key={option} active={socialPlatform === option} onClick={() => setSocialPlatform(option)}>
                    <T>{option}</T>
                  </FilterPill>
                  )}</T>
              </div>
            </div>

            <div className="flex items-end lg:col-span-4">
              <button
                type="button"
                onClick={resetFilters}
                disabled={activeFilterCount === 0}
                className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:-translate-y-0.5 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:bg-transparent dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-900"
              ><T text=" Reset filters " />

              </button>
            </div>
          </div>}</T>

      </div>

      <p className="relative z-10 mt-3 text-sm text-neutral-500 dark:text-neutral-400">{tr(filtered.length === 1 ? "Showing ${filtered.length} creator." : "Showing ${filtered.length} creators.", { "filtered.length": filtered.length })}</p>

      <m.div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 relative z-10">
  <T>{filtered.map((p) =>
          <m.div
            key={p.name}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25 }}
            className="h-full"
          >
      <CreatorCard p={p} />
    </m.div>
          )}</T>

        {/* Invite tile */}
        <div className="p-6 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 flex flex-col items-start justify-between bg-white/60 dark:bg-neutral-900/60 backdrop-blur">
          <div>
            <h3 className="text-lg font-semibold"><T text="Join the Roster" /></h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400"><T text=" We’re actively signing culturally distinctive creators in Fashion, Beauty, Lifestyle, Sport, Travel, and Family. If you are building a serious personal brand, we should talk. " />


            </p>
          </div>
          <SiteLink
            to="contact"
            onNav={onNav}
            className="mt-6 inline-flex items-center gap-2 text-sm underline"
            navOptions={{ mode: "talent" }}
          ><T text=" Submit your profile " />
            <ArrowRight size={14} />
          </SiteLink>
        </div>
      </m.div>
      <T>{filtered.length === 0 &&
        <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400"><T text=" No creators match this search. " />

        </p>}</T>

      <CreatorDirectory creators={creatorsData} onNav={onNav} />
    </section>);

}

function FilterPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-[44px] rounded-full border px-4 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500",
        active ? cn("text-white", GRADIENT, "border-transparent") : "border-neutral-300 dark:border-neutral-700"
      )}
    >
      <T>{children}</T>
    </button>);

}

function CreatorDirectory({ creators = [], onNav }) {
  const locale = useLocale();
  const directory = creators.map((creator) => {
    const handles = [
    getUsernameFromUrl(creator.instagram),
    getUsernameFromUrl(creator.tiktok),
    getUsernameFromUrl(creator.youtube)].

    filter(Boolean).
    map((handle) => `@${handle}`).
    join(" · ");
    return {
      name: creator.name,
      handles,
      location: creator.location,
      slug: creatorSlug(creator)
    };
  });

  return (
    <section className="sr-only" aria-label="Creator directory">
      <p className="text-xs uppercase tracking-[0.35em] text-neutral-400"><T text="Creator directory" /></p>
      <h3 className="mt-3 text-2xl font-semibold"><T text=" Search WEARD, WEARDMGMT, and every creator name or handle " />

      </h3>
      <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400"><T text=" Discover every creator currently represented by WEARD, with one consistent profile per talent. " />

      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-neutral-500">
        <SiteLink to="asiancy" onNav={onNav} className="underline"><T text=" UK and APAC influencer marketing with Asiancy " />

        </SiteLink>
        <SiteLink to="contact" onNav={onNav} className="underline"><T text=" Brief us on a campaign " />

        </SiteLink>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
        <T>{directory.map((entry) =>
          <li key={entry.slug} className="rounded-2xl border border-neutral-200/70 dark:border-neutral-800/70 p-3">
            <a
              href={localizedPath(`/creators/${entry.slug}`, siteLocale(locale))}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                const creator = creators.find((item) => slugify(item.name) === entry.slug);
                window.weardOpenProfile?.(creator);
              }}
              className="font-semibold underline"
            >
              <T>{entry.name}</T>
            </a>
            <T>{entry.handles && <div className="text-xs text-neutral-500"><T>{entry.handles}</T></div>}</T>
            <T>{entry.location &&
              <div className="text-xs text-neutral-500"><T text="Location: " /><T>{entry.location}</T></div>}</T>

          </li>
          )}</T>
      </ul>
    </section>);

}


function CreatorCard({ p }) {
  const locale = useLocale();
  const avatar =
  p.profile_image ||
  "/og-image.jpg";
  const hasVideo = Boolean(p.video);
  const videoRef = useRef(null);
  const [mediaRef] = useInView({ rootMargin: "180px" });
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isTouchPlaying, setIsTouchPlaying] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(pointer: coarse)");
    const update = () => setIsCoarsePointer(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  const handleEnter = () => {
    if (!hasVideo || window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
    setShouldLoadVideo(true);
    setIsTouchPlaying(true);
    const playPromise = videoRef.current?.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => setIsTouchPlaying(false));
    }
  };
  const handleLeave = () => {
    if (isCoarsePointer) return;
    setIsTouchPlaying(false);
    videoRef.current?.pause();
  };
  const ig = cleanNum(p.instagram_followers) ?? 0;
  const tt = cleanNum(p.tiktok_followers) ?? 0;
  const yts = cleanNum(p.youtube_subscribers) ?? 0;
  const total = (ig > 0 ? ig : 0) + (tt > 0 ? tt : 0) + (yts > 0 ? yts : 0);

  const profilePath = localizedPath(`/creators/${creatorSlug(p)}`, siteLocale(locale));
  const rosterName = p.rosterName || p.name;
  const handle =
  p.rosterHandle ||
  getUsernameFromUrl(p.instagram) ||
  getUsernameFromUrl(p.tiktok) ||
  getUsernameFromUrl(p.youtube);
  // brand gradient
  const gradient = { backgroundImage: "linear-gradient(90deg,#4F46E5,#A855F7)" };

  // helpers so we don’t nest anchors inside the <a> cover link
  const open = (url) => url && window.open(url, "_blank", "noopener,noreferrer");

  return (
    <div className="group rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white/90 dark:bg-neutral-950 shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-indigo-300/60 transition will-change-transform">
      {/* Cover link */}
      <a
        ref={mediaRef}
        href={profilePath}
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          window.weardOpenProfile?.(p);
        }}
        aria-label={`View ${p.name}'s WEARD profile`}
        className="relative block aspect-[4/5] sm:aspect-[3/5] bg-neutral-100 dark:bg-neutral-900"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
      >
        {/* Base photo */}
        <Image
          src={p.photo || avatar}
          alt={`${p.name} - WEARD Management creator`}
          fill
          quality={75}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/0 to-black/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* Hover video */}
        <T>{hasVideo &&
          <video
            ref={videoRef}
            src={shouldLoadVideo ? p.video : undefined}
            muted
            playsInline
            loop
            preload="none"
            className={`absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 ${
            isTouchPlaying ? "opacity-100" : "group-hover:opacity-100"}`
            }
          />}</T>


  {/* Gradients */}
  <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/0 via-black/0 to-black/45" />
  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />

  {/* Tags (top-left) */}
  <T>{Array.isArray(p.tags) && p.tags.length > 0 &&
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
      <T>{p.tags.slice(0, 2).map((t) =>
              <span
                key={t}
                className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide rounded-full text-black/90"
                style={gradient}
              >
          <T>{t}</T>
        </span>
              )}</T>
    </div>}</T>


  {/* Location (top-right) */}
  <T>{p.location &&
          <span className="absolute right-3 top-3 px-2 py-1 text-[11px] font-semibold rounded-full bg-white/85 dark:bg-black/60 backdrop-blur">
      <T>{p.location}</T>
    </span>}</T>


  {/* Name + handle (bottom-left) */}
  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
    <div className="rounded-xl px-3 py-2 sm:px-4 sm:py-3 bg-black/60 backdrop-blur">
      <div className="text-white font-extrabold leading-[1.05] text-2xl sm:text-3xl tracking-tight">
        <T>{rosterName}</T>
      </div>
      <T>{handle &&
              <div className="text-white/90 text-xs sm:text-sm">
          <T>{handle.startsWith("@") ? handle : `@${handle}`}</T>
        </div>}</T>

    </div>
  </div>

  {/* Platform icons (bottom-right) */}
  <div className="absolute right-3 bottom-3 flex items-center gap-2">
  <T>{p.instagram &&
            <button
              type="button"
              onClick={(e) => {e.preventDefault();open(p.instagram);}}
              className="h-10 w-10 rounded-full bg-white/95 hover:bg-white text-neutral-900 grid place-items-center shadow"
              aria-label="Open Instagram"
            >
      <Instagram size={16} />
    </button>}</T>

  <T>{p.tiktok &&
            <button
              type="button"
              onClick={(e) => {e.preventDefault();open(p.tiktok);}}
              className="h-10 w-10 rounded-full bg-white/95 hover:bg-white text-neutral-900 grid place-items-center shadow"
              aria-label="Open TikTok"
            >
      <TikTokIcon />
    </button>}</T>

  <T>{p.youtube &&
            <button
              type="button"
              onClick={(e) => {e.preventDefault();open(p.youtube);}}
              className="h-10 w-10 rounded-full bg-white/95 hover:bg-white text-neutral-900 grid place-items-center shadow"
              aria-label="Open YouTube"
            >
      <Youtube size={16} />
    </button>}</T>

</div>
</a>


      {/* Meta panel */}
  <div className="p-4 sm:p-5">
  <div className="flex items-start justify-between gap-3">
  <ShortlistButton creator={p} />
  <a
            href={profilePath}
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              window.weardOpenProfile?.(p);
            }}
            className="inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:opacity-90"
            style={gradient}
          ><T text=" View Profile " />

          </a>
</div>

      <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-2">
  <T>{ig > 0 &&
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-2.5">
      <div className="text-xs text-neutral-500 dark:text-neutral-400"><T text="Instagram" /></div>
      <div className="text-base font-semibold">
        <CountTo to={ig} format={shortFormat} />
      </div>
    </div>}</T>

  <T>{tt > 0 &&
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-2.5">
      <div className="text-xs text-neutral-500 dark:text-neutral-400"><T text="TikTok" /></div>
      <div className="text-base font-semibold">
        <CountTo to={tt} format={shortFormat} />
      </div>
    </div>}</T>

  <T>{yts > 0 &&
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-2.5">
      <div className="text-xs text-neutral-500 dark:text-neutral-400"><T text="YouTube" /></div>
      <div className="text-base font-semibold">
        <CountTo to={yts} format={shortFormat} />
      </div>
    </div>}</T>

</div>

        <div className="mt-2 text-xs text-neutral-500 dark:text-neutral-400"><T text=" Combined Following:" /><T>{
            " "}</T>
          <span className="font-semibold text-neutral-700 dark:text-neutral-200">
<CountTo to={total} format={(x) => x.toLocaleString()} />
          </span>
        </div>
      </div>
    </div>);

}

// ======= LOGO CAROUSEL =======
function LogoCarousel({ rowHeight = 76 }) {
  const uniqueLogos = useMemo(
    () => BRAND_LOGOS.filter(
      (logo, index, logos) => logos.findIndex(({ alt }) => alt.toLowerCase() === logo.alt.toLowerCase()) === index
    ),
    []
  );

  const logoSet = (duplicate = false) =>
  <div className="weard-logo-carousel__set" aria-hidden={duplicate || undefined}>
      <T>{uniqueLogos.map((logo) =>
      <div
        key={`${duplicate ? "duplicate-" : ""}${logo.alt}`}
        className="weard-logo-carousel__card"
      >
          <T>{logo.src &&
          <img
            src={logo.src}
            alt={duplicate ? "" : `${logo.alt} logo`}
            loading="lazy"
            decoding="async"
            className="weard-logo-carousel__logo"
            onError={(event) => {
              event.currentTarget.style.display = "none";
              const fallback = event.currentTarget.nextElementSibling;
              if (fallback) fallback.hidden = false;
            }}
          />}</T>

          <T>{logo.label && <span className="weard-logo-carousel__label" aria-hidden="true"><T>{logo.label}</T></span>}</T>
          <span className="weard-logo-carousel__fallback" hidden={Boolean(logo.src)}>
            <T>{logo.alt}</T>
          </span>
        </div>
      )}</T>
    </div>;


  return (
    <div
      className="weard-logo-carousel"
      style={{ "--logo-row-height": `${rowHeight}px` }}
    >
      <div className="weard-logo-stage" aria-label="Brand partners">
        <div className="weard-logo-carousel__track">
          <T>{logoSet()}</T>
          <T>{logoSet(true)}</T>
        </div>
      </div>
      <div className="weard-logo-carousel__footer">
        <p><T text="One growing network." /></p>
      </div>
    </div>);

}

function PrivacyPolicy() {
  const locale = useLocale();
  const updated = new Date(`${PRIVACY_POLICY_LAST_UPDATED}T00:00:00Z`).toLocaleDateString(locale === "zh-hans" ? "zh-CN" : locale === "zh-hant" ? "zh-HK" : "en-GB", {
    day: "2-digit", month: "long", year: "numeric", timeZone: "UTC"
  });

  return (
    <section className="max-w-3xl mx-auto px-4 pt-10 pb-20">
      <h1 className="text-3xl sm:text-4xl font-bold"><T text="Privacy Policy" /></h1>
      <p className="mt-1 text-sm text-neutral-500"><T text="Last updated: " /><T>{updated}</T></p>

      <p className="mt-6 text-neutral-700 dark:text-neutral-300"><T text=" WEARD Management (“WEARD”, “we”, “our”, “us”) is committed to protecting your personal information and respecting your privacy. This Privacy Policy explains what information we collect, how we use it, and your rights under data protection law, including the UK GDPR. " />


      </p>

      <h2 className="mt-8 text-xl font-semibold"><T text="Information We Collect" /></h2>
      <ul className="mt-3 list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
        <li><T text="Your name, email address, and contact details if you contact us or work with us." /></li>
        <li><T text="Basic business information when entering into contracts or collaborations." /></li>
        <li><T text="Limited analytics data when you visit our website (e.g. cookies, browser type, pages visited)." /></li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold"><T text="How We Use Your Information" /></h2>
      <ul className="mt-3 list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
        <li><T text="Respond to enquiries and manage communications." /></li>
        <li><T text="Carry out and manage collaborations, campaigns, or contracts." /></li>
        <li><T text="Maintain business records as legally required." /></li>
        <li><T text="Improve our website and services." /></li>
      </ul>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300"><T text=" We do not sell or share your personal data with third parties for marketing purposes. " />

      </p>

      <h2 className="mt-8 text-xl font-semibold"><T text="Data Retention" /></h2>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300"><T text=" We only retain your information for as long as is necessary for the purposes above, or as required by law. " />

      </p>

      <h2 className="mt-8 text-xl font-semibold"><T text="Your Rights" /></h2>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300"><T text=" Under the UK GDPR, you have the right to access, correct, delete, or object to the processing of your personal data, and to request data portability. " />


      </p>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300"><T text=" To exercise your rights, please contact us at" /><T>{
          " "}</T>
        <a className="underline" href="mailto:info@weardmgmt.com"><T text="info@weardmgmt.com" /></a><T text=". " />
      </p>

      <h2 className="mt-8 text-xl font-semibold"><T text="Cookies" /></h2>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300"><T text=" With your consent, HubSpot uses analytics cookies (including " />
        <code><T text="hubspotutk" /></code><T text=" and " /><code><T text="__hstc" /></code><T text=") to help us understand site use. Apollo's website visitor tracker may also process business-network and IP-derived company information. Neither service loads until you select “Accept” in our cookie banner. You may decline without losing access to the site. " />
      </p>

      <h2 className="mt-8 text-xl font-semibold"><T text="Contact Us" /></h2>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300"><T text=" If you have questions about this Privacy Policy or how we handle your data, contact" /><T>{
          " "}</T>
        <a className="underline" href="mailto:info@weardmgmt.com"><T text="info@weardmgmt.com" /></a><T text=". " />
      </p>
    </section>);

}

function Terms() {
  const locale = useLocale();
  const sectionClass = "mt-10 text-xl font-semibold";
  const copyClass = "mt-3 text-neutral-700 dark:text-neutral-300";
  const listClass = "mt-3 list-disc space-y-2 pl-6 text-neutral-700 dark:text-neutral-300";

  return (
    <section className="max-w-3xl mx-auto px-4 pt-10 pb-20">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-500"><T text="Legal" /></p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl"><T text="Website Terms of Use" /></h1>
      <p className="mt-2 text-sm text-neutral-500"><T text="Last updated: 11 September 2026" /></p>
      <p className={copyClass}><T text=" These terms govern your use of weardmgmt.com (the “Site”). By accessing or using the Site, you confirm that you accept these terms. If you do not accept them, please do not use the Site. " />

      </p>

      <h2 className={sectionClass}><T text="1. About us" /></h2>
      <p className={copyClass}><T text=" The Site is operated by WEARD Management Limited (“WEARD”, “we”, “us” or “our”), a company registered in England and Wales under company number 16730275. " />

      </p>

      <h2 className={sectionClass}><T text="2. Changes to these terms and the Site" /></h2>
      <p className={copyClass}><T text=" We may update these terms from time to time. The date above shows when they were last revised. We may also change, suspend or withdraw any part of the Site without notice. Please check this page whenever you use the Site to understand the terms that apply at that time. " />

      </p>

      <h2 className={sectionClass}><T text="3. Access to the Site" /></h2>
      <p className={copyClass}><T text=" The Site is made available free of charge. We do not guarantee that it, or any content on it, will always be available, uninterrupted, secure or error-free. You are responsible for arranging your own access to the Site and for ensuring that anyone who accesses it through your connection is aware of and complies with these terms. " />

      </p>

      <h2 className={sectionClass}><T text="4. Information on the Site" /></h2>
      <p className={copyClass}><T text=" Content is provided for general information only. It is not professional advice, a recommendation, or a binding offer. Although we take reasonable care to keep information current and accurate, we make no guarantee that it is complete, accurate or up to date. Creator profiles, audience figures, past work and availability may change. " />

      </p>

      <h2 className={sectionClass}><T text="5. Enquiries and services" /></h2>
      <p className={copyClass}><T text=" Sending an enquiry, submitting a creator profile or communicating with us through the Site does not create an agency relationship, contract, booking or guarantee of representation or creator availability. Any campaign, representation or other service will be subject to separate written terms agreed by the relevant parties. " />

      </p>

      <h2 className={sectionClass}><T text="6. Acceptable use" /></h2>
      <p className={copyClass}><T text="You must not use the Site:" /></p>
      <ul className={listClass}>
        <li><T text="in breach of any applicable law or regulation, or for any fraudulent or harmful purpose;" /></li>
        <li><T text="to introduce viruses, malicious code or other technologically harmful material;" /></li>
        <li><T text="to gain unauthorised access to the Site, its server, or any connected system or database;" /></li>
        <li><T text="to scrape, harvest or systematically extract data from the Site without our written permission; or" /></li>
        <li><T text="to infringe our rights or the rights of any creator, brand or third party." /></li>
      </ul>

      <h2 className={sectionClass}><T text="7. Intellectual property" /></h2>
      <p className={copyClass}><T text=" We are the owner or licensee of the intellectual property rights in the Site and its content, including text, branding, graphics, photographs, video and layout. Those rights are protected by intellectual property laws. You may view the Site and print or download reasonable extracts for your personal, non-commercial use. You must not modify, reproduce, republish, distribute, sell or commercially exploit Site content without our prior written permission or that of the relevant rights holder. Our status, and that of any identified contributor, must always be acknowledged. " />

      </p>

      <h2 className={sectionClass}><T text="8. Material you send us" /></h2>
      <p className={copyClass}><T text=" You are responsible for information and files you submit through the Site. You confirm that you have the right to send them, that they are accurate to the best of your knowledge, and that they do not infringe another person’s rights. Submission does not transfer ownership to us, but you permit us to review, copy and internally share the material as reasonably necessary to respond to your enquiry or assess a proposed collaboration. Personal information is handled in accordance with our Privacy Policy. " />

      </p>

      <h2 className={sectionClass}><T text="9. Third-party websites and external links" /></h2>
      <p className={copyClass}><T text=" The Site may contain links to social platforms, creator profiles, brand websites and other third-party sites. These links are provided for convenience and information only and do not mean that we endorse or control those sites. Third-party sites have their own terms and privacy practices. We are not responsible for their availability, security, content, accuracy, products, services or practices, or for loss or damage arising from your use of them. You should review the applicable terms and policies before using a third-party site or making a transaction. " />

      </p>

      <h2 className={sectionClass}><T text="10. Our responsibility for loss or damage" /></h2>
      <p className={copyClass}><T text=" Nothing in these terms excludes or limits liability where it would be unlawful to do so, including liability for death or personal injury caused by negligence, fraud or fraudulent misrepresentation. " />

      </p>
      <p className={copyClass}><T text=" If you use the Site for business purposes, to the fullest extent permitted by law we exclude implied warranties and are not liable for loss of profits, sales, business, revenue, anticipated savings, business opportunity, goodwill or reputation, or for indirect or consequential loss arising from use of, or inability to use, the Site or reliance on its content. " />

      </p>
      <p className={copyClass}><T text=" If you use the Site as a consumer, we are responsible for loss or damage that is a foreseeable result of our breach of these terms or failure to use reasonable care and skill, but not for loss or damage that is not foreseeable. The Site is provided for private use as well as business enquiries; we are not liable to consumers for business losses. " />

      </p>

      <h2 className={sectionClass}><T text="11. Privacy and cookies" /></h2>
      <p className={copyClass}><T text=" Our " />
        <a className="underline underline-offset-2" href={localizedPath("/privacy", siteLocale(locale))}><T text="Privacy Policy" /></a><T text=" explains how we collect and use personal information and how our optional analytics technologies operate. " />
      </p>

      <h2 className={sectionClass}><T text="12. Breach of these terms" /></h2>
      <p className={copyClass}><T text=" If we reasonably believe that you have breached these terms, we may suspend or block your access to the Site and take any other action reasonably necessary to protect the Site, our users and our rights. " />

      </p>

      <h2 className={sectionClass}><T text="13. Governing law and courts" /></h2>
      <p className={copyClass}><T text=" These terms and any non-contractual dispute arising from them are governed by the laws of England and Wales. If you are a consumer, you may also benefit from mandatory protections under the law of the country where you live and may bring proceedings in the courts available to you under applicable law. If you use the Site for business purposes, the courts of England and Wales have exclusive jurisdiction. " />

      </p>

      <h2 className={sectionClass}><T text="14. Contact" /></h2>
      <p className={copyClass}><T text=" Questions about these terms may be sent to " />
        <a className="underline underline-offset-2" href="mailto:info@weardmgmt.com"><T text="info@weardmgmt.com" /></a><T text=". " />
      </p>
    </section>);

}
// ======= CONTACT =======
function Contact({ creatorName = "", creatorNames = [], initialMode = "default" }) {
  const tr = useText();
  const [mode, setMode] = useState(initialMode);
  const isShortlist = creatorNames.length > 1;
  const [isSendingBrand, setIsSendingBrand] = useState(false);
  const [isSendingTalent, setIsSendingTalent] = useState(false);
  const [brandNotice, setBrandNotice] = useState("");
  const [talentNotice, setTalentNotice] = useState("");
  const [talentStatsFiles, setTalentStatsFiles] = useState([]);
  const [form, setForm] = useState({
    brand: "",
    role: "",
    email: "",
    number: "",
    budget: "",
    timeline: "",
    outline: creatorName ? tr("I'm interested in collaborating with ${creatorName}.", { creatorName }) : ""
  });
  const [talent, setTalent] = useState({
    name: "",
    email: "",
    number: "",
    primaryProfile: "",
    ig: "",
    tt: "",
    other: "",
    category: "",
    location: "",
    availability: "",
    notes: "",
    audience: "",
    statsSummary: "",
    whyWeard: ""
  });

  function sendMailto(subject, body) {
    try {
      window.location.href = `mailto:info@weardmgmt.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return tr("Your enquiry has not been sent yet. Send it from your email app. If no draft opens, email info@weardmgmt.com directly. Attach any screenshots manually.");
    } catch {
      return tr("Your enquiry has not been sent. Please email info@weardmgmt.com directly and attach any screenshots manually.");
    }
  }

  async function sendEmail(kind, templateParams) {
    if (FORMSPREE_ENDPOINT) {
      const endpoint = new URL(FORMSPREE_ENDPOINT);
      if (endpoint.origin !== "https://formspree.io" || !/^\/f\/[a-zA-Z0-9]+$/.test(endpoint.pathname)) {
        throw new Error("Invalid form endpoint");
      }
      const data = new FormData();
      data.set("kind", kind);
      for (const [key, value] of Object.entries(templateParams)) {
        if (key !== "stats_screenshots") data.set(key, String(value ?? ""));
      }
      data.set("_subject", templateParams.subject);
      if (kind === "talent") {
        for (const file of talentStatsFiles) data.append("attachment", file, file.name);
      }
      const response = await fetch(endpoint.href, { method: "POST", headers: { Accept: "application/json" }, body: data });
      if (!response.ok) throw new Error("Email send failed");
      return;
    }
    const response = await fetch(CONTACT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ kind, website: "", fields: templateParams })
    });

    if (!response.ok) {
      throw new Error("Email send failed");
    }
  }

  async function handleBrandSubmit(e) {
    e.preventDefault();
    const safeForm = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, normalizeTextField(value, key === "outline" ? 3000 : 300)])
    );
    if (!safeForm.brand || !safeForm.email || !safeForm.outline) {
      alert(tr("Please fill required fields."));
      return;
    }
    if (!isValidEmail(safeForm.email)) {
      alert(tr("Please enter a valid email address."));
      return;
    }
    setBrandNotice("");
    const subject = `${creatorName ? `Enquiry about ${creatorName}` : "WEARD Brief"} - ${safeForm.brand}`;
    const body =
    `Brand: ${safeForm.brand}\n` +
    `Role: ${safeForm.role}\n` +
    `Email: ${safeForm.email}\n` +
    `Number: ${safeForm.number}\n` +
    `Budget: ${safeForm.budget}\n\n` +
    `Creator: ${creatorName || "Open brief"}\n` +
    `Timeline: ${safeForm.timeline}\n\n` +
    `Outline:\n${safeForm.outline}`;

    if (EMAIL_HANDOFF) {
      setBrandNotice(sendMailto(subject, body));
      return;
    }

    try {
      setIsSendingBrand(true);
      await sendEmail("brand", {
        subject,
        brand: safeForm.brand,
        role: safeForm.role,
        email: safeForm.email,
        number: safeForm.number,
        budget: safeForm.budget,
        creator: creatorName,
        timeline: safeForm.timeline,
        outline: safeForm.outline,
        message: body
      });
      setBrandNotice(tr("Submission completed."));
    } catch {
      setBrandNotice(tr("Your enquiry has not been sent. Please try again, or email info@weardmgmt.com directly."));
    } finally {
      setIsSendingBrand(false);
    }
  }

  function handleTalentStatsFiles(e) {
    const files = Array.from(e.target.files || []);
    const accepted = [];
    for (const file of files.slice(0, TALENT_STATS_MAX_FILES)) {
      if (!TALENT_STATS_ALLOWED_TYPES.has(file.type)) {
        alert(tr("Please upload only JPG, PNG, or WebP screenshots."));
        e.target.value = "";
        return;
      }
      if (file.size > TALENT_STATS_MAX_FILE_SIZE) {
        alert(tr(`Each screenshot must be ${formatFileSize(TALENT_STATS_MAX_FILE_SIZE)} or smaller.`));
        e.target.value = "";
        return;
      }
      accepted.push(file);
    }
    if (files.length > TALENT_STATS_MAX_FILES) {
      alert(tr(`Please upload up to ${TALENT_STATS_MAX_FILES} screenshots.`));
    }
    setTalentStatsFiles(accepted);
  }

  async function handleTalentSubmit(e) {
    e.preventDefault();
    const safeTalent = Object.fromEntries(
      Object.entries(talent).map(([key, value]) => [key, normalizeTextField(value, ["audience", "statsSummary", "whyWeard", "notes"].includes(key) ? 3000 : 300)])
    );
    if (!safeTalent.name || !safeTalent.email || !safeTalent.primaryProfile || !safeTalent.category) {
      alert(tr("Please complete name, email, a primary social profile, and category."));
      return;
    }
    if (!isValidEmail(safeTalent.email)) {
      alert(tr("Please enter a valid email address."));
      return;
    }
    if (![safeTalent.primaryProfile, safeTalent.ig, safeTalent.tt, safeTalent.other].every(isValidHttpUrl)) {
      alert(tr("Please use secure https:// links for social profiles."));
      return;
    }
    setTalentNotice("");
    const subject = `Join the Roster - ${safeTalent.name}`;
    const body =
    `Name: ${safeTalent.name}\n` +
    `Email: ${safeTalent.email}\n` +
    `Number: ${safeTalent.number}\n` +
    `Primary social profile: ${safeTalent.primaryProfile}\n` +
    `Instagram: ${safeTalent.ig}\n` +
    `TikTok: ${safeTalent.tt}\n` +
    `Other: ${safeTalent.other}\n` +
    `Category: ${safeTalent.category}\n\n` +
    `Audience demographic / stats: ${safeTalent.audience}\n` +
    `Stats summary: ${safeTalent.statsSummary}\n` +
    `Stats screenshots: ${talentStatsFiles.length ? talentStatsFiles.map((file) => `${file.name} (${formatFileSize(file.size)})`).join(", ") : "None uploaded"}\n` +
    `Location: ${safeTalent.location}\n` +
    `Availability: ${safeTalent.availability}\n\n` +
    `Why WEARD:\n${safeTalent.whyWeard}\n\n` +
    `Notes:\n${safeTalent.notes}`;

    if (EMAIL_HANDOFF) {
      setTalentNotice(sendMailto(subject, body));
      return;
    }

    try {
      setIsSendingTalent(true);
      await sendEmail("talent", {
        subject,
        name: safeTalent.name,
        email: safeTalent.email,
        number: safeTalent.number,
        primary_profile: safeTalent.primaryProfile,
        instagram: safeTalent.ig,
        tiktok: safeTalent.tt,
        other: safeTalent.other,
        category: safeTalent.category,
        location: safeTalent.location,
        availability: safeTalent.availability,
        audience: safeTalent.audience,
        stats_summary: safeTalent.statsSummary,
        stats_screenshots: !FORMSPREE_ENDPOINT && talentStatsFiles.length ?
        await Promise.all(talentStatsFiles.map(async (file) => ({
          name: file.name.replace(/[^a-zA-Z0-9._-]/g, "_"),
          type: file.type,
          size: file.size,
          data: await fileToBase64(file)
        }))) :
        [],
        stats_screenshot_names: talentStatsFiles.map((file) => file.name).join(", "),
        why_weard: safeTalent.whyWeard,
        notes: safeTalent.notes,
        message: body
      });
      setTalentNotice(tr("Submission completed."));
    } catch {
      setTalentNotice(tr("Your application has not been sent. Please try again, or email info@weardmgmt.com directly with your screenshots."));
    } finally {
      setIsSendingTalent(false);
    }
  }

  return (
    <section className="dark culture-page contact-page max-w-7xl mx-auto px-4 pt-14 pb-24 sm:pt-20 sm:pb-28" id="contact">
      <div className="rounded-2xl bg-transparent">
        <div className="px-4 pt-4 pb-8 sm:px-8 sm:pt-8 sm:pb-12 lg:px-10">
          <div className="text-[10px] sm:text-xs uppercase tracking-[0.35em] text-neutral-500"><T text=" UK ↔ APAC · CREATOR CAMPAIGNS · TALENT MANAGEMENT " />

          </div>
          <h1 className="mt-4 text-5xl sm:text-7xl font-black uppercase leading-[0.92] tracking-tight text-neutral-900 dark:text-white whitespace-pre-line">
            <T>{mode === "talent" ? tr("WANT TO JOIN\nTHE ROSTER?") : isShortlist ? tr("ENQUIRE ABOUT\nYOUR SHORTLIST") : creatorName ? tr("ENQUIRE ABOUT\n${creatorName}", { creatorName }) : tr("LET’S BUILD\nSOMETHING")}</T>
          </h1>
          <p className="mt-5 max-w-2xl text-sm sm:text-base text-neutral-600 dark:text-neutral-300">
            <T>{mode === "talent" ?
              "Tell us about you." :
              mode === "brand" ?
              "Creator campaigns shaped by strategy, culture, and creators voices." :
              "Campaigns, partnerships, and creative collaborations built to connect with your audience."}</T>
          </p>
          <T>{isShortlist && mode !== "talent" &&
            <p className="mt-3 max-w-2xl text-sm sm:text-base font-semibold text-neutral-800 dark:text-white">
              {tr("${creatorNames.length} creators: ${creatorName}", { "creatorNames.length": creatorNames.length, creatorName })}
            </p>}</T>

          <T>{EMAIL_HANDOFF && <p className="mt-4 text-sm text-neutral-500"><T text="This form prepares an email draft. You must send it from your email app; attach screenshots there." /></p>}</T>
          <div className="mt-8 flex flex-wrap gap-6 sm:gap-10 text-xl sm:text-2xl font-semibold uppercase tracking-[0.08em]" role="group" aria-label="Contact mode">
            <button
              onClick={() => setMode("brand")}
              className={`pb-1 border-b transition-colors ${
              mode === "brand" ?
              "border-neutral-900 text-neutral-900 dark:text-white dark:border-white" :
              "border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white"}`
              }
              aria-pressed={mode === "brand"}
            ><T text=" FOR BRANDS / AGENCIES " />

            </button>
            <button
              onClick={() => setMode("talent")}
              className={`pb-1 border-b transition-colors ${
              mode === "talent" ?
              "border-neutral-900 text-neutral-900 dark:text-white dark:border-white" :
              "border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white"}`
              }
              aria-pressed={mode === "talent"}
            ><T text=" WANT TO JOIN THE ROSTER? " />

            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-4 pb-4 sm:px-8 sm:pb-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <T>{mode === "talent" ?
              <form className="grid gap-4 max-w-2xl" onSubmit={handleTalentSubmit}>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Full Name " />
                      <span className="text-red-500"><T text="*" /></span>
                  </span>
                  <input
                      required
                      placeholder={tr("e.g., Alex Morgan")}
                      className={INPUT_CLS}
                      name="name"
                      value={talent.name}
                      onChange={(e) => setTalent({ ...talent, name: e.target.value })}
                      autoComplete="name"
                    />
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Your Email " />
                      <span className="text-red-500"><T text="*" /></span>
                  </span>
                  <input
                      required
                      type="email"
                      placeholder={tr("you@email.com")}
                      className={INPUT_CLS}
                      name="email"
                      value={talent.email}
                      onChange={(e) => setTalent({ ...talent, email: e.target.value })}
                      autoComplete="email"
                    />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Primary social profile " />
                      <span className="text-red-500"><T text="*" /></span>
                  </span>
                  <input
                      required
                      type="url"
                      placeholder={tr("https://tiktok.com/@username")}
                      className={INPUT_CLS}
                      name="primaryProfile"
                      value={talent.primaryProfile}
                      onChange={(e) => setTalent({ ...talent, primaryProfile: e.target.value })}
                    />
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text="Instagram URL (optional)" /></span>
                  <input
                      type="url"
                      placeholder={tr("https://instagram.com/username")}
                      className={INPUT_CLS}
                      name="ig"
                      value={talent.ig}
                      onChange={(e) => setTalent({ ...talent, ig: e.target.value })}
                    />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text="TikTok URL (optional)" /></span>
                  <input type="url" placeholder={tr("https://tiktok.com/@username")} className={INPUT_CLS} name="tt" value={talent.tt} onChange={(e) => setTalent({ ...talent, tt: e.target.value })} />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text="Other platform (optional)" /></span>
                  <input type="url" placeholder={tr("https://youtube.com/@username")} className={INPUT_CLS} name="other" value={talent.other} onChange={(e) => setTalent({ ...talent, other: e.target.value })} />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Category " />
                      <span className="text-red-500"><T text="*" /></span>
                  </span>
                  <select
                      required
                      className={INPUT_CLS}
                      name="category"
                      value={talent.category}
                      onChange={(e) =>
                      setTalent({ ...talent, category: e.target.value })
                      }
                    >
                    <option value=""><T text="Select…" /></option>
                    <T>{CATEGORIES.map((c) =>
                        <option key={c.key}><T>{c.label}</T></option>
                        )}</T>
                  </select>
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text="Audience info" /></span>
                  <input
                      placeholder={tr("e.g., 70% UK women 18-34")}
                      className={INPUT_CLS}
                      name="audience"
                      value={talent.audience}
                      onChange={(e) => setTalent({ ...talent, audience: e.target.value })}
                    />
                </label>
              </div>

              <div className="rounded-3xl border border-neutral-200/80 bg-white/85 p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-neutral-950 text-white">
                    <UploadCloud size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral-900"><T text=" Audience demographic / stats " />

                      </p>
                    <p className="mt-1 text-xs leading-5 text-neutral-500"><T text=" Add screenshots from Instagram, TikTok, or YouTube analytics so we can review audience fit. JPG, PNG, or WebP only. Up to 3 files, max 1 MB each. " />

                      </p>
                  </div>
                </div>
                <label className="mt-4 grid gap-1">
                  <span className="text-sm font-medium"><T text="Stats summary" /></span>
                  <textarea
                      placeholder={tr("e.g., top countries, age split, gender split, monthly views, engagement rate")}
                      className={`${INPUT_CLS} min-h-24`}
                      name="statsSummary"
                      value={talent.statsSummary}
                      onChange={(e) => setTalent({ ...talent, statsSummary: e.target.value })}
                      maxLength={1500}
                    />
                </label>
                <label className="mt-4 grid gap-2 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                  <span className="font-medium text-neutral-900"><T text="Upload stats screenshots" /></span>
                  <input
                      type="file"
                      name="statsScreenshots"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-neutral-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                      onChange={handleTalentStatsFiles}
                    />
                </label>
                <T>{talentStatsFiles.length ?
                    <ul className="mt-3 space-y-2 text-xs text-neutral-600">
                    <T>{talentStatsFiles.map((file) =>
                        <li key={`${file.name}-${file.size}`} className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3 py-2">
                        <span className="truncate"><T>{file.name}</T></span>
                        <span className="shrink-0 text-neutral-400"><T>{formatFileSize(file.size)}</T></span>
                      </li>
                        )}</T>
                  </ul> :
                    null}</T>
                <div className="mt-3 flex items-start gap-2 text-xs leading-5 text-neutral-500">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
                  <span><T text=" For safety, uploads are limited to image screenshots only. Do not upload passwords, addresses, bank details, or private messages. " />

                    </span>
                </div>
              </div>

              <label className="grid gap-1">
                <span className="text-sm font-medium"><T text="Why WEARD?" /></span>
                <textarea
                    placeholder={tr("Tell us why you'd like to join.")}
                    className={`${INPUT_CLS} min-h-28`}
                    name="whyWeard"
                    value={talent.whyWeard}
                    onChange={(e) => setTalent({ ...talent, whyWeard: e.target.value })}
                  />
              </label>
              <label className="grid gap-1">
                <span className="text-sm font-medium"><T text="Notes" /></span>
                <textarea
                    placeholder={tr("Niche, availability, recent work…")}
                    className={`${INPUT_CLS} min-h-36`}
                    name="notes"
                    value={talent.notes}
                    onChange={(e) => setTalent({ ...talent, notes: e.target.value })}
                    maxLength={1500}
                  />
              </label>
              <div className="flex items-center gap-3">
                <button className={`${BTN_PRIMARY_CLS} disabled:opacity-60 disabled:cursor-not-allowed`} disabled={isSendingTalent}>
                  <T>{isSendingTalent ? "Sending..." : EMAIL_HANDOFF ? "Open email draft" : "Submit"}</T>
                </button>
              </div>
              <T>{talentNotice ? <p role="status" className="text-sm text-neutral-500"><T>{talentNotice}</T></p> : null}</T>
              </form> :

              <form className="grid gap-4 max-w-2xl" onSubmit={handleBrandSubmit}>
              <label className="grid gap-1">
                <span className="text-sm font-medium"><T text=" Company / Brand " />
                    <span className="text-red-500"><T text="*" /></span>
                </span>
                <input
                    required
                    placeholder={tr("e.g., Weard Mgmt")}
                    className={INPUT_CLS}
                    name="brand"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    autoComplete="organization"
                  />
              </label>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text="Your Role" /></span>
                  <input
                      placeholder={tr("e.g., Brand Manager")}
                      className={INPUT_CLS}
                      name="role"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      autoComplete="organization-title"
                    />
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Your Email " />
                      <span className="text-red-500"><T text="*" /></span>
                  </span>
                  <input
                      required
                      type="email"
                      placeholder={tr("name@company.com")}
                      className={INPUT_CLS}
                      name="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      autoComplete="email"
                    />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Your Number (optional) " />

                    </span>
                  <input
                      placeholder={tr("+44 …")}
                      className={INPUT_CLS}
                      name="number"
                      value={form.number}
                      onChange={(e) => setForm({ ...form, number: e.target.value })}
                      inputMode="tel"
                      pattern="^[0-9+()\-.\s]{6,}$"
                      title="Please enter a valid phone number"
                      autoComplete="tel"
                    />
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium"><T text=" Indicative budget (optional) " />

                    </span>
                  <select
                      className={INPUT_CLS}
                      name="budget"
                      value={form.budget}
                      onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    >
                    <option value=""><T text="Select…" /></option>
                    <option value="Under £1,000"><T text="Under £1,000" /></option>
                    <option value="£1,000–£2,500"><T text="£1,000–£2,500" /></option>
                    <option value="£2,500–£5,000"><T text="£2,500–£5,000" /></option>
                    <option value="Not sure yet"><T text="Not sure yet" /></option>
                    <option value="£5k-£10k"><T text="£5k-£10k" /></option>
                    <option value="£10k-£25k"><T text="£10k-£25k" /></option>
                    <option value="£25k-£50k"><T text="£25k-£50k" /></option>
                    <option value="£50k+"><T text="£50k+" /></option>
                  </select>
                </label>
              </div>

              <label className="grid gap-1">
                <span className="text-sm font-medium"><T text="Timeline (optional)" /></span>
                <input
                    placeholder={tr("e.g., Launching in Q3")}
                    className={INPUT_CLS}
                    name="timeline"
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                  />
              </label>

              <label className="grid gap-1">
                <span className="text-sm font-medium"><T text=" Campaign outline " />
                    <span className="text-red-500"><T text="*" /></span>
                </span>
                <textarea
                    required
                    placeholder={tr("Campaign goal, deliverables, timing…")}
                    className={`${INPUT_CLS} min-h-36`}
                    name="outline"
                    value={form.outline}
                    onChange={(e) => setForm({ ...form, outline: e.target.value })}
                    maxLength={2000}
                    aria-describedby="brand-outline-count"
                  />
                <span
                    id="brand-outline-count"
                    className="text-xs text-neutral-400 self-end"
                  >
                  <T>{form.outline.length}</T><T text="/2000 " />
                  </span>
              </label>

              <div className="flex items-center gap-3">
                <button
                    className={`${BTN_PRIMARY_CLS} disabled:opacity-60 disabled:cursor-not-allowed`}
                    disabled={isSendingBrand}
                  >
                  <T>{isSendingBrand ? "Sending..." : EMAIL_HANDOFF ? "Open email draft" : "Send Brief"}</T>
                </button>
                <a href="mailto:info@weardmgmt.com" className="text-sm underline"><T text=" Email instead " />

                  </a>
              </div>
              <T>{brandNotice ?
                  <p role="status" className="text-sm text-neutral-500"><T>{brandNotice}</T></p> :
                  null}</T>

              </form>}</T>


            <aside className="space-y-4">
              <div className="rounded-2xl border border-black/5 bg-white/55 px-5 py-5 text-sm text-neutral-700 shadow-[0_8px_26px_-18px_rgba(0,0,0,0.45)] backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200">
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white"><T text=" Prefer email? " />

                </h3>
                <p className="mt-2"><T text=" Send us a note at" /><T>{
                    " "}</T>
                  <a className="underline" href="mailto:info@weardmgmt.com"><T text=" info@weardmgmt.com " />

                  </a><T text=" . " />

                </p>
                <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400"><T text=" We only use your details to respond to your enquiry. " />

                </p>
              </div>
              <div className="rounded-2xl border border-black/5 bg-white/55 px-5 py-5 text-sm text-neutral-700 shadow-[0_8px_26px_-18px_rgba(0,0,0,0.45)] backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200">
                <ul className="mt-2 space-y-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <li><T text="• Campaign rollout plan with clear deliverables." /></li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>);

}
function Footer({ onNav }) {
  const t = useTranslations("common");
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-6 items-start">
        <div>
          <div className={cn("inline-block font-black tracking-widest", TEXT_GRAD)}><T text="WEARD" /></div>
          <div className="text-xs uppercase tracking-[0.25em] text-neutral-500"><T text="Management" /></div>
        </div>
        <div className="text-sm text-neutral-600 dark:text-neutral-400 text-center md:text-left">
          <div><T text="© " /><T>{new Date().getFullYear()}</T> <T>{t("footer.rights")}</T></div>
          <div className="mt-1"><T>{t("footer.tagline")}</T></div>
        </div>
        <div className="flex gap-4 text-sm justify-start md:justify-end">
          <SiteLink to="contact" onNav={onNav} className="underline"><T>{t("navigation.contact")}</T></SiteLink>
          <SiteLink to="privacy" onNav={onNav} className="underline"><T text="Privacy" /></SiteLink>
          <SiteLink to="terms" onNav={onNav} className="underline"><T text="Terms" /></SiteLink>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 pb-5 text-center md:text-right text-[11px] tracking-[0.04em] text-neutral-400 dark:text-neutral-500">
        Powered by{" "}
        <a
          href="https://www.mtsoln.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold transition-colors hover:text-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
        >Mercury</a>
      </div>
    </footer>);

}
