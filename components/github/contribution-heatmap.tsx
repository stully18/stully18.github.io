import type { ContributionDay, Contributions } from "@/lib/github";
import { cn } from "@/lib/utils";
import { formatDate } from "./format";

// Indexed by GitHub's contribution level, NONE to FOURTH_QUARTILE.
const LEVEL_CLASSES = ["bg-[#222731]", "bg-[#0e4429]", "bg-[#00703a]", "bg-[#26a641]", "bg-[#45e06a]"];

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

const describe = ({ date, count }: ContributionDay) =>
  `${count === 0 ? "No" : count.toLocaleString("en-US")} contribution${count === 1 ? "" : "s"} on ${formatDate(date)}`;

/** One label where each month starts, skipping any that would collide or overflow. */
function monthLabels(weeks: ContributionDay[][]) {
  const starts = weeks.flatMap((week, index) => {
    const month = week[0].date.slice(0, 7);
    return index === 0 || weeks[index - 1][0].date.slice(0, 7) !== month
      ? [{ index, label: monthFormat.format(new Date(`${week[0].date}T00:00:00Z`)) }]
      : [];
  });
  return starts.filter(({ index }, i) => {
    const next = starts[i + 1]?.index;
    return index < weeks.length - 2 && (next === undefined || next - index >= 3);
  });
}

export function ContributionHeatmap({ total, weeks }: Contributions) {
  const days = weeks.flat();
  const activeDays = days.filter((day) => day.count > 0).length;
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best), days[0]);
  const summary = [
    `${total.toLocaleString("en-US")} contributions in the last year, on ${activeDays} days.`,
    busiest.count > 0 ? `Busiest day: ${describe(busiest)}.` : "",
  ].join(" ");

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 [--cell:11px] [--gap:3px] md:p-7 lg:[--cell:15px] lg:[--gap:4px]">
      <p className="mb-6 flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-5xl font-semibold tracking-tight text-accent">
          {total.toLocaleString("en-US")}
        </span>
        <span className="text-muted">contributions in the last year</span>
      </p>
      <p className="sr-only">{summary}</p>

      {/* The right-to-left direction makes the scroller start at the most recent week. */}
      <div
        role="region"
        aria-label="Contribution calendar, scrolls sideways"
        tabIndex={0}
        className="overflow-x-auto pb-3 [direction:rtl]"
      >
        <div aria-hidden="true" className="mr-auto w-max [direction:ltr]">
          <div className="mb-1.5 grid h-4 auto-cols-[var(--cell)] grid-flow-col gap-x-[var(--gap)] text-xs text-muted">
            {monthLabels(weeks).map(({ index, label }) => (
              <span key={index} className="row-start-1 whitespace-nowrap" style={{ gridColumnStart: index + 1 }}>
                {label}
              </span>
            ))}
          </div>
          <div className="grid auto-cols-[var(--cell)] grid-flow-col grid-rows-[repeat(7,var(--cell))] gap-[var(--gap)]">
            {weeks.map((week, index) =>
              week.map((day) => (
                <span
                  key={day.date}
                  title={describe(day)}
                  className={cn("rounded-[3px]", LEVEL_CLASSES[day.level])}
                  style={{ gridColumnStart: index + 1, gridRowStart: weekday(day.date) + 1 }}
                />
              )),
            )}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted">
        <span className="mr-1">Less</span>
        {LEVEL_CLASSES.map((level) => (
          <span key={level} className={cn("size-[11px] rounded-[3px]", level)} />
        ))}
        <span className="ml-1">More</span>
      </div>
    </div>
  );
}
