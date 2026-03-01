"use client";

import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  BriefcaseBusiness,
  Calculator,
  ChartColumnIncreasing,
  ClipboardList,
  Code2,
  Headset,
  LineChart,
  Megaphone,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();

  const highlights = [
    {
      title: "Opportunities Across Sectors",
      desc: "From software and analytics to operations, finance and service industries, discover roles that match your strengths.",
      icon: BriefcaseBusiness,
    },
    {
      title: "Trusted Job Discovery",
      desc: "A clean, transparent job search experience designed to help you identify relevant roles and apply confidently.",
      icon: ShieldCheck,
    },
    {
      title: "Simple Profile, Faster Apply",
      desc: "Create your profile once and apply quickly to roles across multiple categories with fewer steps.",
      icon: ClipboardList,
    },
  ];

  const categories = [
    { title: "Software Development", subtitle: "Web, mobile, backend, QA", icon: Code2 },
    { title: "Data Analytics", subtitle: "BI, reporting, insights", icon: LineChart },
    { title: "Digital Marketing", subtitle: "SEO, performance, content", icon: Megaphone },
    { title: "Sales & Business", subtitle: "B2B, retail, growth roles", icon: Users },
    { title: "Finance & Accounts", subtitle: "Accounting, payroll, audit", icon: Calculator },
    { title: "Customer Support", subtitle: "Voice, chat, service desks", icon: Headset },
    { title: "Operations", subtitle: "Execution, logistics, process", icon: Settings },
    { title: "Administration", subtitle: "Office, coordination, support", icon: BriefcaseBusiness },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 selection:bg-orange-100 selection:text-orange-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-100 via-white to-sky-50 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
        <div className="mx-auto max-w-7xl px-6 pb-16 pt-16 lg:px-8 lg:pb-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary">India’s Multi-Sector Job Platform</p>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
              Find the Right Job,
              <span className="block text-primary">Across Every Category</span>
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Discover opportunities across technology, analytics, operations, finance, support and more.
              SabkoNaukri helps you move from search to apply quickly.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className="h-12 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none ring-primary/20 placeholder:text-slate-400 focus:ring-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
                placeholder="Search by role, skill, or company"
                readOnly
              />
              <Link href="/jobs" className="sm:w-auto">
                <Button className="h-12 w-full rounded-xl bg-primary px-8 hover:bg-orange-600">
                  Search Jobs
                </Button>
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Software Developer</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Data Analyst</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Digital Marketing</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Sales Executive</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Accountant</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Customer Support</span>
            </div>
          </div>

          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
            <Link href={isAuthenticated ? "/dashboard" : "/register"}>
              <Button size="lg" className="rounded-full bg-primary px-8 text-primary-foreground hover:bg-orange-600">
                Create Your Profile
              </Button>
            </Link>
            <Link href="/jobs" className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              Browse All Jobs
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-7 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Popular Job Categories</h2>
            <Link href="/jobs" className="text-sm font-semibold text-primary hover:underline">View all jobs</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href="/jobs"
                  className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-orange-400/40"
                >
                  <div className="mb-3 inline-flex rounded-lg bg-orange-50 p-2.5 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-primary dark:text-slate-100">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-14 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="mb-7 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Why Job Seekers Choose SabkoNaukri</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((feature, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
                <div className="mb-4 inline-flex rounded-lg bg-orange-50 p-2.5 text-primary">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-white">{feature.title}</h3>
                <p className="leading-relaxed text-slate-600 dark:text-slate-300">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-14 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70 lg:px-10">
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">Start Applying in Minutes</h3>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
            Build your profile and discover opportunities across modern and high-growth job categories.
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <Link href={isAuthenticated ? "/dashboard" : "/register"}>
              <Button className="rounded-full bg-primary px-8 hover:bg-orange-600">Get Started</Button>
            </Link>
            <Link href="/jobs" className="rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              Explore Jobs
            </Link>
          </div>
          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <ChartColumnIncreasing className="h-4 w-4 text-primary" />
            Trusted by job seekers across multiple industries
          </div>
        </div>
      </section>
    </main>
  );
}
