// himnI - Premium AI SaaS Version (With Access Code System)
// Next.js 14 App Router

// =============================
// INSTALL
// =============================
// npx create-next-app@latest himni
// cd himni
// npm install framer-motion lucide-react openai stripe

// =============================
// .env.local
// =============================
// OPENAI_API_KEY=your_openai_api_key
// STRIPE_SECRET_KEY=your_stripe_secret

// =============================
// app/page.tsx
// =============================

"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function Home() {
  const [accessGranted, setAccessGranted] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Welcome to himnI Premium ✨" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  function checkCode() {
    if (codeInput === "mycode") {
      setAccessGranted(true);
    } else {
      alert("Invalid code. Please subscribe to access himnI.");
    }
  }

  async function sendMessage() {
    if (!input.trim()) return;

    const updated = [...messages, { role: "user", content: input }];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: updated }),
    });

    const data = await res.json();
    setMessages([...updated, { role: "assistant", content: data.reply }]);
    setLoading(false);
  }

  if (!accessGranted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-gray-900 text-white flex flex-col items-center justify-center p-6">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-bold mb-4 tracking-tight"
        >
          himnI
        </motion.h1>
        <p className="text-gray-400 mb-8 text-lg">Premium AI Experience</p>

        <div className="bg-gray-900 p-8 rounded-3xl shadow-2xl w-full max-w-md border border-gray-800">
          <h2 className="text-2xl font-semibold mb-4">Enter Access Code</h2>
          <input
            className="w-full p-3 rounded-xl bg-gray-800 mb-4"
            placeholder="Enter code..."
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
          />
          <button
            onClick={checkCode}
            className="w-full bg-blue-600 hover:bg-blue-700 transition-all p-3 rounded-xl mb-4"
          >
            Unlock Access
          </button>

          <div className="border-t border-gray-800 pt-4">
            <p className="text-gray-400 text-sm mb-3">No code?</p>
            <a
              href="/api/checkout"
              className="block text-center bg-white text-black font-semibold p-3 rounded-xl"
            >
              Subscribe – $10/month
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-gray-900 text-white flex flex-col items-center p-6">
      <h1 className="text-5xl font-bold mb-2 tracking-tight">himnI</h1>
      <p className="text-gray-500 mb-6">Elite AI Intelligence</p>

      <div className="w-full max-w-3xl bg-gray-900/60 backdrop-blur-xl p-6 rounded-3xl shadow-2xl border border-gray-800">
        <div className="space-y-4 max-h-[450px] overflow-y-auto">
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-2xl text-sm ${
                m.role === "user"
                  ? "bg-blue-600 ml-auto max-w-md"
                  : "bg-gray-800 max-w-md"
              }`}
            >
              {m.content}
            </motion.div>
          ))}
        </div>

        <div className="flex mt-6 gap-3">
          <input
            className="flex-1 p-3 rounded-2xl bg-gray-800"
            placeholder="Ask himnI anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            className="bg-blue-600 hover:bg-blue-700 px-6 rounded-2xl"
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

// =============================
// app/api/chat/route.ts
// =============================

import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const { messages } = await req.json();

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
  });

  return Response.json({
    reply: completion.choices[0].message.content,
  });
}

// =============================
// app/api/checkout/route.ts (Stripe)
// =============================

import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2023-10-16",
});

export async function GET() {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "subscription",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: "himnI Pro Subscription" },
          unit_amount: 1000,
          recurring: { interval: "month" },
        },
        quantity: 1,
      },
    ],
    success_url: "http://localhost:3000?success=true",
    cancel_url: "http://localhost:3000?canceled=true",
  });

  return Response.redirect(session.url!);
}

// =============================
// RESULT
// =============================
// Premium UI ✔
// Access code system ✔ ("mycode")
// Stripe subscription ✔
// AI connected ✔
// Deploy to Vercel and add env keys 🚀
