import { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle, X, AlertCircle, Loader2 } from 'lucide-react'
import { api, STUDENT_ID } from '../api'

export default function ResumeUpload() {
  const [file,       setFile]       = useState(null)
  const [dragging,   setDragging]   = useState(false)
  const [uploading,  setUploading]  = useState(false)
  const [extracted,  setExtracted]  = useState(null)
  const [uploadErr,  setUploadErr]  = useState(null)
  const inputRef = useRef()

  const statusSteps = [
    { label: 'Resume Parsing',   done: !!extracted },
    { label: 'Skill Extraction', done: !!extracted },
    { label: 'Gap Analysis',     done: false },
    { label: 'Score Calculation',done: false },
  ]

  async function handleUpload(selectedFile) {
    if (!selectedFile) return
    setFile(selectedFile)
    setUploading(true)
    setUploadErr(null)
    setExtracted(null)
    try {
      const skills = await api.uploadResume(STUDENT_ID, selectedFile)
      setExtracted(skills)
    } catch (e) {
      setUploadErr(e.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleUpload(f)
  }

  function onInputChange(e) {
    const f = e.target.files[0]
    if (f) handleUpload(f)
  }

  function reset() {
    setFile(null)
    setExtracted(null)
    setUploadErr(null)
  }

  return (
    <div>
      <div className="page-header">
        <h1>Resume Upload</h1>
        <p>Upload your resume to auto-extract skills and get a readiness analysis.</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <p className="card-title">Upload Resume</p>
            <div
              style={{ ...dropZone, borderColor: dragging ? 'var(--accent)' : 'var(--border)', background: dragging ? 'var(--accent-soft)' : 'var(--surface-2)' }}
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {uploading
                ? <Loader2 size={32} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
                : <Upload size={32} color="var(--accent)" />
              }
              <p style={{ fontWeight: 600, marginTop: 12 }}>
                {uploading ? 'Uploading & extracting skills…' : 'Drag & drop your resume here'}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>PDF or DOCX — max 5MB</p>
              <input ref={inputRef} type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={onInputChange} />
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => inputRef.current.click()} disabled={uploading}>
                Browse File
              </button>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>

          {file && !uploading && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FileText size={20} color="var(--accent)" />
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14 }}>{file.name}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{(file.size / 1024).toFixed(0)} KB · Uploaded</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {extracted && <CheckCircle size={18} color="var(--success)" />}
                  <button onClick={reset}><X size={16} color="var(--text-muted)" /></button>
                </div>
              </div>
            </div>
          )}

          {uploadErr && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--danger-soft)', borderRadius: 8, color: 'var(--danger)', fontSize: 13 }}>
              <AlertCircle size={15} /> {uploadErr}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <p className="card-title">Parsed Skills</p>
            {extracted ? (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {extracted.length > 0
                    ? extracted.map(s => <span key={s.id} className="badge badge-success">{s.name}</span>)
                    : <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No recognizable skills found in the document.</p>
                  }
                </div>
                {extracted.length > 0 && (
                  <div style={infoBox}>
                    <CheckCircle size={15} color="var(--success)" />
                    <span style={{ fontSize: 13 }}>{extracted.length} skills extracted successfully</span>
                  </div>
                )}
              </>
            ) : (
              <div style={infoBox}>
                <AlertCircle size={15} color="var(--warning)" />
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Upload a resume to extract skills automatically.</span>
              </div>
            )}
          </div>

          <div className="card">
            <p className="card-title">Analysis Status</p>
            {statusSteps.map(({ label, done }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13.5 }}>{label}</span>
                <span className={`badge ${done ? 'badge-success' : 'badge-warning'}`}>{done ? 'Done' : 'Pending'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const dropZone = { border: '2px dashed', borderRadius: 'var(--radius)', padding: '40px 24px', textAlign: 'center', transition: 'all 0.2s', cursor: 'pointer' }
const infoBox  = { display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px' }
