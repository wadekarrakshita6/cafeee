import { useState } from "react";
import { ArrowRight, BarChart3, Info, RotateCcw } from "lucide-react";
import { SIMULATED_ANALYTICS } from "../data/defaults";

interface AnalyticsModuleProps {
  period: "7d" | "30d" | "90d";
  onChangePeriod: (period: "7d" | "30d" | "90d") => void;
  onGoToInsights: () => void;
}

export function AnalyticsModule({
  period,
  onChangePeriod,
  onGoToInsights,
}: AnalyticsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Active" | "Completed" | "Paused"
  >("All");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showEmptyData, setShowEmptyData] = useState(false);

  const rawData = SIMULATED_ANALYTICS[period];
  const dailyTrend = showEmptyData
    ? []
    : Array.isArray(rawData?.dailyTrend)
    ? rawData.dailyTrend
    : [];
  const channelBreakdown = showEmptyData
    ? []
    : Array.isArray(rawData?.channelBreakdown)
    ? rawData.channelBreakdown
    : [];
  const allCampaigns = showEmptyData
    ? []
    : Array.isArray(rawData?.campaigns)
    ? rawData.campaigns
    : [];

  const reach = showEmptyData ? 0 : Number(rawData?.reach || 0);
  const engagementRate = showEmptyData ? 0 : Number(rawData?.engagementRate || 0);
  const clicks = showEmptyData ? 0 : Number(rawData?.clicks || 0);
  const conversionRate = showEmptyData ? 0 : Number(rawData?.conversionRate || 0);

  const maxReach = Math.max(...dailyTrend.map((d) => d.reach), 1);
  const maxChannelReach = Math.max(...channelBreakdown.map((c) => c.reach), 1);

  const filteredCampaigns = allCampaigns.filter((c) =>
    statusFilter === "All" ? true : c.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Analytics Dashboard</h2>
          <p className="mt-1 text-sm text-slate-600">
            Track campaign reach, engagement rate, link clicks, and customer conversions across local channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: "7d", label: "7 Days" },
                { id: "30d", label: "30 Days" },
                { id: "90d", label: "90 Days" },
              ] as { id: "7d" | "30d" | "90d"; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChangePeriod(opt.id);
                  setHoveredIdx(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  period === opt.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowEmptyData((prev) => !prev);
              setHoveredIdx(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {showEmptyData ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Sample Data</span>
              </>
            ) : (
              <span>Clear Chart Data</span>
            )}
          </button>

          <button
            type="button"
            onClick={onGoToInsights}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Analyze with AI</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Explicit Simulated Metrics Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3 text-xs leading-relaxed text-teal-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <p>
          <span className="font-semibold">Simulated Campaign Metrics (Sample Demo Data):</span>{" "}
          {showEmptyData
            ? "Chart data is currently cleared to preview empty-state handling. Click Restore Sample Data anytime."
            : `The metrics and charts below use sample campaign data for ${rawData.periodLabel} so you can explore reporting and test AI Improvement Suggestions.`}
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Campaign Reach</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {reach.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            Unique local impressions · {rawData.periodLabel}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Engagement Rate</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {engagementRate.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-teal-700">
            Likes, saves, shares & replies
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Total Clicks</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {clicks.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Link taps, directions & call actions
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Conversion Rate</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {conversionRate.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            Simulated bookings & order redemptions
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Reach & Clicks Trend Chart */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Reach & Clicks Trend
              </h3>
              <p className="text-xs text-slate-500">
                Simulated {rawData.periodLabel.toLowerCase()} performance · Hover bars for exact values
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" />
                Reach
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Clicks
              </span>
            </div>
          </div>

          {dailyTrend.length === 0 ? (
            <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
              <BarChart3 className="h-6 w-6 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No trend data available yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Daily reach and click bars will appear here once campaign activity is recorded.
              </p>
              {showEmptyData && (
                <button
                  type="button"
                  onClick={() => setShowEmptyData(false)}
                  className="mt-3 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
                >
                  Restore Sample Data
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6">
              <div className="flex h-56 items-end justify-between gap-3 border-b border-slate-200 pb-2">
                {dailyTrend.map((point, idx) => {
                  const reachPct = Math.round((point.reach / maxReach) * 100);
                  const clickPct = Math.min(
                    reachPct,
                    Math.max(8, Math.round(((point.clicks * 8) / maxReach) * 100))
                  );
                  const isHovered = hoveredIdx === idx;
                  return (
                    <div
                      key={point.day}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      {isHovered && (
                        <div className="absolute -top-2 z-10 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-sm">
                          <div className="font-semibold">{point.day}</div>
                          <div className="font-mono tabular-nums">
                            {point.reach.toLocaleString()} reach · {point.clicks} clicks
                          </div>
                        </div>
                      )}
                      <div className="flex h-full w-full max-w-[44px] items-end justify-center gap-1">
                        <div
                          className={`w-1/2 rounded-t-md transition-opacity ${
                            isHovered ? "bg-teal-700" : "bg-teal-600"
                          }`}
                          style={{ height: `${Math.max(8, reachPct)}%` }}
                        />
                        <div
                          className={`w-1/2 rounded-t-md transition-opacity ${
                            isHovered ? "bg-emerald-600" : "bg-emerald-500"
                          }`}
                          style={{ height: `${Math.max(6, clickPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                {dailyTrend.map((point) => (
                  <div
                    key={point.day}
                    className="flex-1 text-center font-mono text-xs text-slate-500"
                  >
                    {point.day}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Channel Breakdown */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Channel Performance
          </h3>
          <p className="text-xs text-slate-500">
            Simulated reach and conversion rate by platform
          </p>

          {channelBreakdown.length === 0 ? (
            <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
              <p className="text-sm font-medium text-slate-700">
                No channel breakdown data
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Platform reach and conversion metrics will display here when available.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {channelBreakdown.map((ch) => {
                const barWidth = Math.round((ch.reach / maxChannelReach) * 100);
                return (
                  <div key={ch.channel} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-800 truncate">
                        {ch.channel}
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                        {ch.reach.toLocaleString()} · {ch.conversionRate.toFixed(1)}% conv
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500"
                        style={{ width: `${Math.max(6, barWidth)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>{ch.engagementRate.toFixed(1)}% engagement</span>
                      <span>{ch.clicks.toLocaleString()} clicks</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Campaign Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Simulated Campaign Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Sample campaign records for {rawData.periodLabel.toLowerCase()}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(["All", "Active", "Completed", "Paused"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === status
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-6 py-3">Campaign</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Reach</th>
                <th className="px-4 py-3 text-right">Engagement</th>
                <th className="px-4 py-3 text-right">Clicks</th>
                <th className="px-6 py-3 text-right">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCampaigns.map((camp) => (
                <tr key={camp.name} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {camp.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{camp.channel}</td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={
                        camp.status === "Active"
                          ? "font-medium text-emerald-700"
                          : camp.status === "Paused"
                          ? "font-medium text-amber-700"
                          : "text-slate-500"
                      }
                    >
                      {camp.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums">
                    {camp.reach.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums">
                    {camp.engagementRate.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums">
                    {camp.clicks.toLocaleString()}
                  </td>
                  <td className="px-6 py-3 text-right font-mono font-medium text-teal-700 tabular-nums">
                    {camp.conversionRate.toFixed(1)}%
                  </td>
                </tr>
              ))}
              {filteredCampaigns.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-sm text-slate-500"
                  >
                    {showEmptyData
                      ? "No campaign records available while chart data is cleared."
                      : "No simulated campaigns match the selected status filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
