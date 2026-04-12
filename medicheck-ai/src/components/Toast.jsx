import React from 'react'
import { motion } from 'framer-motion'
import '../styles/components.css'

export default function Toast({ message }) {
  return (
    <motion.div
      className="toast"
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
    >
      ✅ {message}
    </motion.div>
  )
}
