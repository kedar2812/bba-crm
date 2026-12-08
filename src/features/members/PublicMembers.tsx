import '@fontsource-variable/anek-gujarati/wdth.css'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Logo } from '@/components/Brand'
import { api } from '@/lib/api'
import { appHref, siteHref } from '@/lib/config'
import { FAMILY, GOLD, GOLD_INK, HEAD, LEDGER, SIGN } from '../landing/style'

/*
 * Registered members on the public website: bbanetworking.com/members, and a preview on
 * the home page. Read live from the dashboard's API (public/members), so a member appears
 * once an admin approves them. Name, business, category and profile photo only.
 */

export interface PublicMember {
  name: string
  business: string
  category: string
  photo: string | null
}

export function usePublicMembers() {
  return useQuery({ queryKey: ['public-members'], queryFn: () => api.get<PublicMember[]>('public/members'), staleTime: 5 * 60_000 })
}

function initials(name: string) {
  const parts = name.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

function Avatar({ m }: { m: PublicMember }) {
  const [broken, setBroken] = useState(false)
  if (m.photo && !broken)
    return <img src={m.photo} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-black/10" style={{ background: LEDGER }} />
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[17px] font-bold" style={{ background: GOLD }} aria-hidden>
      {initials(m.name)}
    </span>
  )
}

/** Ruled rows, like entries in a register: name, then business and category. */
export function MemberRows({ members, animate = true }: { members: PublicMember[]; animate?: boolean }) {
  return (
    <ul className="grid border-t-2 border-black md:grid-cols-2 md:gap-x-12">
      {members.map((m, i) => (
        <motion.li
          key={`${m.name}-${i}`}
          className="flex items-center gap-4 border-b border-black/15 py-4"
          initial={animate ? { opacity: 0, y: 8 } : false}
          whileInView={animate ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.35, delay: (i % 6) * 0.03 }}
        >
          <Avatar m={m} />
          <div className="min-w-0 flex-1">
            <p className="text-[19px] font-bold leading-tight">{m.name}</p>
            {(m.business || m.category) && (
              <p className="mt-0.5 text-[16px] leading-snug text-black/65">
                {m.business}
                {m.business && m.category && <span className="mx-1.5 text-black/30">·</span>}
                {m.category && <span style={{ color: GOLD_INK }} className="font-semibold">{m.category}</span>}
              </p>
            )}
          </div>
        </motion.li>
      ))}
    </ul>
  )
}

function Nav() {
  return (
    <nav className="flex items-center justify-between pb-10 pt-5 md:pb-14">
      <a href={siteHref('/')} className="flex items-center gap-3" aria-label="BBA home">
        <Logo size={52} />
        <span className="flex flex-col">
          <span className="text-[26px] leading-none" style={SIGN}>
            BBA
          </span>
          <span className="mt-0.5 text-[14px] font-medium text-black/75 sm:text-[15px]">Burhani Business Association</span>
        </span>
      </a>
      <a href={appHref('/login')} className="-mr-2 rounded-[6px] px-2 py-2 text-[16px] font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-[3px]">
        Log in
      </a>
    </nav>
  )
}

export default function PublicMembersPage() {
  const q = usePublicMembers()
  const all = q.data ?? []
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const m of all) if (m.category) counts.set(m.category, (counts.get(m.category) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [all])

  const shown = useMemo(() => {
    const s = search.trim().toLowerCase()
    return all.filter((m) => (!category || m.category === category) && (!s || `${m.name} ${m.business} ${m.category}`.toLowerCase().includes(s)))
  }, [all, search, category])

  return (
    <div className="min-h-[100dvh] bg-white text-black [&_:focus-visible]:outline-black" style={{ fontFamily: FAMILY }}>
      <header style={{ background: GOLD }} className="pt-safe">
        <div className="mx-auto max-w-[1240px] px-5 pb-12 sm:px-8 md:pb-16">
          <Nav />
          <motion.h1
            className="text-[72px] uppercase leading-[0.84] md:text-[128px]"
            style={SIGN}
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            Our members
          </motion.h1>
          <motion.p className="mt-5 max-w-[46ch] text-[19px] leading-[1.5] text-black/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}>
            {all.length > 0
              ? `${all.length} business owner${all.length === 1 ? '' : 's'} across ${categories.length} trade${categories.length === 1 ? '' : 's'}. When you need something done, start here.`
              : 'The business owners who make up BBA.'}
          </motion.p>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 md:py-16">
        {q.isLoading ? (
          <p className="text-[18px] text-black/60">Loading members…</p>
        ) : q.isError ? (
          <p className="text-[18px] text-black/70">The member list could not be loaded right now. Please try again in a moment.</p>
        ) : all.length === 0 ? (
          <p className="text-[18px] text-black/70">No members are listed yet.</p>
        ) : (
          <>
            <div className="relative max-w-[520px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/45" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, business or trade"
                aria-label="Search members"
                className="h-14 w-full rounded-[6px] border-2 border-black bg-white pl-12 pr-12 text-[17px] outline-none placeholder:text-black/45 focus:shadow-[0_0_0_3px_#E0A82E]"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[6px] hover:bg-black/5">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {categories.length > 1 && (
              <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by trade">
                {[['', all.length] as [string, number], ...categories].map(([name, n]) => {
                  const on = category === name
                  return (
                    <button
                      key={name || 'all'}
                      type="button"
                      onClick={() => setCategory(name)}
                      aria-pressed={on}
                      className={`h-10 rounded-full border px-4 text-[15px] font-semibold transition-colors ${on ? 'border-black bg-black text-white' : 'border-black/20 hover:border-black'}`}
                    >
                      {name || 'All'}
                      <span className={`ml-1.5 font-normal ${on ? 'text-white/70' : 'text-black/45'}`}>{n}</span>
                    </button>
                  )
                })}
              </div>
            )}

            <div className="mt-10">
              {shown.length > 0 ? (
                <MemberRows members={shown} animate={false} />
              ) : (
                <p className="border-t-2 border-black pt-6 text-[18px] text-black/65">No members match “{search.trim() || category}”.</p>
              )}
            </div>
          </>
        )}
      </main>

      <section style={{ background: LEDGER }}>
        <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center md:justify-between md:py-20">
          <p className="max-w-[22ch] text-[30px] leading-[1.1] md:text-[40px]" style={HEAD}>
            Want your business on this list?
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={appHref('/join')} className="inline-flex h-14 items-center justify-center rounded-[6px] bg-black px-7 text-[17px] font-semibold text-white transition-colors hover:bg-[#2b2b2b]">
              I want to join BBA
            </a>
            <a href={siteHref('/')} className="inline-flex h-14 items-center justify-center rounded-[6px] border-2 border-black px-7 text-[17px] font-semibold transition-colors hover:bg-black hover:text-[#E0A82E]">
              Back to home
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
