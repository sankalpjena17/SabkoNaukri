"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { Company, Role } from "@/types";

interface JobCreateResponse {
  id: number;
}

export default function PostJobPage() {
  const { token, user } = useAuth();
  const router = useRouter();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    salaryMin: "",
    salaryMax: "",
    jobType: "FULL_TIME",
    experienceMin: "0",
    experienceMax: "0",
    requiredSkills: "",
    deadline: "",
    companyId: "",
  });

  useEffect(() => {
    const loadCompanies = async () => {
      setLoadingCompanies(true);
      try {
        const data = await apiGet<Company[]>("/companies");
        setCompanies(data || []);
      } catch {
        setError("Could not load companies. Please refresh and try again.");
      } finally {
        setLoadingCompanies(false);
      }
    };

    loadCompanies();
  }, []);

  const updateField = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (!formData.companyId) {
        throw new Error("Please select a company.");
      }

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : null,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : null,
        jobType: formData.jobType,
        experienceMin: Number(formData.experienceMin || 0),
        experienceMax: Number(formData.experienceMax || 0),
        requiredSkills: formData.requiredSkills.trim(),
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        company: { id: Number(formData.companyId) },
      };

      const createdJob = await apiPost<JobCreateResponse>("/jobs", payload, token);
      router.push(`/jobs/${createdJob.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Could not post this job.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RequireAuth>
      {user?.role !== Role.RECRUITER ? (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
          <Navbar />
          <div className="mx-auto max-w-xl px-4 py-12">
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">
                <p className="text-lg font-semibold">Recruiter access only</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Switch to a recruiter account to post jobs.</p>
                <Button className="mt-5" onClick={() => router.push("/jobs")}>Browse Jobs</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <Navbar />
          <div className="mx-auto max-w-3xl px-4 py-8">
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardHeader>
                <CardTitle className="text-2xl">Post a New Job</CardTitle>
                <p className="text-sm text-slate-600 dark:text-slate-300">Write a clear role description to attract the right candidates faster.</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="title">Job Title</Label>
                      <Input id="title" value={formData.title} onChange={(e) => updateField("title", e.target.value)} required />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="companyId">Company</Label>
                      <select
                        id="companyId"
                        value={formData.companyId}
                        onChange={(e) => updateField("companyId", e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        required
                        disabled={loadingCompanies}
                      >
                        <option value="">Select company</option>
                        {companies.map((company) => (
                          <option key={company.id} value={company.id}>{company.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="jobType">Job Type</Label>
                      <select
                        id="jobType"
                        value={formData.jobType}
                        onChange={(e) => updateField("jobType", e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="FULL_TIME">Full Time</option>
                        <option value="PART_TIME">Part Time</option>
                        <option value="INTERNSHIP">Internship</option>
                        <option value="CONTRACT">Contract</option>
                      </select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="description">Description</Label>
                      <textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        rows={6}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input id="location" value={formData.location} onChange={(e) => updateField("location", e.target.value)} required />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="deadline">Application Deadline</Label>
                      <Input id="deadline" type="datetime-local" value={formData.deadline} onChange={(e) => updateField("deadline", e.target.value)} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="salaryMin">Minimum Salary (INR)</Label>
                      <Input id="salaryMin" type="number" min="0" value={formData.salaryMin} onChange={(e) => updateField("salaryMin", e.target.value)} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="salaryMax">Maximum Salary (INR)</Label>
                      <Input id="salaryMax" type="number" min="0" value={formData.salaryMax} onChange={(e) => updateField("salaryMax", e.target.value)} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="experienceMin">Minimum Experience (years)</Label>
                      <Input id="experienceMin" type="number" min="0" value={formData.experienceMin} onChange={(e) => updateField("experienceMin", e.target.value)} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="experienceMax">Maximum Experience (years)</Label>
                      <Input id="experienceMax" type="number" min="0" value={formData.experienceMax} onChange={(e) => updateField("experienceMax", e.target.value)} />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="requiredSkills">Required Skills (comma-separated)</Label>
                      <Input id="requiredSkills" value={formData.requiredSkills} onChange={(e) => updateField("requiredSkills", e.target.value)} placeholder="Customer handling, Excel, Communication" />
                    </div>
                  </div>

                  {error ? (
                    <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</div>
                  ) : null}

                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={submitting}>
                      {submitting ? "Publishing..." : "Publish Job"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => router.push("/dashboard")}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </RequireAuth>
  );
}
