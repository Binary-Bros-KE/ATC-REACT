import { useEffect, useState } from "react"
import QRCode from "qrcode"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { FiSearch, FiCheckCircle, FiClock, FiXCircle, FiAlertCircle, FiLoader, FiUser, FiShield } from "react-icons/fi"
import { RegistryHeader, CertificateThumbnail, Avatar } from "../Alumni/RegistryUi"
import { ID_PATTERN, REGISTRY_URL, formatDate } from "../Alumni/registryApi"

const STATUS = {
  verified: { icon: FiCheckCircle, tone: "text-green", ring: "border-green", title: "Verified certificate", text: "This course was completed at Arobisca Training Centre and the certificate is valid." },
  pending: { icon: FiClock, tone: "text-gold-dark", ring: "border-gold", title: "Awaiting verification", text: "Arobisca has recorded this course but has not verified it yet. Do not rely on it until it shows as verified." },
  revoked: { icon: FiXCircle, tone: "text-destructive", ring: "border-destructive", title: "Certificate revoked", text: "Arobisca has revoked this certificate. It is no longer valid." },
}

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
    const typed = input.trim().toUpperCase()
    if (typed) navigate(`/verify/${typed}`)
  }

  return (
    <div className="min-h-screen md:mt-30">
      <RegistryHeader eyebrow="Credential Verification" title="Verify a Certificate" crumb="Verify a Certificate" />

      <section className="py-12 bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 space-y-8">
          <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-semibold text-espresso mb-2">Is this Arobisca certificate genuine?</h2>
            <p className="text-muted-foreground mb-5">Enter the credential ID printed on the certificate, or scan its QR code.</p>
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

// Band colours for the ID card, by credential status.
const CARD_TONE = {
  verified: { band: "from-espresso to-coffee", accent: "text-gold-dark", chip: "bg-gold/10 border-gold/30", foot: "bg-gold/10 text-coffee" },
  pending: { band: "from-amber-700 to-amber-500", accent: "text-amber-700", chip: "bg-amber-50 border-amber-200", foot: "bg-amber-50 text-amber-800" },
  revoked: { band: "from-red-900 to-red-600", accent: "text-red-700", chip: "bg-red-50 border-red-200", foot: "bg-red-50 text-red-800" },
}

function Result({ data }) {
  const { credential, holder, revokedReason } = data
  const status = STATUS[credential.status] || STATUS.pending
  const Icon = status.icon
  const holderName = `${holder.firstName} ${holder.lastName}`
  const showCertificate = credential.status === "verified" && credential.hasCertificate
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`bg-white rounded-lg shadow-sm overflow-hidden border-t-4 ${status.ring}`}>
      <div className="flex gap-4 items-start p-6 md:p-8 border-b border-border">
        <Icon className={`${status.tone} shrink-0 mt-1`} size={30} />
        <div>
          <h3 className="text-xl font-semibold text-espresso">{status.title}</h3>
          <p className="text-muted-foreground">{status.text}</p>
        </div>
      </div>
      <div className="p-4 md:p-8 space-y-8">
        <IdCard credential={credential} holderName={holderName} revokedReason={revokedReason} />
        <div className={`grid gap-6 ${showCertificate ? "md:grid-cols-[300px_minmax(0,1fr)] items-center" : ""}`}>
          {showCertificate && <CertificateThumbnail credentialId={credential.credentialId} title={`${credential.qualification} · ${holderName}`} />}
          {holder.profileNumber && credential.status === "verified" && (
            <Link to={`/alumni/${holder.profileNumber}`} className="inline-flex items-center gap-2 text-coffee font-medium hover:text-gold transition-colors">
              <FiUser /> View {holder.firstName}'s alumni profile
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// The credential laid out like an ID card, with the certified ribbon when verified.
function IdCard({ credential, holderName, revokedReason }) {
  const tone = CARD_TONE[credential.status] || CARD_TONE.pending
  const verified = credential.status === "verified"
  const exams = credential.exams || []
  const [qr, setQr] = useState({ url: null, image: "" })
  useEffect(() => {
    if (!verified || !credential.verifyUrl) return
    QRCode.toDataURL(credential.verifyUrl, { margin: 1, width: 280, color: { dark: "#2a1a10" } })
      .then(image => setQr({ url: credential.verifyUrl, image }))
      .catch(() => {})
  }, [verified, credential.verifyUrl])
  const qrImage = qr.url === credential.verifyUrl ? qr.image : ""

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-white shadow-[0_18px_40px_-28px_rgba(42,26,16,0.55)]">
      {verified && (
        <span aria-hidden="true" className="pointer-events-none absolute top-[18px] -left-[34px] z-10 w-[130px] -rotate-45 bg-green py-1 text-center text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow">Certified</span>
      )}
      <div className={`flex flex-wrap items-center gap-3 bg-gradient-to-r ${tone.band} pl-14 pr-5 py-4 text-white`}>
        <img src="/primary-logo.png" alt="" className="w-11 h-11 rounded-lg bg-white p-1 object-contain shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold leading-tight">Arobisca Training Centre</p>
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/80">Alumni credential</p>
        </div>
        <span className="sm:ml-auto rounded-full border border-white/40 bg-white/10 px-3 py-1 font-mono text-xs tracking-wider">{credential.credentialId}</span>
      </div>

      <div className="grid gap-6 p-5 md:p-7 sm:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto] items-start">
        <div className="rounded-xl border-[3px] border-gold/40 overflow-hidden w-fit"><Avatar size={96} /></div>
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Awarded to</p>
          <h3 className="text-2xl md:text-3xl font-semibold text-espresso leading-tight">{holderName}</h3>
          <p className={`mt-1 mb-4 font-semibold ${tone.accent}`}>{credential.qualification}</p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-dashed border-border pt-4 text-sm">
            {credential.awardedOn && <CardFact label="Date awarded">{formatDate(credential.awardedOn)}</CardFact>}
            <CardFact label="Status"><span className={`font-semibold ${tone.accent}`}>{STATUS[credential.status]?.title || credential.status}</span></CardFact>
            <CardFact label="Credential ID"><span className="font-mono tracking-wide">{credential.credentialId}</span></CardFact>
            {verified && credential.verifiedAt && <CardFact label="Verified on">{formatDate(credential.verifiedAt)}</CardFact>}
            {revokedReason && <div className="col-span-2"><CardFact label="Reason for revocation">{revokedReason}</CardFact></div>}
          </dl>
          {exams.length > 0 && (
            <ul aria-label="Examinations" className="mt-4 flex flex-wrap gap-2">
              {exams.map((exam, index) => (
                <li key={index} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${tone.chip}`}>
                  <strong className="font-semibold text-espresso">{exam.name}</strong>
                  {exam.date && <span className="text-muted-foreground">{formatDate(exam.date, "short")}</span>}
                  {exam.result && <em className={`not-italic font-bold ${tone.accent}`}>{exam.result}</em>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {qrImage && (
          <div className="text-center w-fit">
            <img src={qrImage} alt={`QR code linking to the verification page for ${credential.credentialId}`} className="w-32 h-32 rounded-xl border border-border bg-white p-1.5" />
            <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.15em] text-muted-foreground">Scan to verify</p>
          </div>
        )}
      </div>

      <div className={`flex items-center gap-2 border-t border-border px-5 md:px-7 py-3 text-sm font-semibold ${tone.foot}`}>
        <FiShield className="shrink-0" />
        {verified ? `Verified by Arobisca Training Centre${credential.verifiedAt ? ` on ${formatDate(credential.verifiedAt)}` : ""}` : STATUS[credential.status]?.title}
      </div>
    </div>
  )
}

function CardFact({ label, children }) {
  return (
    <div>
      <dt className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-0.5">{label}</dt>
      <dd className="text-espresso font-medium">{children}</dd>
    </div>
  )
}
