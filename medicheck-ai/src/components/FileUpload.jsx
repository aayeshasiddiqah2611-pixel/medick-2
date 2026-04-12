import React, { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useI18n } from '../hooks/useI18n'

const FILE_ICONS = {
  pdf: '📄', jpg: '🖼️', jpeg: '🖼️', png: '🖼️'
}

function getIcon(name) {
  const ext = name.split('.').pop().toLowerCase()
  return FILE_ICONS[ext] || '📎'
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export default function FileUpload({ files, onFilesChange }) {
  const inputRef = useRef(null)
  const [dragover, setDragover] = useState(false)
  const { t } = useI18n()

  function addFiles(newFiles) {
    const arr = [...newFiles].filter(f =>
      !files.some(ex => ex.name === f.name && ex.size === f.size)
    )
    onFilesChange([...files, ...arr])
  }

  function removeFile(idx) {
    onFilesChange(files.filter((_, i) => i !== idx))
  }

  function onDrop(e) {
    e.preventDefault()
    setDragover(false)
    addFiles(e.dataTransfer.files)
  }

  return (
    <div>
      <div
        className={`upload-zone ${dragover ? 'dragover' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragover(true) }}
        onDragLeave={() => setDragover(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        aria-label="Upload files"
      >
        <div className="upload-icon">📂</div>
        <div className="upload-title">{t('dragDrop')}</div>
        <div className="upload-sub">{t('orBrowse')}</div>
        <div className="upload-hint">PDF, JPG, PNG — prescriptions, test reports, hospital bills</div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          style={{ display: 'none' }}
          onChange={e => addFiles(e.target.files)}
        />
      </div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            className="file-cards-grid"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {files.map((f, i) => (
              <motion.div
                key={`${f.name}-${i}`}
                className="file-card"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className="file-icon">{getIcon(f.name)}</span>
                <div className="file-info">
                  <div className="file-name" title={f.name}>
                    {f.name.length > 20 ? f.name.slice(0, 18) + '…' : f.name}
                  </div>
                  <div className="file-size">{formatSize(f.size)}</div>
                  <div className="progress-bar-wrap">
                    <div className="progress-bar-fill" style={{ width: '100%' }} />
                  </div>
                </div>
                <button
                  className="file-remove"
                  onClick={e => { e.stopPropagation(); removeFile(i) }}
                  aria-label={`Remove ${f.name}`}
                >
                  ✕
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
