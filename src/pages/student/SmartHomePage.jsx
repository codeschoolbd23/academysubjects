import SceneryBannerSlider from "../../components/shared/SceneryBannerSlider.jsx";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import Footer from "../../components/shared/Footer";
import { detectUserSide, HOME_CONFIGS } from "../../utils/homeConfigs";
import { getUserAccessState } from "../../utils/permissionHelper";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader.jsx";

const CARD_STYLES = [
  {
    grad: " ",
    soft: " ",
    bar: " ",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    grad: " ",
    soft: " ",
    bar: " ",
    icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  },
  {
    grad: " ",
    soft: " ",
    bar: " ",
    icon: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    grad: " ",
    soft: " ",
    bar: " ",
    icon: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  },
  {
    grad: " ",
    soft: " ",
    bar: " ",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  },
  {
    grad: " ",
    soft: " ",
    bar: " ",
    icon: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
  },
];

function getDashboardCardImage(card) {
  const label = `${card?.title || ""} ${card?.tag || ""} ${card?.path || ""}`
    .normalize("NFC")
    .toLowerCase();
  const pth = String(card?.path || "").trim();

  const makeSvg = (bg1, bg2, bg3, accent1, accent2, inner) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 190">
        <defs>
          <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="55%" stop-color="${bg2}"/>
            <stop offset="100%" stop-color="${bg3}"/>
          </linearGradient>
          <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="50%" stop-color="#facc15"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <rect width="420" height="190" fill="url(#cardBg)"/>
        <circle cx="370" cy="28" r="72" fill="${accent1}" fill-opacity="0.14"/>
        <circle cx="46" cy="168" r="64" fill="${accent2}" fill-opacity="0.14"/>
        ${inner}
      </svg>`,
    );

  // ?. ?????????? / ?????????? (?????? ??? + ?? ??????? + ????????)
  if (
    pth === "/leaderboard" ||
    /(leaderboard|ranking|লিডারবোর্ড|মেধাতালিকা)/.test(label)
  ) {
    return makeSvg(
      "#1e0904",
      "#7c2d12",
      "#b45309",
      "#facc15",
      "#fb923c",
      `<g>
        <defs>
          <radialGradient id="mpFireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
            <stop offset="35%" stop-color="#fde047" stop-opacity="0.65"/>
            <stop offset="70%" stop-color="#fb923c" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="mpRayGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
            <stop offset="45%" stop-color="#fde047" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="mpRayPink" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
            <stop offset="45%" stop-color="#f472b6" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#e11d48" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="mpRayCyan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
            <stop offset="45%" stop-color="#38bdf8" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <g transform="translate(262, 34)">
          <rect x="0" y="0" width="126" height="44" rx="14" fill="#059669" stroke="#6ee7b7" stroke-width="2"/>
          <circle cx="22" cy="22" r="11" fill="#ffffff"/>
          <path d="M17 22l3.5 3.5 7-7" stroke="#059669" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="40" y="19" font-family="sans-serif" font-size="9" font-weight="900" fill="#ffffff">SUCCESS</text>
          <text x="40" y="32" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fef08a">WINNER #1</text>
        </g>

        <g transform="translate(88, 56)">
          <circle cx="0" cy="0" r="36" fill="url(#mpFireGlow)">
            <animate attributeName="r" values="10;44;12" dur="1.8s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.2;1;0.1" dur="1.8s" repeatCount="indefinite"/>
          </circle>
          <g transform="rotate(0)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayGold)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(22.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayCyan)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(45)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayPink)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(67.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayGold)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(90)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayCyan)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(112.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayPink)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(135)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayGold)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(157.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayCyan)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(180)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayPink)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(202.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayGold)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(225)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayCyan)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(247.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayPink)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(270)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayGold)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(292.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayCyan)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g><g transform="rotate(315)"><line x1="4" y1="0" x2="52" y2="0" stroke="url(#mpRayPink)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="52 52"><animate attributeName="stroke-dashoffset" values="52;0;-52" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line><circle cx="8" cy="0" r="1.8" fill="#ffffff"><animate attributeName="cx" values="6;57" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle></g><g transform="rotate(337.5)"><line x1="4" y1="0" x2="36" y2="0" stroke="url(#mpRayGold)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="36 36"><animate attributeName="stroke-dashoffset" values="36;0;-36" keyTimes="0;0.55;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.25;0.7;1" dur="1.8s" repeatCount="indefinite"/></line></g>
          <circle cx="0" cy="0" r="4.5" fill="#ffffff">
            <animate attributeName="r" values="2;6;2" dur="1.8s" repeatCount="indefinite"/>
          </circle>
        </g>

        <g transform="translate(234, 38)">
          <circle cx="0" cy="0" r="22" fill="url(#mpFireGlow)">
            <animate attributeName="r" values="6;26;8" dur="1.5s" begin="0.45s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.1;0.95;0" dur="1.5s" begin="0.45s" repeatCount="indefinite"/>
          </circle>
          <g transform="rotate(0)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayGold)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(30)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayCyan)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(60)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayGold)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(90)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayCyan)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(120)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayGold)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(150)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayCyan)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(180)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayGold)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(210)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayCyan)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(240)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayGold)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(270)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayCyan)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(300)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayGold)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g><g transform="rotate(330)"><line x1="3" y1="0" x2="28" y2="0" stroke="url(#mpRayCyan)" stroke-width="2" stroke-linecap="round" stroke-dasharray="28 28"><animate attributeName="stroke-dashoffset" values="28;0;-28" keyTimes="0;0.55;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.3;1" dur="1.5s" begin="0.45s" repeatCount="indefinite"/></line></g>
          <circle cx="0" cy="0" r="3" fill="#ffffff"/>
        </g>

        <g transform="translate(150, 26)">
          <g>
            <animateTransform attributeName="transform" type="translate" values="0,2; 0,-4; 0,2" dur="2.2s" repeatCount="indefinite"/>
            <path d="M22 14h48v24c0 14-11 25-24 25S22 52 22 38V14z" fill="url(#gold)" stroke="#ffffff" stroke-width="1.8"/>
            <path d="M22 20H11c0 12 6 18 13 19M70 20h11c0 12-6 18-13 19" fill="none" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
            <polygon points="46,24 49,32 58,32 51,37 53,45 46,40 39,45 41,37 34,32 43,32" fill="#92400e"/>
            <rect x="41" y="63" width="10" height="12" fill="#f59e0b"/>
            <rect x="30" y="74" width="32" height="7" rx="3.5" fill="#fde047"/>
          </g>

          <rect x="-46" y="102" width="52" height="44" rx="10" fill="#ffffff" fill-opacity="0.16"/>
          <text x="-20" y="128" font-family="sans-serif" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">2</text>

          <rect x="14" y="86" width="64" height="60" rx="12" fill="#ffffff"/>
          <text x="46" y="122" font-family="sans-serif" font-size="20" font-weight="900" fill="#b45309" text-anchor="middle">1</text>

          <rect x="86" y="108" width="52" height="38" rx="10" fill="#ffffff" fill-opacity="0.16"/>
          <text x="112" y="131" font-family="sans-serif" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">3</text>
        </g>
      </g>`,
    );
  }

  // ?. ????? ??????? (/admission ? Medical, Engineering, University ??????? ????? ????)
  if (pth === "/admission") {
    const isEngTrack = /engineer|ইঞ্জিনি/.test(label);
    const isUniTrack = /university|varsity|বিশ্ববিদ্যাল/.test(label);

    if (isEngTrack) {
      return makeSvg(
        "#060d24",
        "#1e1b4b",
        "#0284c7",
        "#38bdf8",
        "#facc15",
        `<g>
          <g transform="translate(50, 22)">
            <rect x="0" y="0" width="156" height="130" rx="18" fill="#091534" stroke="#38bdf8" stroke-width="2"/>
            <g transform="translate(62, 54)">
              <g>
                <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="6s" repeatCount="indefinite"/>
                <circle cx="0" cy="0" r="21" fill="none" stroke="#facc15" stroke-width="5" stroke-dasharray="7 5"/>
                <circle cx="0" cy="0" r="13" fill="#0f294a" stroke="#fde047" stroke-width="2.2"/>
                <circle cx="0" cy="0" r="4.5" fill="#facc15"/>
              </g>
            </g>
            <g transform="translate(102, 38)">
              <g>
                <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="4s" repeatCount="indefinite"/>
                <circle cx="0" cy="0" r="13" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="5 4"/>
                <circle cx="0" cy="0" r="7.5" fill="#091534" stroke="#7dd3fc" stroke-width="1.8"/>
              </g>
            </g>
            <polyline points="16,96 46,96 58,82 88,82 100,96 140,96" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="140" stroke-dashoffset="140">
              <animate attributeName="stroke-dashoffset" values="140;0;-140" dur="2.5s" repeatCount="indefinite"/>
            </polyline>
            <text x="78" y="119" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">BUET &amp; ENGINEERING</text>
          </g>
          <g transform="translate(226, 22)">
            <rect x="0" y="0" width="144" height="130" rx="16" fill="#ffffff"/>
            <g transform="translate(72, 62)">
              <animateTransform attributeName="transform" type="translate" values="72,64; 72,58; 72,64" dur="2.4s" repeatCount="indefinite"/>
              <polygon points="0,-24 24,-11 0,2 4,-11" fill="#38bdf8"/>
              <polygon points="4,-11 0,2 0,26 4,13" fill="#1d4ed8"/>
              <polygon points="24,-11 0,2 0,26 24,13" fill="#0f172a"/>
            </g>
            <rect x="14" y="102" width="116" height="18" rx="9" fill="#060d24"/>
            <text x="72" y="114" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#38bdf8" text-anchor="middle">ENGINEERING PREP</text>
          </g>
        </g>`,
      );
    }

    if (isUniTrack) {
      return makeSvg(
        "#190836",
        "#4c1d95",
        "#9d174d",
        "#facc15",
        "#f472b6",
        `<g>
          <g transform="translate(50, 22)">
            <rect x="0" y="0" width="156" height="130" rx="18" fill="#270e4f" stroke="#f472b6" stroke-width="2"/>
            <g transform="translate(78, 52)">
              <animateTransform attributeName="transform" type="translate" values="78,54; 78,46; 78,54" dur="2.3s" repeatCount="indefinite"/>
              <polygon points="0,-20 36,-4 0,12 -36,-4" fill="#facc15" stroke="#ffffff" stroke-width="1.5"/>
              <path d="M-20 4 V18 C-20 25, 20 25, 20 18 V4" fill="#1e1b4b" stroke="#fde047" stroke-width="1.5"/>
              <line x1="34" y1="" x2="34" y2="18" stroke="#f43f5e" stroke-width="2.5" stroke-linecap="round"/>
            </g>
            <text x="78" y="119" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">DU ? GST ? UNIVERSITY</text>
          </g>
          <g transform="translate(226, 22)">
            <rect x="0" y="0" width="144" height="130" rx="16" fill="#ffffff"/>
            <rect x="14" y="38" width="96" height="12" rx="6" fill="#7e22ce"><animate attributeName="width" values="55;104;96" dur="3s" repeatCount="indefinite"/></rect>
            <rect x="14" y="58" width="84" height="12" rx="6" fill="#db2777"><animate attributeName="width" values="45;92;84" dur="3s" repeatCount="indefinite"/></rect>
            <rect x="14" y="78" width="106" height="12" rx="6" fill="#f59e0b"><animate attributeName="width" values="65;112;106" dur="3s" repeatCount="indefinite"/></rect>
            <rect x="14" y="102" width="116" height="18" rx="9" fill="#190836"/>
            <text x="72" y="114" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">VARSITY ADMISSION</text>
          </g>
        </g>`,
      );
    }

    return makeSvg(
      "#041b2d",
      "#0f3d5e",
      "#0284c7",
      "#34d399",
      "#38bdf8",
      `<g>
        <g transform="translate(52, 24)">
          <rect x="0" y="0" width="154" height="128" rx="18" fill="#06283d" stroke="#38bdf8" stroke-width="2"/>
          <g transform="translate(77, 46)">
            <circle cx="0" cy="0" r="24" fill="#ef4444" fill-opacity="0.22"><animate attributeName="r" values="22;28;22" dur="1.4s" repeatCount="indefinite"/></circle>
            <circle cx="0" cy="0" r="18" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
            <rect x="-3.5" y="-10" width="7" height="20" rx="2" fill="#ffffff"/>
            <rect x="-10" y="-3.5" width="20" height="7" rx="2" fill="#ffffff"/>
          </g>
          <polyline points="14,96 42,96 50,82 58,112 67,74 75,104 83,96 140,96" fill="none" stroke="#34d399" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="160" stroke-dashoffset="160">
            <animate attributeName="stroke-dashoffset" values="160;0;-160" dur="2.6s" repeatCount="indefinite"/>
          </polyline>
          <text x="77" y="119" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#7dd3fc" text-anchor="middle">MEDICAL &amp; ADMISSION</text>
        </g>
        <g transform="translate(226, 22)">
          <rect x="0" y="0" width="144" height="132" rx="16" fill="#ffffff"/>
          <rect x="14" y="14" width="78" height="10" rx="5" fill="#0f3d5e"/>
          <rect x="100" y="12" width="32" height="14" rx="7" fill="#059669"/>
          <text x="116" y="22" font-family="sans-serif" font-size="8" font-weight="900" fill="#ffffff" text-anchor="middle">OMR</text>
          <circle cx="72" cy="42" r="6.5" fill="#10b981"><animate attributeName="fill" values="#ffffff;#10b981;#10b981;#ffffff" keyTimes="0;0.2;0.85;1" dur="3.4s" repeatCount="indefinite"/></circle>
          <circle cx="92" cy="66" r="6.5" fill="#0284c7"><animate attributeName="fill" values="#ffffff;#ffffff;#0284c7;#0284c7;#ffffff" keyTimes="0;0.4;0.55;0.85;1" dur="3.4s" repeatCount="indefinite"/></circle>
          <circle cx="52" cy="88" r="6.5" fill="#10b981"><animate attributeName="fill" values="#ffffff;#ffffff;#10b981;#10b981;#ffffff" keyTimes="0;0.6;0.75;0.85;1" dur="3.4s" repeatCount="indefinite"/></circle>
          <rect x="14" y="104" width="116" height="18" rx="9" fill="#041b2d"/>
          <text x="72" y="116" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">100 MCQ ? ADMISSION</text>
        </g>
      </g>`,
    );
  }

  // ?. ??????? ? ???? (/books ? 3D Book Opening & Closing Motion)
  if (pth === "/books" || /(book|textbook|guide|পাঠ্যবই|বই|গাইড)/.test(label)) {
    return makeSvg(
      "#06283d",
      "#0c4a6e",
      "#0284c7",
      "#38bdf8",
      "#facc15",
      `<g>
        <ellipse cx="210" cy="166" rx="115" ry="12" fill="#000000" fill-opacity="0.35"/>
        <!-- ???? ????? ??? ???? ? ????? ???? -->
        <g transform="translate(115, 22)">
          <rect x="0" y="0" width="190" height="134" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <!-- ??? ???? -->
          <rect x="10" y="8" width="83" height="118" rx="8" fill="#f8fafc"/>
          <rect x="20" y="22" width="56" height="7" rx="3.5" fill="#0284c7"/>
          <rect x="20" y="37" width="64" height="6" rx="3" fill="#94a3b8"/>
          <rect x="20" y="50" width="58" height="6" rx="3" fill="#94a3b8"/>
          <rect x="20" y="63" width="62" height="6" rx="3" fill="#cbd5e1"/>
          <rect x="20" y="82" width="54" height="28" rx="6" fill="#e0f2fe"/>
          <!-- ??? ???? -->
          <rect x="97" y="8" width="83" height="118" rx="8" fill="#ffffff"/>
          <rect x="107" y="22" width="56" height="7" rx="3.5" fill="#d97706"/>
          <rect x="107" y="37" width="64" height="6" rx="3" fill="#94a3b8"/>
          <rect x="107" y="50" width="52" height="6" rx="3" fill="#94a3b8"/>
          <circle cx="138" cy="88" r="18" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
          <text x="138" y="92" font-family="sans-serif" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">NCTB</text>
          <!-- ????? ?????? ???? -->
          <line x1="95" y1="6" x2="95" y2="128" stroke="#cbd5e1" stroke-width="2.5"/>

          <!-- ????? ???? ???? ????? ? ???? ???? ?????? ????? ???? (Book Opening Motion) -->
          <g transform="translate(95, 6)">
            <animateTransform
              attributeName="transform"
              type="scale"
              values="1,1; 0.12,1; 0.12,1; 1,1"
              keyTimes="0; 0.35; 0.78; 1"
              dur="3.8s"
              repeatCount="indefinite"
            />
            <rect x="0" y="0" width="88" height="122" rx="10" fill="url(#gold)" stroke="#ffffff" stroke-width="1.8"/>
            <rect x="14" y="24" width="60" height="22" rx="6" fill="#000080"/>
            <text x="44" y="38" font-family="sans-serif" font-size="9.5" font-weight="900" fill="#ffffff" text-anchor="middle">TEXTBOOK</text>
            <text x="44" y="72" font-family="sans-serif" font-size="10" font-weight="900" fill="#78350f" text-anchor="middle">NCTB &amp; GUIDE</text>
          </g>
        </g>
      </g>`,
    );
  }

  // ?. ??????????? ????? (/animated-lectures ? 3D Science & Animation Screen Motion)
  if (
    pth.includes("animated") ||
    /(animated|অ্যানিমেটেড|অ্যানিমেশন)/.test(label)
  ) {
    return makeSvg(
      "#1e0638",
      "#4c1d95",
      "#7e22ce",
      "#f472b6",
      "#38bdf8",
      `<g>
        <g transform="translate(68, 22)">
          <rect x="0" y="0" width="284" height="132" rx="18" fill="#130426" stroke="#c084fc" stroke-width="2.2"/>
          <!-- ?????????? ?????? / ??????? ????? ?????????? -->
          <g transform="translate(96, 66)">
            <circle cx="0" cy="0" r="10" fill="#facc15"/>
            <ellipse cx="0" cy="0" rx="38" ry="14" fill="none" stroke="#38bdf8" stroke-width="2.2">
              <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="4s" repeatCount="indefinite"/>
            </ellipse>
            <ellipse cx="0" cy="0" rx="38" ry="14" fill="none" stroke="#f472b6" stroke-width="2.2">
              <animateTransform attributeName="transform" type="rotate" from="60 0 0" to="420 0 0" dur="4s" repeatCount="indefinite"/>
            </ellipse>
            <ellipse cx="0" cy="0" rx="38" ry="14" fill="none" stroke="#34d399" stroke-width="2.2">
              <animateTransform attributeName="transform" type="rotate" from="120 0 0" to="480 0 0" dur="4s" repeatCount="indefinite"/>
            </ellipse>
          </g>
          <!-- ??????? 3D ANIMATION ???? ???? ? ????? -->
          <g transform="translate(172, 30)">
            <rect x="0" y="0" width="92" height="22" rx="11" fill="#d611d0"/>
            <text x="46" y="14" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">3D VISUAL</text>
            <circle cx="46" cy="54" r="20" fill="#facc15">
              <animate attributeName="r" values="18;22;18" dur="1.6s" repeatCount="indefinite"/>
            </circle>
            <polygon points="41,46 56,54 41,62" fill="#1e0638"/>
          </g>
        </g>
      </g>`,
    );
  }

  // ?. ????? ????? ????????? (Job Circulars)
  if (
    pth.includes("circular") ||
    /(circular|নিয়োগ|বিজ্ঞপ্তি|চাকরি)/.test(label)
  ) {
    return makeSvg(
      "#09192f",
      "#1e3a8a",
      "#0284c7",
      "#38bdf8",
      "#facc15",
      `<g>
        <g transform="translate(54, 22)">
          <rect x="0" y="0" width="156" height="130" rx="16" fill="#ffffff" stroke="#38bdf8" stroke-width="2.2"/>
          <rect x="16" y="16" width="84" height="11" rx="5.5" fill="#000080"/>
          <rect x="110" y="14" width="32" height="15" rx="7.5" fill="#dc2626"><animate attributeName="opacity" values="1;0.45;1" dur="1.3s" repeatCount="indefinite"/></rect>
          <text x="126" y="24" font-family="sans-serif" font-size="8" font-weight="900" fill="#ffffff" text-anchor="middle">NEW</text>
          <rect x="16" y="40" width="122" height="8" rx="4" fill="#64748b"/>
          <rect x="16" y="56" width="106" height="8" rx="4" fill="#94a3b8"/>
          <rect x="16" y="94" width="124" height="22" rx="11" fill="#000080"/>
          <text x="78" y="108" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">GOVT &amp; BANK CIRCULAR</text>
        </g>
        <g transform="translate(232, 26)">
          <rect x="0" y="0" width="136" height="122" rx="18" fill="#0f294a" stroke="#facc15" stroke-width="2"/>
          <g transform="translate(68, 52)">
            <animateTransform attributeName="transform" type="rotate" values="-8 68 52; 8 68 52; -8 68 52" dur="1.8s" repeatCount="indefinite"/>
            <polygon points="4,-8 8,-22 8,22 4,8" fill="url(#gold)"/>
            <rect x="-30" y="-6" width="8" height="14" rx="3" fill="#ffffff"/>
            <path d="M16 -12 Q26 0 16 12" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
          </g>
          <text x="68" y="104" font-family="sans-serif" font-size="9" font-weight="900" fill="#ffffff" text-anchor="middle">LIVE JOB ALERT</text>
        </g>
      </g>`,
    );
  }

  // ?. ?????? ??? PDF / ?? ?????? ? ??? (Open & Close Notes Motion)
  if (
    pth.includes("lecture") ||
    pth.includes("pdf") ||
    /(lecture|pdf|note|sheet|লেকচার|নোট|শিট)/.test(label)
  ) {
    return makeSvg(
      "#3b0707",
      "#991b1b",
      "#c2410c",
      "#fde047",
      "#fb923c",
      `<g transform="rotate(-4 210 98)">
        <ellipse cx="210" cy="166" rx="95" ry="11" fill="#000000" fill-opacity="0.38"/>
        <rect x="134" y="20" width="144" height="148" rx="14" fill="#7f1d1d" stroke="#fca5a5" stroke-opacity="0.45" stroke-width="1.5"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 18,-6; 18,-6; 0,0" keyTimes="0; 0.35; 0.72; 1" dur="3.6s" repeatCount="indefinite"/>
          <path d="M140 24h92l34 34v96a10 10 0 0 1-10 10H140a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z" fill="#ffffff"/>
          <polygon points="232,24 266,58 232,58" fill="#fed7aa"/>
          <rect x="148" y="42" width="66" height="8" rx="4" fill="#b91c1c"/>
          <rect x="148" y="64" width="98" height="7" rx="3.5" fill="#475569"/>
          <rect x="148" y="79" width="88" height="7" rx="3.5" fill="#64748b"/>
          <circle cx="238" cy="136" r="15" fill="url(#gold)"/>
          <path d="M232 136l4 4 8-8" stroke="#7c2d12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="skewY" values="0; -14; -14; 0" keyTimes="0; 0.35; 0.72; 1" dur="3.6s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="1; 0.25; 0.25; 1" keyTimes="0; 0.35; 0.72; 1" dur="3.6s" repeatCount="indefinite"/>
          <path d="M138 22h94l36 36v98a11 11 0 0 1-11 11H138a11 11 0 0 1-11-11V33a11 11 0 0 1 11-11z" fill="#dc2626" stroke="#fde047" stroke-width="2"/>
          <rect x="154" y="72" width="84" height="30" rx="8" fill="#ffffff"/>
          <text x="196" y="92" font-family="sans-serif" font-size="14" font-weight="900" fill="#dc2626" text-anchor="middle">NOTES</text>
        </g>
      </g>`,
    );
  }

  // ?. ????? ? ????????? ?????
  if (
    pth.includes("payment") ||
    pth.includes("courses") ||
    /(course|premium|pack|কোর্স|প্রিমিয়াম|প্যাক)/.test(label)
  ) {
    return makeSvg(
      "#2e0249",
      "#570a57",
      "#a91079",
      "#fde047",
      "#f472b6",
      `<g>
        <g transform="translate(120, 22)">
          <animateTransform attributeName="transform" type="translate" values="120,24; 120,17; 120,24" dur="2.5s" repeatCount="indefinite"/>
          <rect x="0" y="0" width="180" height="130" rx="20" fill="#1e0936" stroke="#fde047" stroke-width="2.4"/>
          <polygon points="56,56 66,30 90,46 114,30 124,56" fill="url(#gold)" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="56" y="59" width="68" height="8" rx="4" fill="#fef08a"/>
          <text x="90" y="88" font-family="sans-serif" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">ALL-ACCESS PRO</text>
          <rect x="34" y="98" width="112" height="20" rx="10" fill="url(#gold)"/>
          <text x="90" y="111" font-family="sans-serif" font-size="9" font-weight="900" fill="#2e0249" text-anchor="middle">PREMIUM UNLOCKED</text>
        </g>
      </g>`,
    );
  }

  // ?. ???? ???????? ? ????? (Bar Chart & Verified Certificate)
  if (
    pth.includes("results") ||
    pth.includes("profile") ||
    /(result|profile|certificate|ফলাফল|প্রোফাইল|সনদ)/.test(label)
  ) {
    return makeSvg(
      "#052e16",
      "#065f46",
      "#0284c7",
      "#34d399",
      "#fde047",
      `<g>
        <g transform="translate(52, 24)">
          <rect x="0" y="0" width="154" height="128" rx="18" fill="#042f2e" stroke="#34d399" stroke-width="2"/>
          <line x1="20" y1="98" x2="134" y2="98" stroke="#a7f3d0" stroke-opacity="0.4" stroke-width="2"/>
          <rect x="28" y="64" width="18" height="34" rx="5" fill="#38bdf8"><animate attributeName="height" values="20;36;28;34" dur="2.6s" repeatCount="indefinite"/><animate attributeName="y" values="78;62;70;64" dur="2.6s" repeatCount="indefinite"/></rect>
          <rect x="56" y="48" width="18" height="50" rx="5" fill="#facc15"><animate attributeName="height" values="34;54;44;50" dur="2.6s" repeatCount="indefinite"/><animate attributeName="y" values="64;44;54;48" dur="2.6s" repeatCount="indefinite"/></rect>
          <rect x="84" y="34" width="18" height="64" rx="5" fill="#34d399"><animate attributeName="height" values="46;68;58;64" dur="2.6s" repeatCount="indefinite"/><animate attributeName="y" values="52;30;40;34" dur="2.6s" repeatCount="indefinite"/></rect>
          <rect x="112" y="24" width="18" height="74" rx="5" fill="#f472b6"><animate attributeName="height" values="54;76;66;74" dur="2.6s" repeatCount="indefinite"/><animate attributeName="y" values="44;22;32;24" dur="2.6s" repeatCount="indefinite"/></rect>
          <text x="77" y="118" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">PROGRESS ANALYTICS</text>
        </g>
        <g transform="translate(226, 22)">
          <animateTransform attributeName="transform" type="translate" values="226,24; 226,19; 226,24" dur="2.8s" repeatCount="indefinite"/>
          <rect x="0" y="0" width="144" height="132" rx="16" fill="#ffffff" stroke="#fde047" stroke-width="2.2"/>
          <rect x="34" y="22" width="76" height="11" rx="5.5" fill="#065f46"/>
          <rect x="24" y="42" width="96" height="7" rx="3.5" fill="#94a3b8"/>
          <circle cx="72" cy="86" r="18" fill="url(#gold)"/>
          <path d="M64 86 L70 92 L81 80" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="72" y="117" font-family="sans-serif" font-size="8" font-weight="900" fill="#065f46" text-anchor="middle">VERIFIED CERTIFICATE</text>
        </g>
      </g>`,
    );
  }

  // ?. ??????: ???????? ???? / ?? ???? ????? (???? ???? ? SUCCESS ??? ??? ??? ? WRONG ???? ??????????)
  return makeSvg(
    "#0a1033",
    "#1e1b4b",
    "#3730a3",
    "#34d399",
    "#f87171",
    `<g>
      <!-- ?????????? ????? -->
      <g transform="translate(46, 20)">
        <rect x="0" y="0" width="212" height="136" rx="16" fill="#ffffff"/>
        <rect x="16" y="14" width="110" height="10" rx="5" fill="#000080"/>
        <rect x="136" y="12" width="60" height="14" rx="7" fill="#e0e7ff"/>
        <text x="166" y="22" font-family="sans-serif" font-size="8" font-weight="900" fill="#1e1b4b" text-anchor="middle">MCQ QUIZ</text>

        <!-- ???? ?: ???? ???? (???? ?) -->
        <g transform="translate(16, 36)">
          <rect x="0" y="0" width="180" height="26" rx="9" fill="#dcfce7" stroke="#10b981" stroke-width="1.8">
            <animate attributeName="opacity" values="0.35;1;1;0.35" keyTimes="0;0.18;0.85;1" dur="3.6s" repeatCount="indefinite"/>
          </rect>
          <circle cx="14" cy="13" r="7" fill="#10b981"/>
          <path d="M10.5 13 L13 15.5 L17.5 10.5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
          <rect x="28" y="9" width="76" height="8" rx="4" fill="#065f46"/>
          <text x="148" y="16" font-family="sans-serif" font-size="9.5" font-weight="900" fill="#047857" text-anchor="middle">সঠিক ✓</text>
        </g>

        <!-- ???? ?: ??? ??? (??? ?) -->
        <g transform="translate(16, 68)">
          <rect x="0" y="0" width="180" height="26" rx="9" fill="#fee2e2" stroke="#ef4444" stroke-width="1.8">
            <animate attributeName="opacity" values="0.35;0.35;1;1;0.35" keyTimes="0;0.35;0.52;0.85;1" dur="3.6s" repeatCount="indefinite"/>
          </rect>
          <circle cx="14" cy="13" r="7" fill="#ef4444"/>
          <path d="M11 10 L17 16 M17 10 L11 16" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
          <rect x="28" y="9" width="68" height="8" rx="4" fill="#991b1b"/>
          <text x="148" y="16" font-family="sans-serif" font-size="9.5" font-weight="900" fill="#dc2626" text-anchor="middle">ভুল ✕</text>
        </g>

        <!-- ???? ?: ?????? ???? -->
        <g transform="translate(16, 100)">
          <rect x="0" y="0" width="180" height="24" rx="8" fill="#f1f5f9"/>
          <circle cx="14" cy="12" r="6" fill="none" stroke="#94a3b8" stroke-width="1.6"/>
          <rect x="28" y="8" width="84" height="7" rx="3.5" fill="#94a3b8"/>
        </g>
      </g>

      <!-- ??????? ???? SUCCESS ???? ? ??? ??? WRONG ??? ? ??????? ????? -->
      <g transform="translate(274, 26)">
        <animateTransform attributeName="transform" type="translate" values="274,28; 274,22; 274,28" dur="2.2s" repeatCount="indefinite"/>
        <rect x="0" y="0" width="102" height="52" rx="14" fill="#059669" stroke="#6ee7b7" stroke-width="2"/>
        <text x="51" y="22" font-family="sans-serif" font-size="10.5" font-weight="900" fill="#fef08a" text-anchor="middle">SUCCESS</text>
        <text x="51" y="40" font-family="sans-serif" font-size="12" font-weight="900" fill="#ffffff" text-anchor="middle">সঠিক ✓</text>
      </g>

      <g transform="translate(274, 90)">
        <animateTransform attributeName="transform" type="translate" values="274,90; 274,95; 274,90" dur="2.2s" repeatCount="indefinite"/>
        <rect x="0" y="0" width="102" height="52" rx="14" fill="#dc2626" stroke="#fca5a5" stroke-width="2"/>
        <text x="51" y="22" font-family="sans-serif" font-size="10.5" font-weight="900" fill="#fde047" text-anchor="middle">WRONG</text>
        <text x="51" y="40" font-family="sans-serif" font-size="12" font-weight="900" fill="#ffffff" text-anchor="middle">ভুল ✕</text>
      </g>
    </g>`,
  );
}

export default function SmartHomePage() {
  const navigate = useNavigate();
  const [clsLabel, setClsLabel] = useState("");
  const [side, setSide] = useState("academic");
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        if (!u) {
          setLoading(false);
          return;
        }
        const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
        const d = snap?.exists() ? snap.data() : {};
        setClsLabel(d.studentClass || d.class || d.selectedClass || "একাডেমিক");
        setSide(detectUserSide(d));
        const autoApproved = Boolean(
          d.isPremium ||
          d.premiumMember ||
          d.isApproved ||
          (Array.isArray(d.allowedSubjects) && d.allowedSubjects.length > 0),
        );
        setHasAccess(getUserAccessState(d).hasAccess || autoApproved);
        setLoading(false);
      }),
    [],
  );

  const cfg = HOME_CONFIGS[side] || HOME_CONFIGS.academic;
  if (loading)
    return (
      <div className="bg-transparent p-8 text-center text-sm font-semibold">
        <MedhaPulseLoader />
      </div>
    );

  return (
    <div className="flex min-h-screen flex-col justify-between bg-transparent transition-all duration-200">
      <SceneryBannerSlider actionLabel="⚡ কুইজ শুরু করুন" actionPath="/" />
      <div className="mx-auto mt-0.5 w-full max-w-6xl space-y-0.5 bg-transparent px-3 px-5 pt-0">
        <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-2xl border shadow-sm">
          <div className="flex h-1 w-full bg-transparent">
            <div className="flex-1 bg-transparent" />
            <div className="flex-1 bg-transparent" />
            <div className="flex-1 bg-transparent" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-0.5 bg-transparent px-3.5 px-5 py-2 py-2.5 transition-all duration-200">
            <div className="flex items-start gap-2.5 bg-transparent">
              <div className="flex shrink-0 flex-col items-center gap-1.5 bg-transparent pt-0.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-transparent">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                  >
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                  </svg>
                </div>
                <span
                  style={{
                    background:
                      "linear-gradient(180deg, #000080 0%, #6d28d9 55%, #d611d0 100%)",
                    color: "#ffffff",
                    WebkitTextFillColor: "#ffffff",
                    borderTop: "1.5px solid rgba(250, 204, 21, 0.85)",
                    borderRight: "1.5px solid rgba(250, 204, 21, 0.85)",
                    borderBottom: "1.5px solid rgba(250, 204, 21, 0.85)",
                    borderLeft: "none",
                    boxShadow: "2px 4px 12px px rgba(214, 17, 208, 0.4)",
                  }}
                  className="mp-class-designer-badge mp-mobile-vertical-class fixed top-52 left-0 z-30 flex hidden flex-col items-center gap-1 rounded-l-none rounded-r-2xl px-1.5 py-2.5 text-[11px] leading-none font-black tracking-wide shadow-md"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
                  <span className="mp-vertical-text whitespace-nowrap">
                    {clsLabel}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 bg-transparent">
                <h1 className="inline-flex flex-wrap items-center gap-1.5 text-base text-sm font-bold tracking-wide">
                  <span
                    style={{
                      background:
                        "linear-gradient(135deg, #000080 0%, #6d28d9 55%, #d611d0 100%)",
                      color: "#ffffff",
                      WebkitTextFillColor: "#ffffff",
                      border: "1.5px solid rgba(250, 204, 21, 0.75)",
                      boxShadow: "0 4px 14px px rgba(214, 17, 208, 0.35)",
                    }}
                    className="mp-class-designer-badge hidden inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-base text-sm font-black tracking-wide shadow-sm"
                  >
                    <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
                    {clsLabel}
                  </span>
                  <span>{cfg.badge}</span>
                </h1>
              </div>
            </div>
            {hasAccess && (
              <button
                type="button"
                onClick={() => navigate(cfg.cards[0]?.path || "/")}
                className="cursor-pointer rounded-lg px-3 py-1 text-[11px] font-semibold shadow-none brightness-105"
              >
                ⚡ প্রস্তুতি শুরু করুন
              </button>
            )}
          </div>
        </div>
        {!hasAccess ? (
          <div className="card border-primary/15 bg-base-100 rounded-3xl border p-8 text-center shadow-md">
            <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full border-0 bg-transparent text-base font-semibold">
              !
            </div>
            <h2 className="text-base font-semibold">
              অ্যাডমিন অনুমোদনের অপেক্ষায়
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-xs font-medium">
              আপনার অ্যাকাউন্টে এখনো কোনো বিষয়ের অনুমোদন দেওয়া হয়নি। অ্যাডমিন যে
              বিষয়গুলোর অ্যাক্সেস দিবেন, শুধুমাত্র সেগুলোই দৃশ্যমান হবে।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 grid-cols-2 gap-3 bg-transparent lg:grid-cols-3">
            {cfg.cards.map((c, i) => {
              const st = CARD_STYLES[i % CARD_STYLES.length];
              const lowClsForAdm = String(clsLabel || "")
                .normalize("NFC")
                .toLowerCase();
              const isAdmModelCard = c.path === "/admission";
              const cardTitle = isAdmModelCard
                ? /medical|মেডিকেল/.test(lowClsForAdm)
                  ? "মেডিকেল ভর্তি মডেল টেস্ট"
                  : /engineer|ইঞ্জিনি/.test(lowClsForAdm)
                    ? "ইঞ্জিনিয়ারিং ভর্তি মডেল টেস্ট"
                    : /university|varsity|বিশ্ববিদ্যাল/.test(lowClsForAdm)
                      ? "বিশ্ববিদ্যালয় ভর্তি মডেল টেস্ট"
                      : c.title
                : c.title;
              const cardDesc = isAdmModelCard
                ? /medical|মেডিকেল/.test(lowClsForAdm)
                  ? "মেডিকেল ও ডেন্টাল ভর্তি মডেল পরীক্ষা"
                  : /engineer|ইঞ্জিনি/.test(lowClsForAdm)
                    ? "ইঞ্জিনিয়ারিং ভর্তি মডেল পরীক্ষা"
                    : /university|varsity|বিশ্ববিদ্যাল/.test(lowClsForAdm)
                      ? "বিশ্ববিদ্যালয় ভর্তি মডেল পরীক্ষা"
                      : c.desc
                : c.desc;
              const isVideoCard = /(video|\u09AD\u09BF\u09A1\u09BF\u0993)/.test(
                `${c.title || ""} ${c.tag || ""} ${c.path || ""}`.toLowerCase(),
              );
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => navigate(c.path)}
                  style={{
                    border: "1.5px solid rgba(0, 0, 128, 0.14)",
                    borderRadius: "16px",
                  }}
                  className="group relative flex -translate-y-1 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl bg-white/95 p-3.5 text-left shadow-md shadow-sm transition-all duration-200"
                >
                  <div
                    className={`absolute top-0 right-0 left-0 h-1 ${st.bar}`}
                  />
                  <div>
                    <div
                      style={{
                        clipPath: "polygon(0 0, 100% 0, 100% 84%, 0 100%)",
                        borderRadius: "14px 14px 4px 14px",
                      }}
                      className="relative mb-2 h-32 h-36 w-full overflow-hidden shadow-sm"
                    >
                      <img
                        src={getDashboardCardImage({ ...c, title: cardTitle })}
                        alt={cardTitle}
                        loading="lazy"
                        style={{ objectPosition: "center 22%" }}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      {isVideoCard && (
                        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between overflow-hidden px-3 pt-2.5 pb-5">
                          {/* ?? ???: ????????? LIVE ??? 4K/HD ????? */}
                          <div className="z-20 flex items-center justify-end gap-1.5">
                            <span
                              style={{
                                background:
                                  "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                                color: "#ffffff",
                                boxShadow: "0 0 14px rgba(239, 68, 68, 0.75)",
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-white/30 px-2.5 py-0.5 text-[8.5px] font-black tracking-wider"
                            >
                              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                              <span>LIVE</span>
                            </span>
                            <span
                              style={{
                                backgroundColor: "rgba(15, 23, 42, 0.88)",
                                color: "#38bdf8",
                                border: "1px solid rgba(56, 189, 248, 0.45)",
                                boxShadow: "0 0 10px rgba(56, 189, 248, 0.25)",
                              }}
                              className="rounded-full px-2 py-0.5 text-[8px] font-black tracking-wide"
                            >
                              1080P HD
                            </span>
                          </div>

                          {/* ????? ???: ???????-????????? ?????? SVG ??????? ?????? + ??????? ??????? ????? */}
                          <div className="relative z-10 my-auto flex items-center justify-between gap-2">
                            {/* ??????? ????????? ?????? SVG ?????? ? ?????? ???? ???? */}
                            <div className="relative shrink-0">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 128 104"
                                className="h-20 h-22 w-24 w-26"
                              >
                                <defs>
                                  <linearGradient
                                    id="suitGrad"
                                    x1="0%"
                                    y1="0%"
                                    x2="100%"
                                    y2="100%"
                                  >
                                    <stop offset="0%" stopColor="#1e3a8a" />
                                    <stop offset="55%" stopColor="#2563eb" />
                                    <stop offset="100%" stopColor="#38bdf8" />
                                  </linearGradient>
                                  <linearGradient
                                    id="skinGrad"
                                    x1="0%"
                                    y1="0%"
                                    x2="0%"
                                    y2="100%"
                                  >
                                    <stop offset="0%" stopColor="#fed7aa" />
                                    <stop offset="100%" stopColor="#fdba74" />
                                  </linearGradient>
                                  <radialGradient
                                    id="ringGlow"
                                    cx="50%"
                                    cy="50%"
                                    r="50%"
                                  >
                                    <stop
                                      offset="0%"
                                      stopColor="#38bdf8"
                                      stopOpacity="0.32"
                                    />
                                    <stop
                                      offset="100%"
                                      stopColor="#38bdf8"
                                      stopOpacity="0"
                                    />
                                  </radialGradient>
                                </defs>

                                {/* ??????? ??????? ????? ??? */}
                                <circle
                                  cx="62"
                                  cy="52"
                                  r="46"
                                  fill="url(#ringGlow)"
                                />
                                <circle
                                  cx="62"
                                  cy="52"
                                  r="40"
                                  fill="none"
                                  stroke="#38bdf8"
                                  strokeOpacity="0.45"
                                  strokeWidth="1.5"
                                  strokeDasharray="5 3"
                                />

                                {/* ??? ??? (?????? ?????? ????) */}
                                <g>
                                  <animateTransform
                                    attributeName="transform"
                                    type="rotate"
                                    values="-11 38 66; 9 38 66; -11 38 66"
                                    dur="1.7s"
                                    repeatCount="indefinite"
                                  />
                                  <path
                                    d="M40 66 L20 46"
                                    stroke="url(#suitGrad)"
                                    strokeWidth="8.5"
                                    strokeLinecap="round"
                                  />
                                  <circle
                                    cx="18"
                                    cy="44"
                                    r="4.6"
                                    fill="url(#skinGrad)"
                                  />
                                </g>

                                {/* ??? ??? (?????? ?????? ????) */}
                                <g>
                                  <animateTransform
                                    attributeName="transform"
                                    type="rotate"
                                    values="11 86 66; -9 86 66; 11 86 66"
                                    dur="1.7s"
                                    repeatCount="indefinite"
                                  />
                                  <path
                                    d="M84 66 L104 46"
                                    stroke="url(#suitGrad)"
                                    strokeWidth="8.5"
                                    strokeLinecap="round"
                                  />
                                  <circle
                                    cx="106"
                                    cy="44"
                                    r="4.6"
                                    fill="url(#skinGrad)"
                                  />
                                </g>

                                {/* ???????? ???????, ???? ? ??????? ??? */}
                                <path
                                  d="M32 96 C32 58, 92 58, 92 96 Z"
                                  fill="url(#suitGrad)"
                                  stroke="#bae6fd"
                                  strokeWidth="1.1"
                                />
                                <polygon
                                  points="54,56 70,56 62,72"
                                  fill="#ffffff"
                                />
                                <polygon
                                  points="59.5,61 64.5,61 66,88 62,93 58,88"
                                  fill="#facc15"
                                />

                                {/* ????, ???????????, ??????? ???? ? ?????????? */}
                                <g>
                                  <animateTransform
                                    attributeName="transform"
                                    type="rotate"
                                    values=" 62 36; 2 62 36;  62 36"
                                    dur="2.4s"
                                    repeatCount="indefinite"
                                  />
                                  <circle
                                    cx="62"
                                    cy="34"
                                    r="16.5"
                                    fill="url(#skinGrad)"
                                  />
                                  <path
                                    d="M45.5 31 C46.5 14, 77.5 14, 78.5 31 C73 21, 51 21, 45.5 31 Z"
                                    fill="#0f172a"
                                  />
                                  <rect
                                    x="49.5"
                                    y="29"
                                    width="9.5"
                                    height="6.8"
                                    rx="2.5"
                                    fill="#ffffff"
                                    fillOpacity="0.45"
                                    stroke="#0f172a"
                                    strokeWidth="1.5"
                                  />
                                  <rect
                                    x="65"
                                    y="29"
                                    width="9.5"
                                    height="6.8"
                                    rx="2.5"
                                    fill="#ffffff"
                                    fillOpacity="0.45"
                                    stroke="#0f172a"
                                    strokeWidth="1.5"
                                  />
                                  <line
                                    x1="59"
                                    y1="32.5"
                                    x2="65"
                                    y2="32.5"
                                    stroke="#0f172a"
                                    strokeWidth="1.5"
                                  />
                                  <circle
                                    cx="54.2"
                                    cy="32.5"
                                    r="1.6"
                                    fill="#0f172a"
                                  />
                                  <circle
                                    cx="69.8"
                                    cy="32.5"
                                    r="1.6"
                                    fill="#0f172a"
                                  />
                                  <ellipse
                                    cx="62"
                                    cy="42"
                                    rx="3.6"
                                    ry="1.6"
                                    fill="#9a3412"
                                  >
                                    <animate
                                      attributeName="ry"
                                      values="1.4;3.2;1.4"
                                      dur="1.1s"
                                      repeatCount="indefinite"
                                    />
                                  </ellipse>
                                </g>

                                {/* ??????? ?????????? */}
                                <rect
                                  x="59"
                                  y="75"
                                  width="6"
                                  height="11"
                                  rx="3"
                                  fill="#0f172a"
                                  stroke="#38bdf8"
                                  strokeWidth="1.2"
                                />
                                <line
                                  x1="62"
                                  y1="86"
                                  x2="62"
                                  y2="96"
                                  stroke="#bae6fd"
                                  strokeWidth="2"
                                />
                              </svg>

                              {/* ????? ?????? ???? ???? ????? */}
                              <div
                                style={{
                                  background:
                                    "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
                                  boxShadow:
                                    "0 6px 18px rgba(239, 68, 68, 0.8), inset 0 1px 1px rgba(255,255,255,0.5)",
                                }}
                                className="absolute right-0 bottom-1 flex h-6 w-8 items-center justify-center rounded-lg border border-white/60 transition-transform duration-300 group-hover:scale-110"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="#ffffff"
                                  className="ml-0.5 h-3.5 w-3.5"
                                >
                                  <polygon points="6 4 20 12 6 20 6 4" />
                                </svg>
                              </div>
                            </div>

                            {/* ??????? ???????-????????? ??????? ????? (????? + ???????? ????? + ???? ????) */}
                            <div
                              style={{
                                background:
                                  "linear-gradient(145deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 27, 75, 0.95) 100%)",
                                border: "1.5px solid rgba(56, 189, 248, 0.55)",
                                boxShadow:
                                  "0 12px 26px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)",
                              }}
                              className="w-44 w-48 rounded-xl px-3 py-2 text-left backdrop-blur-md"
                            >
                              <div className="mb-1 flex items-center justify-between text-[8px] font-black">
                                <span className="text-amber-300">
                                  লাইভ ক্লাস চলছে
                                </span>
                                <span className="py-0.2 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-1.5 text-[7px] text-emerald-300">
                                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                                  REC
                                </span>
                              </div>

                              {/* ????? ? ???? ????????? ?????? ??????? */}
                              <div className="flex items-center justify-between gap-1.5 py-0.5">
                                <div className="min-w-0 flex-1">
                                  <div
                                    style={{
                                      color: "#ffffff",
                                      WebkitTextFillColor: "#ffffff",
                                      display: "inline-block",
                                      overflow: "hidden",
                                      whiteSpace: "nowrap",
                                      borderRight: "2px solid #38bdf8",
                                      animation:
                                        "mpBoardTypingText 4s steps(12, end) infinite, mpCursorBlink 0.6s step-end infinite",
                                    }}
                                    className="font-mono text-xs text-[13px] font-black tracking-wider"
                                  >
                                    a² + b² = c²
                                  </div>
                                  {/* ???? ???? ???? ??? */}
                                  <div className="mt-1 flex h-2 items-end gap-0.5">
                                    <span className="h-1.5 w-0.5 animate-pulse rounded-full bg-sky-400" />
                                    <span className="h-2 w-0.5 animate-bounce rounded-full bg-amber-300" />
                                    <span className="h-1 w-0.5 animate-pulse rounded-full bg-pink-400" />
                                    <span className="h-2 w-0.5 animate-bounce rounded-full bg-emerald-400" />
                                    <span className="h-1.5 w-0.5 animate-pulse rounded-full bg-sky-400" />
                                    <span className="ml-1 text-[7px] font-bold text-slate-400">
                                      HD AUDIO
                                    </span>
                                  </div>
                                </div>

                                {/* ???? ????????? ??????? ????????? */}
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 34 30"
                                  className="h-7 w-8 shrink-0"
                                >
                                  <polygon
                                    points="4,26 30,26 30,4"
                                    fill="rgba(56,189,248,0.18)"
                                    stroke="#fde047"
                                    strokeWidth="1.8"
                                  />
                                  <rect
                                    x="24"
                                    y="20"
                                    width="6"
                                    height="6"
                                    fill="none"
                                    stroke="#38bdf8"
                                    strokeWidth="1.2"
                                  />
                                </svg>
                              </div>

                              <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-1 text-[8px] font-bold text-slate-300">
                                <span className="text-sky-300">
                                  জ্যামিতি - 03
                                </span>
                                <span>1.2K দেখছেন</span>
                              </div>
                            </div>
                          </div>

                          {/* ??? ?????? ???????? ???????? ? ??????? ??? ????????? ??? */}
                          <div className="z-20 space-y-1">
                            <div className="relative h-1 w-full rounded-full bg-white/25">
                              <div
                                style={{
                                  background:
                                    "linear-gradient(90deg, #ef4444 0%, #f97316 100%)",
                                  boxShadow: "0 0 8px rgba(239, 68, 68, 0.8)",
                                  animation:
                                    "mpYtSeekBar 6s ease-in-out infinite",
                                }}
                                className="relative h-full rounded-full"
                              >
                                <span
                                  style={{
                                    backgroundColor: "#ffffff",
                                    boxShadow: "0 0 6px #ef4444",
                                  }}
                                  className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full border border-red-500"
                                />
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-[8px] font-black text-white/95">
                              <div className="flex items-center gap-2">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  className="h-2.5 w-2.5"
                                >
                                  <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  className="h-2.5 w-2.5"
                                >
                                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                </svg>
                                <span className="inline-flex items-center gap-1 text-red-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                  LIVE
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[7.5px] tracking-wider text-slate-300">
                                <span className="rounded bg-white/15 px-1">
                                  CC
                                </span>
                                <span className="rounded bg-white/15 px-1">
                                  HD
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <span
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.94)",
                          color: "#000080",
                        }}
                        className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-black shadow-sm"
                      >
                        {c.tag}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${st.grad}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                        >
                          <path d={st.icon} />
                        </svg>
                      </div>
                      <h2 className="text-sm text-[15px] font-black text-[#000080]">
                        {cardTitle}
                      </h2>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] font-semibold text-slate-600">
                      {cardDesc}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-start pt-0.5">
                    <span
                      style={{
                        background:
                          "linear-gradient(135deg, #000080 0%, #581c87 55%, #d611d0 100%)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                        borderRadius: "9999px",
                      }}
                      className="mp-luxury-enter-pill inline-flex items-center justify-center rounded-full px-4 py-1.5 text-[11px] font-black tracking-wide shadow-sm transition-all duration-300 group-hover:scale-105"
                    >
                      প্রবেশ করুন
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
