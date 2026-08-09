# SL Analyse — AI Sales Analytics App

**An AI-assisted sales analytics platform for small e-commerce merchants.**

Upload your sales data as a CSV and get accurate, automatically-calculated statistics, charts, and plain-language AI insights — plus an assistant you can chat with about your own data.

🔗 **Live demo:** https://sales-analytics-agent-lemon.vercel.app/

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?logo=openai&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

---

## The problem

Small e-commerce merchants have plenty of sales data but rarely the time or tools to turn it into decisions. General AI chatbots can *talk* about data, but they hallucinate numbers — which makes them unsafe for real business decisions.

SL Analyse solves this with a **"code computes, AI interprets"** design: the numbers are calculated in code (always accurate), and the AI only explains the results (never invents them).

## Key idea — "Code computes, AI interprets"

1. **Code computes.** All metrics — revenue, return rate, category breakdown, top/bottom products, monthly trends — are calculated in TypeScript. These numbers are exact.
2. **AI interprets.** The computed results (not raw data) are sent to the LLM, which writes the natural-language summary and answers follow-up questions. Because it only interprets numbers it was given, it can't fabricate them.

## Features

- **CSV upload & parsing** of sales data
- **Automatic statistics** — revenue, return rate, category analysis, top/bottom products, monthly trends
- **AI-generated insights** in plain language
- **Conversational AI assistant** to ask questions about your own data
- **Interactive charts** (pie, line, bar) with Recharts
- **Bilingual UI** — English / 中文
- **Authentication & per-user data isolation** via Firebase

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Charts | Recharts |
| CSV parsing | PapaParse |
| Auth & database | Firebase (Authentication + Firestore) |
| AI | OpenAI API |
| Backend / proxy | Vercel serverless function |
| Hosting | Vercel |

## Architecture

CSV upload -> parse -> statistics computed in code

                          |
                          v
                          
              Vercel serverless function (keeps the API key secure)
              
                          |
                          v
                          
                     OpenAI model
                          |
             +------------+------------+
             v                         v
     AI-written insights        Chat answers
             |
             v
      Recharts visualizations + Firestore history

The OpenAI API key stays on the server (serverless function) and is never exposed in the browser.



## About

Built as a portfolio project by Yi Tang — a developer focused on React, TypeScript, and AI-powered web applications.

- GitHub: [YiTanglily](https://github.com/YiTanglily)
