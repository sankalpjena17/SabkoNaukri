"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Building2, Globe, MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiGet, ApiError } from "@/lib/api";
import { Company, Job } from "@/types";

function normalizeJobType(jobType?: string | null) {
  if (!jobType) {
    return "Not specified";
  }
  return jobType.replaceAll("_", " ");
}

export default function CompanyDetailPage() {
  const params = useParams<{ id: string }>();
  const companyId = Number(params.id);

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!companyId || Number.isNaN(companyId)) {
      setError("Invalid company id.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const [companyData, jobsData] = await Promise.all([
          apiGet<Company>(`/companies/${companyId}`),
          apiGet<Job[]>("/jobs"),
        ]);

        setCompany(companyData);
        setJobs((jobsData || []).filter((job) => job.company?.id === companyId));
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load company details right now.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [companyId]);

  const averageSalary = useMemo(() => {
    const salaries = jobs
      .map((job) => {
        if (job.salaryMin && job.salaryMax) {
          return (job.salaryMin + job.salaryMax) / 2;
        }
        return job.salaryMin || job.salaryMax || null;
      })
      .filter((salary): salary is number => salary !== null);

    if (!salaries.length) {
      return null;
    }

    const avg = salaries.reduce((sum, value) => sum + value, 0) / salaries.length;
    return Math.round(avg);
  }, [jobs]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900/70">
            Loading company details...
          </div>
        ) : error || !company ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
            {error || "Company not found."}
          </div>
        ) : (
          <div className="space-y-6">
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">{company.name}</h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{company.industry || "Industry not specified"}</p>
                  </div>
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                    {jobs.length} open role{jobs.length === 1 ? "" : "s"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {company.description || "Company description is being updated."}
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800/70">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Location</p>
                    <p className="mt-1 flex items-center gap-1 font-semibold"><MapPin className="h-4 w-4 text-slate-400" />{company.location || "Not specified"}</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800/70">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Team Size</p>
                    <p className="mt-1 flex items-center gap-1 font-semibold"><Building2 className="h-4 w-4 text-slate-400" />{company.size || "Growing"}</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800/70">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Average Salary</p>
                    <p className="mt-1 flex items-center gap-1 font-semibold"><BriefcaseBusiness className="h-4 w-4 text-slate-400" />{averageSalary ? `INR ${averageSalary.toLocaleString()}` : "Not disclosed"}</p>
                  </div>
                </div>

                {company.website ? (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    <Globe className="h-4 w-4" />
                    Visit company website
                  </a>
                ) : null}
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardHeader>
                <CardTitle>Open positions</CardTitle>
              </CardHeader>
              <CardContent>
                {jobs.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    This company has no active jobs right now.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {jobs.map((job) => (
                      <div key={job.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/40">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold">{job.title}</p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {job.location || "Location not specified"} • {normalizeJobType(job.jobType)}
                            </p>
                          </div>
                          <Link href={`/jobs/${job.id}`}>
                            <Button size="sm" variant="outline" className="gap-1">
                              View Job
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
