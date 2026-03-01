"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, BriefcaseBusiness, CheckCircle2, ClipboardList, FileText, UserRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RequireAuth } from "@/components/RequireAuth";
import { apiGet, ApiError } from "@/lib/api";
import { Application, Job, Role } from "@/types";

function percentage(value?: number | null) {
  if (value === null || value === undefined) {
    return 0;
  }
  return Math.max(0, Math.min(100, value));
}

export default function DashboardPage() {
  const { user, token, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [candidateApplications, setCandidateApplications] = useState<Application[]>([]);
  const [recruiterApplications, setRecruiterApplications] = useState<Application[]>([]);
  const [recruiterJobs, setRecruiterJobs] = useState<Job[]>([]);

  useEffect(() => {
    if (!token || !user) {
      return;
    }

    const loadDashboardData = async () => {
      setLoading(true);
      setError("");

      try {
        if (user.role === Role.RECRUITER) {
          const [jobsData, applicationsData] = await Promise.all([
            apiGet<Job[]>("/jobs/my-jobs", token),
            apiGet<Application[]>("/applications/recruiter", token),
          ]);
          setRecruiterJobs(jobsData || []);
          setRecruiterApplications(applicationsData || []);
        } else {
          const applicationsData = await apiGet<Application[]>("/applications/my-applications", token);
          setCandidateApplications(applicationsData || []);
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load dashboard insights.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [token, user]);

  const candidateStats = useMemo(() => {
    const total = candidateApplications.length;
    const shortlisted = candidateApplications.filter((app) => app.status === "SHORTLISTED").length;
    const accepted = candidateApplications.filter((app) => app.status === "ACCEPTED").length;
    const pending = candidateApplications.filter((app) => app.status === "PENDING").length;
    return { total, shortlisted, accepted, pending };
  }, [candidateApplications]);

  const recruiterStats = useMemo(() => {
    const totalApplications = recruiterApplications.length;
    const pending = recruiterApplications.filter((app) => app.status === "PENDING").length;
    const shortlisted = recruiterApplications.filter((app) => app.status === "SHORTLISTED").length;
    const accepted = recruiterApplications.filter((app) => app.status === "ACCEPTED").length;
    return {
      totalJobs: recruiterJobs.length,
      totalApplications,
      pending,
      shortlisted,
      accepted,
    };
  }, [recruiterApplications, recruiterJobs]);

  const completion = percentage(user?.profileCompletion);

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Welcome back, {user?.fullName?.split(" ")[0] || "there"}</h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {user?.role === Role.RECRUITER
                  ? "Track hiring activity, manage postings, and move candidates forward."
                  : "Track your applications and stay ready for upcoming opportunities."}
              </p>
            </div>
            <div className="flex gap-2">
              {user?.role === Role.RECRUITER ? (
                <Link href="/jobs/new"><Button>Post New Job</Button></Link>
              ) : (
                <Link href="/jobs"><Button>Find Jobs</Button></Link>
              )}
              <Button variant="outline" onClick={logout}>Logout</Button>
            </div>
          </div>

          {error ? (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          ) : null}

          {loading ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">Loading dashboard...</CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Profile Completion</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-primary">{completion}%</div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${completion}%` }} />
                    </div>
                  </CardContent>
                </Card>

                {user?.role === Role.RECRUITER ? (
                  <>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Active Jobs</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black">{recruiterStats.totalJobs}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Total Applications</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black">{recruiterStats.totalApplications}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Shortlisted</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black text-blue-600">{recruiterStats.shortlisted}</div></CardContent>
                    </Card>
                  </>
                ) : (
                  <>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Applications</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black">{candidateStats.total}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Pending</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black text-amber-500">{candidateStats.pending}</div></CardContent>
                    </Card>
                    <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader><CardTitle className="text-sm font-semibold uppercase tracking-wide text-slate-500">Accepted</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-black text-green-600">{candidateStats.accepted}</div></CardContent>
                    </Card>
                  </>
                )}
              </div>

              <div className="mt-7 grid gap-5 lg:grid-cols-2">
                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><ClipboardList className="h-5 w-5 text-primary" />Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Link href="/profile"><Button variant="outline" className="w-full justify-start gap-2"><UserRound className="h-4 w-4" />Update Profile</Button></Link>
                    <Link href="/applications"><Button variant="outline" className="w-full justify-start gap-2"><FileText className="h-4 w-4" />View Applications</Button></Link>
                    <Link href="/jobs"><Button variant="outline" className="w-full justify-start gap-2"><BriefcaseBusiness className="h-4 w-4" />Browse Jobs</Button></Link>
                    {user?.role === Role.RECRUITER ? (
                      <Link href="/jobs/new"><Button variant="outline" className="w-full justify-start gap-2"><BarChart3 className="h-4 w-4" />Post or Manage Jobs</Button></Link>
                    ) : null}
                  </CardContent>
                </Card>

                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><CheckCircle2 className="h-5 w-5 text-primary" />Focus This Week</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    {user?.role === Role.RECRUITER ? (
                      <>
                        <p>1. Review pending applications and shortlist strong candidates.</p>
                        <p>2. Keep at least 2 active roles with clear job descriptions.</p>
                        <p>3. Update candidate statuses quickly to improve trust.</p>
                      </>
                    ) : (
                      <>
                        <p>1. Complete your profile to improve recruiter visibility.</p>
                        <p>2. Apply to 3-5 relevant roles each week.</p>
                        <p>3. Track and follow up on shortlisted applications.</p>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </main>
      </div>
    </RequireAuth>
  );
}
