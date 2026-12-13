import { drawExactMedhaClassroom } from "../../utils/medhaClassroomRenderer";
import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { db } from "../../firebase";

function isMathTopicQuery(topic, subject) {
  const combined = (
    String(topic || "") +
    " " +
    String(subject || "")
  ).toLowerCase();
  const mathKeywords = [
    "math",
    "algebra",
    "geometry",
    "trigonometry",
    "calculus",
    "equation",
    "matrix",
    "vector",
    "log",
    "sin",
    "cos",
    "tan",
    "\u0997\u09A3\u09BF\u09A4",
    "\u09AC\u09C0\u099C\u0997\u09A3\u09BF\u09A4",
    "\u09AA\u09BE\u099F\u09C0\u0997\u09A3\u09BF\u09A4",
    "\u099C\u09CD\u09AF\u09BE\u09AE\u09BF\u09A4\u09BF",
    "\u09A4\u09CD\u09B0\u09BF\u0995\u09CB\u09A3\u09AE\u09BF\u09A4\u09BF",
    "\u09AA\u09B0\u09BF\u09AE\u09BF\u09A4\u09BF",
    "\u09B8\u09AE\u09C0\u0995\u09B0\u09A3",
    "\u09B8\u09C2\u09A4\u09CD\u09B0",
    "\u09A7\u09BE\u09B0\u09BE",
    "\u09B8\u09C7\u099F",
    "\u09AB\u09BE\u0982\u09B6\u09A8",
    "\u0985\u09A8\u09C1\u09AA\u09BE\u09A4",
    "\u09B6\u09A4\u0995\u09B0\u09BE",
    "\u09AE\u09C1\u09A8\u09BE\u09AB\u09BE",
    "\u0989\u09CE\u09AA\u09BE\u09A6\u0995",
    "\u09AC\u09B0\u09CD\u0997",
    "\u0998\u09A8",
    "\u09B2\u09B8\u09BE\u0997\u09C1",
    "\u0997\u09B8\u09BE\u0997\u09C1",
  ];
  if (mathKeywords.some((k) => combined.includes(k))) return true;
  return /[0-9]+\s*[+\-*/=^]\s*[0-9a-zA-Z]+/.test(combined);
}

function formatMathForSpeech(text, isBn) {
  let s = String(text || "");
  if (!isBn) {
    return s
      .replace(/=/g, " equals ")
      .replace(/\+/g, " plus ")
      .replace(/\^2/g, " squared ")
      .replace(/\^3/g, " cubed ")
      .replace(/\u00B2/g, " squared ")
      .replace(/\u00B3/g, " cubed ")
      .replace(/\u221A/g, " square root of ")
      .replace(/\u03C0/g, " pi ")
      .replace(/\u03B8/g, " theta ");
  }
  return s
    .replace(/=/g, " \u09B8\u09AE\u09BE\u09A8 ")
    .replace(/\+/g, " \u09AF\u09CB\u0997 ")
    .replace(/\u2212/g, " \u09AC\u09BF\u09DF\u09CB\u0997 ")
    .replace(/\u00D7/g, " \u0997\u09C1\u09A3 ")
    .replace(/\u00F7/g, " \u09AD\u09BE\u0997 ")
    .replace(/\^2|\u00B2/g, " \u09B8\u09CD\u0995\u09DF\u09BE\u09B0 ")
    .replace(/\^3|\u00B3/g, " \u0995\u09BF\u0989\u09AC ")
    .replace(/\u221A/g, " \u09AC\u09B0\u09CD\u0997\u09AE\u09C2\u09B2 ")
    .replace(/\u03C0/g, " \u09AA\u09BE\u0987 ")
    .replace(/\u03B8/g, " \u09A5\u09BF\u099F\u09BE ")
    .replace(/\u2234/g, " \u0985\u09A4\u098F\u09AC ");
}

function buildMathTopicSlides(topic, subjectName, isBn) {
  const t =
    String(topic || "").trim() ||
    (isBn
      ? "\u0997\u09BE\u09A3\u09BF\u09A4\u09BF\u0995 \u09B8\u09AE\u09BE\u09A7\u09BE\u09A8"
      : "Math Problem");
  const subLabel = isBn
    ? "\u0997\u09A3\u09BF\u09A4 \u09B8\u09CD\u09AE\u09BE\u09B0\u09CD\u099F \u09AC\u09CB\u09B0\u09CD\u09A1"
    : subjectName || "Mathematics";

  if (!isBn) {
    return [
      {
        badge: subLabel + " \u2022 Step 1: Formula & Rules",
        title: t + " \u2014 Key Formulas & Concept",
        points: [
          "Standard Algebraic Identity: (a + b)\u00B2 = a\u00B2 + 2ab + b\u00B2",
          "Difference Identity: (a - b)\u00B2 = a\u00B2 - 2ab + b\u00B2 & a\u00B2 - b\u00B2 = (a + b)(a - b)",
          "Rule: Identify given values first and substitute carefully into the formula.",
        ],
      },
      {
        badge: subLabel + " \u2022 Step 2: Step-by-Step Solution",
        title: t + " \u2014 Worked Example",
        points: [
          "Given: Suppose a + b = 7 and ab = 10, find the value of a\u00B2 + b\u00B2.",
          "Formula: a\u00B2 + b\u00B2 = (a + b)\u00B2 - 2ab = (7)\u00B2 - 2 \u00D7 10",
          "Calculation: 49 - 20 = 29 (Verified Final Answer)",
        ],
      },
      {
        badge: subLabel + " \u2022 Practice Check",
        title: t + " \u2014 Board Exam Quick Quiz",
        question:
          "Problem: If x - y = 5 and xy = 6, what is the value of x\u00B2 + y\u00B2?",
        answer:
          "Solution: x\u00B2 + y\u00B2 = (x - y)\u00B2 + 2xy = 25 + 12 = 37.",
      },
    ];
  }

  return [
    {
      badge:
        subLabel +
        " \u2022 \u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09E7 (\u09AA\u09CD\u09B0\u09DF\u09CB\u099C\u09A8\u09C0\u09DF \u09B8\u09C2\u09A4\u09CD\u09B0)",
      title:
        t +
        " \u2014 \u09AE\u09C2\u09B2 \u09B8\u09C2\u09A4\u09CD\u09B0 \u0993 \u09A8\u09BF\u09DF\u09AE\u09BE\u09AC\u09B2\u09BF",
      points: [
        "\u09B8\u09C2\u09A4\u09CD\u09B0 \u09E7: (a + b)\u00B2 = a\u00B2 + 2ab + b\u00B2 \u098F\u09AC\u0982 a\u00B2 + b\u09B2 = (a + b)\u00B2 - 2ab",
        "\u09B8\u09C2\u09A4\u09CD\u09B0 \u09E8: (a - b)\u00B2 = a\u00B2 - 2ab + b\u00B2 \u098F\u09AC\u0982 a\u00B2 - b\u00B2 = (a + b)(a - b)",
        "\u09A8\u09BF\u09DF\u09AE: \u09AA\u09CD\u09B0\u09A5\u09AE\u09C7 \u09AA\u09CD\u09B0\u09A6\u09A4\u09CD\u09A4 \u09AE\u09BE\u09A8 \u09B2\u09BF\u0996\u09C7 \u09A7\u09BE\u09AA\u09C7 \u09A7\u09BE\u09AA\u09C7 \u09B8\u09C2\u09A4\u09CD\u09B0 \u09AA\u09CD\u09B0\u09DF\u09CB\u0997 \u0995\u09B0\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964",
      ],
    },
    {
      badge:
        subLabel +
        " \u2022 \u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09E8 (\u09A7\u09BE\u09AA\u09C7 \u09A7\u09BE\u09AA\u09C7 \u09B8\u09AE\u09BE\u09A7\u09BE\u09A8)",
      title:
        t +
        " \u2014 \u0997\u09BE\u09A3\u09BF\u09A4\u09BF\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B8\u09AE\u09BE\u09A7\u09BE\u09A8",
      points: [
        "\u09AA\u09CD\u09B0\u09A6\u09A4\u09CD\u09A4 \u09A4\u09A5\u09CD\u09AF: \u09A7\u09B0\u09BF, a + b = 7 \u098F\u09AC\u0982 ab = 10 \u09B9\u09B2\u09C7 a\u00B2 + b\u00B2 \u098F\u09B0 \u09AE\u09BE\u09A8 \u09A8\u09BF\u09B0\u09CD\u09A3\u09DF\u0964",
        "\u09B8\u09AE\u09BE\u09A7\u09BE\u09A8: a\u00B2 + b\u00B2 = (a + b)\u00B2 - 2ab = (7)\u00B2 - 2 \u00D7 10 = 49 - 20",
        "\u2234 \u09A8\u09BF\u09B0\u09CD\u09A3\u09C7\u09DF \u09AE\u09BE\u09A8 = 29 (\u0989\u09A4\u09CD\u09A4\u09B0)",
      ],
    },
    {
      badge:
        subLabel +
        " \u2022 \u09AC\u09CB\u09B0\u09CD\u09A1 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09B0 \u0985\u0982\u0995 \u099A\u09B0\u09CD\u099A\u09BE",
      title:
        t +
        " \u2014 \u09A8\u09BF\u099C\u09C7 \u09B8\u09AE\u09BE\u09A7\u09BE\u09A8 \u0995\u09B0\u09CB",
      question:
        "\u09AA\u09CD\u09B0\u09B6\u09CD\u09A8: x - y = 5 \u098F\u09AC\u0982 xy = 6 \u09B9\u09B2\u09C7 x\u00B2 + y\u00B2 \u098F\u09B0 \u09AE\u09BE\u09A8 \u0995\u09A4?",
      answer:
        "\u09B8\u09AE\u09BE\u09A7\u09BE\u09A8: x\u00B2 + y\u00B2 = (x - y)\u00B2 + 2xy = (5)\u00B2 + 2 \u00D7 6 = 25 + 12 = 37\u0964",
    },
  ];
}

function buildStudentTopicSlides(topic, subjectName, forceLang) {
  const t =
    String(topic || "").trim() ||
    "\u0986\u099C\u0995\u09C7\u09B0 \u09AA\u09BE\u09A0";
  const s = String(subjectName || "").trim();
  const isBn = forceLang === "en" ? false : true;
  if (isMathTopicQuery(t, s)) {
    const m = buildMathTopicSlides(t, s, isBn);
    while (m.length < 10) {
      const n = m.length + 1;
      m.push({
        badge: (s || "Math") + " - Part " + n,
        title: t + " (" + n + "/10)",
        points: m[0].points,
      });
    }
    return m.slice(0, 10);
  }
  const sub =
    s ||
    "\u09AC\u09BF\u09B7\u09DF\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09AA\u09BE\u09A0";
  const list = [
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09E7",
      head:
        t +
        " - \u09AD\u09C2\u09AE\u09BF\u0995\u09BE \u0993 \u09B8\u0982\u099C\u09CD\u099E\u09BE",
      pts: [
        sub +
          " \u09AC\u09BF\u09B7\u09DF\u09C7\u09B0 '" +
          t +
          "' \u0985\u09A7\u09CD\u09AF\u09BE\u09DF\u09C7\u09B0 \u09AE\u09C2\u09B2 \u09B8\u0982\u099C\u09CD\u099E\u09BE\u0964",
        "\u09AA\u09BE\u09A0\u09CD\u09AF\u09AC\u0987\u09DF\u09C7\u09B0 \u09AA\u09CD\u09B0\u09BE\u09A5\u09AE\u09BF\u0995 \u09A7\u09BE\u09B0\u09A3\u09BE \u0993 \u0997\u09C1\u09B0\u09C1\u09A4\u09CD\u09AC\u0964",
        "\u09AC\u09CB\u09B0\u09CD\u09A1 \u09B8\u09BF\u09B2\u09C7\u09AC\u09BE\u09B8 \u0985\u09A8\u09C1\u09B8\u09BE\u09B0\u09C7 \u098F\u0987 \u09AA\u09BE\u09A0\u09C7\u09B0 \u09AA\u09CD\u09B0\u09DF\u09CB\u099C\u09A8\u09C0\u09DF\u09A4\u09BE\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09E8",
      head:
        t +
        " - \u09AE\u09CC\u09B2\u09BF\u0995 \u09A4\u09A4\u09CD\u09A4\u09CD\u09AC \u0993 \u09A8\u09BF\u09DF\u09AE",
      pts: [
        "\u09AE\u09C2\u09B2 \u0989\u09AA\u09BE\u09A6\u09BE\u09A8 \u0993 \u0997\u09A0\u09A8\u0997\u09A4 \u09AC\u09C8\u09B6\u09BF\u09B7\u09CD\u099F\u09CD\u09AF\u0964",
        "\u0985\u09AC\u09B8\u09CD\u09A5\u09BE\u09B0 \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8\u09C7 \u09A7\u09B0\u09CD\u09AE \u0993 \u0986\u099A\u09B0\u09A3\u09C7\u09B0 \u09AA\u09CD\u09B0\u09AD\u09BE\u09AC\u0964",
        "\u09B8\u09C2\u09A4\u09CD\u09B0 \u0993 \u09B6\u09B0\u09CD\u09A4\u09B8\u09AE\u09C2\u09B9 \u09AA\u09CD\u09B0\u09DF\u09CB\u0997\u09C7\u09B0 \u09B8\u09A0\u09BF\u0995 \u09A8\u09BF\u09DF\u09AE\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09E9",
      head:
        t +
        " - \u09B6\u09CD\u09B0\u09C7\u09A3\u09BF\u09AC\u09BF\u09AD\u09BE\u0997 \u0993 \u09AA\u09CD\u09B0\u0995\u09BE\u09B0\u09AD\u09C7\u09A6",
      pts: [
        "\u09AA\u09CD\u09B0\u09BE\u09A5\u09AE\u09BF\u0995 \u0993 \u09B8\u09B0\u09B2 \u09AA\u09CD\u09B0\u0995\u09BE\u09B0\u09AD\u09C7\u09A6 \u09AC\u09BF\u09B6\u09CD\u09B2\u09C7\u09B7\u09A3\u0964",
        "\u09AF\u09CC\u0997\u09BF\u0995 \u0993 \u0989\u09A8\u09CD\u09A8\u09A4 \u09B8\u09CD\u09A4\u09B0\u09C7\u09B0 \u09AC\u09C8\u09B6\u09BF\u09B7\u09CD\u099F\u09CD\u09AF\u0964",
        "\u09AC\u09BF\u09AD\u09BF\u09A8\u09CD\u09A8 \u09AA\u09CD\u09B0\u0995\u09BE\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09A4\u09C1\u09B2\u09A8\u09BE\u09AE\u09C2\u09B2\u0995 \u09AA\u09BE\u09B0\u09CD\u09A5\u0995\u09CD\u09AF\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09EA",
      head:
        t +
        " - \u0995\u09BE\u09B0\u09CD\u09AF\u09AA\u09CD\u09B0\u09A3\u09BE\u09B2\u09C0 \u0993 \u09A7\u09BE\u09AA\u09B8\u09AE\u09C2\u09B9",
      pts: [
        "\u09A7\u09BE\u09AA \u09E7: \u0989\u09A6\u09CD\u09A6\u09C0\u09AA\u0995 \u09A5\u09C7\u0995\u09C7 \u09AA\u09CD\u09B0\u09A6\u09A4\u09CD\u09A4 \u09A4\u09A5\u09CD\u09AF \u09B6\u09A8\u09BE\u0995\u09CD\u09A4 \u0995\u09B0\u09BE\u0964",
        "\u09A7\u09BE\u09AA \u09E8: \u09AA\u09CD\u09B0\u09DF\u09CB\u099C\u09A8\u09C0\u09DF \u09B8\u09C2\u09A4\u09CD\u09B0 \u0993 \u09A8\u09C0\u09A4\u09BF \u09AA\u09CD\u09B0\u09DF\u09CB\u0997 \u0995\u09B0\u09BE\u0964",
        "\u09A7\u09BE\u09AA \u09E9: \u09A7\u09BE\u09B0\u09BE\u09AC\u09BE\u09B9\u09BF\u0995 \u09AC\u09BF\u09B6\u09CD\u09B2\u09C7\u09B7\u09A3\u09C7 \u09AB\u09B2\u09BE\u09AB\u09B2 \u09A8\u09BF\u09B0\u09CD\u09A3\u09DF \u0995\u09B0\u09BE\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09EB",
      head:
        t +
        " - \u09AC\u09BE\u09B8\u09CD\u09A4\u09AC \u09AA\u09CD\u09B0\u09DF\u09CB\u0997 \u0993 \u0989\u09A6\u09BE\u09B9\u09B0\u09A3",
      pts: [
        "\u0986\u09A7\u09C1\u09A8\u09BF\u0995 \u09AC\u09BF\u099C\u09CD\u099E\u09BE\u09A8 \u0993 \u09B6\u09BF\u09B2\u09CD\u09AA\u0995\u09CD\u09B7\u09C7\u09A4\u09CD\u09B0\u09C7 \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0\u0964",
        "\u09A6\u09C8\u09A8\u09A8\u09CD\u09A6\u09BF\u09A8 \u099C\u09C0\u09AC\u09A8\u09C7\u09B0 \u09AC\u09BE\u09B8\u09CD\u09A4\u09AC \u0989\u09A6\u09BE\u09B9\u09B0\u09A3\u0964",
        "\u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09B0 \u0989\u09A6\u09CD\u09A6\u09C0\u09AA\u0995\u09C7 \u098F\u09B0 \u09AA\u09CD\u09B0\u09DF\u09CB\u0997\u09AE\u09C2\u09B2\u0995 \u09A6\u09BF\u0995\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09EC",
      head:
        t +
        " - \u0997\u09BE\u09A3\u09BF\u09A4\u09BF\u0995 \u0993 \u09A4\u09BE\u09A4\u09CD\u09A4\u09CD\u09AC\u09BF\u0995 \u09AC\u09BF\u09B6\u09CD\u09B2\u09C7\u09B7\u09A3",
      pts: [
        "\u09B8\u09A0\u09BF\u0995 \u098F\u0995\u0995 \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C7 \u09B8\u09C2\u09A4\u09CD\u09B0\u09C7 \u09AE\u09BE\u09A8 \u09AC\u09B8\u09BE\u09A8\u09CB\u0964",
        "\u09A6\u09C1\u099F\u09BF \u09AD\u09BF\u09A8\u09CD\u09A8 \u0985\u09AC\u09B8\u09CD\u09A5\u09BE\u09B0 \u09AE\u09BE\u09A8 \u09A4\u09C1\u09B2\u09A8\u09BE \u0995\u09B0\u09BE\u0964",
        "\u09AF\u09C1\u0995\u09CD\u09A4\u09BF\u09B8\u09B9 \u099A\u09C2\u09DC\u09BE\u09A8\u09CD\u09A4 \u09B8\u09BF\u09A6\u09CD\u09A7\u09BE\u09A8\u09CD\u09A4 \u0989\u09AA\u09B8\u09CD\u09A5\u09BE\u09AA\u09A8 \u0995\u09B0\u09BE\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09ED",
      head:
        t +
        " - \u09B8\u09C3\u099C\u09A8\u09B6\u09C0\u09B2 \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8 (CQ) কৌ\u09B6\u09B2",
      pts: [
        "\u09AA\u09CD\u09B0\u09A5\u09AE \u09AA\u09CD\u09AF\u09BE\u09B0\u09BE\u09DF \u09AE\u09C2\u09B2 \u09B8\u0982\u099C\u09CD\u099E\u09BE \u0993 \u09A4\u09A4\u09CD\u09A4\u09CD\u09AC \u09B2\u09C7\u0996\u09BE\u0964",
        "\u09A6\u09CD\u09AC\u09BF\u09A4\u09C0\u09DF \u09AA\u09CD\u09AF\u09BE\u09B0\u09BE\u09DF \u0989\u09A6\u09CD\u09A6\u09C0\u09AA\u0995\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AC\u09CD\u09AF\u09BE\u0996\u09CD\u09AF\u09BE \u09AF\u09C1\u0995\u09CD\u09A4 \u0995\u09B0\u09BE\u0964",
        "\u09AA\u09CD\u09B0\u09DF\u09CB\u099C\u09A8\u09C0\u09DF \u099A\u09BF\u09A4\u09CD\u09B0 \u0993 \u099B\u0995 \u09AF\u09C1\u0995\u09CD\u09A4 \u0995\u09B0\u09C7 \u09AA\u09C2\u09B0\u09CD\u09A3 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09BE\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09EE",
      head:
        t +
        " - \u09AC\u09B9\u09C1ন\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8\u09BF (MCQ) \u09A4\u09A5\u09CD\u09AF",
      pts: [
        "\u09AC\u09CB\u09B0\u09CD\u09A1 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09B0 \u099C\u09A8\u09CD\u09AF \u0997\u09C1\u09B0\u09C1\u09A4\u09CD\u09AC\u09AA\u09C2\u09B0\u09CD\u09A3 \u099C\u09CD\u099E\u09BE\u09A8\u09AE\u09C2\u09B2\u0995 \u09A4\u09A5\u09CD\u09AF\u0964",
        "\u09AC\u09CD\u09AF\u09A4\u09BFক\u09CD\u09B0\u09AE\u09C0 \u09A7\u09B0\u09CD\u09AE \u0993 \u09AC\u09B9\u09C1পদ\u09C0 \u09B8\u09AE\u09BE\u09AA\u09CD\u09A4\u09BF\u09B8\u09C2\u099A\u0995 \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8\u0964",
        "\u098F\u0995\u0995 \u0993 \u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \u09AE\u09A8\u09C7 \u09B0\u09BE\u0996\u09BE\u09B0 \u09B8\u09B9\u099C \u0995\u09CC\u09B6\u09B2\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E6\u09EF",
      head:
        t +
        " - \u09B8\u09A4\u09B0\u09CD\u0995\u09A4\u09BE \u0993 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09B0 \u099F\u09BF\u09AA\u09B8",
      pts: [
        "\u09AA\u09CD\u09B0\u09B6\u09CD\u09A8 \u09AD\u09BE\u09B2\u09AD\u09BE\u09AC\u09C7 \u09AA\u09DC\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09B6\u09C1\u09B0\u09C1 \u0995\u09B0\u09BE\u0964",
        "\u098F\u0995\u0995 \u0993 \u099A\u09BF\u09B9\u09CD\u09A8\u09C7\u09B0 \u09AA\u09CD\u09B0\u09A4\u09BF \u09AC\u09BF\u09B6\u09C7\u09B7 \u09A8\u099C\u09B0 \u09B0\u09BE\u0996\u09BE\u0964",
        "\u09B6\u09C7\u09B7 \u09EB \u09AE\u09BF\u09A8\u09BF\u099F \u0996\u09BE\u09A4\u09BE \u09B0\u09BF\u09AD\u09BF\u09B6\u09A8 \u09A6\u09C7\u0993\u09DF\u09BE\u0964",
      ],
    },
    {
      tag: "\u09AA\u09BE\u09B0\u09CD\u099F-\u09E7\u09E6",
      head:
        t +
        " - \u09B8\u09BE\u09B0\u09B8\u0982\u0995\u09CD\u09B7\u09C7\u09AA \u0993 \u09AE\u09C2\u09B2\u09CD\u09AF\u09BE\u09DF\u09A8 \u0995\u09C1\u0987\u099C",
      pts: [
        "\u0986\u099C\u0995\u09C7\u09B0 \u0995\u09CD\u09B2\u09BE\u09B8\u09C7 " +
          t +
          " \u098F\u09B0 \u09B8\u0982\u099C\u09CD\u099E\u09BE, \u09A4\u09A4\u09CD\u09A4\u09CD\u09AC \u0993 \u09AA\u09CD\u09B0\u09DF\u09CB\u0997 \u09B6\u09BF\u0996\u09B2\u09BE\u09AE\u0964",
        "\u09AA\u09CD\u09B0\u09B6\u09CD\u09A8: " +
          t +
          " \u098F\u09B0 \u09B8\u09AC\u099A\u09C7\u09DF\u09C7 \u0997\u09C1\u09B0\u09C1\u09A4\u09CD\u09AC\u09AA\u09C2\u09B0\u09CD\u09A3 \u09A7\u09BE\u09AA \u0995\u09CB\u09A8\u099F\u09BF?",
        "\u0989\u09A4\u09CD\u09A4\u09B0: \u09AE\u09C2\u09B2 \u09B8\u09C2\u09A4\u09CD\u09B0 \u0993 \u09A8\u09BF\u09DF\u09AE \u09B8\u09A0\u09BF\u0995\u09AD\u09BE\u09AC\u09C7 \u09AA\u09CD\u09B0\u09DF\u09CB\u0997 \u0995\u09B0\u09BE\u0964",
      ],
    },
  ];
  return list.map((x) => ({
    badge: sub + " - " + x.tag,
    title: x.head,
    points: x.pts,
  }));
}

export default function AnimatedLecturesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  let storedCtx = {};
  try {
    storedCtx = JSON.parse(sessionStorage.getItem("mp_anim_ctx") || "{}");
  } catch (e) {}
  const routeSubject = (
    queryParams.get("subject") ||
    location.state?.subjectObj?.name ||
    location.state?.subjectObj?.title ||
    storedCtx.subjectName ||
    ""
  ).trim();
  const routeChapters =
    Array.isArray(location.state?.chaptersList) &&
    location.state.chaptersList.length > 0
      ? location.state.chaptersList
      : Array.isArray(storedCtx.chapters)
        ? storedCtx.chapters
        : [];

  const [lectures, setLectures] = useState([]);
  const [customSubjectVideos, setCustomSubjectVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileClass, setProfileClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [activeLecture, setActiveLecture] = useState(null);
  const [isTheaterMode, setIsTheaterMode] = useState(false);

  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const volumeRef = useRef(1);
  const mutedRef = useRef(false);

  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserNodeRef = useRef(null);
  const dataBufRef = useRef(null);

  const ensureAudioAnalyser = () => {
    try {
      if (!audioRef.current || analyserNodeRef.current) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const src = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserNodeRef.current = analyser;
      dataBufRef.current = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) {}
  };
  const stopRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [langMode, setLangMode] = useState("bn");
  const langModeRef = useRef("bn");
  const hasBanglaChars = (str) => /[\u0980-\u09FF]/.test(String(str || ""));
  const detectLectureLang = (lec, fallback) => {
    const cls = String(lec?.studentClass || profileClass || "");
    if (/english\s*version/i.test(cls)) return "en";
    return fallback || "bn";
  };
  const [partProgress, setPartProgress] = useState({ cur: 1, total: 1 });
  const playerContainerRef = useRef(null);

  const togglePlayerFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleVolumeChange = (val) => {
    const v = Math.max(0, Math.min(1, Number(val)));
    setVolume(v);
    volumeRef.current = v;
    const muteNow = v === 0;
    setIsMuted(muteNow);
    mutedRef.current = muteNow;
    if (audioRef.current) {
      audioRef.current.volume = v;
      audioRef.current.muted = muteNow;
    }
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    mutedRef.current = nextMute;
    if (audioRef.current) {
      audioRef.current.muted = nextMute;
      if (!nextMute && volumeRef.current === 0) {
        setVolume(0.8);
        volumeRef.current = 0.8;
        audioRef.current.volume = 0.8;
      }
    }
  };

  useEffect(() => {
    let unsub = () => {};
    try {
      const auth = getAuth();
      unsub = onAuthStateChanged(auth, async (u) => {
        let detected = "";
        try {
          const saved = JSON.parse(
            localStorage.getItem("medhapulse_user") ||
              localStorage.getItem("userProfile") ||
              "{}",
          );
          detected =
            saved.studentClass || saved.targetClass || saved.class || "";
        } catch (e) {}
        if (u && u.uid) {
          const uSnap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
          if (uSnap && uSnap.exists()) {
            const ud = uSnap.data();
            detected =
              ud.studentClass || ud.targetClass || ud.class || detected;
          }
        }
        setProfileClass(String(detected || "").trim());
      });
    } catch (e) {}
    return () => unsub();
  }, []);

  useEffect(() => {
    const normalizeLecture = (id, raw) => {
      let slides = Array.isArray(raw.slides) ? raw.slides : null;
      if (!slides) {
        for (const key of Object.keys(raw)) {
          const val = raw[key];
          if (!val) continue;
          if (
            typeof val === "string" &&
            val.trim().startsWith("{") &&
            val.includes("slides")
          ) {
            try {
              const parsed = JSON.parse(val);
              if (Array.isArray(parsed?.slides)) {
                slides = parsed.slides;
                break;
              }
            } catch (e) {}
          } else if (typeof val === "object" && Array.isArray(val?.slides)) {
            slides = val.slides;
            break;
          }
        }
      }
      let videoUrl = "";
      for (const k of [
        "driveUrl",
        "videoUrl",
        "url",
        "youtubeUrl",
        "fileUrl",
        "downloadURL",
        "src",
        "link",
      ]) {
        if (typeof raw[k] === "string" && raw[k].trim().startsWith("http")) {
          videoUrl = raw[k].trim();
          break;
        }
      }
      if ((!slides || slides.length === 0) && !videoUrl) {
        const autoTitle =
          raw.title || raw.lectureTitle || raw.topic || "Animated Class";
        const autoSub = raw.subject || raw.subjectName || "ICT";
        slides = buildStudentTopicSlides(autoTitle, autoSub, "bn");
      }
      return {
        id,
        title:
          raw.title ||
          raw.lectureTitle ||
          raw.topic ||
          raw.name ||
          "Animated Lecture",
        studentClass:
          raw.studentClass ||
          raw.targetClass ||
          raw.class ||
          raw.className ||
          "",
        subject: raw.subject || raw.subjectName || "ICT",
        chapter: raw.chapter || raw.chapterName || "",
        videoUrl,
        slides: slides || [],
      };
    };

    const fetchLectures = async () => {
      try {
        const colNames = ["animatedLectures", "animatedVideos"];
        const snaps = await Promise.all(
          colNames.map((name) =>
            getDocs(collection(db, name)).catch(() => ({ docs: [] })),
          ),
        );
        const uniqueMap = new Map();
        snaps.forEach((snap) => {
          snap.docs.forEach((d) => {
            const raw = d.data();
            if (raw.published === false) return;
            const norm = normalizeLecture(d.id, raw);
            const hasVideo = Boolean(
              norm.videoUrl && !norm.videoUrl.toLowerCase().endsWith(".pdf"),
            );
            const hasSlides =
              Array.isArray(norm.slides) && norm.slides.length > 0;
            if (!hasVideo && !hasSlides) return;
            uniqueMap.set(d.id, norm);
          });
        });
        setLectures(Array.from(uniqueMap.values()));
      } catch (e) {
        console.error("Failed to load lectures:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchLectures();
  }, []);

  const matchesProfileClass = (lec) => {
    if (!profileClass) return true;
    const lc = (lec.studentClass || "").trim().toLowerCase();
    const pc = profileClass.trim().toLowerCase();
    if (!lc || lc === "all") return true;
    if (lc === pc) return true;
    const allGroup = "সকল বিভাগ";
    const hscBase = "একাদশ-দ্বাদশ";
    const sscBase = "নবম-দশম";
    if (
      pc.includes(hscBase) &&
      (lc.includes(allGroup) || lc.includes("all")) &&
      lc.includes(hscBase)
    )
      return true;
    if (
      pc.includes(sscBase) &&
      (lc.includes(allGroup) || lc.includes("all")) &&
      lc.includes(sscBase)
    )
      return true;
    const base = pc.split("(")[0].trim();
    if (base && lc === base) return true;
    return false;
  };

  const classMatchedLectures = lectures.filter(matchesProfileClass);
  const subjectList = [
    ...new Set(classMatchedLectures.map((l) => l.subject).filter(Boolean)),
  ];

  // Build chapter-based animated classes for the selected subject (e.g. Chemistry)
  const chapterLectures = routeSubject
    ? routeChapters.map((ch, idx) => {
        const chTitle =
          ch.title || ch.name || ch.chapterName || "Chapter " + (idx + 1);
        return {
          id: "ch-anim-" + (ch.id || idx),
          title: chTitle,
          studentClass: profileClass || "HSC / SSC",
          subject: routeSubject,
          chapter: "\u0985\u09A7\u09CD\u09AF\u09BE\u09DF #" + (idx + 1),
          slides: buildStudentTopicSlides(chTitle, routeSubject, "bn"),
        };
      })
    : [];

  // Strictly match ONLY uploaded videos belonging to routeSubject (never leak ICT into Chemistry)
  const subjectMatchedUploaded = routeSubject
    ? classMatchedLectures.filter((l) => {
        const ls = String(l.subject || "")
          .trim()
          .toLowerCase();
        const rs = routeSubject.trim().toLowerCase();
        const baseRs = rs.split("(")[0].trim();
        return ls === rs || (baseRs.length >= 3 && ls.includes(baseRs));
      })
    : [];

  const subjectCustomList = customSubjectVideos.filter(
    (v) => !routeSubject || v.subject === routeSubject,
  );

  const activeSub =
    routeSubject ||
    (subjectList.includes(selectedSubject)
      ? selectedSubject
      : subjectList[0] || "ICT");
  const filteredLectures = routeSubject
    ? [...subjectCustomList, ...subjectMatchedUploaded, ...chapterLectures]
    : subjectList.length > 0
      ? classMatchedLectures.filter((l) => l.subject === activeSub)
      : classMatchedLectures;

  const stopPlayback = () => {
    stopRef.current = true;
    setIsPlaying(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
  };

  const transitionSlideSmoothly = async (
    fromSlide,
    fromIdx,
    toSlide,
    toIdx,
    total,
    lecObj,
  ) => {
    const cv = canvasRef.current;
    if (!cv || !toSlide) return;
    const ctx = cv.getContext("2d");

    // Capture current frame onto an offscreen canvas so Madam, students & classroom stay 100% continuous
    const snap = document.createElement("canvas");
    snap.width = cv.width;
    snap.height = cv.height;
    snap.getContext("2d").drawImage(cv, 0, 0);

    // Draw target slide frame onto main canvas
    drawStudentBoardSlide(toSlide, toIdx, total, false, lecObj, []);
    const targetSnap = document.createElement("canvas");
    targetSnap.width = cv.width;
    targetSnap.height = cv.height;
    targetSnap.getContext("2d").drawImage(cv, 0, 0);

    // Blend over 14 smooth frames (~380ms) so the slide change is completely invisible like real video
    const steps = 14;
    for (let s = 1; s <= steps; s++) {
      if (stopRef.current) break;
      const alpha = s / steps;
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.drawImage(snap, 0, 0);
      ctx.globalAlpha = alpha * alpha * (3 - 2 * alpha); // smoothstep easing
      ctx.drawImage(targetSnap, 0, 0);
      ctx.restore();
      await new Promise((r) => setTimeout(r, 26));
    }
  };

  const drawStudentBoardSlide = (
    slide,
    sIdx,
    total,
    speaking,
    lecOverride,
    liveBoardLines,
  ) => {
    const cv = canvasRef.current;
    if (!cv || !slide) return;
    const ctx = cv.getContext("2d");

    // Prepare progressive slide where whiteboard points/answers reveal ONLY as they are spoken & typed
    const displaySlide = { ...slide };
    if (Array.isArray(liveBoardLines)) {
      if (Array.isArray(slide.points)) {
        displaySlide.points = liveBoardLines;
      } else if (slide.question) {
        displaySlide.question = liveBoardLines[0] || "";
        displaySlide.answer = liveBoardLines[1] || "";
      } else {
        displaySlide.points = liveBoardLines;
      }
    }

    const baseLec = lecOverride ||
      activeLecture || {
        lectureTitle: displaySlide.title || "MedhaPulse",
        slides: [displaySlide],
      };
    const lecObj = {
      ...baseLec,
      slides: Array.isArray(baseLec.slides)
        ? baseLec.slides.map((item, idx) =>
            idx === sIdx ? displaySlide : item,
          )
        : [displaySlide],
    };

    try {
      if (typeof drawExactMedhaClassroom === "function") {
        drawExactMedhaClassroom(cv, lecObj, sIdx, 60000, speaking);
        const px = ctx.getImageData(100, 100, 1, 1).data;
        if (px[0] > 10 || px[1] > 10 || px[2] > 10) return;
      }
    } catch (e) {}

    // Fallback High-Detail Classroom with Live Whiteboard Typing
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(1145, 75, 115, 525);
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 5;
    ctx.strokeRect(1145, 75, 115, 525);

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(22, 18, 1110, 582, 14);
    ctx.fill();
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#d611d0";
    ctx.fillRect(26, 22, ((sIdx + 1) / Math.max(1, total)) * 1102, 6);

    ctx.fillStyle = "#000080";
    ctx.beginPath();
    ctx.roundRect(44, 38, 460, 34, 7);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(
      String(displaySlide.badge || "MedhaPulse Smart Class").slice(0, 46),
      60,
      61,
    );

    ctx.fillStyle = "#d611d0";
    ctx.beginPath();
    ctx.roundRect(895, 38, 215, 34, 7);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 17px sans-serif";
    ctx.fillText("MEDHAPULSE", 930, 61);

    ctx.fillStyle = "#000080";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(String(displaySlide.title || "").slice(0, 52), 44, 114);

    const boardItems = Array.isArray(displaySlide.points)
      ? displaySlide.points
      : displaySlide.question
        ? [displaySlide.question, displaySlide.answer].filter(Boolean)
        : [];

    boardItems.slice(0, 4).forEach((pt, i) => {
      const y = 142 + i * 96;
      ctx.fillStyle = i % 2 === 0 ? "#f8fafc" : "#f1f5f9";
      ctx.beginPath();
      ctx.roundRect(44, y, 815, 82, 10);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? "#000080" : "#d611d0";
      ctx.fillRect(44, y, 8, 82);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 20px sans-serif";
      const isLastTyping = speaking && i === boardItems.length - 1;
      ctx.fillText(
        String(pt).slice(0, 62) + (isLastTyping ? " |" : ""),
        66,
        y + 48
    );
    });

    const mx = 1005,
      my = 262;
    ctx.fillStyle = "#1e1b4b";
    ctx.beginPath();
    ctx.arc(mx + 38, my - 56, 25, 0, Math.PI * 2);
    ctx.arc(mx, my - 54, 41, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.ellipse(mx, my - 44, 31, 37, 0, 0, Math.PI * 2);
    ctx.fill();

    if (window._mpEyeBlink) {
      ctx.strokeStyle = "#000080";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(mx - 11, my - 51, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx + 11, my - 51, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      const gazeShift = speaking ? -1.4 : 0;
      ctx.fillStyle = "#000080";
      ctx.beginPath();
      ctx.arc(mx - 11 + gazeShift, my - 49, 3.5, 0, Math.PI * 2);
      ctx.arc(mx + 11 + gazeShift, my - 49, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (speaking) {
      ctx.fillStyle = "#000080";
      ctx.beginPath();
      ctx.ellipse(mx, my - 25, 7.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#000080";
      ctx.beginPath();
      ctx.ellipse(mx, my - 23.5, 4.5, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#000080";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(mx, my - 29, 7.5, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }

    ctx.fillStyle = "#d611d0";
    ctx.beginPath();
    ctx.moveTo(mx - 56, my + 5);
    ctx.lineTo(mx + 56, my + 5);
    ctx.lineTo(mx + 76, my + 255);
    ctx.lineTo(mx - 76, my + 255);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mx - 44, my + 58);
    ctx.lineTo(835, 220);
    ctx.stroke();

    [195, 385, 575, 765].forEach((sx, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "" : "";
      ctx.beginPath();
      ctx.arc(sx, 588, 26, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = idx % 2 === 0 ? "" : "";
      ctx.beginPath();
      ctx.roundRect(sx - 38, 585, 76, 30, 10);
      ctx.fill();
    });

    ctx.fillStyle = "#000080";
    ctx.fillRect(0, 612, 1280, 108);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px sans-serif";
    const activeCaption =
      boardItems[boardItems.length - 1] || displaySlide.title || "";
    ctx.fillText(String(activeCaption).slice(0, 72), 40, 674);
  };

  const speakBanglaText = async (txt, onSpeechFrame) => {
    const clean = String(txt || "")
      .replace(/\?\?+/g, " ")
      .replace(/[*#_~]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean || stopRef.current) return;

    const parts = clean.match(/[^?.!?]+[?.!?]?/g) || [clean];
    for (let pIdx = 0; pIdx < parts.length; pIdx++) {
      if (stopRef.current) break;
      const pTxt = parts[pIdx].trim();
      if (!pTxt) continue;

      const isBn = langModeRef.current !== "en";
      const spokenMathReady = formatMathForSpeech(pTxt, isBn);
      const tlCode = isBn ? "bn" : "en";
      const host = ["translate", "google", "com"].join(".");

      // Live typewriter + speech-synced mouth movement + occasional smile during pauses
      let isAudioActive = false;
      let lastMouthState = false;
      let lastToggleTs = 0;
      let smoothedEnergy = 0;
      let speechBoundaryPulse = 0;
      let rafId = null;
      const startTs = Date.now();
      const estTotalMs = Math.max(1800, pTxt.length * 68);
      const timeDomainBuf = new Uint8Array(64);

      const syncLiveFrame = () => {
        if (stopRef.current) return;
        const now = Date.now();
        const elapsed = now - startTs;
        const progress = Math.min(1, elapsed / estTotalMs);
        const charCount = Math.min(
          pTxt.length,
          Math.ceil(progress * pTxt.length),
        );
        const typedNow = pTxt.slice(0, charCount);

        let rawTarget = 0;
        if (isAudioActive) {
          if (
            analyserNodeRef.current &&
            audioRef.current &&
            !audioRef.current.paused
          ) {
            analyserNodeRef.current.getByteTimeDomainData(timeDomainBuf);
            let sumSq = 0;
            for (let k = 0; k < timeDomainBuf.length; k++) {
              const v = (timeDomainBuf[k] - 128) / 128;
              sumSq += v * v;
            }
            const rms = Math.sqrt(sumSq / timeDomainBuf.length);
            rawTarget = rms > 0.016 ? 1 : 0;
          } else if (speechBoundaryPulse > 0) {
            speechBoundaryPulse--;
            rawTarget = 1;
          } else if (
            !analyserNodeRef.current &&
            audioRef.current &&
            !audioRef.current.paused
          ) {
            rawTarget = Math.sin(elapsed * 0.016) > 0 ? 1 : 0;
          }
        }

        // Low-pass smoothing filter so lip movement eases gently without sudden jumps
        smoothedEnergy = smoothedEnergy * 0.78 + rawTarget * 0.22;
        const desiredMouth = isAudioActive && smoothedEnergy > 0.42;

        // Enforce 145ms minimum hold time between open/close so lips NEVER jitter or tremble
        let mouthOpen = lastMouthState;
        if (!isAudioActive) {
          mouthOpen = false;
        } else if (
          desiredMouth !== lastMouthState &&
          now - lastToggleTs >= 145
        ) {
          mouthOpen = desiredMouth;
          lastToggleTs = now;
        }

        if (mouthOpen !== lastMouthState || charCount < pTxt.length) {
          lastMouthState = mouthOpen;
          onSpeechFrame?.(mouthOpen, typedNow);
        }

        rafId = requestAnimationFrame(syncLiveFrame);
      };

      rafId = requestAnimationFrame(syncLiveFrame);

      const audioSources = [
        "/api/tts?lang=" +
          tlCode +
          "&text=" +
          encodeURIComponent(spokenMathReady.slice(0, 180)),
        "https://" +
          host +
          "/translate_tts?ie=UTF-8&tl=" +
          tlCode +
          "&client=tw-ob&q=" +
          encodeURIComponent(spokenMathReady.slice(0, 180)),
        "https://" +
          host +
          "/translate_tts?ie=UTF-8&tl=" +
          tlCode +
          "&client=gtx&q=" +
          encodeURIComponent(spokenMathReady.slice(0, 180)),
      ];

      let played = false;
      if (audioRef.current) {
        for (const srcUrl of audioSources) {
          if (stopRef.current || played) break;
          played = await new Promise((res) => {
            let done = false;
            const fin = (ok) => {
              if (!done) {
                done = true;
                isAudioActive = false;
                res(ok);
              }
            };
            audioRef.current.muted = mutedRef.current;
            audioRef.current.volume = volumeRef.current;
            audioRef.current.playbackRate = 0.96;
            audioRef.current.src = srcUrl;
            audioRef.current.onplay = () => {
              isAudioActive = true;
            };
            audioRef.current.onended = () => fin(true);
            audioRef.current.onerror = () => fin(false);
            const pr = audioRef.current.play();
            if (pr && typeof pr.catch === "function")
              pr.catch(() => fin(false));
            setTimeout(() => fin(true), 15000);
          });
        }
      }

      if (!played && !stopRef.current && "speechSynthesis" in window) {
        await new Promise((res) => {
          let done = false;
          const fin = () => {
            if (!done) {
              done = true;
              isAudioActive = false;
              res();
            }
          };
          try {
            window.speechSynthesis.cancel();
            window.speechSynthesis.resume();
            const utter = new SpeechSynthesisUtterance(spokenMathReady);
            const voices = window.speechSynthesis.getVoices();
            const isFemale = (v) =>
              /female|zira|heera|kalpana|priya|google|samantha|victoria|susan|aria|jenny|neerja/i.test(
                v.name,
              ) && !/male|david|mark|ravi|george|james/i.test(v.name);
            const bnList = voices.filter((v) =>
              /bn-BD|bn-IN|bengali|bangla/i.test(v.lang + " " + v.name),
            );
            const enList = voices.filter((v) =>
              /en-US|en-GB|en-IN/i.test(v.lang),
            );
            const picked = isBn
              ? bnList.find(isFemale) ||
                bnList[0] ||
                voices.find(isFemale) ||
                voices[0]
              : enList.find(isFemale) ||
                enList[0] ||
                voices.find(isFemale) ||
                voices[0];
            if (picked) utter.voice = picked;
            utter.lang = isBn ? "bn-BD" : "en-US";
            utter.rate = 0.96;
            utter.pitch = 1.22;
            utter.volume = mutedRef.current ? 0 : volumeRef.current;
            utter.onstart = () => {
              isAudioActive = true;
              speechBoundaryPulse = 10;
            };
            utter.onboundary = () => {
              speechBoundaryPulse = 10;
            };
            utter.onend = fin;
            utter.onerror = () => setTimeout(fin, estTotalMs);
            window.speechSynthesis.speak(utter);
            setTimeout(fin, 14000);
            return;
          } catch (e) {}
          setTimeout(fin, estTotalMs);
        });
      }

      if (rafId) cancelAnimationFrame(rafId);
      // Show full typed sentence with a warm smile at the end of the sentence
      onSpeechFrame?.(false, pTxt);
      if (!stopRef.current) {
        await new Promise((r) => setTimeout(r, 380));
      }
    }
  };

  const startLecturePlayback = async (lec) => {
    stopPlayback();
    setActiveLecture(lec);
    stopRef.current = false;
    if (lec.videoUrl) {
      setIsPlaying(false);
      return;
    }

    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      }
      ensureAudioAnalyser();
      if (audioCtxRef.current?.state === "suspended")
        audioCtxRef.current.resume().catch(() => {});
      if (audioRef.current) {
        audioRef.current.muted = mutedRef.current;
        audioRef.current.volume = volumeRef.current;
      }
    } catch (e) {}

    setIsPlaying(true);
    await new Promise((r) => setTimeout(r, 180));
    const slides = lec.slides || [];

    for (let i = 0; i < slides.length; i++) {
      if (stopRef.current) break;
      const sl = slides[i];
      setPartProgress({ cur: i + 1, total: slides.length });

      // Seamlessly crossfade from previous slide so transition is invisible like continuous video
      if (i > 0) {
        await transitionSlideSmoothly(
          slides[i - 1],
          i - 1,
          sl,
          i,
          slides.length,
          lec,
        );
      } else {
        drawStudentBoardSlide(sl, i, slides.length, true, lec, []);
      }
      if (sl.title) {
        await speakBanglaText(sl.title, (isOpen) => {
          drawStudentBoardSlide(sl, i, slides.length, isOpen, lec, []);
        });
      }

      // Extract board lines for this slide
      const rawLines = Array.isArray(sl.points)
        ? sl.points
        : Array.isArray(sl.cards)
          ? sl.cards.map(
              (item) => (item.heading || "") + ": " + (item.desc || ""),
            )
          : Array.isArray(sl.metrics)
            ? sl.metrics.map(
                (m) =>
                  (m.label || "") +
                  ": " +
                  (m.display || m.value) +
                  " (" +
                  (m.note || "") +
                  ")",
              )
            : Array.isArray(sl.rows)
              ? sl.rows.map(
                  (r) =>
                    (r.name || "") +
                    " - " +
                    (r.digits || "") +
                    " (" +
                    (r.ex || "") +
                    ")",
                )
              : sl.question
                ? [sl.question, sl.answer].filter(Boolean)
                : [];

      const completedLines = [];
      for (let lineIdx = 0; lineIdx < rawLines.length; lineIdx++) {
        if (stopRef.current) break;
        const fullLine = String(rawLines[lineIdx] || "").trim();
        if (!fullLine) continue;

        // Type each line directly onto the whiteboard as Madam speaks it
        await speakBanglaText(fullLine, (isOpen, typedPart) => {
          const currentBoard = [...completedLines, typedPart || ""];
          drawStudentBoardSlide(
            sl,
            i,
            slides.length,
            isOpen,
            lec,
            currentBoard,
          );
        });

        completedLines.push(fullLine);
        drawStudentBoardSlide(sl, i, slides.length, false, lec, completedLines);
      }
      if (!stopRef.current) {
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    setIsPlaying(false);
  };

  const onQuickMathLaunch = () => {
    const topicVal =
      customTopic.trim() ||
      "বী\u099C\u0997\u09A3\u09BF\u09A4\u09C0\u09DF \u09B8\u09C2\u09A4\u09CD\u09B0 \u0993 \u09AE\u09BE\u09A8 \u09A8\u09BF\u09B0\u09CD\u09A3\u09DF";
    setCustomTopic(topicVal);
    const isBnNow = !(
      /english\s*version/i.test(profileClass) && langMode === "en"
    );
    const generatedMath = {
      id: "math-" + Date.now(),
      title: topicVal,
      studentClass: profileClass || "HSC / SSC",
      subject: "গ\u09A3\u09BF\u09A4 (Math)",
      chapter:
        "\u09A7\u09BE\u09AA\u09C7 \u09A7\u09BE\u09AA\u09C7 \u0997\u09BE\u09A3\u09BF\u09A4\u09BF\u0995 \u09B8\u09AE\u09BE\u09A7\u09BE\u09A8",
      slides: buildMathTopicSlides(topicVal, "গ\u09A3\u09BF\u09A4", isBnNow),
    };
    startLecturePlayback(generatedMath);
  };

  const onPlayCustomTopic = () => {
    const clean = customTopic.trim();
    if (!clean) return;
    const targetSub = routeSubject || activeSub || "Academic";
    const isBnNow = !(
      /english\s*version/i.test(profileClass) && langMode === "en"
    );
    const generated = {
      id: "topic-" + Date.now(),
      title: clean,
      studentClass: profileClass || "HSC / SSC",
      subject: targetSub,
      chapter:
        targetSub +
        " \u2022 \u099F\u09AA\u09BF\u0995 \u0995\u09CD\u09B2\u09BEস",
      slides: buildStudentTopicSlides(clean, targetSub, isBnNow ? "bn" : "en"),
    };
    setCustomSubjectVideos((prev) => [generated, ...prev]);
    setCustomTopic("");
    startLecturePlayback(generated);
  };

  const currentVideo = activeLecture || filteredLectures[0] || null;

  useEffect(() => {
    window._mpRedrawCurrent = () => {
      if (
        currentVideo &&
        Array.isArray(currentVideo.slides) &&
        currentVideo.slides[0] &&
        !isPlaying
      ) {
        drawStudentBoardSlide(
          currentVideo.slides[0],
          0,
          currentVideo.slides.length,
          false,
          currentVideo,
        );
      }
    };
    if (
      currentVideo &&
      Array.isArray(currentVideo.slides) &&
      currentVideo.slides.length > 0 &&
      !isPlaying
    ) {
      const t = setTimeout(() => {
        drawStudentBoardSlide(
          currentVideo.slides[0],
          0,
          currentVideo.slides.length,
          false,
        );
      }, 100);
      return () => clearTimeout(t);
    }
  }, [currentVideo?.id]);

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden font-sans rounded-none shadow-none border-0 bg-transparent">
      
      
      <div
        style={{ marginTop: "0px", paddingTop: "8px" }}
        className="mx-auto w-full max-w-full flex-1 space-y-0.5.5 px-3 pb-10 sm:px-2.5 rounded-none shadow-none border-0 bg-transparent"
      >
        {/* Subject-Based Hero Header when opened from a Subject Page */}
        {routeSubject && (
          <div className="flex flex-wrap items-center justify-between gap-0.5.5 bg-gradient- ] p-2  rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <div className="flex items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
              <div className="flex h-10 w-10 items-center justify-center text-lg font-semibold  rounded-none shadow-none border-0 bg-transparent">
                {routeSubject.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                  <h1 className="text-lg font-semibold  sm:text-xl">
                    {routeSubject}
                  </h1>
                  <span className=" px-2 py-0.5 text-[10px] font-bold tracking-wider  uppercase">
                    ANIMATED CLASS
                  </span>
                </div>
                <p className="text-xs ">
                  অধ্যায় বা টপিক নির্বাচন করে মেধা ম্যাডামের অ্যানিমেটেড ক্লাস দেখুন।
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                navigate(-1);
              }}
              className="cursor-pointer  px-3.5 py-1.5 text-xs font-semibold  "
            >
              ← অধ্যায় ও কুইজে ফিরুন
            </button>
          </div>
        )}

        {/* Subject Tabs + Instant Topic Animated Class Bar (Zero JSON visible) */}
        <div className="flex flex-wrap items-center justify-between gap-0.5 -200 p-2.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 transition-all hover: bg-transparent">
          <div className="flex flex-wrap items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
            {!routeSubject &&
              subjectList.map((sub, idx) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    setSelectedSubject(sub);
                    setActiveLecture(null);
                  }}
                  className={
                    "cursor-pointer rounded-md  px-3 py-1 text-xs font-semibold transition " +
                    (activeSub === sub
                      ? "-600    -200  "
                      : "-200   ")
                  }
                >
                  {sub}
                </button>
              ))}
          </div>

          <div className="flex max-w-md min-w-[240px] flex-1 items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
            <input
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onPlayCustomTopic()}
              placeholder="যেকোনো টপিক লিখুন (যেমন: বাইনারি যোগ, সালোকসংশ্লেষণ)..."
              className="flex-1 rounded-md -300  px-3 py-1.5 text-xs font-semibold  outline-none -[#000080] "
            />
            <button
              type="button"
              onClick={onPlayCustomTopic}
              className="cursor-pointer  px-3 py-1.5 font-semibold transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              ▶ ক্লাস দেখো
            </button>
            <button
              type="button"
              onClick={onQuickMathLaunch}
              title="গণিত স্মার্ট বোর্ড চালু করুন"
              className="cursor-pointer -200/80 px-2.5 py-1.5 font-semibold transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              ∑ গণিত
            </button>
          </div>
        </div>

        {loading ? (
          <div className="-200 p-2.5 text-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <p className="text-sm font-medium ">
              অ্যানিমেটেড ক্লাস লোড হচ্ছে...
            </p>
          </div>
        ) : !currentVideo ? (
          <div className="-200 p-12 text-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <p className="text-sm font-bold ">
              ওপরের বক্সে যেকোনো টপিকের নাম লিখে "ক্লাস দেখো" বাটনে ক্লিক করো।
            </p>
          </div>
        ) : (
          <div
            className={
              "grid grid-cols-1 " +
              (isTheaterMode ? "lg:grid-cols-1" : "lg:grid-cols-12") +
              " items-start gap-0.5"
            }
          >
            <div
              ref={playerContainerRef}
              className={
                (isTheaterMode ? "lg:col-span-12" : "lg:col-span-8") +
                " overflow-hidden  -200  text-left shadow-none"
              }
            >
              <div
                className={
                  "relative w-full overflow-hidden  " +
                  (isTheaterMode ? "h-[55vh] sm:h-[75vh]" : "aspect-video")
                }
              >
                {currentVideo.videoUrl ? (
                  currentVideo.videoUrl.includes(
                    ["drive", "google", "com"].join("."),
                  ) ? (
                    <iframe
                      key={currentVideo.id}
                      src={currentVideo.videoUrl.split("/view")[0] + "/preview"}
                      title={currentVideo.title}
                      className="h-full w-full"
                      allow="autoplay; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      key={currentVideo.id}
                      src={currentVideo.videoUrl}
                      controls
                      autoPlay
                      className="h-full w-full  object-contain"
                    />
                  )
                ) : (
                  <canvas
                    ref={canvasRef}
                    width={1280}
                    height={720}
                    className="h-full w-full "
                  />
                )}
                <audio ref={audioRef} className="hidden" />
              </div>

              {/* Sound Volume Bar + Player Controls (Shown for Interactive Canvas Classes; Theater button only for Drive videos) */}
              {!currentVideo.videoUrl && (
                <div style={{ backgroundColor: "#0f172a", color: "#ffffff", WebkitTextFillColor: "#ffffff" }} className="mp-virtual-bar select-none rounded-b-lg border-t border-sky-400/30">
                  {/* YouTube Red Progress Bar */}
                  <div className="h-1 w-full /20 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
                    <div
                      className="h-full  transition-all duration-300 rounded-none shadow-none border-0 bg-transparent"
                      style={{
                        width:
                          Math.round(
                            (partProgress.cur /
                              Math.max(1, partProgress.total)) *
                              100,
                          ) + "%",
                      }}
                    />
                  </div>

                  {/* YouTube Virtual Bottom Control Row */}
                  <div className="flex items-center justify-between px-3.5 py-2 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                    <div className="flex items-center gap-0.5.5.5 rounded-none shadow-none border-0 bg-transparent">
                      <button
                        type="button"
                        onClick={() =>
                          isPlaying
                            ? stopPlayback()
                            : startLecturePlayback(currentVideo)
                        }
                        title={isPlaying ? "Pause / Stop" : "Play"}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full  transition "
                      >
                        {isPlaying ? (
                          <span className="text-sm font-semibold tracking-tighter">
                            ||
                          </span>
                        ) : (
                          <span className="ml-0.5 text-base font-semibold">▶</span>
                        )}
                      </button>

                      {/* Speaker + YouTube Volume Slider */}
                      <div className="flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                        <button
                          type="button"
                          onClick={toggleMute}
                          title="Mute / Unmute"
                          className="cursor-pointer p-1 font-bold transition /15 transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                        >
                          {isMuted || volume === 0 ? (
                            <svg
                              className="h-4 w-4 fill-current "
                              viewBox="0 0 24 24"
                            >
                              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                            </svg>
                          ) : (
                            <svg
                              className="h-4 w-4 fill-current "
                              viewBox="0 0 24 24"
                            >
                              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                            </svg>
                          )}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(e.target.value)}
                          className="h-1 w-20 cursor-pointer  sm:w-24"
                        />
                      </div>

                      {/* YouTube Time / Slide Counter */}
                      <span className="text-xs font-semibold tracking-wide ">
                        Part {partProgress.cur} / {partProgress.total}
                      </span>
                    </div>

                    {/* Right YouTube HD Badge & Fullscreen Button */}
                    <div className="flex items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                      <button
                        type="button"
                        onClick={() => {
                          const next = langMode === "bn" ? "en" : "bn";
                          setLangMode(next);
                          langModeRef.current = next;
                        }}
                        className="cursor-pointer rounded -400/60  px-2 py-0.5 text-[10px] font-semibold  "
                      >
                        {langMode === "bn" ? "বাংলা" : "EN"}
                      </button>
                      <span className="rounded  px-1.5 py-0.5 text-[10px] font-semibold tracking-wider ">
                        1080p HD
                      </span>
                      <button
                        type="button"
                        onClick={togglePlayerFullscreen}
                        title="Full Screen"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center font-bold transition /15 transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                      >
                        ⛶
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-0.5 -2 -[#000080]/15 bg-gradient- p-2 text-left sm:p-2 rounded-none shadow-none border-0 bg-transparent">
                <div className="flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                  <span className="inline-flex items-center gap-0.5.5 -2 -500  px-3 py-1 text-xs font-medium ">
                    বিষয়: {currentVideo.subject}
                  </span>
                  <span className="inline-block -200  px-2.5 py-0.5 text-[11px] font-bold ">
                    অ্যানিমেটেড ক্লাস • মেধা ম্যাডাম
                  </span>
                </div>

                <h2 className="text-lg leading-snug font-semibold  sm:text-2xl">
                  {currentVideo.title}
                </h2>

                <p className="-[1.5px] -orange-500  py-1.5 pl-3 text-xs leading-relaxed font-medium  sm:text-sm">
                  {currentVideo.chapter ? currentVideo.chapter + " ? " : ""}
                  শ্রদ্ধেয় গুরু মারুফ স্যারের অনুপ্রেরণায় মেধাপালস স্মার্ট ক্লাসরুমের
                  অ্যানিমেটেড লেকচার।
                </p>
              </div>
            </div>

            {/* Right Sidebar: Class Playlist */}
            <div
              className={
                (isTheaterMode ? "lg:col-span-12" : "lg:col-span-4") +
                " flex flex-col overflow-hidden  -200  text-left shadow-none"
              }
            >
              <div className="p-2 sm:p-2 rounded-none shadow-none border-0 bg-transparent">
                <div className="mb-1.5 flex items-center justify-between pb-3 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                  <h3 className="text-sm font-semibold  sm:text-base">
                    ক্লাস প্লে-লিস্ট ({filteredLectures.length}টি)
                  </h3>
                </div>

                <div
                  className={
                    "space-y-0.5 overflow-y-auto pr-1 " +
                    (isTheaterMode
                      ? "grid max-h-72 grid-cols-1 gap-0.5.5 space-y-0 sm:grid-cols-2 lg:grid-cols-3"
                      : "max-h-[460px]")
                  }
                >
                  {filteredLectures.map((vid, idx) => {
                    const isPlayingNow = currentVideo.id === vid.id;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => startLecturePlayback(vid)}
                        className={
                          "flex w-full cursor-pointer items-start gap-0.5.5  p-2.5 text-left transition " +
                          (isPlayingNow
                            ? "-400 "
                            : "-200  ")
                        }
                      >
                        <div className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden bg-gradient- ] rounded-none shadow-none border-0 bg-transparent">
                          <span className="text-base font-bold ">
                            ▶
                          </span>
                          {isPlayingNow && (
                            <span className="absolute inset-0 flex items-center justify-center  text-[10px] font-bold  pointer-events-none">
                              ▶ চলছে
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 rounded-none shadow-none border-0 bg-transparent">
                          <p
                            className={
                              "line-clamp-2 text-xs leading-snug sm:text-sm " +
                              (isPlayingNow
                                ? "font-semibold "
                                : "font-bold ")
                            }
                          >
                            {idx + 1}. {vid.title}
                          </p>
                          <span className="mt-1 inline-block text-[10px] font-semibold ">
                            {vid.chapter || vid.subject}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
