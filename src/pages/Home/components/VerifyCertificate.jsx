import { useState } from "react"
import { motion } from "framer-motion"
import { FiShield, FiSearch, FiUsers, FiCheckCircle } from "react-icons/fi"
import { Link, useNavigate } from "react-router-dom"
import { verifyPath } from "../../Alumni/registryApi"

// Home page call to action: check an Arobisca certificate by its credential ID.
export default function VerifyCertificateSection() {
  const navigate = useNavigate()
  const [credentialId, setCredentialId] = useState("")

  const submit = (event) => {
    event.preventDefault()
    const id = credentialId.trim().toUpperCase()
    navigate(id ? verifyPath(id) : "/verify")
  }

  return (
    <section className="py-16 bg-espresso relative overflow-hidden">
      <div className="hidden md:block absolute -left-10 -top-10 w-64 h-64 border-l-2 border-t-2 border-gold/30" aria-hidden="true" />
      <div className="hidden md:block absolute -right-10 -bottom-10 w-64 h-64 border-r-2 border-b-2 border-gold/30" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-6 relative grid lg:grid-cols-2 gap-10 items-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 text-gold uppercase tracking-[0.3em] text-sm font-medium">
            <FiShield /> Credential Verification
          </span>
          <h2 className="text-3xl lg:text-5xl font-medium text-white mt-4 leading-tight">
            Verify an Arobisca <span className="italic text-gold">Certificate</span>
          </h2>
          <p className="text-white/75 mt-5 text-lg leading-relaxed max-w-xl">
            Hiring one of our graduates? Confirm their certificate in seconds. Enter the admission number printed on it, or scan its QR code.
          </p>
          <ul className="mt-6 space-y-2 text-white/80">
            {["Results come straight from Arobisca's records", "Shows the graduate, course and award date", "Free, instant, no account needed"].map(item => (
              <li key={item} className="flex items-center gap-3"><FiCheckCircle className="text-gold shrink-0" />{item}</li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.15 }}
          className="bg-white rounded-lg p-6 md:p-8">
          <h3 className="text-xl font-semibold text-espresso mb-1">Check a certificate</h3>
          <p className="text-muted-foreground text-sm mb-5">The admission number is in the bottom-right corner, e.g. <span className="font-mono text-espresso">ATCAPR0126</span>.</p>
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
            <input value={credentialId} onChange={event => setCredentialId(event.target.value)} placeholder="Enter admission number" aria-label="Admission number"
              className="flex-1 min-w-0 px-4 py-3 border border-border rounded-sm uppercase tracking-wider focus:outline-none focus:border-gold" />
            <button type="submit" className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-espresso px-6 py-3 rounded-sm font-medium uppercase tracking-wider transition-colors">
              <FiSearch /> Verify
            </button>
          </form>
          <Link to="/alumni" className="inline-flex items-center gap-2 mt-5 text-coffee font-medium hover:text-gold transition-colors">
            <FiUsers /> Or browse the alumni directory
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
