import { useEffect, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { FiSearch, FiX, FiMapPin, FiBriefcase, FiChevronLeft, FiChevronRight, FiLoader, FiAward, FiArrowRight } from "react-icons/fi"
import { RegistryHeader, Avatar } from "./RegistryUi"
import CertificateImage from "../../components/CertificateImage"
import { ID_PATTERN, getRegistry, locationLabel } from "./registryApi"

const FILTER_KEYS = ["q", "qualification", "county", "town"]
const PAGE_SIZE = 12

export default function AlumniDirectoryPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [config, setConfig] = useState({ qualifications: [], counties: [] })
  // Search results are stored with the query they answer, so a new query reads as loading.
  const [results, setResults] = useState({ query: null })
  const [form, setForm] = useState(() => Object.fromEntries(FILTER_KEYS.map(key => [key, params.get(key) || ""])))
  const page = Number(params.get("page")) || 1

  const query = new URLSearchParams()
  FILTER_KEYS.forEach(key => params.get(key) && query.set(key, params.get(key)))
  query.set("page", page)
  query.set("limit", PAGE_SIZE)
  const queryString = query.toString()
  const current = results.query === queryString ? results : null

  useEffect(() => {
    getRegistry("/config").then(body => setConfig(body.data)).catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    getRegistry(`/search?${queryString}`)
      .then(body => !cancelled && setResults({ query: queryString, data: body.data, pagination: body.pagination }))
      .catch(error => !cancelled && setResults({ query: queryString, error: error.message }))
    return () => { cancelled = true }
  }, [queryString])

  const apply = (next, nextPage = 1) => {
    const search = new URLSearchParams()
    FILTER_KEYS.forEach(key => next[key]?.trim() && search.set(key, next[key].trim()))
    if (nextPage > 1) search.set("page", nextPage)
    setParams(search)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const submit = (event) => {
    event.preventDefault()
    // A credential ID typed into the name box goes straight to verification.
    const typed = form.q.trim().toUpperCase()
    if (ID_PATTERN.test(typed)) return navigate(`/verify/${typed}`)
    apply(form)
  }

  const clear = () => {
    const empty = Object.fromEntries(FILTER_KEYS.map(key => [key, ""]))
    setForm(empty)
    apply(empty)
  }

  const set = (key) => (event) => setForm(value => ({ ...value, [key]: event.target.value }))
  const hasFilters = FILTER_KEYS.some(key => params.get(key))
  const pagination = current?.pagination
  const inputClass = "w-full px-4 py-3 border border-border rounded-lg bg-white text-espresso focus:outline-none focus:border-gold"

  return (
    <div className="min-h-screen md:mt-30">
      <RegistryHeader eyebrow="Alumni Directory" title="Our Alumni" crumb="Find Alumni" />

      <section className="py-12 bg-background">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="max-w-3xl mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold text-espresso mb-2">Find an Arobisca graduate</h2>
          </div>

          <form onSubmit={submit} role="search" className="bg-white rounded-lg shadow-sm p-5 md:p-6 grid gap-4 md:grid-cols-[1.4fr_1.2fr_1fr_1fr_auto] items-end">
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Name or job title</span>
              <input value={form.q} onChange={set("q")} placeholder="e.g. Wanjiru, Head Barista" className={inputClass} />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Course</span>
              <select value={form.qualification} onChange={set("qualification")} className={inputClass}>
                <option value="">All courses</option>
                {config.qualifications.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">County</span>
              <select value={form.county} onChange={set("county")} className={inputClass}>
                <option value="">All counties</option>
                {config.counties.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Town</span>
              <input value={form.town} onChange={set("town")} placeholder="e.g. Westlands" className={inputClass} />
            </label>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-gold text-espresso font-medium rounded-lg hover:bg-gold-dark transition-colors">
                <FiSearch /> Search
              </button>
              {hasFilters && (
                <button type="button" onClick={clear} aria-label="Clear filters" className="px-4 py-3 border border-border rounded-lg text-coffee hover:border-gold hover:text-gold transition-colors">
                  <FiX />
                </button>
              )}
            </div>
          </form>

          <div className="flex items-center justify-between gap-4 mt-8 mb-5 text-sm text-muted-foreground" aria-live="polite">
            <span>{pagination ? <><strong className="text-espresso">{pagination.total}</strong> {pagination.total === 1 ? "graduate" : "graduates"}{hasFilters ? " match your search" : " in the directory"}</> : ""}</span>
            {pagination?.pages > 1 && <span>Page {pagination.page} of {pagination.pages}</span>}
          </div>

          {!current && <div className="py-20 flex justify-center"><FiLoader className="animate-spin text-coffee" size={32} /></div>}
          {current?.error && (
            <div className="bg-white rounded-lg shadow-sm p-10 text-center">
              <h3 className="text-lg font-semibold text-espresso mb-1">The directory is unavailable</h3>
              <p className="text-muted-foreground">{current.error}</p>
            </div>
          )}
          {current?.data?.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm p-10 text-center">
              <h3 className="text-lg font-semibold text-espresso mb-1">No graduates match these filters</h3>
              <p className="text-muted-foreground">Try fewer filters or check the spelling. Graduates who keep their location private do not appear in location searches.</p>
            </div>
          )}

          {current?.data?.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {current.data.map((person, index) => (
                <motion.div key={person.profileNumber} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04 }}>
                  <Link to={`/alumni/${person.profileNumber}`} className="group relative overflow-hidden h-full flex flex-col gap-4 bg-white rounded-lg shadow-sm p-5 border border-transparent hover:border-gold/60 hover:shadow-md transition-all min-w-0">
                    {/* Everyone listed holds at least one verified course. */}
                    <span aria-hidden="true" className="pointer-events-none absolute top-[13px] -left-[31px] z-10 w-28 -rotate-45 bg-green py-[3px] text-center text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow">Certified</span>
                    {person.qualifications.find(item => item.preview) && (
                      <div className="-mx-5 -mt-5 mb-1 border-b border-border">
                        <CertificateImage preview={person.qualifications.find(item => item.preview).preview} label={`${person.firstName} ${person.lastName}'s certificate`} />
                      </div>
                    )}
                    <div className="flex items-center gap-4 min-w-0 pl-3">
                      <Avatar />
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-espresso group-hover:text-gold transition-colors truncate">{person.firstName} {person.lastName}</h3>
                        <p className="text-sm text-muted-foreground truncate">{person.employment?.jobTitle || "Arobisca graduate"}</p>
                      </div>
                    </div>
                    {(person.employment?.employer || locationLabel(person.location)) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        {person.employment?.employer && <span className="inline-flex items-center gap-1.5"><FiBriefcase className="text-gold-dark" />{person.employment.employer}</span>}
                        {locationLabel(person.location) && <span className="inline-flex items-center gap-1.5"><FiMapPin className="text-gold-dark" />{locationLabel(person.location)}</span>}
                      </div>
                    )}
                    <ul className="pt-4 border-t border-dashed border-border space-y-1.5">
                      {person.qualifications.slice(0, 3).map(item => (
                        <li key={item.credentialId} className="flex items-start gap-2 text-sm text-espresso"><FiAward className="text-green mt-0.5 shrink-0" />{item.qualification}</li>
                      ))}
                      {person.qualifications.length > 3 && <li className="text-sm text-muted-foreground pl-6">+{person.qualifications.length - 3} more</li>}
                    </ul>
                    <span className="mt-auto" />
                    <span className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-espresso text-white text-sm font-medium group-hover:bg-gold group-hover:text-espresso transition-colors">
                      View Profile <FiArrowRight />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {pagination?.pages > 1 && (
            <nav aria-label="Pages" className="flex items-center justify-center gap-2 mt-10">
              <button type="button" disabled={page <= 1} onClick={() => apply(form, page - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 border border-border rounded-lg bg-white text-coffee hover:border-gold disabled:opacity-40">
                <FiChevronLeft /> Previous
              </button>
              {Array.from({ length: pagination.pages }, (_, index) => index + 1)
                .filter(number => number === 1 || number === pagination.pages || Math.abs(number - page) <= 1)
                .map((number, index, list) => (
                  <span key={number} className="flex items-center gap-2">
                    {index > 0 && number - list[index - 1] > 1 && <span className="text-muted-foreground">…</span>}
                    <button type="button" onClick={() => apply(form, number)} aria-current={number === page ? "page" : undefined}
                      className={`w-10 h-10 rounded-lg border ${number === page ? "bg-gold border-gold text-espresso font-semibold" : "bg-white border-border text-coffee hover:border-gold"}`}>
                      {number}
                    </button>
                  </span>
                ))}
              <button type="button" disabled={page >= pagination.pages} onClick={() => apply(form, page + 1)}
                className="inline-flex items-center gap-1 px-4 py-2 border border-border rounded-lg bg-white text-coffee hover:border-gold disabled:opacity-40">
                Next <FiChevronRight />
              </button>
            </nav>
          )}
        </div>
      </section>
    </div>
  )
}
