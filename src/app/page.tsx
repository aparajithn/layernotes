"use client";

import { useState } from "react";
import { Copy, CheckCheck, Zap, Users, Code2, BarChart3, ArrowRight, Loader2 } from "lucide-react";

const EXAMPLE_NOTES = `v2.4.0 - 2026-02-17

- Refactored the authentication middleware to use JWT RS256 instead of HS256, improving token security
- Fixed race condition in the message queue processor that caused duplicate events under high load
- Added Redis-based session caching with 15-minute TTL to reduce DB load by ~60%
- Deprecated /api/v1/users endpoint; use /api/v2/users instead (breaking change in v3.0)
- Updated PostgreSQL driver from pg 8.7 to pg 8.11 to patch CVE-2024-12345
- Added support for webhook retries with exponential backoff (max 5 attempts)
- Fixed memory leak in WebSocket connection handler
- Migrated CI/CD pipeline from CircleCI to GitHub Actions`;

interface AudienceOutput {
  developer: string;
  user: string;
  executive: string;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1 rounded hover:bg-gray-100"
    >
      {copied ? <CheckCheck size={14} className="text-green-500" /> : <Copy size={14} />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function AudienceCard({
  icon: Icon,
  title,
  subtitle,
  color,
  content,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  color: string;
  content: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className={`px-5 py-4 flex items-center justify-between ${color}`}>
        <div className="flex items-center gap-3">
          <div className="bg-white/20 rounded-lg p-1.5">
            <Icon size={18} className="text-white" />
          </div>
          <div>
            <div className="text-white font-semibold text-sm">{title}</div>
            <div className="text-white/70 text-xs">{subtitle}</div>
          </div>
        </div>
        {content && <CopyButton text={content} />}
      </div>
      <div className="p-5">
        {content ? (
          <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-sans">
            {content}
          </pre>
        ) : (
          <div className="text-gray-300 text-sm italic">
            Output will appear here after translation...
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [notes, setNotes] = useState("");
  const [output, setOutput] = useState<AudienceOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTranslate = async () => {
    if (!notes.trim()) {
      setError("Please paste your release notes first.");
      return;
    }
    setError("");
    setLoading(true);
    setOutput(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Translation failed");
      }

      const data = await res.json();
      setOutput(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleExample = () => {
    setNotes(EXAMPLE_NOTES);
    setOutput(null);
    setError("");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-1.5">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">Layernotes</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/aparajithn/layernotes"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              GitHub
            </a>
            <a
              href="#try"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Try Free
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-blue-100">
          <Zap size={12} />
          Powered by AI · Free to try · No signup required
        </div>
        <h1 className="text-5xl font-extrabold text-gray-900 leading-tight mb-4">
          Release notes for{" "}
          <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            every audience
          </span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8 leading-relaxed">
          Stop rewriting the same changelog three times. Paste your technical release notes — 
          get instant, audience-perfect versions for developers, end users, and executives.
        </p>
        <div className="flex items-center justify-center gap-3">
          <a
            href="#try"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors flex items-center gap-2"
          >
            Try it now <ArrowRight size={16} />
          </a>
        </div>
      </section>

      {/* Problem */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              emoji: "😩",
              title: "Paste raw changelogs to customers",
              desc: "Your users see commit hashes and PR numbers. Terrible experience.",
              bad: true,
            },
            {
              emoji: "⏰",
              title: "Rewrite notes 3× manually",
              desc: "Same content, different words for devs, users, execs. Hours wasted every release.",
              bad: true,
            },
            {
              emoji: "🚫",
              title: "Skip release notes entirely",
              desc: "Too much work. Customers feel left in the dark. Churn silently increases.",
              bad: true,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-red-50 border border-red-100 rounded-2xl p-5"
            >
              <div className="text-2xl mb-3">{item.emoji}</div>
              <div className="font-semibold text-gray-800 text-sm mb-1">{item.title}</div>
              <div className="text-gray-500 text-sm">{item.desc}</div>
            </div>
          ))}
        </div>
        <div className="text-center mt-6 text-gray-400 text-sm">
          Sound familiar? You&apos;re not alone —{" "}
          <a
            href="https://news.ycombinator.com/item?id=46257486"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-gray-600"
          >
            38 upvotes and 50 comments on Hacker News
          </a>{" "}
          say so.
        </div>
      </section>

      {/* Tool */}
      <section id="try" className="max-w-5xl mx-auto px-4 pb-24">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              Paste your technical release notes
            </h2>
            <p className="text-sm text-gray-500">
              Raw changelog, Git log, Jira export — anything works.
            </p>
          </div>
          <div className="p-6">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste your technical release notes here...

Example:
v2.4.0
- Refactored auth middleware to use JWT RS256
- Fixed race condition in message queue processor
- Added Redis caching with 15-minute TTL
- Deprecated /api/v1/users endpoint"
              className="w-full h-52 p-4 border border-gray-200 rounded-xl text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono bg-gray-50 placeholder-gray-300"
            />

            {error && (
              <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2 rounded-lg">
                {error}
              </div>
            )}

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleTranslate}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-xl transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    <Zap size={16} />
                    Translate for All Audiences
                  </>
                )}
              </button>
              <button
                onClick={handleExample}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors px-3 py-2.5 rounded-xl hover:bg-gray-50"
              >
                Load example
              </button>
            </div>
          </div>
        </div>

        {/* Output Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6">
          <AudienceCard
            icon={Code2}
            title="Developer Notes"
            subtitle="For your technical team & API consumers"
            color="bg-gradient-to-r from-slate-600 to-slate-700"
            content={output?.developer ?? ""}
          />
          <AudienceCard
            icon={Users}
            title="User Release Notes"
            subtitle="For your customers & end users"
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            content={output?.user ?? ""}
          />
          <AudienceCard
            icon={BarChart3}
            title="Executive Summary"
            subtitle="For leadership & stakeholders"
            color="bg-gradient-to-r from-indigo-500 to-purple-600"
            content={output?.executive ?? ""}
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 border-t border-gray-100 py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Paste your changelog",
                desc: "Paste raw release notes from GitHub, Jira, Linear, or wherever you track changes.",
              },
              {
                step: "2",
                title: "Click translate",
                desc: "Our AI understands the technical context and adapts the message for each audience.",
              },
              {
                step: "3",
                title: "Copy and ship",
                desc: "Copy each version and paste directly into your docs, emails, or Slack announcements.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 text-white font-bold text-lg rounded-xl mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-md p-1">
              <Zap size={12} className="text-white" />
            </div>
            <span>Layernotes</span>
          </div>
          <div>Built by{" "}
            <a href="https://github.com/aparajithn" className="hover:text-gray-600 underline">
              aparajithn
            </a>
            {" "}· Open source
          </div>
        </div>
      </footer>
    </main>
  );
}
