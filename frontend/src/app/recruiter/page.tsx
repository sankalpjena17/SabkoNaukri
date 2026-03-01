"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, BriefcaseBusiness, ClipboardList, UsersRound } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, ApiError } from "@/lib/api";
import { Application, Job, Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RecruiterConsolePage() {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    if (!token || !user || user.role !== Role.RECRUITER) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [jobsData, applicationsData] = await Promise.all([
          apiGet<Job[]>("/jobs/my-jobs", token),
          apiGet<Application[]>("/applications/recruiter", token),
        ]);
        setJobs(jobsData || []);
        setApplications(applicationsData || []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load recruiter console.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token, user]);

  const stats = useMemo(() => {
    const activeJobs = jobs.filter((job) => (job.status || "").toUpperCase() === "ACTIVE").length;
    const pendingApplications = applications.filter((app) => app.status === "PENDING").length;
    const shortlistedApplications = applications.filter((app) => app.status === "SHORTLISTED").length;
    return {
      totalJobs: jobs.length,
      activeJobs,
      totalApplications: applications.length,
      pendingApplications,
      shortlistedApplications,
    };
  }, [jobs, applications]);

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
          {user?.role !== Role.RECRUITER ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">
                <p className="text-lg font-semibold">Recruiter access only</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  This section is available only for recruiter accounts.
                </p>
                <div className="mt-5">
                  <Link href="/dashboard">
                    <Button>Go to Dashboard</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight">Recruiter Console</h1>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Manage job postings, review applicants, and keep the hiring pipeline moving.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href="/jobs/new"><Button>Post New Job</Button></Link>
                  <Link href="/recruiter/jobs"><Button variant="outline">Manage My Jobs</Button></Link>
                </div>
              </div>

              {error ? (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              ) : null}

              {loading ? (
                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardContent className="p-8 text-center">Loading recruiter insights...</CardContent>
                </Card>
              ) : (
                <>
                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Total Jobs</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black">{stats.totalJobs}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Active Jobs</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black text-green-600">{stats.activeJobs}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Applications</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black">{stats.totalApplications}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Pending Review</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black text-amber-500">{stats.pendingApplications}</div></CardContent>
                    </Card>
                  </div>

                  <div className="mt-7 grid gap-5 lg:grid-cols-2">
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <BriefcaseBusiness className="h-5 w-5 text-primary" />
                          Job Operations
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Link href="/jobs/new"><Button variant="outline" className="w-full justify-start gap-2"><BarChart3 className="h-4 w-4" />Post a new role</Button></Link>
                        <Link href="/recruiter/jobs"><Button variant="outline" className="w-full justify-start gap-2"><ClipboardList className="h-4 w-4" />Edit and close jobs</Button></Link>
                        <Link href="/applications"><Button variant="outline" className="w-full justify-start gap-2"><UsersRound className="h-4 w-4" />Review candidate applications</Button></Link>
                      </CardContent>
                    </Card>

                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader>
                        <CardTitle className="text-lg">Hiring Focus</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                        <p>1. Keep job titles and descriptions specific to improve application quality.</p>
                        <p>2. Review pending applicants daily and update statuses quickly.</p>
                        <p>3. Close outdated jobs to maintain a trustworthy recruiter profile.</p>
                        <p>4. Shortlisted applications: <span className="font-semibold">{stats.shortlistedApplications}</span></p>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </RequireAuth>
  );
}
