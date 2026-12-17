import { useEffect, useMemo, useRef, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from "recharts";

import {
  BriefcaseBusiness,
  MapPin,
  Building2,
  Layers,
  TrendingUp,
  RefreshCw,
  Clock,
  Star,
  ExternalLink,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

const API = "http://127.0.0.1:8000";
const PAGE_SIZE = 10;

const COLORS = [
  "#2563eb",
  "#0d9488",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
  "#64748b",
  "#14b8a6",
  "#f97316",
  "#6366f1",
];

// Backend sends skills / locations in lowercase – make them pretty
function titleCase(text = "") {
  return String(text)
    .split(" ")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

// Statistics Card
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value ?? "—"}
      </h2>
    </div>
  );
}

// Card wrapper for charts
function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>

      {children}
    </div>
  );
}

// Loading skeleton (keeps the page layout stable)
function DashboardSkeleton() {
  return (
    <div className="min-w-0 animate-pulse bg-slate-50 p-5 md:p-8">
      <div className="mb-8 h-16 w-72 rounded-xl bg-slate-200" />

      <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-slate-200" />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-96 rounded-2xl bg-slate-200" />
        <div className="h-96 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}

// Main Dashboard Component
function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [locations, setLocations] = useState([]);

  const [selectedLocation, setSelectedLocation] = useState("");
  const [locationJobs, setLocationJobs] = useState([]);
  const [locationTotal, setLocationTotal] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const locationRequest = useRef(null);

  // Load Dashboard Data
  async function loadDashboard() {
    try {
      setRefreshing(true);
      setError("");

      const responses = await Promise.all([
        fetch(`${API}/dashboard/summary`),
        fetch(`${API}/dashboard/categories`),
        fetch(`${API}/dashboard/skills`),
        fetch(`${API}/dashboard/locations`),
      ]);

      if (responses.some((response) => !response.ok)) {
        throw new Error("Unable to load dashboard data.");
      }

      const [summaryData, categoryData, skillData, locationData] =
        await Promise.all(responses.map((response) => response.json()));

      setSummary(summaryData);
      setCategories(categoryData);
      setSkills(
        skillData.slice(0, 10).map((item) => ({
          ...item,
          label: titleCase(item.skill),
        }))
      );
      setLocations(
        locationData.map((item) => ({
          ...item,
          label: titleCase(item.location),
        }))
      );
    } catch {
      setError(
        "Cannot connect to the backend. Please check whether FastAPI is running."
      );
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard();

    // Cancel any pending location request when leaving the page
    return () => locationRequest.current?.abort();
  }, []);

  // Filter Jobs by Location
  async function handleLocationChange(location) {
    locationRequest.current?.abort();

    setSelectedLocation(location);
    setLocationJobs([]);
    setLocationTotal(0);
    setVisibleCount(PAGE_SIZE);
    setLocationError("");

    if (!location) return;

    const controller = new AbortController();
    locationRequest.current = controller;

    try {
      setLocationLoading(true);

      const response = await fetch(
        `${API}/jobs/location/${encodeURIComponent(location)}`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("Location search failed.");
      }

      const data = await response.json();

      setLocationJobs(data.jobs || []);
      setLocationTotal(data.total_matching_jobs ?? (data.jobs || []).length);
    } catch (err) {
      if (err.name === "AbortError") return;
      setLocationError("Unable to fetch jobs for this location.");
    } finally {
      if (!controller.signal.aborted) setLocationLoading(false);
    }
  }

  // Category totals for the donut centre and legend percentages
  const totalCategoryJobs = useMemo(
    () => categories.reduce((sum, item) => sum + item.job_count, 0),
    [categories]
  );

  if (initialLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-w-0 bg-slate-50 p-5 text-slate-800 md:p-8">

      {/* PAGE HEADER */}

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-600">Overview</p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Job Market Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Insights from your Naukri job dataset
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm transition hover:bg-slate-100 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </header>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* STATISTICS CARDS */}

      <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Job Listings"
          value={summary?.total_jobs?.toLocaleString("en-IN")}
          icon={BriefcaseBusiness}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Companies"
          value={summary?.total_companies?.toLocaleString("en-IN")}
          icon={Building2}
          color="bg-purple-100 text-purple-700"
        />

        <StatCard
          title="Job Categories"
          value={summary?.total_categories}
          icon={Layers}
          color="bg-emerald-100 text-emerald-700"
        />

        <StatCard
          title="Cities"
          value={summary?.total_locations?.toLocaleString("en-IN")}
          icon={MapPin}
          color="bg-orange-100 text-orange-700"
        />

      </section>

      {/* CATEGORY AND SKILL CHARTS */}

      <section className="mb-8 grid gap-6 xl:grid-cols-2">

        {/* JOB CATEGORY CHART */}

        <ChartCard
          title="Job Category Distribution"
          subtitle="Listings across different job domains"
        >
          <div className="relative">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="job_count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  innerRadius={68}
                  paddingAngle={2}
                  stroke="none"
                >
                  {categories.map((entry, index) => (
                    <Cell
                      key={entry.category}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => value.toLocaleString("en-IN")}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Centre label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">
                {totalCategoryJobs.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-slate-500">Total jobs</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {categories.map((item, index) => (
              <div
                key={item.category}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: COLORS[index % COLORS.length],
                    }}
                  />
                  <span className="truncate">{item.category}</span>
                </span>

                <span className="shrink-0 font-semibold text-slate-800">
                  {totalCategoryJobs
                    ? Math.round((item.job_count / totalCategoryJobs) * 100)
                    : 0}
                  %
                </span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* TOP SKILLS CHART */}

        <ChartCard
          title="Top In-Demand Skills"
          subtitle="Skills mentioned in job listings"
        >
          <ResponsiveContainer width="100%" height={420}>
            <BarChart
              data={skills}
              layout="vertical"
              margin={{ left: 5, right: 40 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e2e8f0"
              />

              <XAxis type="number" hide />

              <YAxis
                type="category"
                dataKey="label"
                width={115}
                tick={{ fontSize: 12, fill: "#475569" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={tooltipStyle}
              />

              <Bar
                dataKey="job_count"
                name="Job listings"
                fill="#2563eb"
                radius={[0, 8, 8, 0]}
                barSize={18}
              >
                <LabelList
                  dataKey="job_count"
                  position="right"
                  style={{ fontSize: 11, fill: "#64748b" }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

      </section>

      {/* LOCATION CHART */}

      <ChartCard
        title="Top Job Locations"
        subtitle="Cities with the highest number of job listings"
        className="mb-8"
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={locations.slice(0, 10)}
            margin={{ top: 20, right: 15, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#475569" }}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={60}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              contentStyle={tooltipStyle}
            />

            <Bar
              dataKey="job_count"
              name="Job listings"
              fill="#0d9488"
              radius={[8, 8, 0, 0]}
              maxBarSize={48}
            >
              <LabelList
                dataKey="job_count"
                position="top"
                style={{ fontSize: 11, fill: "#64748b" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* LOCATION FILTER */}

      <ChartCard
        title="Explore Jobs by Location"
        subtitle="Select a location to find matching jobs"
      >
        <select
          value={selectedLocation}
          onChange={(event) => handleLocationChange(event.target.value)}
          className="mb-5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">Choose a location</option>

          {locations.map((item) => (
            <option key={item.location} value={item.location}>
              {item.label}
            </option>
          ))}
        </select>

        {/* Loading */}
        {locationLoading && (
          <p className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
            <LoaderCircle size={16} className="animate-spin" />
            Finding jobs...
          </p>
        )}

        {/* Error */}
        {locationError && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {locationError}
          </p>
        )}

        {/* Count */}
        {selectedLocation && !locationLoading && !locationError && (
          <p className="mb-4 text-sm font-semibold text-blue-700">
            {locationTotal.toLocaleString("en-IN")} jobs found
            {locationTotal > 0 &&
              ` · showing ${Math.min(visibleCount, locationJobs.length)}`}
          </p>
        )}

        {/* Job list */}
        <div className="grid gap-3 md:grid-cols-2">
          {locationJobs.slice(0, visibleCount).map((job, index) => (
            <div
              key={job.job_id ?? `${job.job_title}-${index}`}
              className="flex flex-col rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:shadow-sm"
            >
              <h3 className="font-semibold leading-5 text-slate-900">
                {job.job_title}
              </h3>

              <p className="mt-1 text-sm text-slate-600">{job.company}</p>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin size={13} />
                  {job.location}
                </span>

                {job.experience && (
                  <span className="flex items-center gap-1">
                    <TrendingUp size={13} />
                    {job.experience}
                  </span>
                )}

                {job.posted_age && (
                  <span className="flex items-center gap-1">
                    <Clock size={13} />
                    {job.posted_age}
                  </span>
                )}

                {job.company_rating !== "" &&
                  job.company_rating != null && (
                    <span className="flex items-center gap-1">
                      <Star size={13} className="text-amber-500" />
                      {job.company_rating}
                    </span>
                  )}
              </div>

              {job.job_link && (
                <a
                  href={job.job_link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 pt-1 text-sm font-semibold text-blue-600 hover:underline"
                >
                  View original listing
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Show more */}
        {visibleCount < locationJobs.length && (
          <button
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="mt-5 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Show more
          </button>
        )}

        {selectedLocation &&
          !locationLoading &&
          !locationError &&
          locationJobs.length === 0 && (
            <p className="py-5 text-center text-sm text-slate-500">
              No matching jobs found.
            </p>
          )}
      </ChartCard>

      {/* FOOTER */}

      <footer className="mt-8 text-center text-xs text-slate-400">
        JobScope AI · Smart Job Market Analytics
      </footer>

    </div>
  );
}

export default Dashboard;