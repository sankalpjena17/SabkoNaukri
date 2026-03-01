"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, Building2, Filter, MapPin, Search, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { apiGet, ApiError } from "@/lib/api";
import { Job, Role } from "@/types";
import { useAuth } from "@/contexts/AuthContext";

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
    return "Other";
  }
  return jobType.replaceAll("_", " ");
}

export default function JobsPage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedLocation, setSelectedLocation] = useState("ALL");

  useEffect(() => {
    const loadJobs = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiGet<Job[]>("/jobs");
        setJobs(data || []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load jobs right now.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const locations = useMemo(() => {
    const uniqueLocations = Array.from(new Set(jobs.map((job) => job.location).filter(Boolean) as string[]));
    uniqueLocations.sort((a, b) => a.localeCompare(b));
    return uniqueLocations;
  }, [jobs]);

  const jobTypes = useMemo(() => {
    const uniqueTypes = Array.from(new Set(jobs.map((job) => job.jobType).filter(Boolean) as string[]));
    uniqueTypes.sort((a, b) => a.localeCompare(b));
    return uniqueTypes;
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs
      .filter((job) => {
        const searchText = search.trim().toLowerCase();
        const matchesSearch = !searchText
          || job.title.toLowerCase().includes(searchText)
          || (job.company?.name || "").toLowerCase().includes(searchText)
          || (job.requiredSkills || "").toLowerCase().includes(searchText)
          || (job.location || "").toLowerCase().includes(searchText);

        const matchesType = selectedType === "ALL" || job.jobType === selectedType;
        const matchesLocation = selectedLocation === "ALL" || job.location === selectedLocation;

        return matchesSearch && matchesType && matchesLocation;
      })
      .sort((a, b) => {
        const aDate = a.postedDate ? new Date(a.postedDate).getTime() : 0;
        const bDate = b.postedDate ? new Date(b.postedDate).getTime() : 0;
        return bDate - aDate;
      });
  }, [jobs, search, selectedType, selectedLocation]);

  const candidateCanApply = isAuthenticated && user?.role === Role.CANDIDATE;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-100 via-white to-sky-50 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Job Discovery</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Find opportunities that match your goals</h1>
              <p className="mt-3 max-w-3xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                Explore roles across technology, operations, sales, support, finance, and more. Shortlist roles and apply with confidence.
              </p>
            </div>
            {user?.role === Role.RECRUITER ? (
              <Link href="/jobs/new">
                <Button className="rounded-full px-6">Post a Job</Button>
              </Link>
            ) : null}
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Search</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by title, skill, company"
                    className="pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Job Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="ALL">All Types</option>
                  {jobTypes.map((type) => (
                    <option key={type} value={type}>{normalizeJobType(type)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Location</label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="ALL">All Locations</option>
                  {locations.map((location) => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Filter className="h-3.5 w-3.5" />
            {filteredJobs.length} jobs found
          </div>
          {!isAuthenticated ? (
            <Link href="/login?next=%2Fjobs" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
              <Sparkles className="h-4 w-4" />
              Login to apply quickly
            </Link>
          ) : null}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
            Loading jobs...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-lg font-semibold">No jobs match your filters.</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Try clearing one or two filters to discover more opportunities.</p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setSearch("");
                setSelectedType("ALL");
                setSelectedLocation("ALL");
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredJobs.map((job) => (
              <Card key={job.id} className="h-full border-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg text-slate-900 dark:text-white">{job.title}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-1 text-xs">
                        <Building2 className="h-3.5 w-3.5" />
                        {job.company?.name || "Confidential employer"}
                      </CardDescription>
                    </div>
                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                      {normalizeJobType(job.jobType)}
                    </span>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {job.location || "Location not specified"}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <BriefcaseBusiness className="h-4 w-4 text-slate-400" />
                      {formatSalary(job.salaryMin, job.salaryMax)}
                    </p>
                    {job.experienceMin !== null && job.experienceMin !== undefined ? (
                      <p>{job.experienceMin} - {job.experienceMax ?? job.experienceMin} years experience</p>
                    ) : null}
                    <p className="line-clamp-3 text-xs text-slate-500 dark:text-slate-400">
                      {job.description || "No detailed description yet."}
                    </p>
                  </div>
                </CardContent>

                <CardFooter className="flex gap-2">
                  <Button className="flex-1" onClick={() => router.push(`/jobs/${job.id}`)}>
                    View Details
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      if (!isAuthenticated) {
                        router.push(`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`);
                        return;
                      }

                      if (!candidateCanApply) {
                        router.push(`/jobs/${job.id}`);
                        return;
                      }

                      router.push(`/jobs/${job.id}?apply=1`);
                    }}
                  >
                    {candidateCanApply ? "Quick Apply" : "Apply"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
