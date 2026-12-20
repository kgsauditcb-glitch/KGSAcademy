
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { CourseSession } from '@/types/database';
import { IMSTrainingCard, ISO42001TrainingCard } from '@/components/IMSTraining';


type Session = CourseSession & {
  courses: { title: string; slug: string } | null;
};

type Props = {
  sessions: Session[];
};

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatMonth(date: Date) {
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}


function SessionCard({ session }: { session: Session }) {
  return (
    <div className="rounded-xl border border-(--border) bg-(--bg-card) p-4 transition-all duration-200 hover:border-(--accent) hover:shadow-md">

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-(--accent)">
          {formatDate(session.start_date)}
        </span>

        <span className="rounded-full bg-(--bg-subtle) px-2.5 py-1 text-xs font-semibold capitalize text-(--text-secondary)">
          {session.status}
        </span>
      </div>

      <div className="mt-3">
        {session.courses?.slug ? (
          <Link
            href={`/courses/${session.courses.slug}`}
            className="font-bold transition-colors hover:text-(--accent)"
          >
            {session.courses.title}
          </Link>
        ) : (
          <p className="font-bold">Course session</p>
        )}
      </div>

      <div className="mt-4 space-y-3 text-sm text-(--text-secondary)">

        {/* Location */}
        <p className="flex items-center gap-2.5">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
            aria-hidden="true"
          >
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>

          <span>{session.location ?? 'Location to be announced'}</span>
        </p>

        {/* Time */}
        {session.start_time && (
          <p className="flex items-center gap-2.5">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>

            <span>{session.start_time.slice(0, 5)}</span>
          </p>
        )}

        {/* Seats */}
        {session.capacity != null && (
          <p className="flex items-center gap-2.5">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
              aria-hidden="true"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="10" cy="7" r="4" />
              <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>

            <span>
              {session.seats_filled}/{session.capacity} seats filled
            </span>
          </p>
        )}

      </div>
    </div>
  );
}


export function SessionViews({ sessions }: Props) {
  const [view, setView] = useState<'grid' | 'calendar'>('grid');
  const [month, setMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));

  const sessionsByDate = useMemo(() => {
    const grouped: Record<string, Session[]> = {};

    sessions.forEach((session) => {
      if (!grouped[session.start_date]) {
        grouped[session.start_date] = [];
      }

      grouped[session.start_date].push(session);
    });

    return grouped;
  }, [sessions]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      month.getFullYear(),
      month.getMonth(),
      1
    );

    const totalDays = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0
    ).getDate();

    // Monday-first calendar
    const offset = (firstDay.getDay() + 6) % 7;

    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: totalDays }, (_, i) => i + 1),
    ];
  }, [month]);

  const selectedSessions = sessionsByDate[selectedDate] ?? [];

  function changeMonth(direction: number) {
    setMonth(
      new Date(month.getFullYear(), month.getMonth() + direction, 1)
    );
  }

  function selectToday() {
    const today = new Date();
    setMonth(today);
    setSelectedDate(dateKey(today));
  }

return (
  <div className="mt-8 space-y-8">
    {/* Featured Upcoming Training */}
    <section>
 

      <IMSTrainingCard />


<div className="mt-6">
  <ISO42001TrainingCard/>
</div>
    </section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-(--text-secondary)">
          {sessions.length} upcoming session{sessions.length !== 1 ? 's' : ''}
        </p>

        <div className="flex rounded-xl border border-(--border) bg-(--bg-card) p-1">
          <button
            onClick={() => setView('grid')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
              view === 'grid'
                ? 'bg-(--accent) text-white'
                : 'text-(--text-secondary) hover:bg-(--bg-subtle)'
            }`}
          >
            <span>▦</span>
            Grid View
          </button>

          <button
            onClick={() => setView('calendar')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
              view === 'calendar'
                ? 'bg-(--accent) text-white'
                : 'text-(--text-secondary) hover:bg-(--bg-subtle)'
            }`}
          >
            <span>▦</span>
            Calendar View
          </button>
        </div>
      </div>

      {/* Grid View */}
      {view === 'grid' && (
        sessions.length === 0 ? (
          <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-12 text-center">
            <p className="font-bold text-(--text-secondary)">
              No upcoming sessions
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )
      )}

      {/* Calendar View */}
      {view === 'calendar' && (
        <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-3 sm:p-6">

          {/* Month navigation */}
          <div className="mb-5 flex items-center justify-between gap-2">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="rounded-lg border border-(--border) px-3 py-2 hover:bg-(--bg-subtle)"
            >
              ←
            </button>

            <h2 className="text-lg font-black sm:text-2xl">
              {formatMonth(month)}
            </h2>

            <div className="flex gap-2">
              <button
                onClick={selectToday}
                className="rounded-lg border border-(--border) px-3 py-2 text-xs font-bold hover:bg-(--bg-subtle) sm:text-sm"
              >
                Today
              </button>

              <button
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="rounded-lg border border-(--border) px-3 py-2 hover:bg-(--bg-subtle)"
              >
                →
              </button>
            </div>
          </div>

          {/* Calendar weekday headings */}
          <div className="grid grid-cols-7 border-b border-(--border)">
            {weekdays.map((day) => (
              <div
                key={day}
                className="py-3 text-center text-xs font-bold text-(--text-secondary) sm:text-sm"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar dates */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-16 border-b border-r border-(--border) sm:min-h-24"
                  />
                );
              }

              const currentDate = new Date(
                month.getFullYear(),
                month.getMonth(),
                day
              );

              const key = dateKey(currentDate);
              const daySessions = sessionsByDate[key] ?? [];
              const isSelected = selectedDate === key;
              const isToday = key === dateKey(new Date());

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  className={`min-h-16 overflow-hidden border-b border-r border-(--border) p-1 text-left transition sm:min-h-24 sm:p-2 ${
                    isSelected
                      ? 'bg-(--accent)/10'
                      : 'hover:bg-(--bg-subtle)'
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold sm:text-sm ${
                      isToday
                        ? 'bg-(--accent) text-white'
                        : isSelected
                          ? 'text-(--accent)'
                          : ''
                    }`}
                  >
                    {day}
                  </span>

                  {daySessions.length > 0 && (
                    <div className="mt-1 space-y-1">
                      <div className="flex items-center gap-1">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-(--accent)" />
                        <span className="hidden truncate text-xs font-bold sm:block">
                          {daySessions.length} session
                          {daySessions.length > 1 ? 's' : ''}
                        </span>
                        <span className="text-[10px] font-bold sm:hidden">
                          {daySessions.length}
                        </span>
                      </div>

                      {daySessions.slice(0, 1).map((session) => (
                        <p
                          key={session.id}
                          className="hidden truncate text-[10px] text-(--text-secondary) md:block"
                        >
                          {session.courses?.title ?? 'Course session'}
                        </p>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected date sessions */}
          <div className="mt-6">
            <h3 className="mb-3 text-base font-black sm:text-lg">
              Sessions on {formatDate(selectedDate)}
            </h3>

            {selectedSessions.length === 0 ? (
              <div className="rounded-xl bg-(--bg-subtle) p-5 text-center text-sm text-(--text-secondary)">
                No sessions scheduled for this date.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedSessions.map((session) => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
