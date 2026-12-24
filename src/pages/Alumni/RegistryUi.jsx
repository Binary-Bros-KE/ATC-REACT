import { useCallback, useEffect, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { FiChevronRight, FiSearch, FiShield, FiUser, FiEye } from "react-icons/fi"
import CertificateImage, { CertificateLightbox } from "../../components/CertificateImage"
import { ALUMNI_LOGIN_URL } from "./registryApi"

// Banner and section tabs shared by the alumni directory, profiles and verification.
export function RegistryHeader({ eyebrow, title, crumb }) {
  useEffect(() => { document.title = `${crumb} | Arobisca Training Centre` }, [crumb])
  const tab = ({ isActive }) => `inline-flex items-center gap-2 shrink-0 whitespace-nowrap px-3 md:px-6 py-2.5 md:py-4 text-[11px] md:text-sm font-medium uppercase tracking-wider border-b-2 transition-colors ${isActive ? "border-gold text-espresso" : "border-transparent text-coffee/70 hover:text-gold"}`
  return (
    <>
      <section className="relative pt-24 pb-6 md:py-0 md:h-[42vh] md:min-h-[280px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/about/coffee-beans-scattered-artistic.jpg')" }} />
        <div className="absolute inset-0 bg-black/60" />
        <div className="hidden md:block absolute left-0 w-48 h-48 md:w-64 md:h-64 border-l-2 border-t-2 border-gold/80 m-6 md:m-8" />
        <div className="hidden md:block absolute bottom-0 right-0 w-48 h-48 md:w-64 md:h-64 border-r-2 border-b-2 border-gold/80 m-6 md:m-8" />
        <div className="relative z-10 text-center px-4">
          <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-block text-gold font-medium tracking-[0.2em] md:tracking-[0.3em] uppercase text-[10px] md:text-sm mb-1 md:mb-4">
            {eyebrow}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-2xl md:text-6xl text-white mb-2 md:mb-6">
            {title}
          </motion.h1>
          <motion.nav initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center justify-center gap-2 text-xs md:text-base">
            <Link to="/" className="text-white hover:text-gold transition-colors">Home</Link>
            <FiChevronRight className="w-4 h-4 text-white" />
            <Link to="/alumni" className="text-white hover:text-gold transition-colors">Alumni</Link>
            <FiChevronRight className="w-4 h-4 text-white" />
            <span className="text-gold">{crumb}</span>
          </motion.nav>
        </div>
      </section>
      <nav aria-label="Alumni registry" className="bg-white border-b border-border">
        <div className="max-w-6xl mx-auto px-2 md:px-6 flex overflow-x-auto">
          <NavLink to="/alumni" end className={tab}><FiSearch /> Find Alumni</NavLink>
          <NavLink to="/verify" className={tab}><FiShield /> Verify a Certificate</NavLink>
          <a href={ALUMNI_LOGIN_URL} target="_blank" rel="noreferrer" className={tab({ isActive: false })}><FiUser /> Alumni Login</a>
        </div>
      </nav>
    </>
  )
}

// Generic profile-picture silhouette used for every alumnus.
export function Avatar({ size = 56 }) {
  return (
    <span aria-hidden="true" className="shrink-0 grid place-items-end overflow-hidden rounded-full bg-secondary border border-border text-coffee/30" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width="100%" height="100%">
        <circle cx="32" cy="24" r="12" fill="currentColor" />
        <path d="M8 64c0-14 10.7-24 24-24s24 10 24 24z" fill="currentColor" />
      </svg>
    </span>
  )
}

// A verified credential's certificate, drawn from its preview data. The public can view it
// full screen but never receives the PDF: only its holder can download it (alumni portal).
export function CertificateThumbnail({ credentialId, title, preview }) {
  const [viewing, setViewing] = useState(false)
  const close = useCallback(() => setViewing(false), [])
  if (!preview) return null
  return (
    <div className="w-full min-w-0">
      <CertificateImage preview={preview} onClick={() => setViewing(true)} label={`View certificate ${credentialId}`} />
      <button type="button" onClick={() => setViewing(true)}
        className="mt-3 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 border-2 border-coffee text-coffee text-sm font-medium rounded-lg hover:bg-coffee hover:text-white transition-colors">
        <FiEye /> View certificate
      </button>
      {viewing && <CertificateLightbox preview={preview} title={title} onClose={close} />}
    </div>
  )
}
