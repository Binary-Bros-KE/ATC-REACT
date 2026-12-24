import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { FiArrowLeft, FiMail, FiPhone, FiLoader, FiShield, FiCheckCircle } from "react-icons/fi"
import { RegistryHeader, Avatar, CertificateThumbnail } from "./RegistryUi"
import { formatDate, getRegistry, locationLabel } from "./registryApi"

export default function AlumniProfilePage() {
  const { profileNumber } = useParams()
  // The profile is stored with the number it belongs to, so a new number reads as loading.
  const [result, setResult] = useState({ profileNumber: null })
  const current = result.profileNumber === profileNumber ? result : null

  useEffect(() => {
    let cancelled = false
    getRegistry(`/profiles/${encodeURIComponent(profileNumber)}`)
      .then(body => !cancelled && setResult({ profileNumber, profile: body.data }))
      .catch(error => !cancelled && setResult({ profileNumber, error: error.message }))
    return () => { cancelled = true }
  }, [profileNumber])

  const profile = current?.profile
  const name = profile ? `${profile.firstName} ${profile.lastName}` : "Alumni Profile"

  return (
    <div className="min-h-screen md:mt-30">
      <RegistryHeader eyebrow="Alumni Profile" title={name} crumb={profile ? name : "Profile"} />

      <section className="py-12 bg-background">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <Link to="/alumni" className="inline-flex items-center gap-2 text-sm text-coffee hover:text-gold transition-colors mb-6"><FiArrowLeft /> Back to the directory</Link>

          {!current && <div className="py-20 flex justify-center"><FiLoader className="animate-spin text-coffee" size={32} /></div>}
          {current?.error && (
            <div className="bg-white rounded-lg shadow-sm p-10 text-center">
              <h3 className="text-lg font-semibold text-espresso mb-1">Profile not available</h3>
              <p className="text-muted-foreground">{current.error}</p>
            </div>
          )}

          {profile && (
            <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-6 items-start">
              <aside className="relative overflow-hidden bg-white rounded-lg shadow-sm p-6 space-y-5">
                {/* Profiles are public only while they hold a verified course. */}
                <span aria-hidden="true" className="pointer-events-none absolute top-[18px] -left-[34px] z-10 w-[130px] -rotate-45 bg-green py-1 text-center text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow">Certified</span>
                <div className="pl-4"><Avatar size={96} /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green mb-1">Arobisca Graduate</p>
                  <h2 className="text-2xl font-semibold text-espresso">{name}</h2>
                </div>
                {profile.about && <p className="text-sm text-muted-foreground">{profile.about}</p>}
                <dl className="space-y-4 text-sm">
                  {profile.employment?.employer && <Fact label="Current employer">{profile.employment.employer}</Fact>}
                  {profile.employment?.jobTitle && <Fact label="Job title">{profile.employment.jobTitle}</Fact>}
                  {profile.employment?.startedOn && <Fact label="In this role since">{formatDate(profile.employment.startedOn, "short")}</Fact>}
                  {locationLabel(profile.location) && <Fact label="Location">{locationLabel(profile.location)}{profile.location.country && profile.location.country !== "Kenya" ? `, ${profile.location.country}` : ""}</Fact>}
                  {profile.contact?.email && <Fact label="Email"><a href={`mailto:${profile.contact.email}`} className="inline-flex items-center gap-1.5 text-coffee hover:text-gold break-all"><FiMail className="shrink-0" />{profile.contact.email}</a></Fact>}
                  {profile.contact?.phoneNumber && <Fact label="Phone"><a href={`tel:${profile.contact.phoneNumber.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-coffee hover:text-gold"><FiPhone />{profile.contact.phoneNumber}</a></Fact>}
                  <Fact label="Registry number"><span className="font-mono">{profile.profileNumber}</span></Fact>
                </dl>
                <p className="text-xs text-muted-foreground border-t border-border pt-4">Employment, location and contact details are provided by the graduate. Courses are issued and verified by Arobisca Training Centre.</p>
              </aside>

              <section className="bg-white rounded-lg shadow-sm overflow-hidden min-w-0">
                <h3 className="px-6 py-5 border-b border-border text-lg font-semibold text-espresso">Verified courses ({profile.qualifications.length})</h3>
                {profile.qualifications.map(credential => <Course key={credential.credentialId} credential={credential} holder={name} />)}
              </section>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">{label}</dt>
      <dd className="text-espresso">{children}</dd>
    </div>
  )
}

function Course({ credential, holder }) {
  const exams = credential.exams || []
  const showDates = exams.some(exam => exam.date)
  const showResults = exams.some(exam => exam.result)
  return (
    <article className="px-4 sm:px-6 py-6 border-b border-border last:border-b-0 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_260px] gap-6 items-start min-w-0">
      <div className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="text-lg font-semibold text-espresso">{credential.qualification}</h4>
            <p className="text-xs font-mono text-muted-foreground">Credential ID {credential.credentialId}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-green/10 text-green"><FiCheckCircle /> Verified</span>
        </div>
        {exams.length > 0 && (
          <table className="w-full text-sm">
            <tbody>
              {exams.map((exam, index) => (
                <tr key={index} className="border-t border-border">
                  <td className="py-2 pr-3">{exam.name}</td>
                  {showDates && <td className="py-2 pr-3 text-muted-foreground">{exam.date ? formatDate(exam.date, "short") : ""}</td>}
                  {showResults && <td className="py-2 font-medium">{exam.result || "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {credential.awardedOn && <span>Awarded {formatDate(credential.awardedOn)}</span>}
          <Link to={`/verify/${credential.credentialId}`} className="inline-flex items-center gap-1.5 text-coffee hover:text-gold font-medium"><FiShield /> Verification page</Link>
        </div>
      </div>
      {credential.preview && <CertificateThumbnail credentialId={credential.credentialId} title={`${credential.qualification} · ${holder}`} preview={credential.preview} />}
    </article>
  )
}
