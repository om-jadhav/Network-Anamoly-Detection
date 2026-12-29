import { useRef, useState } from 'react'
import { ShieldAlert, ShieldCheck, Upload, RefreshCw } from 'lucide-react'
import BatchPrediction from '../components/BatchPrediction'
import { predictTraffic } from '../services/api'
import { FEATURE_GROUPS, FEATURES, isValidValue, parseCsv } from '../utils/trafficFeatures'

const EMPTY = Object.fromEntries(FEATURES.map((name) => [name, '']))
const MAX_BYTES = 5 * 1024 * 1024
const panel = 'rounded-2xl border border-white/[0.07] bg-[#101720] p-5'

export default function TrafficPredictionPage() {
  const [values, setValues] = useState(EMPTY)
  const [rows, setRows] = useState([])
  const [rowIndex, setRowIndex] = useState(0)
  const [actual, setActual] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const requestId = useRef(0)
  const [fileId, setFileId] = useState(0)

  const invalid = FEATURES.filter((name) => !isValidValue(values[name]))
  const filled = FEATURES.length - invalid.length

  // Any change to the input makes the old result (or a pending one) stale
  const resetResult = () => {
    requestId.current += 1
    setResult(null)
    setError('')
    setLoading(false)
  }

  const applyRow = (list, index) => {
    resetResult()
    setRowIndex(index)
    setValues(list[index].values)
    setActual(list[index].label)
  }

  const handleFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    resetResult()
    try {
      let text = await file.slice(0, MAX_BYTES).text()
      // Drop the half-read last line of a large file
      if (file.size > MAX_BYTES) text = text.slice(0, text.lastIndexOf('\n'))
      const parsed = parseCsv(text)
      setRows(parsed)
      setFileId((id) => id + 1)
      applyRow(parsed, 0)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleChange = (name, value) => {
    resetResult()
    setActual(null)
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleClear = () => {
    resetResult()
    setValues(EMPTY)
    setRows([])
    setActual(null)
  }

  const handlePredict = async () => {
    resetResult()
    const id = requestId.current
    setLoading(true)
    try {
      const features = Object.fromEntries(FEATURES.map((name) => [name, Number(values[name])]))
      const data = await predictTraffic(features)
      if (id === requestId.current) setResult(data)
    } catch (err) {
      if (id === requestId.current) {
        setError(err instanceof TypeError ? 'Cannot reach the API. Check that FastAPI is running.' : err.message)
      }
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }

  const isAttack = result?.prediction === 'ATTACK'
  const actualIsAttack = actual && actual.toUpperCase() !== 'BENIGN'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Traffic Prediction</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Load a CIC-IDS2017 flow from a CSV file, or type the values, and check whether the model flags it as an attack.
        </p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className={`${panel} flex flex-wrap items-center gap-3`}>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-200 focus-within:ring-2 focus-within:ring-emerald-400 hover:bg-white/[0.04]">
              <Upload size={16} />
              Load CSV
              <input type="file" accept=".csv" onChange={handleFile} className="sr-only" />
            </label>

            {rows.length > 0 && (
              <label className="flex items-center gap-2 text-sm text-slate-400">
                Row
                <select
                  value={rowIndex}
                  onChange={(event) => applyRow(rows, Number(event.target.value))}
                  className="rounded-lg border border-white/10 bg-[#0b1118] px-3 py-2 text-white"
                >
                  {rows.map((row, i) => (
                    <option key={i} value={i}>
                      {i + 1}{row.label ? ` (${row.label})` : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button onClick={handleClear} className="ml-auto cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/[0.06] hover:text-white">
              Clear
            </button>
          </div>

          {rows.length > 1 && (
            <BatchPrediction key={fileId} rows={rows} onSelect={(i) => applyRow(rows, i)} />
          )}

          {FEATURE_GROUPS.map((group, index) => {
            const bad = group.features.filter((name) => !isValidValue(values[name])).length
            return (
              <details key={group.title} open={index === 0} className={panel}>
                <summary className="cursor-pointer text-sm font-medium text-white">
                  {group.title}
                  <span className="ml-3 text-xs font-normal text-slate-500">
                    {group.features.length - bad} of {group.features.length} filled
                  </span>
                </summary>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.features.map((name) => {
                    const wrong = values[name] !== '' && !isValidValue(values[name])
                    return (
                      <label key={name} className="block text-xs text-slate-400">
                        {name}
                        <input
                          inputMode="decimal"
                          value={values[name]}
                          onChange={(event) => handleChange(name, event.target.value)}
                          aria-invalid={wrong}
                          className={`mt-1.5 w-full rounded-lg border bg-[#0b1118] px-3 py-2 text-sm tabular-nums text-white outline-none focus:border-emerald-400 ${
                            wrong ? 'border-rose-400' : 'border-white/10'
                          }`}
                        />
                      </label>
                    )
                  })}
                </div>
              </details>
            )
          })}
        </div>

        <aside className={`${panel} order-first xl:sticky xl:top-24 xl:order-none`}>
          <p className="text-sm text-slate-400">
            {filled} of {FEATURES.length} features ready
          </p>

          <button
            onClick={handlePredict}
            disabled={invalid.length > 0 || loading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-[#07120f] transition enabled:cursor-pointer enabled:hover:bg-emerald-300 enabled:hover:shadow-lg enabled:hover:shadow-emerald-400/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading && <RefreshCw size={16} className="animate-spin" />}
            {loading ? 'Predicting...' : 'Predict traffic'}
          </button>

          <div aria-live="polite">
            {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}

            {result && (
              <div className="mt-6">
                <div className={`flex items-center gap-3 ${isAttack ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {isAttack ? <ShieldAlert size={28} /> : <ShieldCheck size={28} />}
                  <p className="text-2xl font-semibold">{isAttack ? 'Attack' : 'Benign'}</p>
                </div>

                <p className="mt-4 text-sm text-slate-300">
                  Attack probability: {result.attack_probability.toFixed(2)}%
                </p>
                <div className="relative mt-2 h-2 rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${isAttack ? 'bg-rose-400' : 'bg-emerald-400'}`}
                    style={{ width: `${result.attack_probability}%` }}
                  />
                  <div className="absolute -top-1 h-4 w-0.5 bg-amber-300" style={{ left: `${result.threshold * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Flagged as attack at {(result.threshold * 100).toFixed(0)}% or higher (yellow mark).
                </p>

                {actual && (
                  <p className="mt-4 border-t border-white/[0.07] pt-4 text-sm text-slate-300">
                    CSV label: {actual}.{' '}
                    {actualIsAttack === isAttack ? 'The prediction matches.' : 'The prediction does not match.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}