import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { predictTraffic } from '../services/api'
import { FEATURES, isValidValue } from '../utils/trafficFeatures'

export default function BatchPrediction({ rows, onSelect }) {
  const [results, setResults] = useState([])
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const cancelled = useRef(false)

  // Stop the loop if a new file is loaded or the page is left
  useEffect(() => {
    cancelled.current = false
    return () => {
      cancelled.current = true
    }
  }, [])

  const predictAll = async () => {
    setResults([])
    setError('')
    setRunning(true)
    const done = []

    try {
      for (const { label, values } of rows) {
        if (FEATURES.every((name) => isValidValue(values[name]))) {
          const features = Object.fromEntries(FEATURES.map((name) => [name, Number(values[name])]))
          const data = await predictTraffic(features)
          const match = label
            ? (label.toUpperCase() !== 'BENIGN') === (data.prediction === 'ATTACK')
            : null
          done.push({ label, match, ...data })
        } else {
          done.push({ label, match: null, prediction: 'INVALID' })
        }

        if (cancelled.current) return
        setResults([...done])
      }
    } catch (err) {
      setError(`Stopped at row ${done.length + 1}: ${err.message}`)
    }

    setRunning(false)
  }

  const attacks = results.filter((r) => r.prediction === 'ATTACK').length
  const labelled = results.filter((r) => r.match !== null)
  const correct = labelled.filter((r) => r.match).length

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5">
      <div className="flex flex-wrap items-center gap-4">
        <button
          onClick={predictAll}
          disabled={running}
          className="rounded-xl border border-emerald-400/40 px-4 py-2.5 text-sm font-medium text-emerald-300 transition enabled:cursor-pointer enabled:hover:bg-emerald-400/10 disabled:opacity-40"
        >
          {running ? `Predicting ${results.length} of ${rows.length}...` : `Predict all ${rows.length} rows`}
        </button>

        {results.length > 0 && (
          <p className="text-sm text-slate-300">
            {attacks} flagged as attack
            {labelled.length > 0 && `, ${correct} of ${labelled.length} match the CSV label`}
          </p>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}

      {results.length > 0 && (
        <div className="mt-4 max-h-80 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-[#101720] text-xs text-slate-500">
              <tr>
                {['Row', 'CSV label', 'Prediction', 'Attack probability', 'Result'].map((title) => (
                  <th key={title} className="py-2 pr-4 font-medium">{title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i} className="border-t border-white/[0.05] text-slate-300">
                  <td className="py-2 pr-4">
                    <button onClick={() => onSelect(i)} className="cursor-pointer text-emerald-300 hover:underline">
                      {i + 1}
                    </button>
                  </td>
                  <td className="pr-4">{r.label ?? '-'}</td>
                  <td className={`pr-4 ${r.prediction === 'ATTACK' ? 'text-rose-400' : ''}`}>{r.prediction}</td>
                  <td className="pr-4 tabular-nums">
                    {r.attack_probability === undefined ? '-' : `${r.attack_probability.toFixed(2)}%`}
                  </td>
                  <td className={r.match === false ? 'text-amber-300' : ''}>
                    {r.match === null ? '-' : r.match ? 'Match' : 'Wrong'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

BatchPrediction.propTypes = {
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      values: PropTypes.object.isRequired,
    })
  ).isRequired,
  onSelect: PropTypes.func.isRequired,
}