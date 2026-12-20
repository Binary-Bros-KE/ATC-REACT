import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { FiChevronRight, FiSearch, FiCheckCircle, FiClock, FiXCircle, FiAlertCircle, FiEye, FiLoader, FiExternalLink } from "react-icons/fi"
import PdfViewer, { PdfPreview } from "../../components/PdfViewer"

const API_URL = import.meta.env.VITE_API_URL
const REGISTRY_URL = `${API_URL}/registry`
// Alumni profiles live on the Arobisca SMS public registry.
const SMS_URL = "https://arobiscatrainingsms.com"
const ID_PATTERN = /^ARB-\d{4}-[A-Z0-9]{6}$/

const STATUS = {
  verified: { icon: FiCheckCircle, tone: "text-green", ring: "border-green", title: "Verified certificate", text: "This qualification was awarded by Arobisca Training Center and is valid." },
  pending: { icon: FiClock, tone: "text-gold-dark", ring: "border-gold", title: "Awaiting verification", text: "Arobisca has recorded this qualification but has not verified it yet. Do not rely on it until it shows as verified." },
  revoked: { icon: FiXCircle, tone: "text-destructive", ring: "border-destructive", title: "Certificate revoked", text: "Arobisca has revoked this certificate. It is no longer valid." },
}

const formatDate = (value) => value
  ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  : "—"

export default function VerifyCertificatePage() {
  const { credentialId } = useParams()
  const navigate = useNavigate()
  const [input, setInput] = useState(credentialId || "")
  // Lookup results are stored with the ID they belong to; the page state is derived
  // from the URL, so nothing is reset inside the effect.
  const [result, setResult] = useState({ id: null })
  const id = (credentialId || "").trim().toUpperCase()
  const validId = ID_PATTERN.test(id)
  const state = !id ? { status: "idle" }
    : !validId ? { status: "error", message: "That doesn't look like an Arobisca credential ID. It should look like ARB-2026-7K3F9Q." }
      : result.id === id ? result : { status: "loading" }

  useEffect(() => {
    if (!validId) return undefined
    let cancelled = false
    fetch(`${REGISTRY_URL}/verify/${encodeURIComponent(id)}`)
      .then(async (response) => {
        const body = await response.json().catch(() => ({}))
        if (cancelled) return
        if (!response.ok || !body.success) setResult({ id, status: "error", message: body.message || "No Arobisca certificate matches this ID. Check the ID and try again." })
        else setResult({ id, status: "found", data: body.data })
      })
      .catch(() => !cancelled && setResult({ id, status: "error", message: "We couldn't reach the verification service. Please try again in a moment." }))
    return () => { cancelled = true }
  }, [id, validId])

  const submit = (event) => {
    event.preventDefault()
    const id = input.trim().toUpperCase()
    if (id) navigate(`/verify/${id}`)
  }

  return (
    <div className="min-h-screen md:mt-30">
      <section className="relative h-[45vh] min-h-[300px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/about/coffee-beans-scattered-artistic.jpg')" }} />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute left-0 w-64 h-64 border-l-2 border-t-2 border-gold/80 m-8" />
        <div className="absolute bottom-0 right-0 w-64 h-64 border-r-2 border-b-2 border-gold/80 m-8" />
        <div className="relative z-10 text-center px-4">
          <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-block text-gold font-medium tracking-[0.3em] uppercase text-sm mb-4">
            Credential Verification
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-4xl md:text-6xl text-white mb-6">
            Verify a Certificate
          </motion.h1>
          <motion.nav initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center justify-center gap-2">
            <Link to="/" className="text-white hover:text-gold transition-colors">Home</Link>
            <FiChevronRight className="w-4 h-4 text-white" />
            <span className="text-gold">Verify a Certificate</span>
          </motion.nav>
        </div>
      </section>

      <section className="py-14 bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 space-y-8">
          <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-semibold text-espresso mb-2">Is this Arobisca certificate genuine?</h2>
            <p className="text-muted-foreground mb-5">Enter the credential ID printed on the certificate, or scan its QR code. The result comes straight from Arobisca Training Center's records.</p>
            <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
              <input value={input} onChange={event => setInput(event.target.value)} placeholder="e.g. ARB-2026-7K3F9Q" aria-label="Credential ID"
                className="flex-1 min-w-0 px-4 py-3 border border-border rounded-lg uppercase tracking-wider focus:outline-none focus:border-gold" />
              <button type="submit" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gold text-espresso font-medium rounded-lg hover:bg-gold-dark transition-colors">
                <FiSearch /> Verify
              </button>
            </form>
          </div>

          {state.status === "loading" && (
            <div className="bg-white rounded-lg shadow-sm p-12 flex justify-center"><FiLoader className="animate-spin text-coffee" size={32} /></div>
          )}
          {state.status === "error" && (
            <div className="bg-white rounded-lg shadow-sm p-6 md:p-8 flex gap-4 items-start border-l-4 border-destructive">
              <FiAlertCircle className="text-destructive shrink-0 mt-1" size={24} />
              <div>
                <h3 className="text-lg font-semibold text-espresso mb-1">Certificate not found</h3>
                <p className="text-muted-foreground">{state.message}</p>
              </div>
            </div>
          )}
          {state.status === "found" && <Result data={state.data} />}

          <div className="grid md:grid-cols-3 gap-4">
            {[
              ["1. Find the ID", "Every Arobisca certificate carries a unique credential ID such as ARB-2026-7K3F9Q, and a QR code."],
              ["2. Check it here", "Enter the ID or scan the QR code. Results come directly from Arobisca's records."],
              ["3. Compare details", "Confirm the name and course match the certificate you were given."],
            ].map(([title, text]) => (
              <div key={title} className="bg-white rounded-lg shadow-sm p-5">
                <h4 className="font-semibold text-espresso mb-1">{title}</h4>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function Result({ data }) {
  const { credential, holder, revokedReason } = data
  const status = STATUS[credential.status] || STATUS.pending
  const Icon = status.icon
  const holderName = `${holder.firstName} ${holder.lastName}`
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`bg-white rounded-lg shadow-sm overflow-hidden border-t-4 ${status.ring}`}>
      <div className="flex gap-4 items-start p-6 md:p-8 border-b border-border">
        <Icon className={`${status.tone} shrink-0 mt-1`} size={30} />
        <div>
          <h3 className="text-xl font-semibold text-espresso">{status.title}</h3>
          <p className="text-muted-foreground">{status.text}</p>
        </div>
      </div>
      <dl className="p-6 md:p-8 grid sm:grid-cols-2 gap-x-8 gap-y-5">
        <Detail label="Awarded to"><span className="text-lg font-semibold text-espresso">{holderName}</span></Detail>
        <Detail label="Course">{credential.qualification}</Detail>
        {credential.awardedOn && <Detail label="Date awarded">{formatDate(credential.awardedOn)}</Detail>}
        {credential.status === "verified" && credential.verifiedAt && <Detail label="Verified by Arobisca on">{formatDate(credential.verifiedAt)}</Detail>}
        <Detail label="Credential ID"><span className="font-mono tracking-wider">{credential.credentialId}</span></Detail>
        {revokedReason && <Detail label="Reason for revocation">{revokedReason}</Detail>}
        {credential.exams?.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Examinations</dt>
            <dd>
              <table className="w-full text-sm">
                <tbody>
                  {credential.exams.map((exam, index) => (
                    <tr key={index} className="border-t border-border">
                      <td className="py-2 pr-3">{exam.name}</td>
                      {/* Older records carry exam names only; hide the empty columns. */}
                      {credential.exams.some(item => item.date) && <td className="py-2 pr-3 text-muted-foreground">{exam.date ? formatDate(exam.date) : ""}</td>}
                      {credential.exams.some(item => item.result) && <td className="py-2 font-medium">{exam.result || "—"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </dd>
          </div>
        )}
      </dl>
      {(credential.status === "verified" && credential.hasCertificate) || holder.profileNumber ? (
        <div className="px-6 md:px-8 pb-8 space-y-4">
          {credential.status === "verified" && credential.hasCertificate && <Certificate credentialId={credential.credentialId} title={`${credential.qualification} · ${holderName}`} />}
          {holder.profileNumber && credential.status === "verified" && (
            <a href={`${SMS_URL}/alumni/${holder.profileNumber}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-coffee font-medium hover:text-gold transition-colors">
              <FiExternalLink /> View alumni profile
            </a>
          )}
        </div>
      ) : null}
    </motion.div>
  )
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</dt>
      <dd className="text-espresso">{children}</dd>
    </div>
  )
}

// Thumbnail plus an in-page viewer; no download on the public site.
function Certificate({ credentialId, title }) {
  const [url, setUrl] = useState(null)
  const [failed, setFailed] = useState(false)
  const [viewing, setViewing] = useState(false)

  useEffect(() => {
    let objectUrl
    let cancelled = false
    fetch(`${REGISTRY_URL}/verify/${encodeURIComponent(credentialId)}/certificate`)
      .then(response => { if (!response.ok) throw new Error("unavailable"); return response.blob() })
      .then(blob => { objectUrl = URL.createObjectURL(blob); if (!cancelled) setUrl(objectUrl) })
      .catch(() => !cancelled && setFailed(true))
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [credentialId])

  if (failed) return null
  return (
    <div className="max-w-md">
      <PdfPreview source={url} onClick={url ? () => setViewing(true) : undefined} label={`View certificate ${credentialId}`} />
      <button type="button" disabled={!url} onClick={() => setViewing(true)}
        className="mt-3 w-full inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-coffee text-coffee font-medium rounded-lg hover:bg-coffee hover:text-white transition-colors disabled:opacity-50">
        <FiEye /> View certificate
      </button>
      {viewing && url && <PdfViewer source={url} title={title} fileName={`${credentialId}.pdf`} allowDownload={false} onClose={() => setViewing(false)} />}
    </div>
  )
}
