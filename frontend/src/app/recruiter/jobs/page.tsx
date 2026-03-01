"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, MapPin, PencilLine } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, apiRequest, ApiError } from "@/lib/api";
import { Job, JobType, Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const recruiterStatuses = ["ACTIVE", "CLOSED", "DRAFT"] as const;
type RecruiterJobStatus = (typeof recruiterStatuses)[number];

function normalizeStatus(status?: string | null): RecruiterJobStatus {
  const normalized = (status || "ACTIVE").toUpperCase();
  if (normalized === "CLOSED" || normalized === "DRAFT") {
    return normalized;
  }
  return "ACTIVE";
}

function normalizeJobType(jobType?: string | null): JobType {
  if (jobType === "PART_TIME" || jobType === "INTERNSHIP" || jobType === "CONTRACT") {
    return jobType;
  }
  return "FULL_TIME";
}

function formatSalary(min?: number | null, max?: number | null) {
  if (!min && !max) {
    return "Salary not disclosed";
  }
  if (min && max) {
    return `INR ${Math.round(min).toLocaleString()} - ${Math.round(max).toLocaleString()}`;
  }
  return `From INR ${Math.round((min || max || 0)).toLocaleString()}`;
}

interface EditableFields {
  title: string;
  description: string;
  location: string;
  requiredSkills: string;
  salaryMin: string;
  salaryMax: string;
  experienceMin: string;
  experienceMax: string;
  jobType: JobType;
}

export default function RecruiterJobsPage() {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingJobId, setUpdatingJobId] = useState<number | null>(null);
  const [editingJobId, setEditingJobId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditableFields | null>(null);

  const loadJobs = async () => {
    if (!token || !user || user.role !== Role.RECRUITER) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await apiGet<Job[]>("/jobs/my-jobs", token);
      setJobs(data || []);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not load your posted jobs.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user]);

  const jobCountLabel = useMemo(() => {
    const active = jobs.filter((job) => normalizeStatus(job.status) === "ACTIVE").length;
    return `${jobs.length} total • ${active} active`;
  }, [jobs]);

  const startEdit = (job: Job) => {
    setEditingJobId(job.id);
    setEditForm({
      title: job.title || "",
      description: job.description || "",
      location: job.location || "",
      requiredSkills: job.requiredSkills || "",
      salaryMin: job.salaryMin !== null && job.salaryMin !== undefined ? String(job.salaryMin) : "",
      salaryMax: job.salaryMax !== null && job.salaryMax !== undefined ? String(job.salaryMax) : "",
      experienceMin: job.experienceMin !== null && job.experienceMin !== undefined ? String(job.experienceMin) : "",
      experienceMax: job.experienceMax !== null && job.experienceMax !== undefined ? String(job.experienceMax) : "",
      jobType: normalizeJobType(job.jobType),
    });
  };

  const cancelEdit = () => {
    setEditingJobId(null);
    setEditForm(null);
  };

  const updateStatus = async (jobId: number, status: RecruiterJobStatus) => {
    if (!token) {
      return;
    }

    setUpdatingJobId(jobId);
    setError("");

    try {
      const updated = await apiRequest<Job>(
        `/jobs/${jobId}/status?status=${status}`,
        { method: "PATCH" },
        token
      );
      setJobs((prev) => prev.map((job) => (job.id === jobId ? updated : job)));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not update job status.");
      }
    } finally {
      setUpdatingJobId(null);
    }
  };

  const saveEdit = async (jobId: number) => {
    if (!token || !editForm) {
      return;
    }
    if (!editForm.title.trim()) {
      setError("Job title is required.");
      return;
    }

    setUpdatingJobId(jobId);
    setError("");

    try {
      const updated = await apiRequest<Job>(
        `/jobs/${jobId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: editForm.title.trim(),
            description: editForm.description.trim(),
            location: editForm.location.trim(),
            requiredSkills: editForm.requiredSkills.trim(),
            salaryMin: editForm.salaryMin ? Number(editForm.salaryMin) : null,
            salaryMax: editForm.salaryMax ? Number(editForm.salaryMax) : null,
            experienceMin: editForm.experienceMin ? Number(editForm.experienceMin) : null,
            experienceMax: editForm.experienceMax ? Number(editForm.experienceMax) : null,
            jobType: editForm.jobType,
          }),
        },
        token
      );

      setJobs((prev) => prev.map((job) => (job.id === jobId ? updated : job)));
      cancelEdit();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not update this job.");
      }
    } finally {
      setUpdatingJobId(null);
    }
  };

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
                  <Link href="/dashboard"><Button>Go to Dashboard</Button></Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight">Manage My Jobs</h1>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{jobCountLabel}</p>
                </div>
                <div className="flex gap-2">
                  <Link href="/jobs/new"><Button>Post New Job</Button></Link>
                  <Link href="/applications"><Button variant="outline">Review Applications</Button></Link>
                </div>
              </div>

              {error ? (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              ) : null}

              {loading ? (
                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardContent className="p-8 text-center">Loading jobs...</CardContent>
                </Card>
              ) : jobs.length === 0 ? (
                <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                  <CardContent className="p-8 text-center">
                    <p className="text-lg font-semibold">No jobs posted yet.</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Create your first posting to start receiving candidates.</p>
                    <div className="mt-5">
                      <Link href="/jobs/new"><Button>Post Your First Job</Button></Link>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {jobs.map((job) => (
                    <Card key={job.id} className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                      <CardHeader>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <CardTitle className="text-lg">{job.title}</CardTitle>
                            <CardDescription className="mt-1">
                              <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{job.company?.name || "Employer"}</span>
                              <span className="mx-2">•</span>
                              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location || "Location not specified"}</span>
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase dark:bg-slate-800">
                              {normalizeStatus(job.status)}
                            </span>
                            <Button size="sm" variant="outline" onClick={() => startEdit(job)}>
                              <PencilLine className="mr-1 h-4 w-4" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3 text-sm">
                        <p className="text-slate-600 dark:text-slate-300">{formatSalary(job.salaryMin, job.salaryMax)}</p>
                        <p className="line-clamp-2 text-slate-500 dark:text-slate-400">{job.description || "No description added."}</p>

                        <div className="flex flex-wrap gap-2">
                          {recruiterStatuses.map((status) => (
                            <Button
                              key={status}
                              size="sm"
                              variant={normalizeStatus(job.status) === status ? "default" : "outline"}
                              onClick={() => updateStatus(job.id, status)}
                              disabled={updatingJobId === job.id}
                            >
                              {status}
                            </Button>
                          ))}
                          <Link href={`/jobs/${job.id}`}>
                            <Button size="sm" variant="outline">View Public Job</Button>
                          </Link>
                        </div>

                        {editingJobId === job.id && editForm ? (
                          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                            <div className="grid gap-3 md:grid-cols-2">
                              <div className="space-y-1 md:col-span-2">
                                <Label htmlFor={`title-${job.id}`}>Job Title</Label>
                                <Input
                                  id={`title-${job.id}`}
                                  value={editForm.title}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, title: e.target.value } : prev))}
                                />
                              </div>
                              <div className="space-y-1 md:col-span-2">
                                <Label htmlFor={`description-${job.id}`}>Description</Label>
                                <textarea
                                  id={`description-${job.id}`}
                                  rows={4}
                                  value={editForm.description}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, description: e.target.value } : prev))}
                                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor={`location-${job.id}`}>Location</Label>
                                <Input
                                  id={`location-${job.id}`}
                                  value={editForm.location}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, location: e.target.value } : prev))}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor={`jobtype-${job.id}`}>Job Type</Label>
                                <select
                                  id={`jobtype-${job.id}`}
                                  value={editForm.jobType}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, jobType: e.target.value as JobType } : prev))}
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                  <option value="FULL_TIME">FULL_TIME</option>
                                  <option value="PART_TIME">PART_TIME</option>
                                  <option value="INTERNSHIP">INTERNSHIP</option>
                                  <option value="CONTRACT">CONTRACT</option>
                                </select>
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor={`salaryMin-${job.id}`}>Salary Min</Label>
                                <Input
                                  id={`salaryMin-${job.id}`}
                                  type="number"
                                  min="0"
                                  value={editForm.salaryMin}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, salaryMin: e.target.value } : prev))}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor={`salaryMax-${job.id}`}>Salary Max</Label>
                                <Input
                                  id={`salaryMax-${job.id}`}
                                  type="number"
                                  min="0"
                                  value={editForm.salaryMax}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, salaryMax: e.target.value } : prev))}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor={`expMin-${job.id}`}>Experience Min</Label>
                                <Input
                                  id={`expMin-${job.id}`}
                                  type="number"
                                  min="0"
                                  value={editForm.experienceMin}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, experienceMin: e.target.value } : prev))}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor={`expMax-${job.id}`}>Experience Max</Label>
                                <Input
                                  id={`expMax-${job.id}`}
                                  type="number"
                                  min="0"
                                  value={editForm.experienceMax}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, experienceMax: e.target.value } : prev))}
                                />
                              </div>
                              <div className="space-y-1 md:col-span-2">
                                <Label htmlFor={`skills-${job.id}`}>Required Skills</Label>
                                <Input
                                  id={`skills-${job.id}`}
                                  value={editForm.requiredSkills}
                                  onChange={(e) => setEditForm((prev) => (prev ? { ...prev, requiredSkills: e.target.value } : prev))}
                                  placeholder="Communication, Excel, Customer support"
                                />
                              </div>
                            </div>

                            <div className="mt-4 flex gap-2">
                              <Button onClick={() => saveEdit(job.id)} disabled={updatingJobId === job.id}>
                                {updatingJobId === job.id ? "Saving..." : "Save Changes"}
                              </Button>
                              <Button variant="outline" onClick={cancelEdit}>Cancel</Button>
                            </div>
                          </div>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </RequireAuth>
  );
}
