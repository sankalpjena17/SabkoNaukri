"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, CircleX, ExternalLink, FileText, Link2, MapPin, MessageCircle, Phone, UserRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequireAuth } from "@/components/RequireAuth";
import { apiGet, apiRequest, ApiError } from "@/lib/api";
import { Application, ApplicationStatus, Role } from "@/types";

const statuses: ApplicationStatus[] = ["PENDING", "SHORTLISTED", "ACCEPTED", "REJECTED"];

function normalizeExternalUrl(url?: string | null): string | null {
  if (!url) {
    return null;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function statusBadgeClass(status: ApplicationStatus) {
  if (status === "ACCEPTED") {
    return "bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-300";
  }
  if (status === "SHORTLISTED") {
    return "bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-300";
  }
  if (status === "REJECTED") {
    return "bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-300";
  }
  return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-300";
}

function statusIcon(status: ApplicationStatus) {
  if (status === "ACCEPTED") {
    return <CheckCircle2 className="h-4 w-4" />;
  }
  if (status === "SHORTLISTED") {
    return <FileText className="h-4 w-4" />;
  }
  if (status === "REJECTED") {
    return <CircleX className="h-4 w-4" />;
  }
  return <Clock3 className="h-4 w-4" />;
}

export default function ApplicationsPage() {
  const { token, user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">("ALL");

  useEffect(() => {
    if (!token || !user) {
      return;
    }

    const loadApplications = async () => {
      setLoading(true);
      setError("");

      try {
        const path = user.role === Role.RECRUITER ? "/applications/recruiter" : "/applications/my-applications";
        const data = await apiGet<Application[]>(path, token);
        setApplications(data || []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load applications right now.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [token, user]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === "ALL") {
      return applications;
    }

    return applications.filter((application) => application.status === statusFilter);
  }, [applications, statusFilter]);

  const counts = useMemo(() => {
    return statuses.reduce((acc, status) => {
      acc[status] = applications.filter((application) => application.status === status).length;
      return acc;
    }, {} as Record<ApplicationStatus, number>);
  }, [applications]);

  const updateStatus = async (applicationId: number, nextStatus: ApplicationStatus) => {
    if (!token) {
      return;
    }

    setUpdatingId(applicationId);
    setError("");

    try {
      const updated = await apiRequest<Application>(
        `/applications/${applicationId}/status?status=${nextStatus}`,
        {
          method: "PATCH",
        },
        token
      );

      setApplications((prev) => prev.map((app) => (app.id === applicationId ? updated : app)));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not update application status. Please check backend connectivity and refresh.");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />

        <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                {user?.role === Role.RECRUITER ? "Candidate Applications" : "My Applications"}
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {user?.role === Role.RECRUITER
                  ? "Review applicants, shortlist profiles, and move candidates through the hiring funnel."
                  : "Track your application statuses and stay on top of hiring updates."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setStatusFilter("ALL")}>All ({applications.length})</Button>
              {statuses.map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? "default" : "outline"}
                  onClick={() => setStatusFilter(status)}
                >
                  {status} ({counts[status] || 0})
                </Button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          ) : null}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
              Loading applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">
                <p className="text-lg font-semibold">No applications to show.</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {user?.role === Role.RECRUITER
                    ? "Once candidates apply to your jobs, they will appear here."
                    : "Apply to jobs to start tracking your application journey."}
                </p>
                <Link href="/jobs">
                  <Button className="mt-5">Explore Jobs</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredApplications.map((application) => (
                <Card key={application.id} className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-lg">{application.job?.title || "Job"}</CardTitle>
                        <CardDescription>
                          {(application.job?.company?.name || "Employer")} • {application.job?.location || "Location not specified"}
                        </CardDescription>
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass(application.status)}`}>
                        {statusIcon(application.status)}
                        {application.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <p className="text-slate-500 dark:text-slate-400">
                      Applied on {new Date(application.appliedDate).toLocaleDateString()}
                    </p>

                    {user?.role === Role.RECRUITER ? (
                      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                        <p className="flex items-center gap-2 font-semibold">
                          <UserRound className="h-4 w-4" />
                          {application.candidate?.fullName || "Candidate"}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{application.candidate?.email || "Email unavailable"}</p>

                        <div className="grid gap-2 text-xs text-slate-600 dark:text-slate-300 md:grid-cols-2">
                          <p className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5" />
                            {application.candidate?.phoneNumber || "Phone not provided"}
                          </p>
                          <p className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" />
                            {application.candidate?.location || "Location not provided"}
                          </p>
                        </div>

                        {application.candidate?.profileCompletion !== null && application.candidate?.profileCompletion !== undefined ? (
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Profile completion: {application.candidate.profileCompletion}%
                          </p>
                        ) : null}

                        <div className="flex flex-wrap gap-2">
                          {normalizeExternalUrl(application.resumeUrl) ? (
                            <a href={normalizeExternalUrl(application.resumeUrl) || "#"} target="_blank" rel="noreferrer">
                              <Button size="sm" variant="outline" className="gap-1.5">
                                <Link2 className="h-3.5 w-3.5" />
                                Resume (Applied)
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </a>
                          ) : null}
                          {normalizeExternalUrl(application.candidate?.resumeUrl) &&
                          normalizeExternalUrl(application.candidate?.resumeUrl) !== normalizeExternalUrl(application.resumeUrl) ? (
                            <a href={normalizeExternalUrl(application.candidate?.resumeUrl) || "#"} target="_blank" rel="noreferrer">
                              <Button size="sm" variant="outline" className="gap-1.5">
                                <Link2 className="h-3.5 w-3.5" />
                                Resume (Profile)
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </a>
                          ) : null}
                          {application.candidate?.id ? (
                            <Link href={`/recruiter/candidates/${application.candidate.id}`}>
                              <Button size="sm" variant="outline">
                                View Full Profile
                              </Button>
                            </Link>
                          ) : null}
                        </div>

                        {application.candidate?.bio ? (
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                            {application.candidate.bio}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 dark:text-slate-400">No candidate summary provided yet.</p>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {statuses.map((status) => (
                            <Button
                              key={status}
                              size="sm"
                              variant={application.status === status ? "default" : "outline"}
                              disabled={updatingId === application.id}
                              onClick={() => updateStatus(application.id, status)}
                            >
                              {status}
                            </Button>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {application.coverLetter ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Application Note</p>
                        <p>{application.coverLetter}</p>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap gap-2">
                      <Link href={`/chat/${application.id}`}>
                        <Button size="sm" variant="outline" className="gap-1.5">
                          <MessageCircle className="h-3.5 w-3.5" />
                          Open Chat
                        </Button>
                      </Link>
                      <Link href={`/jobs/${application.job?.id}`}>
                        <Button size="sm" variant="outline">View Job</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </RequireAuth>
  );
}
