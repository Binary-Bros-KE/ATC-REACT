import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { FiX } from "react-icons/fi"
import QRCode from "qrcode"

// Draws a certificate from its preview data (design image + filled-in lines) as plain HTML,
// so the public can see it without being handed the PDF file (only its holder gets that).
// Sizes are percentages of the certificate's width, rendered with container units (cqw).
const API_URL = import.meta.env.VITE_API_URL
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Montserrat:wght@700&display=swap"
const FONT_CSS = {
  "montserrat-bold": { fontFamily: "Montserrat, 'Helvetica Neue', Arial, sans-serif", fontWeight: 700 },
  script: { fontFamily: "'Great Vibes', cursive" },
  times: { fontFamily: "'Times New Roman', Times, serif" },
  "times-bold": { fontFamily: "'Times New Roman', Times, serif", fontWeight: 700 },
  "times-italic": { fontFamily: "'Times New Roman', Times, serif", fontStyle: "italic" },
  helvetica: { fontFamily: "Helvetica, Arial, sans-serif" },
  "helvetica-bold": { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 700 },
  courier: { fontFamily: "'Courier New', Courier, monospace" },
}
const SHIFT = { left: "0", center: "-50%", right: "-100%" }

const loadFonts = () => {
  if (typeof document === "undefined" || document.querySelector(`link[href="${FONTS_URL}"]`)) return
  document.head.appendChild(Object.assign(document.createElement("link"), { rel: "stylesheet", href: FONTS_URL }))
}

const backgroundUrl = (preview) => `${API_URL}/registry/certificate-designs/${preview.design}/background?v=${preview.version}`

// Cloudinary photos are requested already cropped to a small size.
const photoUrl = (url) => (/res\.cloudinary\.com\/.+\/upload\//.test(url) ? url.replace("/upload/", "/upload/c_fill,g_face,w_360,h_420,f_auto,q_auto/") : url)

export default function CertificateImage({ preview, onClick, label = "Certificate" }) {
  const boxRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [qr, setQr] = useState("")
  // Like the PDF, a line wider than its box is shrunk to fit; ratios are width-independent.
  const [fit, setFit] = useState({})

  useEffect(loadFonts, [])

  useEffect(() => {
    if (!preview?.qr?.url) return
    QRCode.toDataURL(preview.qr.url, { margin: 1, width: 240 }).then(setQr).catch(() => {})
  }, [preview?.qr?.url])

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box || !preview || !loaded) return undefined
    let cancelled = false
    const measure = () => {
      if (cancelled) return
      const width = box.clientWidth
      if (!width) return
      const next = {}
      box.querySelectorAll("[data-line]").forEach(node => {
        const index = Number(node.dataset.line)
        const max = (preview.lines[index].maxWidth / 100) * width
        const actual = node.scrollWidth / (fit[index] || 1)
        if (actual > max) next[index] = max / actual
      })
      setFit(next)
    }
    document.fonts?.ready.then(measure)
    return () => { cancelled = true }
    // Measured once per preview: ratios don't change with the rendered width.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, loaded])

  if (!preview) return null
  const Tag = onClick ? "button" : "div"
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick} aria-label={label} ref={boxRef}
      onContextMenu={event => event.preventDefault()}
      className={`relative block w-full overflow-hidden border border-border bg-secondary p-0 text-left select-none ${onClick ? "cursor-zoom-in" : ""}`}
      style={{ containerType: "inline-size", aspectRatio: `${preview.width} / ${preview.height}` }}>
      <img src={backgroundUrl(preview)} alt="" draggable={false} onLoad={() => setLoaded(true)}
        className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`} />
      {preview.photo && (
        <img src={photoUrl(preview.photo.url)} alt="" draggable={false} className="absolute object-cover"
          style={{
            width: `${preview.photo.width}cqw`, height: `${preview.photo.height}cqw`,
            left: `calc(${preview.photo.x * 100}% - ${preview.photo.width / 2}cqw)`,
            top: `calc(${preview.photo.y * 100}% - ${preview.photo.height / 2}cqw)`,
          }} />
      )}
      {loaded && preview.lines.map((line, index) => (
        <span key={index} data-line={index} className="absolute whitespace-nowrap leading-none"
          style={{
            ...(FONT_CSS[line.font] || FONT_CSS.times),
            left: `${line.x * 100}%`, top: `${line.y * 100}%`,
            transform: `translate(${SHIFT[line.align] || SHIFT.center}, -50%)`,
            fontSize: `${line.size * (fit[index] || 1)}cqw`, color: line.color,
          }}>
          {line.text}
        </span>
      ))}
      {preview.qr && qr && (
        <img src={qr} alt="" draggable={false} className="absolute bg-white"
          style={{ width: `${preview.qr.size}cqw`, height: `${preview.qr.size}cqw`, left: `calc(${preview.qr.x * 100}% - ${preview.qr.size / 2}cqw)`, top: `calc(${preview.qr.y * 100}% - ${preview.qr.size / 2}cqw)` }} />
      )}
    </Tag>
  )
}

// Full-screen, view-only certificate (no file is downloaded).
export function CertificateLightbox({ preview, title, onClose }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow }
  }, [onClose])

  // Fits the whole certificate on screen, landscape or portrait.
  const ratio = preview.width / preview.height
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} onClick={onClose} className="fixed inset-0 z-[1000] flex flex-col bg-[#111722]/95">
      <div className="flex items-center gap-2 px-4 py-3 text-white">
        <strong className="flex-1 min-w-0 truncate text-sm">{title}</strong>
        <button type="button" aria-label="Close" onClick={onClose} className="inline-flex p-2 border border-white/20 hover:bg-white/10"><FiX size={18} /></button>
      </div>
      <div className="flex-1 min-h-0 grid place-items-center px-4 pt-2 pb-6">
        <div onClick={event => event.stopPropagation()} style={{ width: `min(1100px, 100%, calc((100vh - 110px) * ${ratio}))` }}>
          <CertificateImage preview={preview} label={title} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
