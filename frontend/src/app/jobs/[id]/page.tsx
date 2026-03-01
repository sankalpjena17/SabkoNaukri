"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Building2, CalendarClock, CheckCircle2, CircleAlert, Clock3, MapPin, Wallet } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { Job, Role } from "@/types";

function formatSalary(min?: number | null, max?: number | null) {
  if (!min && !max) {
    return "Salary not disclosed";
  }

  if (min && max) {
    return `INR ${Math.round(min).toLocaleString()} - ${Math.round(max).toLocaleString()}`;
  }

  return `From INR ${Math.round((min || max || 0)).toLocaleString()}`;
}

function normalizeJobType(jobType?: string | null) {
  if (!jobType) {
    return "Not specified";
  }
  return jobType.replaceAll("_", " ");
}

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { token, user, isAuthenticated } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState("");
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const applyRef = useRef<HTMLDivElement | null>(null);

  const jobId = Number(params.id);

  useEffect(() => {
    if (!jobId || Number.isNaN(jobId)) {
      setError("Invalid job id.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const [jobData, jobsData] = await Promise.all([
          apiGet<Job>(`/jobs/${jobId}`),
          apiGet<Job[]>("/jobs"),
        ]);
        setJob(jobData);
        setAllJobs(jobsData || []);

        if (user?.resumeUrl) {
          setResumeUrl(user.resumeUrl);
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load job details right now.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [jobId, user?.resumeUrl]);

  useEffect(() => {
    if (searchParams.get("apply") === "1" && applyRef.current) {
      applyRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [searchParams]);

  const relatedJobs = useMemo(() => {
    if (!job) {
      return [];
    }

    return allJobs
      .filter((item) => item.id !== job.id)
      .filter((item) => {
        if (job.company?.id && item.company?.id === job.company.id) {
          return true;
        }

        return item.jobType && job.jobType && item.jobType === job.jobType;
      })
      .slice(0, 3);
  }, [allJobs, job]);

  const handleApply = async () => {
    if (!job) {
      return;
    }

    setApplyError("");
    setApplySuccess("");

    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/jobs/${job.id}?apply=1`)}`);
      return;
    }

    if (user?.role !== Role.CANDIDATE) {
      setApplyError("Only candidates can apply for jobs.");
      return;
    }

    if (!resumeUrl.trim()) {
      setApplyError("Resume URL is required. Add your resume link before applying.");
      return;
    }

    setApplying(true);

    try {
      await apiPost(`/applications?jobId=${job.id}`, {
        coverLetter,
        resumeUrl,
      }, token);

      setApplySuccess("Application submitted successfully. You can track it from the Applications page.");
      setCoverLetter("");
    } catch (err) {
      if (err instanceof ApiError) {
        setApplyError(err.message);
      } else {
        setApplyError("Could not submit your application right now.");
      }
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900/70">
            Loading job details...
          </div>
        ) : error || !job ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
            {error || "Job not found."}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6">
              <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-extrabold tracking-tight">{job.title}</h1>
                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <Building2 className="h-4 w-4" />
                        {job.company?.name || "Confidential employer"}
                      </p>
                    </div>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                      {normalizeJobType(job.jobType)}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/70">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Location</p>
                      <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {job.location || "Not specified"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/70">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Compensation</p>
                      <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                        <Wallet className="h-4 w-4 text-slate-400" />
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/70">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Experience</p>
                      <p className="mt-1 text-sm font-semibold">
                        {job.experienceMin !== null && job.experienceMin !== undefined
                          ? `${job.experienceMin} - ${job.experienceMax ?? job.experienceMin} years`
                          : "Open to varied experience"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/70">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Posted</p>
                      <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                        <CalendarClock className="h-4 w-4 text-slate-400" />
                        {job.postedDate ? new Date(job.postedDate).toLocaleDateString() : "Recently"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold">Job description</h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {job.description || "Detailed description will be shared by the recruiter."}
                    </p>
                  </div>

                  {job.requiredSkills ? (
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Key skills</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {job.requiredSkills
                          .split(",")
                          .map((skill) => skill.trim())
                          .filter(Boolean)
                          .map((skill) => (
                            <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {skill}
                            </span>
                          ))}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {relatedJobs.length > 0 ? (
                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardHeader>
                    <CardTitle>Related roles</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {relatedJobs.map((related) => (
                      <Link
                        key={related.id}
                        href={`/jobs/${related.id}`}
                        className="block rounded-xl border border-slate-200 p-3 transition-colors hover:border-primary dark:border-slate-800"
                      >
                        <p className="font-semibold">{related.title}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {(related.company?.name || "Confidential employer")} • {related.location || "Location not specified"}
                        </p>
                      </Link>
                    ))}
                  </CardContent>
                </Card>
              ) : null}
            </div>

            <div className="space-y-6" ref={applyRef}>
              <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                <CardHeader>
                  <CardTitle>Apply for this job</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!isAuthenticated ? (
                    <>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Sign in to apply and track your application progress.
                      </p>
                      <Button className="w-full" onClick={() => router.push(`/login?next=${encodeURIComponent(`/jobs/${job.id}?apply=1`)}`)}>
                        Login to Apply
                      </Button>
                    </>
                  ) : user?.role !== Role.CANDIDATE ? (
                    <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Recruiter accounts can review applications but cannot apply to jobs.
                    </div>
                  ) : (
                    <>
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Resume URL</label>
                      <Input
                        placeholder="https://drive.google.com/your-resume"
                        value={resumeUrl}
                        onChange={(e) => setResumeUrl(e.target.value)}
                        required
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Share a public link (Google Drive, Dropbox, portfolio PDF, etc.). Recruiters need this to review your profile.
                      </p>

                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cover Note (optional)</label>
                      <textarea
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        rows={5}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        placeholder="Tell the employer why you are a strong fit for this role"
                      />

                      {applyError ? (
                        <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-300">
                          <CircleAlert className="mt-0.5 h-4 w-4" />
                          {applyError}
                        </div>
                      ) : null}

                      {applySuccess ? (
                        <div className="flex items-start gap-2 rounded-lg bg-green-50 p-3 text-xs text-green-700 dark:bg-green-950/30 dark:text-green-300">
                          <CheckCircle2 className="mt-0.5 h-4 w-4" />
                          {applySuccess}
                        </div>
                      ) : null}

                      <Button className="w-full" onClick={handleApply} disabled={applying}>
                        {applying ? "Submitting..." : "Submit Application"}
                      </Button>
                      <Button variant="outline" className="w-full" onClick={() => router.push("/applications")}>Track Applications</Button>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                <CardHeader>
                  <CardTitle>Hiring timeline</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2"><Clock3 className="h-4 w-4" />Applications reviewed within 3-7 days</div>
                  <div className="flex items-center gap-2"><Clock3 className="h-4 w-4" />Shortlisted candidates are contacted directly</div>
                  <div className="flex items-center gap-2"><Clock3 className="h-4 w-4" />Status updates appear on your Applications page</div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
