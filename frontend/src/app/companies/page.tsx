"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Globe, MapPin, Search, Users } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiGet, ApiError } from "@/lib/api";
import { Company, Job } from "@/types";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [companiesData, jobsData] = await Promise.all([
          apiGet<Company[]>("/companies"),
          apiGet<Job[]>("/jobs"),
        ]);
        setCompanies(companiesData || []);
        setJobs(jobsData || []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load companies right now.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const jobsByCompanyId = useMemo(() => {
    const map = new Map<number, number>();
    jobs.forEach((job) => {
      const id = job.company?.id;
      if (!id) {
        return;
      }
      map.set(id, (map.get(id) || 0) + 1);
    });
    return map;
  }, [jobs]);

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return companies;
    }

    return companies.filter((company) => {
      return [company.name, company.industry, company.location, company.description]
        .filter(Boolean)
        .some((value) => (value || "").toLowerCase().includes(query));
    });
  }, [companies, search]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-100 via-white to-emerald-50 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Explore Employers</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Discover companies and their open opportunities</h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Review industries, locations, and active hiring to choose employers that align with your career path.
          </p>

          <div className="mt-7 max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by company, industry, or location"
                className="pl-9"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
            Loading companies...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
            No companies match your search.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCompanies.map((company) => {
              const openJobs = jobsByCompanyId.get(company.id) || 0;
              return (
                <Link key={company.id} href={`/companies/${company.id}`}>
                  <Card className="h-full border-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-3">
                        <CardTitle className="text-lg">{company.name}</CardTitle>
                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                          {openJobs} open role{openJobs === 1 ? "" : "s"}
                        </span>
                      </div>
                      <CardDescription>{company.industry || "Industry not specified"}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" />{company.location || "Location not specified"}</p>
                      <p className="flex items-center gap-2"><Building2 className="h-4 w-4 text-slate-400" />{company.size || "Growing team"}</p>
                      <p className="line-clamp-3 text-xs text-slate-500 dark:text-slate-400">{company.description || "Company description coming soon."}</p>
                      {company.website ? (
                        <p className="flex items-center gap-2 text-xs font-semibold text-primary">
                          <Globe className="h-3.5 w-3.5" />
                          Visit website
                        </p>
                      ) : null}
                      <p className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Users className="h-3.5 w-3.5" />
                        View company profile
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
