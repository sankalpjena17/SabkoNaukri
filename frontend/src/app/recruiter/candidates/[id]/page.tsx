"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ExternalLink, Link2, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, ApiError } from "@/lib/api";
import { Application, Role, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

function statusClass(status?: string | null) {
  if (status === "ACCEPTED") {
    return "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-300";
  }
  if (status === "SHORTLISTED") {
    return "bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300";
  }
  if (status === "REJECTED") {
    return "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300";
  }
  return "bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-300";
}

export default function RecruiterCandidateProfilePage() {
  const params = useParams<{ id: string }>();
  const candidateId = Number(params.id);

  const { user, token } = useAuth();
  const [candidate, setCandidate] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !user || user.role !== Role.RECRUITER) {
      setLoading(false);
      return;
    }
    if (!candidateId || Number.isNaN(candidateId)) {
      setError("Invalid candidate id.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [candidateData, recruiterApplications] = await Promise.all([
          apiGet<User>(`/users/recruiter/candidates/${candidateId}`, token),
          apiGet<Application[]>("/applications/recruiter", token),
        ]);

        setCandidate(candidateData);
        setApplications((recruiterApplications || []).filter((app) => app.candidate?.id === candidateId));
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load candidate profile.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token, user, candidateId]);

  const newestApplication = useMemo(() => applications[0], [applications]);
  const profileResume = normalizeExternalUrl(candidate?.resumeUrl);
  const appliedResume = normalizeExternalUrl(newestApplication?.resumeUrl);

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />

        <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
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
          ) : loading ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">Loading candidate profile...</CardContent>
            </Card>
          ) : error ? (
            <Card className="border-red-200 dark:border-red-900/40 dark:bg-red-950/20">
              <CardContent className="p-8 text-center text-red-700 dark:text-red-300">{error}</CardContent>
            </Card>
          ) : !candidate ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">Candidate not found.</CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight">{candidate.fullName}</h1>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Complete applicant details for recruiter review.
                  </p>
                </div>
                <Link href="/applications">
                  <Button variant="outline">Back to Applications</Button>
                </Link>
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <Card className="border-slate-200 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserRound className="h-5 w-5 text-primary" />
                      Candidate Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <p className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <Mail className="h-4 w-4 text-slate-500" />
                      {candidate.email}
                    </p>
                    <p className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <Phone className="h-4 w-4 text-slate-500" />
                      {candidate.phoneNumber || "Phone not provided"}
                    </p>
                    <p className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      {candidate.location || "Location not provided"}
                    </p>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Profile completion: {candidate.profileCompletion ?? 0}%
                    </p>

                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Professional Summary</p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {candidate.bio || "No candidate summary provided yet."}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {appliedResume ? (
                        <a href={appliedResume} target="_blank" rel="noreferrer">
                          <Button variant="outline" className="gap-1.5">
                            <Link2 className="h-4 w-4" />
                            Resume (Applied)
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                      ) : null}
                      {profileResume && profileResume !== appliedResume ? (
                        <a href={profileResume} target="_blank" rel="noreferrer">
                          <Button variant="outline" className="gap-1.5">
                            <Link2 className="h-4 w-4" />
                            Resume (Profile)
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <CardTitle className="text-lg">Application Snapshot</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p>Total applications to your jobs: <span className="font-semibold">{applications.length}</span></p>
                    <p>Latest status:{" "}
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusClass(newestApplication?.status)}`}>
                        {newestApplication?.status || "N/A"}
                      </span>
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6 border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                <CardHeader>
                  <CardTitle className="text-lg">Applications to Your Jobs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {applications.length === 0 ? (
                    <p className="text-sm text-slate-600 dark:text-slate-300">No applications found for this candidate.</p>
                  ) : (
                    applications.map((application) => (
                      <div key={application.id} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold">{application.job?.title || "Job"}</p>
                          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusClass(application.status)}`}>
                            {application.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {(application.job?.company?.name || "Employer")} • Applied on {new Date(application.appliedDate).toLocaleDateString()}
                        </p>
                        {application.coverLetter ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{application.coverLetter}</p>
                        ) : null}
                        {application.job?.id ? (
                          <div className="mt-2">
                            <Link href={`/jobs/${application.job.id}`}>
                              <Button size="sm" variant="outline">View Job</Button>
                            </Link>
                          </div>
                        ) : null}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </main>
      </div>
    </RequireAuth>
  );
}
