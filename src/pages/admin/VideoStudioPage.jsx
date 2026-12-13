import AdminBannerSlider from "../../components/shared/AdminBannerSlider.jsx";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import { CLASS_OPTIONS } from "../../utils/classes";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

const DEFAULT_JSON =
  '{\n  "lectureTitle": "HSC-ICT-Chapter-3-Luxury-5Min-Masterclass",\n  "slides": [\n    {\n      "badge": "LUXURY MASTERCLASS • পার্ট-০১",\n      "title": "সংখ্যা পদ্ধতি ও ভিত্তি (Base) পরিচিতি",\n      "duration": 31000,\n      "type": "intro",\n      "cards": [\n        {\n          "icon": "🔟",\n          "heading": "ডেসিমেল (Base 10)",\n          "desc": "মানুষের ব্যবহৃত ০ থেকে ৯ পর্যন্ত ১০টি মৌলিক অঙ্ক"\n        },\n        {\n          "icon": "💻",\n          "heading": "বাইনারি (Base 2)",\n          "desc": "ডিজিটাল বর্তনীর ০ এবং ১ এই ২টি বিট"\n        },\n        {\n          "icon": "🔢",\n          "heading": "অক্টাল (Base 8)",\n          "desc": "০ থেকে ৭ পর্যন্ত ৮টি অঙ্ক বিশিষ্ট সংখ্যা পদ্ধতি"\n        },\n        {\n          "icon": "🔤",\n          "heading": "হেক্সা (Base 16)",\n          "desc": "০-৯ ও A-F মিলে মোট ১৬টি প্রতীক"\n        }\n      ]\n    },\n    {\n      "badge": "ANIMATED BAR GRAPH • পার্ট-০২",\n      "title": "সংখ্যা পদ্ধতির ভিত্তি (Base) তুলনা গ্রাফ",\n      "duration": 31000,\n      "type": "graph",\n      "metrics": [\n        {\n          "label": "Binary",\n          "value": 2,\n          "display": "Base 2",\n          "note": "সবচেয়ে ছোট বেস"\n        },\n        {\n          "label": "Octal",\n          "value": 8,\n          "display": "Base 8",\n          "note": "৩ বিট বাইনারি গ্রুপ"\n        },\n        {\n          "label": "Decimal",\n          "value": 10,\n          "display": "Base 10",\n          "note": "দৈনন্দিন হিসাব"\n        },\n        {\n          "label": "Hexa",\n          "value": 16,\n          "display": "Base 16",\n          "note": "৪ বিট বাইনারি গ্রুপ"\n        }\n      ]\n    },\n    {\n      "badge": "STEP-BY-STEP RULES • পার্ট-০৩",\n      "title": "ডেসিমেল থেকে রূপান্তরের ৩টি স্বর্ণসূত্র",\n      "duration": 31000,\n      "type": "points",\n      "points": [\n        "সূত্র ১: পূর্ণসংখ্যাকে কাঙ্ক্ষিত পদ্ধতির বেস ২, ৮ বা ১৬ দিয়ে ভাগ করতে হয়।",\n        "সূত্র ২: ভাগফল শূন্য না হওয়া পর্যন্ত ভাগ চালিয়ে ভাগশেষ লিখুন।",\n        "সূত্র ৩: ভাগশেষগুলো নিচ থেকে উপরে MSB থেকে LSB সাজিয়ে লিখুন।"\n      ]\n    },\n    {\n      "badge": "BINARY SOLUTION • পার্ট-০৪",\n      "title": "উদাহরণ ১: (25)₁₀ কে বাইনারিতে রূপান্তর",\n      "duration": 32000,\n      "type": "table",\n      "rows": [\n        {\n          "name": "25 ÷ 2",\n          "base": "12",\n          "digits": "ভাগশেষ = 1 (LSB)",\n          "ex": "১ম ধাপ"\n        },\n        {\n          "name": "12 ÷ 2",\n          "base": "6",\n          "digits": "ভাগশেষ = 0",\n          "ex": "২য় ধাপ"\n        },\n        {\n          "name": "6 ÷ 2 ও 3 ÷ 2",\n          "base": "3, 1",\n          "digits": "ভাগশেষ = 0, 1",\n          "ex": "৩য় ও ৪র্থ ধাপ"\n        },\n        {\n          "name": "1 ÷ 2",\n          "base": "0",\n          "digits": "ভাগশেষ = 1 (MSB)",\n          "ex": "উত্তর: (11001)₂"\n        }\n      ]\n    },\n    {\n      "badge": "DONUT CHART ANALYSIS • পার্ট-০৫",\n      "title": "বোর্ড পরীক্ষায় প্রশ্ন আসার শতকরা চার্ট",\n      "duration": 32000,\n      "type": "chart",\n      "metrics": [\n        {\n          "label": "রূপান্তর",\n          "value": 40,\n          "display": "40%",\n          "note": "সবচেয়ে বেশি সৃজনশীল প্রশ্ন"\n        },\n        {\n          "label": "২-এর পরিপূরক",\n          "value": 30,\n          "display": "30%",\n          "note": "যোগ ও বিয়োগের মাধ্যমে পার্থক্য"\n        },\n        {\n          "label": "লজিক গেইট",\n          "value": 20,\n          "display": "20%",\n          "note": "সত্যক সারণি ও সরলীকরণ"\n        },\n        {\n          "label": "কোড পদ্ধতি",\n          "value": 10,\n          "display": "10%",\n          "note": "ASCII, BCD ও Unicode"\n        }\n      ]\n    },\n    {\n      "badge": "FRACTION CONVERSION • পার্ট-০৬",\n      "title": "ভগ্নাংশ (.625)₁₀ কে বাইনারিতে রূপান্তর",\n      "duration": 31000,\n      "type": "points",\n      "points": [\n        "ধাপ ১: 0.625 কে ২ দিয়ে গুণ করলে 1.25 হয়, পূর্ণাংশ 1 রাখুন।",\n        "ধাপ ২: বাকি 0.25 কে ২ দিয়ে গুণ করলে 0.50 হয়, পূর্ণাংশ 0 রাখুন।",\n        "ধাপ ৩: 0.50 কে ২ দিয়ে গুণ করলে 1.00 হয়, উপর থেকে নিচে (.101)₂।"\n      ]\n    },\n    {\n      "badge": "OCTAL CONVERSION • পার্ট-০৭",\n      "title": "উদাহরণ ২: (75)₁₀ কে অক্টালে রূপান্তর",\n      "duration": 31000,\n      "type": "table",\n      "rows": [\n        {\n          "name": "75 ÷ 8",\n          "base": "9",\n          "digits": "ভাগশেষ = 3 (LSB)",\n          "ex": "8 × 9 = 72"\n        },\n        {\n          "name": "9 ÷ 8",\n          "base": "1",\n          "digits": "ভাগশেষ = 1",\n          "ex": "8 × 1 = 8"\n        },\n        {\n          "name": "1 ÷ 8",\n          "base": "0",\n          "digits": "ভাগশেষ = 1 (MSB)",\n          "ex": "উত্তর: (113)₈"\n        }\n      ]\n    },\n    {\n      "badge": "HEXADECIMAL • পার্ট-০৮",\n      "title": "উদাহরণ ৩: (423)₁₀ কে হেক্সাডেসিমেলে রূপান্তর",\n      "duration": 32000,\n      "type": "table",\n      "rows": [\n        {\n          "name": "423 ÷ 16",\n          "base": "26",\n          "digits": "ভাগশেষ = 7 (LSB)",\n          "ex": "16 × 26 = 416"\n        },\n        {\n          "name": "26 ÷ 16",\n          "base": "1",\n          "digits": "ভাগশেষ = 10 (A)",\n          "ex": "হেক্সাতে 10 = A"\n        },\n        {\n          "name": "1 ÷ 16",\n          "base": "0",\n          "digits": "ভাগশেষ = 1 (MSB)",\n          "ex": "উত্তর: (1A7)₁₆"\n        }\n      ]\n    },\n    {\n      "badge": "POSITIONAL POWER GRAPH • পার্ট-০৯",\n      "title": "বাইনারি স্থানীয় মান (2ⁿ) বৃদ্ধির গ্রাফ",\n      "duration": 31000,\n      "type": "graph",\n      "metrics": [\n        {\n          "label": "Bit 0",\n          "value": 1,\n          "display": "1",\n          "note": "সর্বডানের LSB বিট"\n        },\n        {\n          "label": "Bit 1",\n          "value": 2,\n          "display": "2",\n          "note": "দ্বিতীয় স্থানীয় মান"\n        },\n        {\n          "label": "Bit 2",\n          "value": 4,\n          "display": "4",\n          "note": "তৃতীয় স্থানীয় মান"\n        },\n        {\n          "label": "Bit 3",\n          "value": 8,\n          "display": "8",\n          "note": "সর্ববামের MSB বিট"\n        }\n      ]\n    },\n    {\n      "badge": "FINAL BOARD QUIZ • পার্ট-১০",\n      "title": "বোর্ড পরীক্ষার চূড়ান্ত মূল্যায়ন",\n      "duration": 32000,\n      "type": "quiz",\n      "question": "প্রশ্ন: (26)₁₀ এর হেক্সাডেসিমেল মান কত হবে?",\n      "answer": "উত্তর: (1A)₁₆ — 26 কে 16 দিয়ে ভাগ করলে ভাগফল 1 এবং ভাগশেষ 10 বা A থাকে।"\n    }\n  ]\n}';

function buildUniversalTopicLecture(topicInput, subjectInput) {
  const topic = (topicInput || "নতুন অধ্যায়").trim();
  const subj = (subjectInput || "GENERAL CLASS").trim().toUpperCase();
  return {
    lectureTitle: topic.replace(/\s+/g, "-") + "-5Min-Lecture",
    slides: new Array(
      {
        badge: subj + " • পার্ট-০১",
        title: topic + " — প্রাথমিক ধারণা ও পরিচিতি",
        duration: 44000,
        type: "intro",
        cards: new Array(
          {
            icon: "📘",
            heading: "মূল সংজ্ঞা",
            desc: topic + " এর মৌলিক ধারণা ও গঠন",
          },
          {
            icon: "🔬",
            heading: "প্রধান বৈশিষ্ট্য",
            desc: "এই বিষয়ের গুরুত্বপূর্ণ নিয়ম ও ধাপ",
          },
          {
            icon: "💡",
            heading: "বাস্তব প্রয়োগ",
            desc: "দৈনন্দিন জীবন ও পরীক্ষায় ব্যবহার",
          },
          {
            icon: "🎯",
            heading: "শিখনফল",
            desc: "পুরো ক্লাস শেষে সৃজনশীল সমাধান",
          },
        ),
      },
      {
        badge: "BAR GRAPH • পার্ট-০২",
        title: topic + " — ধাপভিত্তিক গুরুত্ব তুলনা গ্রাফ",
        duration: 44000,
        type: "graph",
        metrics: new Array(
          { label: "সংজ্ঞা", value: 25, display: "25%", note: "মৌলিক ধারণা" },
          {
            label: "ব্যাখ্যা",
            value: 50,
            display: "50%",
            note: "কার্যপদ্ধতি ও সূত্র",
          },
          {
            label: "প্রয়োগ",
            value: 80,
            display: "80%",
            note: "গাণিতিক ও বাস্তব উদাহরণ",
          },
          {
            label: "মূল্যায়ন",
            value: 100,
            display: "100%",
            note: "পরীক্ষার পূর্ণাঙ্গ প্রস্তুতি",
          },
        ),
      },
      {
        badge: "CORE RULES • পার্ট-০৩",
        title: topic + " বোঝার ৩টি সহজ ধাপ",
        duration: 44000,
        type: "points",
        points: new Array(
          "ধাপ ১: প্রথমে " +
            topic +
            " এর মূল সংজ্ঞা ও প্রয়োজনীয় উপাদান চিহ্নিত করুন।",
          "ধাপ ২: ধারাবাহিক নিয়ম অনুসরণ করে প্রতিটি অংশ বিশ্লেষণ করুন।",
          "ধাপ ৩: শেষে উদাহরণের মাধ্যমে ফলাফল যাচাই করে সমাধান লিখুন।",
        ),
      },
      {
        badge: "COMPARISON TABLE • পার্ট-০৪",
        title: topic + " — তুলনামূলক সারণি",
        duration: 44000,
        type: "table",
        headers: new Array("অংশ / ধাপ", "সংকেত", "মূল কাজ", "গুরুত্ব"),
        rows: new Array(
          {
            name: "প্রথম ধাপ",
            base: "Step-1",
            digits: "প্রাথমিক প্রস্তুতি ও তথ্য সংগ্রহ",
            ex: "অতি গুরুত্বপূর্ণ",
          },
          {
            name: "দ্বিতীয় ধাপ",
            base: "Step-2",
            digits: "মূল প্রক্রিয়া ও সূত্র প্রয়োগ",
            ex: "মূল অংশ",
          },
          {
            name: "তৃতীয় ধাপ",
            base: "Step-3",
            digits: "চূড়ান্ত ফলাফল ও বিশ্লেষণ",
            ex: "সমাধান",
          },
        ),
      },
      {
        badge: "DONUT CHART • পার্ট-০৫",
        title: topic + " — পরীক্ষার নম্বর বণ্টন চার্ট",
        duration: 44000,
        type: "chart",
        metrics: new Array(
          {
            label: "জ্ঞানমূলক",
            value: 20,
            display: "20%",
            note: "সংজ্ঞা ও মৌলিক তথ্য",
          },
          { label: "অনুধাবন", value: 25, display: "25%", note: "কারণ ও ব্যাখ্যা" },
          {
            label: "প্রয়োগ",
            value: 30,
            display: "30%",
            note: "উদাহরণ ও সমাধান",
          },
          {
            label: "উচ্চতর দক্ষতা",
            value: 25,
            display: "25%",
            note: "বিশ্লেষণ ও মূল্যায়ন",
          },
        ),
      },
      {
        badge: "DEEP EXPLANATION • পার্ট-০৬",
        title: topic + " — বিস্তারিত গাণিতিক ও ব্যাবহারিক প্রয়োগ",
        duration: 44000,
        type: "points",
        points: new Array(
          "নিয়ম ১: " +
            topic +
            " এর সমস্যা সমাধানের শুরুতে প্রদত্ত মানগুলো সঠিকভাবে সাজিয়ে নিতে হয়।",
          "নিয়ম ২: প্রয়োজনীয় সূত্র বসিয়ে ধাপে ধাপে মান নির্ণয় করলে ভুল হওয়ার সম্ভাবনা থাকে না।",
          "নিয়ম ৩: শেষে একক ও ভিত্তি যাচাই করে চূড়ান্ত উত্তর উপস্থাপন করতে হয়।",
        ),
      },
      {
        badge: "WORKED EXAMPLE • পার্ট-০৭",
        title: topic + " — সমাধান সারণি (উদাহরণ ১)",
        duration: 44000,
        type: "table",
        headers: new Array("ধাপ", "প্রদত্ত মান", "প্রক্রিয়া", "ফলাফল"),
        rows: new Array(
          {
            name: "১ম ধাপ",
            base: "Input-1",
            digits: "সূত্র ও শর্ত প্রয়োগ",
            ex: "প্রাথমিক মান",
          },
          {
            name: "২য় ধাপ",
            base: "Step-2",
            digits: "ধারাবাহিক হিসাব ও রূপান্তর",
            ex: "মধ্যবর্তী ফল",
          },
          {
            name: "৩য় ধাপ",
            base: "Final",
            digits: "সরলীকরণ ও যাচাই",
            ex: "চূড়ান্ত উত্তর",
          },
        ),
      },
      {
        badge: "ADVANCED GRAPH • পার্ট-০৮",
        title: topic + " — দক্ষতা বৃদ্ধির প্রগ্রেস গ্রাফ",
        duration: 44000,
        type: "graph",
        metrics: new Array(
          { label: "রিডিং", value: 30, display: "30%", note: "মূল পাঠ অধ্যয়ন" },
          { label: "অনুশীলন", value: 60, display: "60%", note: "উদাহরণ সমাধান" },
          {
            label: "সৃজনশীল",
            value: 85,
            display: "85%",
            note: "বোর্ড প্রশ্ন চর্চা",
          },
          {
            label: "সাফল্য",
            value: 100,
            display: "100%",
            note: "পূর্ণ দক্ষতা অর্জন",
          },
        ),
      },
      {
        badge: "EXAM TIPS • পার্ট-০৯",
        title: topic + " — বোর্ড পরীক্ষায় ভালো নম্বর পাওয়ার কৌশল",
        duration: 44000,
        type: "points",
        points: new Array(
          "কৌশল ১: খাতায় প্রতিটি ধাপ পরিচ্ছন্নভাবে একটির নিচে আরেকটি লিখুন।",
          "কৌশল ২: প্রয়োজনীয় চিত্র, গ্রাফ বা সারণি যুক্ত করলে পূর্ণ নম্বর নিশ্চিত হয়।",
          "কৌশল ৩: উত্তর লেখার পর ব্র্যাকেট ও একক ঠিক আছে কি না তা পুনরায় দেখে নিন।",
        ),
      },
      {
        badge: "BOARD QUIZ • পার্ট-১০",
        title: topic + " — চূড়ান্ত মূল্যায়ন কুইজ",
        duration: 44000,
        type: "quiz",
        question: "প্রশ্ন: " + topic + " এর সবচেয়ে গুরুত্বপূর্ণ ধাপ কোনটি?",
        answer:
          "উত্তর: মূল সূত্র ও নিয়ম সঠিকভাবে প্রয়োগ করে ধাপে ধাপে ফলাফল নির্ণয় করা।",
      },
    ),
  };
}

function drawWrapped(ctx, text, x, y, maxW, lineH) {
  const words = String(text || "").split(" ");
  let line = "";
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + " ";
    if (ctx.measureText(test).width > maxW && i > 0) {
      ctx.fillText(line.trim(), x, cy);
      line = words[i] + " ";
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, cy);
}

function ensureUnifiedAudioGraph(audioEl, analyserRef, dataArrayRef) {
  if (!audioEl) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!window._mpAudioCtx) window._mpAudioCtx = new AC();
  const actx = window._mpAudioCtx;
  if (actx.state === "suspended") actx.resume().catch(() => {});
  if (!window._mpMediaDest)
    window._mpMediaDest = actx.createMediaStreamDestination();
  if (!window._mpSourceConnected) {
    try {
      // Direct speaker playback enabled without CORS mute
    } catch (e) {}
  }
  if (window._mpAnalyser && analyserRef && !analyserRef.current) {
    analyserRef.current = window._mpAnalyser;
    if (dataArrayRef)
      dataArrayRef.current = new Uint8Array(
        window._mpAnalyser.frequencyBinCount,
      );
  }
  return window._mpMediaDest.stream;
}

async function playWelcomeIntro(
  dataObj,
  audioEl,
  voiceStopRef,
  stopRef,
  analyserRef,
  dataArrayRef,
  isWelcomeRef,
  welcomeStepRef,
  welcomeTopicTimeRef,
  renderFn,
) {
  isWelcomeRef.current = true;
  welcomeStepRef.current = 0;
  welcomeTopicTimeRef.current = 0;
  const rawTitle = (
    dataObj?.slides?.[0]?.title ||
    dataObj?.lectureTitle ||
    "আজকের অধ্যায়"
  ).replace(/-/g, " ");
  const welcomeParts = new Array(
    "মেধাপালস এর পক্ষ থেকে স্বাগতম।",
    "আমি মেধা, শ্রদ্ধেয় গুরু মারুফ স্যারের অনুপ্রেরণায় আজকে আপনাদের সাথে থাকছি।",
    "আমাদের লেকচারের টপিক হলো " + rawTitle + "।",
    "চলুন, আলোচনা শুরু করা যাক।",
  );

  let rafId = 0;
  const wStart = performance.now();
  const loopWelcome = (now) => {
    if (!isWelcomeRef.current || stopRef.current) return;
    renderFn(0, now - wStart);
    rafId = requestAnimationFrame(loopWelcome);
  };
  rafId = requestAnimationFrame(loopWelcome);

  for (let wIdx = 0; wIdx < welcomeParts.length; wIdx++) {
    const part = welcomeParts[wIdx];
    welcomeStepRef.current = wIdx;
    if (wIdx === 2) welcomeTopicTimeRef.current = performance.now() - wStart;
    if (voiceStopRef.current || stopRef.current) break;
    await new Promise((resolve) => {
      if (!audioEl) return resolve();
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          resolve();
        }
      };
      const timer = setTimeout(finish, 12000);
      audioEl.onended = () => {
        clearTimeout(timer);
        finish();
      };
      audioEl.onerror = () => {
        clearTimeout(timer);
        finish();
      };
      audioEl.src = "/api/tts?q=" + encodeURIComponent(part);
      audioEl.volume = 1.0;
      audioEl.playbackRate = 1.05;
      ensureUnifiedAudioGraph(
        typeof audioEl !== "undefined" ? audioEl : el,
        analyserRef,
        dataArrayRef,
      );
      audioEl.muted = false;
      audioEl.play().catch(() => {
        clearTimeout(timer);
        finish();
      });
    });
    if (!voiceStopRef.current && !stopRef.current)
      await new Promise((r) => setTimeout(r, 300));
  }

  cancelAnimationFrame(rafId);
  isWelcomeRef.current = false;
}

function getSlideSteps(slide) {
  if (!slide) return new Array();
  const items = new Array({ text: slide.title || "", px: 420, py: 132 });
  if (slide.type === "intro" && Array.isArray(slide.cards)) {
    slide.cards.forEach((c, i) => {
      items.push({
        text: (c.heading || "") + "? " + (c.desc || ""),
        px: 215 + i * 182,
        py: 295,
      });
    });
  } else if (
    (slide.type === "graph" || slide.type === "chart") &&
    Array.isArray(slide.metrics)
  ) {
    slide.metrics.forEach((m, i) => {
      items.push({
        text:
          (m.label || "") +
          " ?? ??? " +
          (m.display || m.value) +
          "? " +
          (m.note || ""),
        px: slide.type === "graph" ? 240 + i * 145 : 540,
        py: slide.type === "graph" ? 280 : 215 + i * 62,
      });
    });
  } else if (slide.type === "table" && Array.isArray(slide.rows)) {
    slide.rows.forEach((r, i) => {
      items.push({
        text:
          (r.name || "") +
          " ???? ????? " +
          (r.base || "") +
          " ??? " +
          (r.digits || "") +
          "? " +
          (r.ex || ""),
        px: 460,
        py: 242 + i * 60,
      });
    });
  } else if (slide.type === "quiz") {
    if (slide.question) items.push({ text: slide.question, px: 460, py: 215 });
    if (slide.answer) items.push({ text: slide.answer, px: 460, py: 325 });
  } else if (Array.isArray(slide.points)) {
    slide.points.forEach((pt, i) => {
      items.push({ text: pt, px: 460, py: 205 + i * 86 });
    });
  }
  return items;
}

function getExactBoardSpeech(slide) {
  if (!slide) return "";
  const lines = [];
  if (slide.title) lines.push(slide.title);
  if (slide.type === "intro" && Array.isArray(slide.cards)) {
    slide.cards.forEach((c) =>
      lines.push((c.heading || "") + "? " + (c.desc || "")),
    );
  } else if (slide.type === "table" && Array.isArray(slide.rows)) {
    slide.rows.forEach((r) =>
      lines.push(
        (r.name || "") +
          " ???? ????? " +
          (r.base || "") +
          " ??? " +
          (r.digits || "") +
          "? " +
          (r.ex || ""),
      ),
    );
  } else if (slide.type === "quiz") {
    if (slide.question) lines.push(slide.question);
    if (slide.answer) lines.push(slide.answer);
  } else if (Array.isArray(slide.points)) {
    slide.points.forEach((pt) => lines.push(pt));
  }
  return lines.join("? ");
}

function typeStr(str, el, startMs, speedMs = 52) {
  const s = String(str || "");
  if (el <= startMs) return "";
  const effectiveSpeed =
    s.length > 55 ? Math.min(speedMs, 38) : Math.min(speedMs, 52);
  const chars = Math.floor((el - startMs) / effectiveSpeed);
  return s.slice(0, chars);
}

function drawSnowParticles(ctx, el) {
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const sx =
      (((i * 197 + Math.sin(el / 1200 + i) * 35) % 1280) + 1280) % 1280;
    const sy = (i * 83 + el * (0.045 + (i % 5) * 0.012)) % 615;
    const rad = 2 + (i % 3) * 1.4;
    ctx.fillStyle = i % 2 === 0 ? "transparent" : "transparent";
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPonytailTeacherScene(
  ctx,
  el,
  targetX,
  targetY,
  isSpeaking,
  audioLevel,
) {
  // 1. Classroom Wall Background
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 615);
  wallGrad.addColorStop(0, "#090d3a");
  wallGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 1280, 538);

  // Distinct Light Warm Classroom Floor (separates floor clearly from dark wall)
  const floorGrad = ctx.createLinearGradient(0, 538, 0, 615);
  floorGrad.addColorStop(0, "#090d3a");
  floorGrad.addColorStop(0.35, "#311042");
  floorGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 538, 1280, 77);

  // Floor Baseboard Trim Line
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(0, 536, 1280, 4);

  // 2. Classroom Door on the Right Side (behind Madam: x = 1040 to 1255)
  ctx.save();
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(1040, 28, 216, 584);

  const doorGrad = ctx.createLinearGradient(1050, 38, 1246, 612);
  doorGrad.addColorStop(0, "#090d3a");
  doorGrad.addColorStop(0.5, "#3b0764");
  doorGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = doorGrad;
  ctx.fillRect(1050, 38, 196, 574);

  // Upper Door Glass Window
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4;
  ctx.fillRect(1076, 64, 144, 175);
  ctx.strokeRect(1076, 64, 144, 175);

  ctx.fillStyle = "transparent";
  ctx.beginPath();
  ctx.moveTo(1084, 72);
  ctx.lineTo(1128, 72);
  ctx.lineTo(1094, 232);
  ctx.lineTo(1084, 232);
  ctx.closePath();
  ctx.fill();

  // Lower Carved Door Panel
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4;
  ctx.strokeRect(1076, 268, 144, 305);
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  ctx.strokeRect(1084, 276, 128, 289);

  // Golden Door Handle & Lock
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(1062, 330, 10, 44, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1067, 342, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Flower Jar with Lush Leaves & Colorful Flowers beside the Classroom Door
  ctx.save();
  const fx = 1030,
    fy = 520;

  // Lush Green Stems, Leaves & Rich Multi-Layer Bouquet (17 Flowers)
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.8;
  new Array(-26, -18, -10, -2, 6, 14, 22, 28).forEach((dx, idx) => {
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(
      fx + dx * 0.75,
      fy - 34,
      fx + dx,
      fy - 58 - (idx % 3) * 10,
    );
    ctx.stroke();

    ctx.fillStyle = idx % 2 === 0 ? "" : "";
    ctx.beginPath();
    ctx.ellipse(
      fx + dx * 0.72,
      fy - 28,
      8.5,
      4,
      dx < 0 ? -0.55 : 0.55,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      fx + dx * 0.45,
      fy - 16,
      7.5,
      3.5,
      dx < 0 ? 0.45 : -0.45,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });

  // 17 Abundant Colorful Flowers arranged in a full dome bouquet
  const blooms = new Array(
    new Array(-28, -54, "", 1.0),
    new Array(-18, -68, "", 1.1),
    new Array(-6, -78, "", 1.15),
    new Array(8, -76, "", 1.1),
    new Array(20, -66, "", 1.05),
    new Array(29, -52, "", 1.0),
    new Array(-22, -44, "", 0.95),
    new Array(-10, -56, "", 1.05),
    new Array(2, -62, "", 1.1),
    new Array(14, -54, "", 1.0),
    new Array(24, -42, "", 0.95),
    new Array(-15, -36, "", 0.95),
    new Array(-3, -42, "", 1.05),
    new Array(10, -38, "", 1.0),
    new Array(19, -30, "", 0.9),
    new Array(-8, -26, "", 0.9),
    new Array(4, -25, "", 0.95),
  );

  blooms.forEach((b) => {
    const bxF = fx + b[0],
      byF = fy + b[1],
      sc = b[3];
    ctx.fillStyle = b[2];
    for (let a = 0; a < 5; a++) {
      const ang = (a * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(
        bxF + Math.cos(ang) * 4.5 * sc,
        byF + Math.sin(ang) * 4.5 * sc,
        4.0 * sc,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.arc(bxF, byF, 2.5 * sc, 0, Math.PI * 2);
    ctx.fill();
  });

  // Decorative Golden-Terracotta Flower Jar (Vase)
  const jarGrad = ctx.createLinearGradient(fx - 20, fy, fx + 20, fy + 85);
  jarGrad.addColorStop(0, "#090d3a");
  jarGrad.addColorStop(0.5, "#3b0764");
  jarGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = jarGrad;
  ctx.beginPath();
  ctx.moveTo(fx - 12, fy);
  ctx.lineTo(fx + 12, fy);
  ctx.quadraticCurveTo(fx + 24, fy + 38, fx + 15, fy + 84);
  ctx.lineTo(fx - 15, fy + 84);
  ctx.quadraticCurveTo(fx - 24, fy + 38, fx - 12, fy);
  ctx.closePath();
  ctx.fill();

  // Jar Rim & Gold Decorative Band
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(fx - 14, fy - 3, 28, 6, 3);
  ctx.fill();
  ctx.fillRect(fx - 19, fy + 34, 38, 5);
  ctx.restore();

  // 3. Smart Whiteboard on the Left (x = 18 to 1020)
  const boardHighlight = ctx.createLinearGradient(18, 14, 1020, 528);
  boardHighlight.addColorStop(0, "#090d3a");
  boardHighlight.addColorStop(0.55, "#4c1d95");
  boardHighlight.addColorStop(1, "#1e293b");
  ctx.fillStyle = boardHighlight;
  ctx.beginPath();
  ctx.roundRect(18, 14, 1002, 514, 12);
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.strokeStyle = "transparent";
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 22, 986, 498);

  // MEDHAPULSE Logo on Top-Right of Whiteboard (Exact MedhaPulseLogo.jsx Vector Design)
  ctx.save();
  const lx = 788,
    ly = 26;

  // Outer Navy Brand Pill
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lx, ly, 218, 44, 9);
  ctx.fill();
  ctx.stroke();

  // Left Square Icon Box (36x36 scaled inside)
  const ix = lx + 6,
    iy = ly + 4;
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(ix, iy, 36, 36, 7);
  ctx.fill();
  ctx.stroke();

  // 1. Top Pulse Wave (Red outer + Yellow inner)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(ix + 3, iy + 10.5);
  ctx.lineTo(ix + 10.5, iy + 10.5);
  ctx.lineTo(ix + 13, iy + 5);
  ctx.lineTo(ix + 16, iy + 14.5);
  ctx.lineTo(ix + 18.8, iy + 6.5);
  ctx.lineTo(ix + 20.8, iy + 10.5);
  ctx.lineTo(ix + 33, iy + 10.5);
  ctx.stroke();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // 2. Large White Open Book with Yellow Border
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(ix + 18, iy + 18);
  ctx.quadraticCurveTo(ix + 11, iy + 15.2, ix + 3, iy + 15.9);
  ctx.lineTo(ix + 3, iy + 31.8);
  ctx.quadraticCurveTo(ix + 11, iy + 31.1, ix + 18, iy + 33.8);
  ctx.quadraticCurveTo(ix + 25, iy + 31.1, ix + 33, iy + 31.8);
  ctx.lineTo(ix + 33, iy + 15.9);
  ctx.quadraticCurveTo(ix + 25, iy + 15.2, ix + 18, iy + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red Book Spine & Navy Text Lines
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(ix + 18, iy + 18);
  ctx.lineTo(ix + 18, iy + 33.8);
  ctx.stroke();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(ix + 6, iy + 21);
  ctx.lineTo(ix + 14.5, iy + 22);
  ctx.moveTo(ix + 6, iy + 25.5);
  ctx.lineTo(ix + 14.5, iy + 26.5);
  ctx.moveTo(ix + 21.5, iy + 22);
  ctx.lineTo(ix + 30, iy + 21);
  ctx.moveTo(ix + 21.5, iy + 26.5);
  ctx.lineTo(ix + 30, iy + 25.5);
  ctx.stroke();

  // 3. Diagonal Pen Piercing the Book Page
  ctx.save();
  ctx.translate(ix + 29.5, iy + 4.5);
  ctx.rotate((38 * Math.PI) / 180);
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(-2, 0, 4, 4.2);
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(-2, 4, 4, 14.5);
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.moveTo(-2, 18.5);
  ctx.lineTo(2, 18.5);
  ctx.lineTo(0, 23.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Brand Title & Bangla Subtitle
  ctx.fillStyle = "#090d3a";
  ctx.font = "900 16px sans-serif";
  ctx.fillText("MEDHAPULSE", lx + 50, ly + 21);

  ctx.fillStyle = "#090d3a";
  ctx.font = "600 10.5px sans-serif";
  ctx.fillText("স্মার্ট লার্নিং পোর্টাল", lx + 50, ly + 36);
  ctx.restore();

  // Bottom Aluminium Tray, Duster & Marker Pens sitting cleanly ABOVE the Wooden Bench
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(14, 526, 1010, 14);
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(14, 538, 1010, 6);

  // Realistic Whiteboard Duster (Left side of tray)
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(48, 513, 68, 13, 3);
  ctx.fill();
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(50, 522, 64, 4);

  // Colored Whiteboard Markers (Blue, Red, Green, Black) lying on the tray
  const markers = new Array(
    { x: 135, body: "", cap: "" },
    { x: 198, body: "", cap: "" },
    { x: 261, body: "", cap: "" },
    { x: 324, body: "", cap: "" },
  );
  markers.forEach((mk) => {
    ctx.fillStyle = mk.body;
    ctx.beginPath();
    ctx.roundRect(mk.x, 518, 40, 8, 2);
    ctx.fill();
    ctx.fillStyle = mk.cap;
    ctx.beginPath();
    ctx.roundRect(mk.x + 36, 517, 16, 10, 2);
    ctx.fill();
  });
  return;
  // ?. ?????? ??????? ???????? ????????????? ? ?????
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 620);
  bgGrad.addColorStop(0, "#090d3a");
  bgGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1280, 720);

  // ?. ????????? ??????? ??????????? (Smart Whiteboard)
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(56, 36, 1110, 480, 14);
  ctx.fill();
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 6;
  ctx.stroke();

  // ????? ????????????? ???? ? ???????-???????
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(46, 514, 1130, 20);
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(46, 531, 1130, 6);
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(110, 504, 46, 10);
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(166, 505, 34, 9);

  // ?. ???????? ??? ??????: ????? ?.? ??????? "?????? ???? (Writing)", ???? "?????? (Explaining)"
}

function drawGrippingFist(ctx, hx, hy) {
  ctx.save();
  ctx.translate(hx, hy);

  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.2;

  // Back of fist / palm wrapping the cane stick
  ctx.beginPath();
  ctx.roundRect(-10, -8.5, 23, 18, 7);
  ctx.fill();
  ctx.stroke();

  // 4 curled fingers tightly gripping over the stick
  const fx = new Array(-7.2, -2.2, 2.8, 7.8);
  fx.forEach((xPos) => {
    ctx.fillStyle = "#090d3a";
    ctx.strokeStyle = "#facc15";
    ctx.beginPath();
    ctx.roundRect(xPos - 2.6, -6.5, 5.2, 13.5, 2.5);
    ctx.fill();
    ctx.stroke();

    // Subtle nail hint on curled tip
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.roundRect(xPos - 1.6, 4.0, 3.2, 2.3, 1.1);
    ctx.fill();
  });

  // Thumb locked across the curled fingers to form a firm fist
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.beginPath();
  ctx.roundRect(-9, -9.2, 15, 5.8, 2.8);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawNaturalHand(ctx, hx, hy, angleRad = 0, mirror = false) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angleRad);
  if (mirror) ctx.scale(-1, 1);

  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.2;

  // Wider Palm expanded on both sides + Smooth Natural Thumb
  ctx.beginPath();
  ctx.moveTo(-7.2, -9);
  ctx.lineTo(7.2, -9);
  ctx.quadraticCurveTo(9.5, -1, 8.8, 7.5);
  ctx.quadraticCurveTo(0, 10.5, -8.5, 7.5);
  ctx.quadraticCurveTo(-14.5, 6.2, -14.2, -1.2);
  ctx.quadraticCurveTo(-14.0, -4.8, -10.5, -4.5);
  ctx.quadraticCurveTo(-8.5, -4.0, -7.5, -1.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Smart Thumb Nail
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.ellipse(-12.2, -2.4, 1.5, 2.4, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // 4 Smart, Well-Spaced & Tapered Fingers with Nails
  const fx = new Array(-7.2, -2.4, 2.4, 7.2);
  const fh = new Array(16, 19.5, 18.5, 14.5);
  fx.forEach((xPos, idx) => {
    const len = fh[idx];
    ctx.fillStyle = "#090d3a";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.1;

    ctx.beginPath();
    ctx.moveTo(xPos - 2.3, 7);
    ctx.lineTo(xPos + 2.3, 7);
    ctx.lineTo(xPos + 1.85, 7 + len - 2);
    ctx.quadraticCurveTo(xPos, 7 + len + 1.4, xPos - 1.85, 7 + len - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fingernail at the tip
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.roundRect(xPos - 1.45, 7 + len - 4.2, 2.9, 3.2, 1.3);
    ctx.fill();
  });

  ctx.restore();
}

function drawClassroomFrontBench(ctx) {
  ctx.save();
  // Wooden Bench Top Edge (covers Madam's bottom saree hem naturally at y = 546)
  const topGrad = ctx.createLinearGradient(0, 544, 0, 562);
  topGrad.addColorStop(0, "#090d3a");
  topGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 544, 1280, 16);

  // Dark wood trim highlight
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(0, 544, 1280, 2.5);

  // Front Wooden Panel of the Classroom Bench
  const panelGrad = ctx.createLinearGradient(0, 560, 0, 612);
  panelGrad.addColorStop(0, "#090d3a");
  panelGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = panelGrad;
  ctx.fillRect(0, 560, 1280, 54);

  // Subtle vertical bench partition lines
  ctx.strokeStyle = "transparent";
  ctx.lineWidth = 2.5;
  new Array(320, 640, 960).forEach((vx) => {
    ctx.beginPath();
    ctx.moveTo(vx, 544);
    ctx.lineTo(vx, 614);
    ctx.stroke();
  });
  ctx.restore();
}

function drawStudentHeads(ctx, el, isSpeaking) {
  ctx.save();

  // Distinct Warm Teak Wooden Bench 1 (Back Row Students Bench)
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(105, 578, 645, 11, 4);
  ctx.fill();
  ctx.stroke();

  // Distinct Warm Teak Wooden Bench 2 (Front Row Students Bench)
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(86, 602, 756, 12, 4);
  ctx.fill();
  ctx.stroke();
  const students = new Array(
    // Back Row (4 students)
    { x: 165, y: 582, hair: "", shirt: "", sc: 0.92, girl: true },
    {
      x: 335,
      y: 580,
      hair: "",
      shirt: "",
      sc: 0.94,
      girl: false,
    },
    { x: 510, y: 582, hair: "", shirt: "", sc: 0.92, girl: true },
    {
      x: 685,
      y: 580,
      hair: "",
      shirt: "",
      sc: 0.94,
      girl: false,
    },

    // Front Row (5 students)
    {
      x: 132,
      y: 608,
      hair: "",
      shirt: "",
      sc: 1.12,
      girl: false,
    },
    { x: 255, y: 610, hair: "", shirt: "", sc: 1.1, girl: true },
    {
      x: 430,
      y: 607,
      hair: "",
      shirt: "",
      sc: 1.15,
      girl: false,
    },
    { x: 605, y: 610, hair: "", shirt: "", sc: 1.1, girl: true },
    {
      x: 775,
      y: 608,
      hair: "",
      shirt: "",
      sc: 1.12,
      girl: false,
    },
  );

  students.forEach((st, idx) => {
    const nod = isSpeaking ? Math.sin(el / (400 + idx * 65) + idx) * 2.2 : 0;
    const sx = st.x;
    const sy = st.y + nod;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(st.sc, st.sc);

    ctx.strokeStyle = "transparent";
    ctx.lineWidth = 2;

    ctx.fillStyle = st.shirt;
    ctx.beginPath();
    ctx.ellipse(0, 14, 42, 22, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#090d3a";
    ctx.fillRect(-10, -8, 20, 14);

    ctx.beginPath();
    ctx.arc(-23, -22, 5, 0, Math.PI * 2);
    ctx.arc(23, -22, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = st.hair;
    ctx.beginPath();
    ctx.arc(0, -24, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (st.girl) {
      ctx.beginPath();
      ctx.arc(0, -14, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#090d3a";
      ctx.fillRect(-7, -23, 14, 3.5);
    }

    ctx.restore();
  });
  ctx.restore();
}

function drawMadamForeground(
  ctx,
  el,
  targetX,
  targetY,
  isSpeaking,
  audioLevel,
  isWelcome = false,
) {
  const isWriting = false;
  const writeWave = isWriting ? Math.sin(el / 65) * 14 : 0;
  const writeYWave = isWriting ? Math.cos(el / 90) * 6 : 0;

  // ????????? ??????? (????? ??? ??????? ???? ???? ????? ?????)
  const desiredX = isWelcome ? 915 : 975;
  const bx = desiredX + (isSpeaking ? Math.sin(el / 900) * 6 : 0);
  const by = 392;
  const bob = isSpeaking ? Math.abs(Math.sin(el / 190)) * 2.8 : 0;
  const headTurn = isWelcome
    ? Math.sin(el / 500) * 0.03
    : -0.1 + (isSpeaking ? Math.sin(el / 360) * 0.07 : 0);
  const isSmiling = !isSpeaking || audioLevel < 0.05;

  ctx.save();
  // ????? ????? ??? 3D ????
  ctx.translate(bx, 608);
  ctx.scale(1.02, 1.03);
  ctx.translate(-bx, -608);
  const shGrad = ctx.createRadialGradient(bx, 608, 10, bx, 608, 95);
  shGrad.addColorStop(0, "transparent");
  shGrad.addColorStop(1, "transparent");
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(bx, 608, 95, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // ???? ????????? ????? (WRITING ON BOARD / EXPLAINING LIVE)
  ctx.fillStyle = isWriting ? "" : "";
  ctx.beginPath();
  ctx.fill();
  ctx.fillStyle = "#090d3a";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.textAlign = "left";

  // ?. ???????? ???? ??????? ? ???? ?? (Dynamic Flowing Ponytail)
  const hairSway = isSpeaking ? Math.sin(el / 360) * 3 : 0;
  const hairGrad = ctx.createLinearGradient(bx, by - 245, bx, by - 55);
  hairGrad.addColorStop(0, "#090d3a");
  hairGrad.addColorStop(0.5, "#3b0764");
  hairGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = hairGrad;

  // Hair placed directly behind the head and upper back
  ctx.beginPath();
  ctx.moveTo(bx - 52, by - 205 + bob);
  ctx.quadraticCurveTo(
    bx - 60 + hairSway,
    by - 125 + bob,
    bx - 48 + hairSway,
    by - 68 + bob,
  );
  ctx.quadraticCurveTo(
    bx + hairSway,
    by - 56 + bob,
    bx + 48 + hairSway,
    by - 68 + bob,
  );
  ctx.quadraticCurveTo(
    bx + 60 + hairSway,
    by - 125 + bob,
    bx + 52,
    by - 205 + bob,
  );
  ctx.closePath();
  ctx.fill();

  // ?. ??? ??? (????? ???? ?? ?????? ???)

  // ?. ????-???? ???-?????? ?????? ??????? ? ?????
  const sareeGrad = ctx.createLinearGradient(
    bx - 60,
    by + 10,
    bx + 65,
    by + 185,
  );
  sareeGrad.addColorStop(0, "#090d3a");
  sareeGrad.addColorStop(0.5, "#3b0764");
  sareeGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = sareeGrad;
  ctx.beginPath();
  ctx.moveTo(bx - 52, by + 12);
  ctx.lineTo(bx + 62, by + 12);
  ctx.lineTo(bx + 82, by + 185);
  ctx.lineTo(bx - 74, by + 185);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  new Array(-14, -4, 6, 16).forEach((px) => {
    ctx.beginPath();
    ctx.moveTo(bx + px, by + 20);
    ctx.lineTo(bx + px * 1.3, by + 185);
    ctx.stroke();
  });

  ctx.fillStyle = "#090d3a";
  // Smart White & Navy Keds (Sneakers) below Saree Hem
  // White Ankle Socks
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(bx - 30, by + 181, 18, 12, 3);
  ctx.roundRect(bx + 14, by + 181, 18, 12, 3);
  ctx.fill();

  // Left & Right Keds Shoe Body (Navy Blue)
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx - 38, by + 189, 30, 12, new Array(7, 5, 3, 3));
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(bx + 10, by + 189, 30, 12, new Array(5, 7, 3, 3));
  ctx.fill();
  ctx.stroke();

  // White Rubber Toe-Cap & Thick White Sole
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.arc(bx - 35, by + 196, 4.5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bx + 37, by + 196, 4.5, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.fill();

  ctx.fillRect(bx - 38, by + 198, 30, 3.5);
  ctx.fillRect(bx + 10, by + 198, 30, 3.5);

  // White Shoelaces detail
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx - 28, by + 190);
  ctx.lineTo(bx - 22, by + 190);
  ctx.moveTo(bx - 25, by + 193);
  ctx.lineTo(bx - 19, by + 193);
  ctx.moveTo(bx + 20, by + 190);
  ctx.lineTo(bx + 26, by + 190);
  ctx.moveTo(bx + 23, by + 193);
  ctx.lineTo(bx + 29, by + 193);
  ctx.stroke();

  // Saree Golden Zari Border
  ctx.fillStyle = "#090d3a";
  ctx.fillRect(bx - 72, by + 170, 152, 12);

  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.moveTo(bx - 46, by - 122 + bob);
  ctx.lineTo(bx + 50, by - 122 + bob);
  ctx.lineTo(bx + 56, by - 25 + bob);
  ctx.lineTo(bx - 48, by - 25 + bob);
  ctx.closePath();
  ctx.fill();

  const anchhalGrad = ctx.createLinearGradient(
    bx - 46,
    by - 122,
    bx + 62,
    by + 25,
  );
  anchhalGrad.addColorStop(0, "#090d3a");
  anchhalGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = anchhalGrad;
  ctx.beginPath();
  ctx.moveTo(bx - 46, by - 122 + bob);
  ctx.lineTo(bx - 12, by - 122 + bob);
  ctx.lineTo(bx + 62, by + 14 + bob);
  ctx.lineTo(bx - 52, by + 14 + bob);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(bx - 14, by - 120 + bob);
  ctx.lineTo(bx + 60, by + 12 + bob);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(bx - 45, by - 120 + bob);
  ctx.lineTo(bx - 51, by + 12 + bob);
  ctx.stroke();

  // 1. Ornate Jamdani & Katan Floral Motifs across Anchhal & Saree
  const motifs = new Array(
    new Array(-26, -85, 0.85),
    new Array(-20, -52, 0.95),
    new Array(-4, -36, 0.9),
    new Array(14, -18, 0.95),
    new Array(-32, -16, 0.85),
    new Array(32, 0, 0.85),
    new Array(-34, 42, 1.05),
    new Array(28, 52, 1.05),
    new Array(-42, 92, 1.1),
    new Array(36, 102, 1.1),
    new Array(-48, 140, 1.1),
    new Array(44, 142, 1.1),
  );

  motifs.forEach((m) => {
    const mx = bx + m[0];
    const my = by + m[1] + bob * 0.4;
    const sc = m[2];

    // 4-Petal Gold Floral Motif
    ctx.fillStyle = "transparent";
    new Array(
      new Array(0, -4.5 * sc),
      new Array(4.5 * sc, 0),
      new Array(0, 4.5 * sc),
      new Array(-4.5 * sc, 0),
    ).forEach((petal) => {
      ctx.beginPath();
      ctx.ellipse(
        mx + petal[0],
        my + petal[1],
        2.4 * sc,
        3.6 * sc,
        petal[0] === 0 ? 0 : Math.PI / 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });

    // Ruby Red Center Dot inside Gold Flower
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 * sc, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Royal Double-Line & Bead Detailing on Bottom Saree Border
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx - 70, by + 173);
  ctx.lineTo(bx + 78, by + 173);
  ctx.moveTo(bx - 71, by + 179);
  ctx.lineTo(bx + 79, by + 179);
  ctx.stroke();

  // Golden Border Beads along Anchhal & Bottom Hem
  ctx.fillStyle = "#090d3a";
  for (let b = -62; b <= 70; b += 12) {
    ctx.beginPath();
    ctx.arc(bx + b, by + 176, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // ???
  const headNodY = isSpeaking ? Math.sin(el / 240) * 3.5 : 0;
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(bx - 18, by - 166 + bob + headNodY * 0.5, 36, 52, 13);
  ctx.fill();
  // ???? ?????? ???? ? ???? (Golden Chain & Pendant)
  // ??? ???? ????? ??? ?????? ?????? ???? ? ???? (Necklace on Chest)
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(bx - 18, by - 125 + bob + headNodY * 0.2);
  ctx.quadraticCurveTo(
    bx,
    by - 82 + bob + headNodY * 0.2,
    bx + 18,
    by - 125 + bob + headNodY * 0.2,
  );
  ctx.stroke();

  // ????? ??? ?????? ????
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(bx, by - 101 + bob + headNodY * 0.2, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // ?. ???? ? ?????? ???????? (?????? ????? ??? ???? ???????, ??????? ??? ?????)
  ctx.save();
  ctx.translate(bx, by - 204 + bob + headNodY);
  ctx.rotate(headTurn);
  const gazeShift = isWriting ? -10 : 0;

  const faceGrad = ctx.createRadialGradient(-15 + gazeShift, -15, 10, 0, 0, 68);
  faceGrad.addColorStop(0, "#090d3a");
  faceGrad.addColorStop(0.75, "#86198f");
  faceGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-53, -18);
  ctx.quadraticCurveTo(-64, 34, -4, 53);
  ctx.quadraticCurveTo(56, 36, 52, -14);
  ctx.quadraticCurveTo(50, -64, 0, -64);
  ctx.quadraticCurveTo(-50, -64, -50, -18);
  ctx.closePath();
  ctx.fill();

  // ??? ? ??????? ???

  // ?????? ???

  // ?????? ???
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.moveTo(-52, -6);
  ctx.quadraticCurveTo(-60, -72, 6, -72);
  ctx.quadraticCurveTo(60, -70, 54, -6);
  ctx.quadraticCurveTo(38, -30, 20, -44);
  ctx.quadraticCurveTo(-16, -20, -52, -6);
  ctx.closePath();
  ctx.fill();

  // ?????? ? ???????? ??? ??? (Visible Ear on top of hair edge)
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.ellipse(50, 2, 11, 15, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(50, 2, 11, 15, 0.12, -0.45 * Math.PI, 0.55 * Math.PI);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(51, 2, 5, -0.35 * Math.PI, 0.45 * Math.PI);
  ctx.stroke();

  // ???? ?????? ? ??????? ????? ?????? (Gold & Pearl Jhumka)
  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(53, 16, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(46, 28);
  ctx.lineTo(60, 28);
  ctx.lineTo(56, 19);
  ctx.lineTo(50, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.arc(48, 30, 2.3, 0, Math.PI * 2);
  ctx.arc(53, 31, 2.6, 0, Math.PI * 2);
  ctx.arc(58, 30, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Left Ear & Matching Gold-Pearl Jhumka Earring
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.ellipse(-52, 2, 9.5, 14, -0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-52, 2, 9.5, 14, -0.12, 0.45 * Math.PI, 1.45 * Math.PI);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-53, 2, 4.5, 0.55 * Math.PI, 1.35 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = "#090d3a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-55, 15, 4.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-62, 27);
  ctx.lineTo(-48, 27);
  ctx.lineTo(-52, 18);
  ctx.lineTo(-58, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.arc(-60, 29, 2.2, 0, Math.PI * 2);
  ctx.arc(-55, 30, 2.5, 0, Math.PI * 2);
  ctx.arc(-50, 29, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // ???? ? ???? ????? ?????
  const browLift = isSpeaking ? Math.sin(el / 230) * 2 : 0;
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.ellipse(-24 + gazeShift, -22 - browLift, 12, 4, -0.1, 0, Math.PI * 2);
  ctx.ellipse(15 + gazeShift, -22 - browLift, 12, 4, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Traditional Bangladeshi Red Tip (Bindi)
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.arc(-4.5 + gazeShift, -23 - browLift * 0.5, 3.6, 0, Math.PI * 2);
  ctx.fill();

  const blink = isSpeaking && el % 4200 > 4145;
  if (blink) {
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-34 + gazeShift, -5);
    ctx.lineTo(-14 + gazeShift, -5);
    ctx.moveTo(5 + gazeShift, -5);
    ctx.lineTo(25 + gazeShift, -5);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.ellipse(-24 + gazeShift, -5, 11.5, 12.5, 0, 0, Math.PI * 2);
    ctx.ellipse(15 + gazeShift, -5, 11.5, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.arc(-25 + gazeShift * 1.2, -5, 8.2, 0, Math.PI * 2);
    ctx.arc(14 + gazeShift * 1.2, -5, 8.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.arc(-28 + gazeShift * 1.2, -9, 3.2, 0, Math.PI * 2);
    ctx.arc(11 + gazeShift * 1.2, -9, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // ??? ???? ???? ? ???? (Real-time Lip Sync + Smile)
  const mOpen = isSpeaking ? Math.min(8.5, Math.max(2.5, audioLevel * 17)) : 0;
  const halfW = isSpeaking ? 16 + Math.sin(el / 95) * 1.8 : 18;

  // Smart, Graceful Smiling Mouth (Upper Cupid's Bow + Animated Lower Lip)
  // Inner Mouth Cavity when speaking
  if (isSpeaking) {
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.moveTo(-4 - halfW, 23);
    ctx.quadraticCurveTo(-4, 25, -4 + halfW, 23);
    ctx.quadraticCurveTo(-4, 27 + mOpen * 1.4, -4 - halfW, 23);
    ctx.closePath();
    ctx.fill();

    // Subtle upper teeth hint
    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.roundRect(-13, 23.2, 18, 2.5, 1.2);
    ctx.fill();
  }

  // Upper Lip (Crisp Cupid's Bow in soft rose-crimson)
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.moveTo(-4 - halfW - 1, 23);
  ctx.quadraticCurveTo(-11, 18.5, -4, 20.5);
  ctx.quadraticCurveTo(3, 18.5, -4 + halfW + 1, 23);
  ctx.quadraticCurveTo(-4, 24.8, -4 - halfW - 1, 23);
  ctx.closePath();
  ctx.fill();

  // Lower Lip (Smooth natural curve that moves gently while speaking)
  const lowerY = 23 + mOpen * 1.15;
  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.moveTo(-4 - halfW, 23);
  ctx.quadraticCurveTo(-4, 24.8 + mOpen * 0.6, -4 + halfW, 23);
  ctx.quadraticCurveTo(-4 + halfW * 0.55, lowerY + 7.5, -4, lowerY + 7.5);
  ctx.quadraticCurveTo(-4 - halfW * 0.55, lowerY + 7.5, -4 - halfW, 23);
  ctx.closePath();
  ctx.fill();

  // Subtle Natural Lip Highlight
  ctx.fillStyle = "transparent";
  ctx.beginPath();
  ctx.ellipse(-4, lowerY + 3.2, 6, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // ?. ??? ???: ?????? ????? ??? ??? ??????? ???? ??????, ??? ???? ???? ???????
  const tipX = isWriting
    ? Math.min(bx - 135, 320 + (el / 2200) * 440 + writeWave)
    : Math.min(bx - 165, targetX);
  const tipY = isWriting ? 148 + writeYWave : targetY;

  const shoulderX = bx - 40;
  const shoulderY = by - 102 + bob;
  const elbowX = bx - 78;
  const elbowY = by - 52 + bob;
  const handX = bx - 118;
  const handY = isWriting ? by - 88 + writeYWave * 0.5 : by - 82 + bob;

  // Always draw natural Left Arm with white cuff & fingers ON TOP of skirt
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 27;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx + 42, by - 106 + bob);
  ctx.lineTo(bx + 64, by - 34 + bob);
  ctx.lineTo(bx + 62, by + 26 + bob);
  ctx.stroke();

  ctx.fillStyle = "#090d3a";
  ctx.beginPath();
  ctx.roundRect(bx + 49, by + 17 + bob, 26, 9, 4);
  ctx.fill();
  drawNaturalHand(ctx, bx + 64, by + 34 + bob, -0.04, true);

  if (isWelcome) {
    // Symmetrical Right Arm with white cuff & fingers ON TOP of skirt
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 27;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 38, by - 106 + bob);
    ctx.lineTo(bx - 60, by - 34 + bob);
    ctx.lineTo(bx - 58, by + 26 + bob);
    ctx.stroke();

    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.roundRect(bx - 71, by + 17 + bob, 26, 9, 4);
    ctx.fill();
    drawNaturalHand(ctx, bx - 60, by + 34 + bob, 0.04, false);
  } else {
    // Lecture mode: raised right arm holding Jali Bet cane stick pointing at board
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 27;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 36, by - 106 + bob);
    ctx.lineTo(bx - 76, by - 50 + bob);
    ctx.lineTo(handX + 4, handY + 2);
    ctx.stroke();

    const angle = Math.atan2(tipY - handY, tipX - handX);
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(angle);

    const caneGrad = ctx.createLinearGradient(-22, -4, 195, 4);
    caneGrad.addColorStop(0, "#090d3a");
    caneGrad.addColorStop(0.25, "#1e1b4b");
    caneGrad.addColorStop(0.55, "#4c1d95");
    caneGrad.addColorStop(0.85, "#be185d");
    caneGrad.addColorStop(1, "#1e293b");

    ctx.fillStyle = caneGrad;
    ctx.beginPath();
    ctx.moveTo(-22, -4.5);
    ctx.lineTo(275, -2.0);
    ctx.lineTo(275, 2.0);
    ctx.lineTo(-22, 4.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1;
    ctx.stroke();

    const nodes = new Array(35, 95, 155, 215, 255);
    nodes.forEach((nx) => {
      ctx.fillStyle = "#090d3a";
      ctx.fillRect(nx - 1.5, -4.2, 3, 8.4);
      ctx.fillStyle = "#090d3a";
      ctx.fillRect(nx + 1.5, -3.5, 1.5, 7);
    });

    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.arc(275, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();

    drawGrippingFist(ctx, 4, 0);
    ctx.restore();
  }

  // ????? ??? ????????? ????? ????? ??? ????? ?????
  if (isWriting) {
    ctx.fillStyle = "transparent";
    ctx.beginPath();
    ctx.arc(tipX, tipY, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

const getSubjectsForClass = (cls) => {
  if (!cls) return new Array("ICT", "Bangla", "English", "General Knowledge");
  if (cls.includes("ষষ্ঠ") || cls.includes("সপ্তম") || cls.includes("অষ্টম")) {
    return new Array(
      "বাংলা",
      "English",
      "গণিত",
      "বিজ্ঞান",
      "ডিজিটাল প্রযুক্তি (ICT)",
    );
  }
  if (cls.includes("বিজ্ঞান")) {
    return new Array(
      "ICT (তথ্য ও যোগাযোগ প্রযুক্তি)",
      "পদার্থবিজ্ঞান",
      "রসায়ন",
      "জীববিজ্ঞান",
      "উচ্চতর গণিত",
      "বাংলা",
      "English",
    );
  }
  if (cls.includes("মানবিক")) {
    return new Array(
      "ICT (তথ্য ও যোগাযোগ প্রযুক্তি)",
      "পৌরনীতি ও সুশাসন",
      "ইতিহাস",
      "অর্থনীতি",
      "ভূগোল",
      "বাংলা",
      "English",
    );
  }
  if (cls.includes("ব্যবসা")) {
    return new Array(
      "ICT (তথ্য ও যোগাযোগ প্রযুক্তি)",
      "হিসাববিজ্ঞান",
      "ব্যবসায় সংগঠন ও ব্যবস্থাপনা",
      "ফিন্যান্স ও ব্যাংকিং",
      "বাংলা",
      "English",
    );
  }
  if (
    cls.includes("Job") ||
    cls.includes("BCS") ||
    cls.includes("Bank") ||
    cls.includes("Primary")
  ) {
    return new Array(
      "বাংলা সাহিত্য ও ব্যাকরণ",
      "English Language & Literature",
      "গাণিতিক যুক্তি",
      "সাধারণ জ্ঞান (বাংলাদেশ ও আন্তর্জাতিক)",
      "বিজ্ঞান ও ICT",
    );
  }
  return new Array(
    "ICT (তথ্য ও যোগাযোগ প্রযুক্তি)",
    "বাংলা",
    "English",
    "গণিত",
    "সাধারণ জ্ঞান",
  );
};

const getChaptersForSubject = (sub) => {
  if (!sub) return new Array("অধ্যায় ১");
  if (sub.includes("ICT") || sub.includes("ডিজিটাল")) {
    return new Array(
      "অধ্যায় ১: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
      "অধ্যায় ২: কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং",
      "অধ্যায় ৩: সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস",
      "অধ্যায় ৪: ওয়েব ডিজাইন পরিচিতি ও HTML",
      "অধ্যায় ৫: প্রোগ্রামিং ভাষা (C Programming)",
      "অধ্যায় ৬: ডেটাবেজ ম্যানেজমেন্ট (DBMS)",
    );
  }
  if (sub.includes("পদার্থ")) {
    return new Array(
      "অধ্যায় ১: ভৌত জগৎ ও পরিমাপ",
      "অধ্যায় ২: ভেক্টর",
      "অধ্যায় ৩: গতিবিদ্যা",
      "অধ্যায় ৪: নিউটনীয় বলবিদ্যা",
      "অধ্যায় ৫: কাজ, শক্তি ও ক্ষমতা",
    );
  }
  if (sub.includes("রসায়ন")) {
    return new Array(
      "অধ্যায় ১: ল্যাবরেটরির নিরাপদ ব্যবহার",
      "অধ্যায় ২: গুণগত রসায়ন",
      "অধ্যায় ৩: মৌলের পর্যায়বৃত্ত ধর্ম",
      "অধ্যায় ৪: রাসায়নিক পরিবর্তন",
    );
  }
  if (sub.includes("জীব")) {
    return new Array(
      "অধ্যায় ১: কোষ ও এর গঠন",
      "অধ্যায় ২: কোষ বিভাজন",
      "অধ্যায় ৩: কোষ রসায়ন",
      "অধ্যায় ৫: শৈবাল ও ছত্রাক",
    );
  }
  if (sub.includes("গণিত") || sub.includes("Math")) {
    return new Array(
      "অধ্যায় ১: ম্যাট্রিক্স ও নির্ণায়ক",
      "অধ্যায় ২: ভেক্টর",
      "অধ্যায় ৩: সরলরেখা",
      "অধ্যায় ৯: অন্তরীকরণ (Calculus)",
    );
  }
  if (sub.includes("English")) {
    return new Array(
      "Unit 1: People or Institutions Making History",
      "Unit 2: Dreams & Lifestyle",
      "Grammar: Parts of Speech, Tense & Voice",
      "Grammar: Prepositions, Modifiers & Connectors",
    );
  }
  if (sub.includes("বাংলা")) {
    return new Array(
      "পদ্য ও গদ্য পাঠ",
      "সন্ধি, সমাস ও কারক",
      "বাংলা সাহিত্যের ইতিহাস",
    );
  }
  return new Array(
    "অধ্যায় ১: মৌলিক ধারণা",
    "অধ্যায় ২: বিস্তারিত আলোচনা",
    "অধ্যায় ৩: প্রযুক্তি ও প্রয়োগ",
  );
};

function renderStudioClassroomFrame(
  canvas,
  lectureData,
  slideIdx,
  elapsedMs,
  isSpeaking,
) {
  if (!canvas || !lectureData || !Array.isArray(lectureData.slides)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const s = lectureData.slides[slideIdx] || lectureData.slides[0];
  if (!s) return;
  if (typeof drawPonytailTeacherScene === "function") {
    drawPonytailTeacherScene(
      ctx,
      lectureData,
      s,
      slideIdx,
      elapsedMs,
      isSpeaking,
      false,
      0,
      0,
      null,
    );
  }
}

export default function VideoStudioPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const canvasRef = useRef(null);
  const stopRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const activeStepRef = useRef(0);
  const stepStartTimeRef = useRef(0);
  const slideStartTimeRef = useRef(0);
  const isWelcomeRef = useRef(false);
  const welcomeStepRef = useRef(0);
  const welcomeTopicTimeRef = useRef(0);

  const [jsonText, setJsonText] = useState(DEFAULT_JSON);
  const [data, setData] = useState(() => JSON.parse(DEFAULT_JSON));
  const [err, setErr] = useState("");
  const [curIdx, setCurIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [voiceLang, setVoiceLang] = useState("bn-BD");

  const validClasses = (Array.isArray(CLASS_OPTIONS) ? CLASS_OPTIONS : [])
    .map((o) => (typeof o === "string" ? { value: o, label: o } : o))
    .filter((o) => o && o.value && o.value !== "all");
  const defaultCls = validClasses[7]?.value || validClasses[0]?.value || "";
  const [classInput, setClassInput] = useState(
    defaultCls || "একাদশ-দ্বাদশ (বিজ্ঞান)",
  );
  const [dbSubjects, setDbSubjects] = useState([]);
  const [dbChapters, setDbChapters] = useState([]);
  const [subjectInput, setSubjectInput] = useState("");
  const [chapterInput, setChapterInput] = useState("");
  const [topicInput, setTopicInput] = useState("");

  useEffect(() => {
    Promise.all([
      getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "subjectPdfs")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "quizBanks")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "quizzes")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "chapters")).catch(() => ({ docs: [] })),
    ]).then(([sSnap, pdfSnap, qbSnap, qzSnap, chSnap]) => {
      const subs = sSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setDbSubjects(subs);
      setDbChapters([
        ...pdfSnap.docs.map((d) => d.data()),
        ...qbSnap.docs.map((d) => d.data()),
        ...qzSnap.docs.map((d) => d.data()),
        ...chSnap.docs.map((d) => d.data()),
      ]);
    });
  }, []);

  const matchedDbSubjects = dbSubjects.filter((s) => {
    const sc = (s.studentClass || s.targetClass || s.track || "")
      .trim()
      .toLowerCase();
    const tc = (classInput || "").trim().toLowerCase();
    if (!sc || !tc) return false;
    if (sc === tc) return true;
    const base = tc.split("(")[0].trim();
    const allGroup = "সকল বিভাগ";
    if (
      base &&
      sc.startsWith(base) &&
      (tc.includes(allGroup) || sc.includes(allGroup) || sc === base)
    )
      return true;
    return false;
  });

  const dbSubNames = [
    ...new Set(
      matchedDbSubjects
        .map((s, idx) => (s.title || s.name || "").trim())
        .filter(Boolean),
    ),
  ];
  const fallbackSubs = getSubjectsForClass(classInput);
  const availableSubjects = dbSubNames.length > 0 ? dbSubNames : fallbackSubs;

  const activeSubject = availableSubjects.includes(subjectInput)
    ? subjectInput
    : availableSubjects[0] || "";
  const selectedSubObj = matchedDbSubjects.find(
    (s) => (s.title || s.name || "").trim() === activeSubject,
  );

  const inlineChaps = Array.isArray(selectedSubObj?.chapters)
    ? selectedSubObj.chapters.map((ch) =>
        typeof ch === "string"
          ? ch
          : ch.title || ch.name || ch.chapterName || "",
      )
    : [];
  const colChaps = dbChapters
    .filter(
      (ch) =>
        selectedSubObj &&
        (ch.subjectId === selectedSubObj.id ||
          (ch.subject || ch.subjectName || "").trim().toLowerCase() ===
            activeSubject.toLowerCase()),
    )
    .map((ch) => ch.title || ch.name || ch.chapterName || "");
  const dbChapNames = [
    ...new Set(
      [...inlineChaps, ...colChaps]
        .map((x) =>
          String(x)
            .replace(/^[s.-•]+/, "")
            .trim(),
        )
        .filter(Boolean),
    ),
  ];
  const availableChapters =
    dbChapNames.length > 0 ? dbChapNames : getChaptersForSubject(activeSubject);
  const activeChapter = availableChapters.includes(chapterInput)
    ? chapterInput
    : availableChapters[0] || "";

  const handleClassChange = (val) => {
    setClassInput(val);
    setSubjectInput("");
    setChapterInput("");
  };

  const handleSubjectChange = (val) => {
    setSubjectInput(val);
    setChapterInput("");
  };

  const onJsonEdit = (val) => {
    setJsonText(val);
    try {
      const parsed = JSON.parse(val);
      if (parsed && Array.isArray(parsed.slides)) {
        setData(parsed);
        setErr("");
        setCurIdx(0);
      } else {
        setErr("JSON must contain a slides array.");
      }
    } catch (e) {
      setErr("Invalid JSON syntax: " + e.message);
    }
  };

  const onFileLoad = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = String(ev.target?.result || "");
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.slides)) {
          setData(parsed);
          if (typeof setJsonText === "function") {
            setJsonText(JSON.stringify(parsed, null, 2));
          }
          setCurIdx(0);
        }
      } catch (err) {
        alert("Invalid JSON file!");
      }
    };
    reader.readAsText(file);
  };

  const onGenerateTopicLecture = () => {
    const cleanTopic = (topicInput || "").trim() || "ICT Number System";
    const cleanSub = (
      (classInput || "") +
      " - " +
      (activeSubject || "") +
      " (" +
      (activeChapter || "") +
      ")"
    ).trim();
    const built =
      typeof buildUniversalTopicLecture === "function"
        ? buildUniversalTopicLecture(cleanTopic, cleanSub)
        : {
            lectureTitle: cleanSub + " - " + cleanTopic,
            slides: Array.from({ length: 10 }, (_, i) => ({
              badge: cleanSub.toUpperCase() + " MASTERCLASS - PART " + (i + 1),
              title: cleanTopic + " (Part " + (i + 1) + ")",
              duration: 44000,
              type: "points",
              points: new Array(
                cleanTopic + " Step 1: Core concept and definition.",
                cleanTopic + " Step 2: Formula and practical application.",
                cleanTopic + " Step 3: Exam summary and key takeaway.",
              ),
            })),
          };
    setData(built);
    if (typeof setJsonText === "function")
      setJsonText(JSON.stringify(built, null, 2));
    setCurIdx(0);
  };

  const renderSlide = (idx, el) => {
    const cv = canvasRef.current;
    if (!cv || !data?.slides?.[idx]) return;
    const ctx = cv.getContext("2d");
    const s = data.slides[idx];
    const dur = Math.max(44000, s.duration || 44000);
    const steps = getSlideSteps(s);
    const curStep = isSpeakingRef.current
      ? activeStepRef.current
      : steps.length;
    const stepEl = Math.max(0, el - (stepStartTimeRef.current || 0));

    let audioLevel = 0;
    if (isSpeakingRef.current && analyserRef.current && dataArrayRef.current) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);
      const sum = dataArrayRef.current.reduce((a, b) => a + b, 0);
      audioLevel = sum / (dataArrayRef.current.length * 130);
    } else if (isSpeakingRef.current) {
      audioLevel = Math.abs(Math.sin(el / 70)) * 0.45;
    }

    const activeTarget = steps[
      Math.min(curStep, Math.max(0, steps.length - 1))
    ] || { px: 450, py: 210 };
    const typingAdvance = Math.min(320, Math.floor(stepEl / 24));
    const ptrX = Math.min(
      860,
      Math.max(110, activeTarget.px - 120 + typingAdvance),
    );
    const ptrY = activeTarget.py;

    drawPonytailTeacherScene(
      ctx,
      el,
      ptrX,
      ptrY,
      isSpeakingRef.current,
      audioLevel,
    );

    if (isWelcomeRef.current) {
      ctx.save();
      if (welcomeStepRef.current < 2) {
        const wCardGrad = ctx.createLinearGradient(45, 72, 845, 440);
        wCardGrad.addColorStop(0, "#090d3a");
        wCardGrad.addColorStop(0.55, "#4c1d95");
        wCardGrad.addColorStop(1, "#1e293b");
        ctx.fillStyle = wCardGrad;
        ctx.beginPath();
        ctx.roundRect(45, 72, 800, 368, 22);
        ctx.fill();
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 4.5;
        ctx.stroke();

        ctx.save();
        ctx.translate(400, 96);
        ctx.scale(2.5, 2.5);
        ctx.fillStyle = "#090d3a";
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(0, 0, 36, 36, 7);
        ctx.fill();
        ctx.stroke();

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(3, 10.5);
        ctx.lineTo(10.5, 10.5);
        ctx.lineTo(13, 5);
        ctx.lineTo(16, 14.5);
        ctx.lineTo(18.8, 6.5);
        ctx.lineTo(20.8, 10.5);
        ctx.lineTo(33, 10.5);
        ctx.stroke();
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = "#090d3a";
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(18, 18);
        ctx.quadraticCurveTo(11, 15.2, 3, 15.9);
        ctx.lineTo(3, 31.8);
        ctx.quadraticCurveTo(11, 31.1, 18, 33.8);
        ctx.quadraticCurveTo(25, 31.1, 33, 31.8);
        ctx.lineTo(33, 15.9);
        ctx.quadraticCurveTo(25, 15.2, 18, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(18, 18);
        ctx.lineTo(18, 33.8);
        ctx.stroke();

        ctx.save();
        ctx.translate(29.5, 4.5);
        ctx.rotate((38 * Math.PI) / 180);
        ctx.fillStyle = "#090d3a";
        ctx.fillRect(-2, 0, 4, 4.2);
        ctx.fillStyle = "#090d3a";
        ctx.fillRect(-2, 4, 4, 14.5);
        ctx.fillStyle = "#090d3a";
        ctx.beginPath();
        ctx.moveTo(-2, 18.5);
        ctx.lineTo(2, 18.5);
        ctx.lineTo(0, 23.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.restore();

        ctx.textAlign = "center";
        ctx.font = "900 48px sans-serif";
        ctx.fillStyle = "#090d3a";
        ctx.fillText("WELCOME TO MEDHAPULSE", 448, 256);
        ctx.fillStyle = "#090d3a";
        ctx.fillText("WELCOME TO MEDHAPULSE", 445, 253);

        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 28px sans-serif";
        ctx.fillText("স্মার্ট লার্নিং পোর্টাল • পরিচালনায়: মেধা", 445, 322);

        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("শ্রদ্ধেয় গুরু মারুফ স্যারের অনুপ্রেরণায়", 445, 376);
      } else {
        const topicEl = Math.max(0, el - (welcomeTopicTimeRef.current || el));
        const tGrad = ctx.createLinearGradient(45, 95, 845, 420);
        tGrad.addColorStop(0, "#090d3a");
        tGrad.addColorStop(0.5, "#3b0764");
        tGrad.addColorStop(1, "#1e293b");
        ctx.fillStyle = tGrad;
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.roundRect(45, 95, 800, 325, 20);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = "#090d3a";
        ctx.beginPath();
        ctx.roundRect(245, 70, 400, 48, 12);
        ctx.fill();
        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 25px sans-serif";
        ctx.fillText("আজকের লেকচারের টপিক", 445, 102);

        const fullTopic = s.title || "";
        const typedTopic = typeStr(fullTopic, topicEl, 0, 32);
        ctx.fillStyle = "#090d3a";
        ctx.font = "900 40px sans-serif";
        ctx.fillText(typedTopic, 445, 265);
      }

      ctx.textAlign = "left";
      ctx.restore();
      drawMadamForeground(ctx, el, 519, 130, true, audioLevel, true);
      drawStudentHeads(ctx, el, true);

      ctx.fillStyle = "#090d3a";
      ctx.fillRect(0, 610, 1280, 110);
      ctx.fillStyle = "#090d3a";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        "মেধাপালস (MEDHAPULSE) • গুরু মারুফ স্যার • টপিক: " + (s.title || ""),
        640,
        672,
      );
      ctx.textAlign = "left";
      return;
    }

    ctx.fillStyle = "#090d3a";
    ctx.fillRect(
      22,
      16,
      ((idx + Math.min(1, el / dur)) / data.slides.length) * 1236,
      6,
    );

    const badgeGrad = ctx.createLinearGradient(52, 36, 520, 36);
    badgeGrad.addColorStop(0, "#090d3a");
    badgeGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = badgeGrad;
    ctx.beginPath();
    ctx.roundRect(52, 34, 460, 38, 8);
    ctx.fill();
    ctx.fillStyle = "#090d3a";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(s.badge || "", 68, 60);

    const titleText =
      curStep === 0 ? typeStr(s.title, stepEl, 0, 22) : s.title || "";
    const titleGrad = ctx.createLinearGradient(52, 85, 880, 118);
    titleGrad.addColorStop(0, "#090d3a");
    titleGrad.addColorStop(0.55, "#4c1d95");
    titleGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = titleGrad;
    ctx.font = "bold 35px sans-serif";
    ctx.fillText(titleText, 52, 114);

    if (s.type === "intro" && Array.isArray(s.cards)) {
      s.cards.forEach((card, i) => {
        const itemStep = i + 1;
        const x = 52 + i * 232;
        const isCurrent = curStep === itemStep;
        ctx.fillStyle = isCurrent ? "transparent" : "transparent";
        ctx.strokeStyle = isCurrent ? "" : "";
        ctx.lineWidth = isCurrent ? 3.5 : 2;
        ctx.beginPath();
        ctx.roundRect(x, 138, 220, 368, 12);
        ctx.fill();
        ctx.stroke();

        ctx.font = "44px sans-serif";
        ctx.fillText(card.icon || "", x + 16, 200);

        const hStr = isCurrent
          ? typeStr(card.heading, stepEl, 0, 42)
          : card.heading || "";
        const dStr = isCurrent
          ? typeStr(card.desc, stepEl, (card.heading || "").length * 42, 42)
          : card.desc || "";

        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(hStr, x + 14, 244);

        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 20px sans-serif";
        drawWrapped(ctx, dStr, x + 14, 282, 194, 30);
      });
    } else if (s.type === "graph" && Array.isArray(s.metrics)) {
      ctx.strokeStyle = "transparent";
      ctx.lineWidth = 1.5;
      for (let g = 0; g <= 4; g++) {
        const gy = 165 + g * 76;
        ctx.beginPath();
        ctx.moveTo(75, gy);
        ctx.lineTo(955, gy);
        ctx.stroke();
      }
      const colors = ["#2563eb", "#9333ea", "#059669", "#d97706"];
      s.metrics.forEach((m, i) => {
        const itemStep = i + 1;
        const isCurrent = curStep === itemStep;
        const grow = isCurrent ? Math.min(1, stepEl / 900) : 1;
        const maxVal = Math.max(...s.metrics.map((x) => Number(x.value) || 1));
        const barH = Math.max(
          30,
          ((Number(m.value) || 1) / maxVal) * 265 * grow,
        );
        const bxBar = 115 + i * 210;
        const byBar = 472 - barH;

        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.roundRect(bxBar, byBar, 115, barH, new Array(10, 10, 0, 0));
        ctx.fill();

        if (isCurrent) {
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 4;
          ctx.stroke();
        }

        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText(String(m.display || m.value), bxBar + 16, byBar - 12);
        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(String(m.label || ""), bxBar + 6, 504);
      });
    } else if (s.type === "chart" && Array.isArray(s.metrics)) {
      const cx = 245,
        cy = 330,
        rad = 142;
      const total =
        s.metrics.reduce((acc, x) => acc + (Number(x.value) || 0), 0) || 1;
      const colors = ["#2563eb", "#9333ea", "#059669", "#d97706"];
      let startAng = -Math.PI / 2;

      s.metrics.forEach((m, i) => {
        const itemStep = i + 1;
        const isCurrent = curStep === itemStep;
        const frac = (Number(m.value) || 0) / total;
        const sweep =
          frac *
          Math.PI *
          2 *
          (curStep >= itemStep ? Math.min(1, isCurrent ? stepEl / 850 : 1) : 1);

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, isCurrent ? rad + 10 : rad, startAng, startAng + sweep);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        startAng += frac * Math.PI * 2;

        const ly = 148 + i * 92;
        ctx.fillStyle = isCurrent ? "transparent" : "transparent";
        ctx.fillRect(435, ly, 535, 80);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(435, ly, 12, 80);
        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 23px sans-serif";
        ctx.fillText(
          (m.label || "") + " (" + (m.display || m.value) + ")",
          462,
          ly + 32,
        );
        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 19px sans-serif";
        ctx.fillText(
          typeStr(m.note || "", isCurrent ? stepEl : 9999, 0, 36),
          462,
          ly + 64,
        );
      });

      ctx.fillStyle = "#090d3a";
      ctx.beginPath();
      ctx.arc(cx, cy, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#090d3a";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("100%", cx - 30, cy + 8);
    } else if (s.type === "table" && Array.isArray(s.rows)) {
      const tblHeadGrad = ctx.createLinearGradient(52, 142, 975, 142);
      tblHeadGrad.addColorStop(0, "#090d3a");
      tblHeadGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = tblHeadGrad;
      ctx.fillRect(52, 142, 920, 48);

      ctx.fillStyle = "#090d3a";
      ctx.font = "bold 23px sans-serif";
      const hdrs = Array.isArray(s.headers)
        ? s.headers
        : new Array("ধাপ ও ভাগ", "ভাগফল", "ভাগশেষ ও বিবরণ", "ফলাফল");
      ctx.fillText(hdrs[0] || "", 72, 174);
      ctx.fillText(hdrs[1] || "", 295, 174);
      ctx.fillText(hdrs[2] || "", 455, 174);
      ctx.fillText(hdrs[3] || "", 775, 174);

      s.rows.forEach((r, i) => {
        const itemStep = i + 1;
        if (curStep >= itemStep || i === 0) {
          const y = 200 + i * 78;
          const isCurrent = curStep === itemStep;
          ctx.fillStyle = isCurrent
            ? "transparent"
            : i % 2 === 0
              ? "transparent"
              : "transparent";
          ctx.fillRect(28, y, 985, 68);

          ctx.font = "bold 23px sans-serif";
          ctx.fillStyle = "#090d3a";
          ctx.fillText(
            isCurrent ? typeStr(r.name, stepEl, 0, 38) : r.name,
            72,
            y + 42,
          );
          ctx.fillStyle = "#090d3a";
          ctx.fillText(
            isCurrent ? typeStr(r.base, stepEl, 180, 38) : r.base,
            310,
            y + 42,
          );
          ctx.fillStyle = "#090d3a";
          ctx.fillText(
            isCurrent ? typeStr(r.digits, stepEl, 320, 38) : r.digits,
            455,
            y + 42,
          );
          ctx.fillStyle = "#090d3a";
          ctx.fillText(
            isCurrent ? typeStr(r.ex, stepEl, 650, 38) : r.ex,
            775,
            y + 42,
          );
        }
      });
    } else if (s.type === "quiz") {
      ctx.fillStyle = "transparent";
      ctx.fillRect(28, 148, 985, 138);
      ctx.fillStyle = "#090d3a";
      ctx.fillRect(28, 148, 10, 138);
      ctx.fillStyle = "#090d3a";
      ctx.font = "bold 28px sans-serif";
      const qStr =
        curStep === 1 ? typeStr(s.question, stepEl, 0, 38) : s.question || "";
      drawWrapped(ctx, qStr, 62, 194, 910, 38);

      if (curStep >= 2) {
        ctx.fillStyle = "transparent";
        ctx.fillRect(28, 306, 985, 165);
        ctx.fillStyle = "#090d3a";
        ctx.fillRect(28, 306, 10, 165);
        ctx.fillStyle = "#090d3a";
        ctx.font = "bold 25px sans-serif";
        const aStr =
          curStep === 2 ? typeStr(s.answer, stepEl, 0, 38) : s.answer || "";
        drawWrapped(ctx, aStr, 62, 354, 910, 36);
      }
    } else {
      const pts = Array.isArray(s.points) ? s.points : new Array();
      pts.forEach((pt, i) => {
        const itemStep = i + 1;
        if (curStep >= itemStep || i === 0) {
          const isCurrent = curStep === itemStep;
          const pyBox = 142 + i * 124;
          ctx.fillStyle = isCurrent
            ? "transparent"
            : i % 2 === 0
              ? "transparent"
              : "transparent";
          ctx.fillRect(28, pyBox, 985, 110);
          ctx.fillStyle = i % 2 === 0 ? "" : "";
          ctx.fillRect(28, pyBox, 10, 110);

          ctx.fillStyle = i % 2 === 0 ? "" : "";
          ctx.font = "bold 25px sans-serif";
          const ptStr = isCurrent ? typeStr(pt, stepEl, 0, 42) : pt;
          drawWrapped(ctx, ptStr, 62, pyBox + 40, 910, 34);
        }
      });
    }

    ctx.save();
    const ffx = 46,
      ffy = 524;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.8;
    new Array(-18, -10, -2, 6, 14, 22, 30, 38).forEach((dx, idx) => {
      ctx.beginPath();
      ctx.moveTo(ffx, ffy);
      ctx.quadraticCurveTo(
        ffx + dx * 0.72,
        ffy - 42,
        ffx + dx,
        ffy - 72 - (idx % 3) * 10,
      );
      ctx.stroke();

      ctx.fillStyle = idx % 2 === 0 ? "" : "";
      ctx.beginPath();
      ctx.ellipse(
        ffx + dx * 0.72,
        ffy - 34,
        8,
        3.8,
        dx < 0 ? -0.5 : 0.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });

    const jarGradF = ctx.createLinearGradient(
      ffx - 19,
      ffy,
      ffx + 19,
      ffy + 84,
    );
    jarGradF.addColorStop(0, "#090d3a");
    jarGradF.addColorStop(0.5, "#3b0764");
    jarGradF.addColorStop(1, "#1e293b");
    ctx.fillStyle = jarGradF;
    ctx.beginPath();
    ctx.moveTo(ffx - 12, ffy);
    ctx.lineTo(ffx + 12, ffy);
    ctx.quadraticCurveTo(ffx + 23, ffy + 38, ffx + 15, ffy + 84);
    ctx.lineTo(ffx - 15, ffy + 84);
    ctx.quadraticCurveTo(ffx - 23, ffy + 38, ffx - 12, ffy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#090d3a";
    ctx.beginPath();
    ctx.roundRect(ffx - 14, ffy - 3, 28, 6, 3);
    ctx.fill();
    ctx.fillRect(ffx - 18, ffy + 34, 36, 5);

    const tipBlooms = new Array(
      new Array(-18, -66, "", 1.05),
      new Array(-12, -82, "", 1.15),
      new Array(0, -92, "", 1.2),
      new Array(12, -88, "", 1.15),
      new Array(24, -78, "", 1.1),
      new Array(35, -66, "", 1.05),
      new Array(41, -50, "", 1.0),
      new Array(-14, -52, "", 1.0),
      new Array(-4, -70, "", 1.15),
      new Array(9, -72, "", 1.15),
      new Array(21, -60, "", 1.05),
      new Array(31, -44, "", 1.0),
    );
    tipBlooms.forEach((b) => {
      const bxF = ffx + b[0],
        byF = ffy + b[1],
        sc = b[3];
      ctx.fillStyle = b[2];
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(
          bxF + Math.cos(ang) * 4.5 * sc,
          byF + Math.sin(ang) * 4.5 * sc,
          4.0 * sc,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.fillStyle = "#090d3a";
      ctx.beginPath();
      ctx.arc(bxF, byF, 2.4 * sc, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    drawSnowParticles(ctx, el);
    drawMadamForeground(
      ctx,
      el,
      ptrX,
      ptrY,
      isSpeakingRef.current,
      audioLevel,
      isWelcomeRef.current,
    );
    drawStudentHeads(ctx, el, isSpeakingRef.current);

    ctx.fillStyle = "#090d3a";
    ctx.fillRect(0, 610, 1280, 110);
    const subGrad = ctx.createLinearGradient(40, 650, 1180, 650);
    subGrad.addColorStop(0, "#090d3a");
    subGrad.addColorStop(0.5, "#3b0764");
    subGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = subGrad;
    ctx.font = "bold 24px sans-serif";
    const spokenNow =
      steps[Math.min(curStep, Math.max(0, steps.length - 1))]?.text || "";
    ctx.fillText(typeStr(spokenNow, stepEl, 0, 40), 36, 672);
  };

  useEffect(() => {
    renderSlide(curIdx, 8000);
  }, [data, curIdx]);

  const audioRef = useRef(null);
  const audioElRef = useRef(null);
  const directRecorderRef = useRef(null);
  const mediaSourceConnectedRef = useRef(false);

  const voiceStopRef = useRef(false);

  const playSlideVoice = async (slide) => {
    voiceStopRef.current = true;
    await new Promise((r) => setTimeout(r, 80));
    voiceStopRef.current = false;
    const steps = getSlideSteps(slide);
    if (!steps.length) return;
    const el = audioElRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    for (let sIdx = 0; sIdx < steps.length; sIdx++) {
      if (voiceStopRef.current || stopRef.current) break;
      activeStepRef.current = sIdx;
      stepStartTimeRef.current = performance.now() - slideStartTimeRef.current;
      const rawParts = steps[sIdx].text
        .split(/[।.?!,;—-]+/)
        .map((s, idx) => s.trim())
        .filter(Boolean);
      const parts = new Array();
      for (const rp of rawParts) {
        for (let k = 0; k < rp.length; k += 95)
          parts.push(rp.slice(k, k + 95).trim());
      }
      for (const part of parts) {
        if (voiceStopRef.current || stopRef.current) break;
        await new Promise((resolve) => {
          if (!el) return resolve();
          let done = false;
          const finish = () => {
            if (!done) {
              done = true;
              resolve();
            }
          };
          const timer = setTimeout(finish, 15000);
          el.onended = () => {
            clearTimeout(timer);
            finish();
          };
          el.onerror = () => {
            clearTimeout(timer);
            finish();
          };
          el.src = "/api/tts?q=" + encodeURIComponent(part);
          el.volume = 1.0;
          el.playbackRate = 1.05;
          ensureUnifiedAudioGraph(
            typeof audioEl !== "undefined" ? audioEl : el,
            analyserRef,
            dataArrayRef,
          );
          el.muted = false;
          el.play().catch(() => {
            clearTimeout(timer);
            finish();
          });
        });
      }
      if (!voiceStopRef.current && !stopRef.current)
        await new Promise((r) => setTimeout(r, 700));
    }
  };

  const publishToStudentPortal = async () => {
    if (publishing || err || !data?.slides?.length) return;
    setPublishing(true);
    try {
      const cleanTitle = (
        data?.lectureTitle ||
        topicInput ||
        data?.slides?.[0]?.title ||
        "MedhaPulse Animated Lecture"
      ).trim();
      await addDoc(collection(db, "animatedVideos"), {
        title: cleanTitle,
        lectureTitle: cleanTitle,
        studentClass: classInput || "",
        targetClass: classInput || "",
        subject: activeSubject || "",
        chapter: activeChapter || "",
        slides: data.slides,
        jsonScript: JSON.stringify(data),
        duration: "7m+",
        teacher: "Medha (Inspired by Maruf Sir)",
        published: true,
        createdAt: serverTimestamp(),
      });
      alert(
        "SUCCESS! Lecture published directly to Student Animated Lectures Portal.",
      );
    } catch (e) {
      console.error("Publish error:", e);
      alert("Publish failed: " + e.message);
    } finally {
      setPublishing(false);
    }
  };

  const fastDirectDownload = async () => {
    if (playing || recording || err || !data?.slides?.length) return;
    stopRef.current = false;
    voiceStopRef.current = false;
    setRecording(true);
    setExportPct(1);

    const audioEl = audioElRef.current;
    const prevVol = audioEl ? audioEl.volume : 1;

    try {
      const cv = canvasRef.current;
      if (!cv) return;
      const canvasStream = cv.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];

      const audioStream = ensureUnifiedAudioGraph(
        audioEl,
        analyserRef,
        dataArrayRef,
      );
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }

      // Keep local speaker quiet during offline export while MediaRecorder records full audio
      if (audioEl) {
        audioEl.muted = false;
        audioEl.volume = 1.0;
      }

      const mixedStream = new MediaStream(tracks);
      const mimeType = MediaRecorder.isTypeSupported(
        "video/mp4;codecs=avc1,mp4a.40.2",
      )
        ? "video/mp4;codecs=avc1,mp4a.40.2"
        : MediaRecorder.isTypeSupported("video/mp4")
          ? "video/mp4"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
            ? "video/webm;codecs=vp9,opus"
            : "video/webm";

      const chunks = [];
      const recorder = new MediaRecorder(mixedStream, {
        mimeType,
        videoBitsPerSecond: 4500000,
        audioBitsPerSecond: 128000,
      });
      directRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const downloadReady = new Promise((resolve) => {
        recorder.onstop = () => {
          const ext = mimeType.includes("mp4") ? "mp4" : "webm";
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          const rawTitleName =
            (
              data?.lectureTitle ||
              data?.slides?.[0]?.title ||
              "MedhaPulse-Lecture"
            )
              .replace(/[^a-zA-Z0-9ঀ-৿_-]+/g, "_")
              .replace(/^_+|_+$/g, "") || "MedhaPulse_Lecture";
          a.href = url;
          a.download = rawTitleName + "." + ext;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          resolve();
        };
      });

      // Helper: Fetch & play real Bangla TTS audio chunks into the recorded audio stream at natural 1.0x speed
      const speakIntoRecording = async (txt, slideIdx, baseSimTime) => {
        if (!txt || stopRef.current) return;
        const clean = String(txt)
          .replace(/\?\?+/g, " ")
          .replace(/[*#_~]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (!clean) return;

        // Split into <= 160 char chunks so Google TTS plays every sentence reliably
        const subChunks = clean.match(/[^?.!?]+[?.!?]?/g) || [clean];
        const segStart = performance.now();
        isSpeakingRef.current = true;
        let active = true;

        const animLoop = () => {
          if (!active || stopRef.current) return;
          const elapsed = performance.now() - segStart;
          renderSlide(slideIdx, baseSimTime + elapsed);
          requestAnimationFrame(animLoop);
        };
        requestAnimationFrame(animLoop);

        for (const piece of subChunks) {
          if (stopRef.current) break;
          const partTxt = piece.trim();
          if (!partTxt) continue;
          const ttsUrl =
            "https://google.com" + encodeURIComponent(partTxt.slice(0, 180));
          await new Promise((res) => {
            if (!audioEl)
              return setTimeout(res, Math.max(2500, partTxt.length * 75));
            let settled = false;
            const finish = () => {
              if (!settled) {
                settled = true;
                res();
              }
            };
            audioEl.srcObject = null;
            audioEl.src = ttsUrl;
            audioEl.playbackRate = 1.0;
            audioEl.onended = finish;
            const speakBrowserFallback = () => {
              if ("speechSynthesis" in window) {
                try {
                  window.speechSynthesis.cancel();
                  const u = new SpeechSynthesisUtterance(partTxt);
                  u.lang = "bn-BD";
                  u.rate = 0.96;
                  u.onend = finish;
                  u.onerror = () =>
                    setTimeout(finish, Math.max(2500, partTxt.length * 75));
                  window.speechSynthesis.speak(u);
                  return;
                } catch (err) {}
              }
              setTimeout(finish, Math.max(2500, partTxt.length * 75));
            };
            audioEl.onerror = speakBrowserFallback;
            audioEl.play().catch(speakBrowserFallback);
            setTimeout(finish, 18000);
          });
        }

        active = false;
        isSpeakingRef.current = false;
      };

      recorder.start(500);

      // 1. Record Welcome Intro with Medha's real Bangla Voice at natural pace
      isWelcomeRef.current = true;
      const rawTitle =
        String(data?.lectureTitle || "")
          .replace(/^[^-]+-\s*/, "")
          .trim() ||
        data?.slides?.[0]?.title ||
        "";
      const welcomeParts = new Array(
        "মেধাপালস এর পক্ষ থেকে স্বাগতম।",
        "আমি মেধা, শ্রদ্ধেয় গুরু মারুফ স্যারের অনুপ্রেরণায় আজকে আপনাদের সাথে থাকছি।",
        "আমাদের লেকচারের টপিক হলো " + rawTitle + "।",
        "চলুন, আলোচনা শুরু করা যাক।",
      );

      for (let w = 0; w < welcomeParts.length; w++) {
        if (stopRef.current) break;
        welcomeStepRef.current = w;
        if (w === 2) welcomeTopicTimeRef.current = w * 2200;
        setExportPct(
          Math.min(10, Math.round(((w + 1) / welcomeParts.length) * 10)),
        );
        await speakIntoRecording(welcomeParts[w], 0, w * 2200);
      }
      isWelcomeRef.current = false;

      // 2. Record all slides with real Bangla TTS voice & natural timing
      const totalSlides = data.slides.length;
      for (let i = 0; i < totalSlides; i++) {
        if (stopRef.current) break;
        setCurIdx(i);
        const s = data.slides[i];
        const steps = getSlideSteps(s);
        const dur = Math.max(44000, s.duration || 44000);

        for (let stIdx = 0; stIdx < steps.length; stIdx++) {
          if (stopRef.current) break;
          activeStepRef.current = stIdx;
          const simTime = Math.min(
            dur,
            Math.round((stIdx / Math.max(1, steps.length)) * dur),
          );
          stepStartTimeRef.current = simTime;
          await speakIntoRecording(steps[stIdx].text, i, simTime);
        }

        const pct = 10 + Math.round(((i + 1) / totalSlides) * 88);
        setExportPct(Math.min(99, pct));
      }

      isSpeakingRef.current = false;
      setExportPct(100);
      if (recorder.state !== "inactive") recorder.stop();
      await downloadReady;
    } catch (e) {
      console.error("Offline export error:", e);
    } finally {
      if (audioEl) {
        audioEl.playbackRate = 1.0;
        audioEl.volume = prevVol || 1.0;
      }
      setRecording(false);
      setExportPct(0);
    }
  };

  const startStudio = async (withRecord) => {
    if (playing || err) return;
    stopRef.current = false;

    if (withRecord) {
      try {
        const cv = canvasRef.current;
        if (!cv) return;
        const canvasStream = cv.captureStream(30);
        const tracks = [...canvasStream.getVideoTracks()];

        const audioStream = ensureUnifiedAudioGraph(
          audioElRef.current,
          analyserRef,
          dataArrayRef,
        );
        if (audioStream) {
          tracks.push(...audioStream.getAudioTracks());
        }

        const mixedStream = new MediaStream(tracks);
        const mimeType = MediaRecorder.isTypeSupported(
          "video/mp4;codecs=avc1,mp4a.40.2",
        )
          ? "video/mp4;codecs=avc1,mp4a.40.2"
          : MediaRecorder.isTypeSupported("video/mp4")
            ? "video/mp4"
            : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
              ? "video/webm;codecs=vp9,opus"
              : "video/webm";

        const chunks = [];
        const recorder = new MediaRecorder(mixedStream, {
          mimeType,
          videoBitsPerSecond: 4500000,
        });
        directRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };

        recorder.onstop = () => {
          const ext = mimeType.includes("mp4") ? "mp4" : "webm";
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          const safeName = (data?.lectureTitle || "MedhaPulse-Lecture")
            .replace(/[^a-zA-Z0-9ঀ-৿_-]+/g, "_")
            .replace(/^_+|_+$/g, "");
          a.href = url;
          a.download = safeName + "." + ext;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          setRecording(false);
        };

        recorder.start(1000);
        setRecording(true);
      } catch (e) {
        console.error("Direct recording error:", e);
        setRecording(false);
        return;
      }
    }

    isSpeakingRef.current = true;
    setPlaying(true);
    await playWelcomeIntro(
      data,
      audioElRef.current,
      voiceStopRef,
      stopRef,
      analyserRef,
      dataArrayRef,
      isWelcomeRef,
      welcomeStepRef,
      welcomeTopicTimeRef,
      renderSlide,
    );
    for (let i = 0; i < data.slides.length; i++) {
      if (stopRef.current) break;
      setCurIdx(i);
      const voiceDonePromise = playSlideVoice(data.slides[i]);
      const st = performance.now();
      slideStartTimeRef.current = st;
      activeStepRef.current = 0;
      stepStartTimeRef.current = 0;
      const dur = Math.max(44000, data.slides[i].duration || 44000);
      const animDonePromise = new Promise((res) => {
        const stepFn = (now) => {
          if (stopRef.current) return res();
          const el = now - st;
          renderSlide(i, Math.min(el, dur));
          if (el < dur) requestAnimationFrame(stepFn);
          else res();
        };
        requestAnimationFrame(stepFn);
      });
      await Promise.all([animDonePromise, voiceDonePromise]);
      if (!stopRef.current) await new Promise((r) => setTimeout(r, 600));
    }
    isSpeakingRef.current = false;
    isWelcomeRef.current = false;
    setPlaying(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (
      directRecorderRef.current &&
      directRecorderRef.current.state !== "inactive"
    ) {
      try {
        directRecorderRef.current.stop();
      } catch (e) {}
    }
  };

  return (
    <div className="min-h-screen bg-transparent pb-12">
      <div className="mt-2 w-full">
        <AdminBannerSlider />
      </div>
      <AdminHeaderBar CLASS_OPTIONS={CLASS_OPTIONS} />

      <main className="m-0 w-full max-w-full space-y-2 bg-transparent p-0.5 pt-[60px]">
        <div className="card border-primary/15 bg-base-100 mb-3 flex-row flex-wrap items-center gap-2 rounded-2xl border p-3.5 shadow-sm">
          <span className="text-xs font-black tracking-wide">
            TOPIC VIDEO MAKER:
          </span>
          <select
            value={classInput}
            onChange={(e) => handleClassChange(e.target.value)}
            className="select select-bordered select-sm border-primary/25 bg-base-100 text-primary rounded-xl font-bold"
          >
            {validClasses.map((cls) => (
              <option key={cls.value} value={cls.value}>
                {cls.label}
              </option>
            ))}
          </select>
          <select
            value={activeSubject}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="select select-bordered select-sm border-primary/25 bg-base-100 text-primary rounded-xl font-bold"
          >
            {availableSubjects.map((sub, idx) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
          <select
            value={activeChapter}
            onChange={(e) => setChapterInput(e.target.value)}
            className="max-w-[270px] rounded border px-2.5 py-2 text-xs font-bold outline-none"
          >
            {availableChapters.map((chap) => (
              <option key={chap} value={chap}>
                {chap}
              </option>
            ))}
          </select>
          <input
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="টপিকের নাম লিখুন..."
            className="input input-bordered input-sm border-primary/25 bg-base-100 min-w-[200px] flex-1 rounded-xl font-bold"
          />
          <button
            onClick={onGenerateTopicLecture}
            className="btn btn-sm btn-primary rounded-xl font-black text-white"
          >
            Generate 7m+ Video
          </button>
          <button
            onClick={publishToStudentPortal}
            disabled={publishing}
            className="btn btn-sm btn-secondary rounded-xl font-black text-white"
          >
            {publishing ? "Publishing..." : "Publish to Student Portal"}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2 bg-transparent lg:grid-cols-12">
          <div className="card border-primary/15 bg-base-100 space-y-2 rounded-2xl border p-4 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between bg-transparent">
              <span className="text-xs font-black">JSON SCRIPT</span>
              <label className="cursor-pointer rounded-none px-2.5 py-1 text-[11px] font-black">
                {"📂 .JSON ফাইল দিন"}
                <input
                  type="file"
                  accept=".json,.txt"
                  onChange={onFileLoad}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={16}
              value={jsonText}
              onChange={(e) => onJsonEdit(e.target.value)}
              className="w-full rounded-none border p-3 font-mono text-xs"
            />
            {err && <p className="text-xs font-bold">{err}</p>}
          </div>

          <div className="card border-primary/15 bg-base-100 space-y-2 rounded-2xl border p-4 shadow-sm lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-transparent">
              <span className="text-xs font-black">
                {"🎬 1080p VIDEO STUDIO"}
              </span>
              <div className="flex gap-2 bg-transparent">
                {!playing ? (
                  <>
                    <button
                      onClick={() => startStudio(false)}
                      className="btn btn-xs sm:btn-sm btn-primary rounded-full font-black text-white"
                    >
                      {"▶ Play"}
                    </button>
                    <button
                      onClick={fastDirectDownload}
                      className="btn btn-xs sm:btn-sm btn-error rounded-full font-black text-white"
                    >
                      {recording
                        ? "Exporting Video: " + exportPct + "%"
                        : "🔴 Save MP4 / WebM"}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      stopRef.current = true;
                      if (
                        directRecorderRef.current &&
                        directRecorderRef.current.state !== "inactive"
                      ) {
                        try {
                          directRecorderRef.current.stop();
                        } catch (e) {}
                      }
                      isSpeakingRef.current = false;
                      voiceStopRef.current = true;
                    }}
                    className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-black"
                  >
                    {"⏹ Stop"}
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-hidden border-2 bg-transparent">
              <canvas
                ref={canvasRef}
                width={1280}
                height={720}
                className="aspect-video w-full"
              />
              <audio
                ref={audioElRef}
                referrerPolicy="no-referrer"
                controls
                className="h-9 w-full"
              />
            </div>
            <div className="flex items-center justify-between bg-transparent px-3 py-2 text-xs font-bold">
              <span>
                Slide: {curIdx + 1} / {data?.slides?.length || 0}
              </span>
              <span>
                {recording
                  ? "Fast Exporting Video: " + exportPct + "%"
                  : "Ready"}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
