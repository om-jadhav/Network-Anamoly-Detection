
import {
  BrainCircuit,
  Clock3,
  ShieldAlert,
  RefreshCw
} from 'lucide-react'
import MetricCard from '../components/MetricCard'
import { useEffect, useState } from 'react'

function ModelPerformancePage() {
  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPerformance = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        'http://127.0.0.1:8000/api/model-performance'
      )

      if (!response.ok) {
        throw new Error(`Failed to fetch model performance (${response.status})`)
      }

      const data = await response.json()
      setPerformance(data)

    } catch (err) {
      setError(err.message || 'Unable to load model performance data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPerformance()
  }, [])

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <RefreshCw size={28} className="animate-spin text-emerald-400" />
        <p className="text-sm text-slate-400">
          Loading model performance...
        </p>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 text-center">
        <ShieldAlert size={32} className="text-rose-400" />

        <h2 className="text-lg font-semibold text-white">
          Unable to load model performance
        </h2>

        <p className="max-w-md text-sm text-slate-400">
          {error}
        </p>

        <button
          onClick={fetchPerformance}
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-white transition hover:bg-white/10"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>
    )
  }

  if (!performance) return null

  const { model, metrics: modelMetrics, confusion_matrix, attack_performance } = performance

  // Dynamic metric cards
  const metrics = [
    {
      label: 'Test Accuracy',
      value: modelMetrics.accuracy,
      description: 'Overall prediction accuracy',
      color: 'text-emerald-400',
    },
    {
      label: 'Attack Precision',
      value: modelMetrics.precision,
      description: 'Predicted attacks that were attacks',
      color: 'text-sky-400',
    },
    {
      label: 'Attack Recall',
      value: modelMetrics.recall,
      description: 'Attacks correctly detected',
      color: 'text-violet-400',
    },
    {
      label: 'Attack F1-score',
      value: modelMetrics.f1_score,
      description: 'Balance of precision and recall',
      color: 'text-amber-400',
    },
  ]

  // Dynamic confusion matrix
  const confusionMatrix = [
    {
      actual: 'Normal',
      normal: confusion_matrix.true_negative,
      attack: confusion_matrix.false_positive,
    },
    {
      actual: 'Attack',
      normal: confusion_matrix.false_negative,
      attack: confusion_matrix.true_positive,
    },
  ]

  // All attack categories from the API
  const attackPerformance = attack_performance

  // Identify the lowest-recall attack categories
  const lowestRecallAttacks = [...attackPerformance]
    .sort((a, b) => a.recall - b.recall)
    .slice(0, 2)

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs text-emerald-400">
          <BrainCircuit size={15} />
          <span>MODEL EVALUATION</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Model Performance
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Evaluation results for the {model.name} on the {model.dataset} test dataset.
        </p>
      </div>

      {/* Evaluation notice */}
      <div className="flex flex-col gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4 sm:flex-row sm:items-center">
        <Clock3 size={19} className="shrink-0 text-amber-400" />

        <p className="text-xs leading-5 text-slate-300">
          <span className="font-semibold text-amber-300">
            Offline evaluation
          </span>
          {' '}· These are historical test results at a {model.threshold.toFixed(2)} prediction threshold, not live network traffic predictions.
        </p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Test Accuracy"
          value={`${modelMetrics.accuracy.toFixed(2)}%`}
          subtitle="Overall prediction accuracy"
          valueClassName="text-emerald-400"
          className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5"
        />

        <MetricCard
          title="Attack Precision"
          value={`${modelMetrics.precision.toFixed(2)}%`}
          subtitle="Correct attack predictions"
          valueClassName="text-cyan-400"
          className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5"
        />

        <MetricCard
          title="Attack Recall"
          value={`${modelMetrics.recall.toFixed(2)}%`}
          subtitle="Attacks successfully detected"
          valueClassName="text-purple-400"
          className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5"
        />

        <MetricCard
          title="Attack F1-score"
          value={`${modelMetrics.f1_score.toFixed(2)}%`}
          subtitle="Balance between precision and recall"
          valueClassName="text-amber-400"
          className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5"
        />

      </div>

      {/* Confusion matrix */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white">
            Confusion Matrix
          </h2>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Actual labels compared with the model's predicted labels.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] border-separate border-spacing-2 text-center text-sm">
            <thead>
              <tr>
                <th className="p-3 text-left text-xs font-medium text-slate-500">
                  Actual / Predicted
                </th>

                <th className="rounded-lg bg-white/[0.03] p-3 text-slate-300">
                  Normal
                </th>

                <th className="rounded-lg bg-white/[0.03] p-3 text-slate-300">
                  Attack
                </th>
              </tr>
            </thead>

            <tbody>
              {confusionMatrix.map((row) => (
                <tr key={row.actual}>
                  <th className="p-3 text-left font-medium text-slate-300">
                    {row.actual}
                  </th>

                  <td className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.08] p-5">
                    <p className="text-xl font-semibold text-emerald-300">
                      {row.normal.toLocaleString('en-US')}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {row.actual === 'Normal'
                        ? 'True Negative'
                        : 'False Negative'}
                    </p>
                  </td>

                  <td className="rounded-xl border border-rose-400/10 bg-rose-400/[0.07] p-5">
                    <p className="text-xl font-semibold text-rose-300">
                      {row.attack.toLocaleString('en-US')}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {row.actual === 'Normal'
                        ? 'False Positive'
                        : 'True Positive'}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          False positives are normal flows flagged as attacks. False negatives
          are attacks incorrectly classified as normal.
        </p>
      </section>

      {/* Attack-wise recall */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white">
            Attack-wise Detection Recall
          </h2>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Recall varies by attack category. Higher recall means fewer attacks
            of that category were missed.
          </p>
        </div>

        <div className="space-y-6">
          {attackPerformance.map((attack) => (
            <div key={attack.name}>
              <div className="mb-2 flex items-center justify-between gap-4">
                <div>
                  <span className="text-sm text-slate-300">
                    {attack.name}
                  </span>

                  <p className="mt-1 text-[10px] text-slate-500">
                    {attack.detected.toLocaleString('en-US')} detected / {attack.total.toLocaleString('en-US')} total
                  </p>
                </div>

                <span className={`shrink-0 text-sm font-semibold ${attack.recall < 60
                    ? 'text-rose-400'
                    : attack.recall < 90
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}>
                  {attack.recall.toFixed(2)}%
                </span>
              </div>

              <div
                className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]"
                role="progressbar"
                aria-label={`${attack.name} recall`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={attack.recall}
              >
                <div
                  className={`h-full rounded-full transition-all ${attack.recall < 60
                      ? 'bg-rose-400'
                      : attack.recall < 90
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                  style={{ width: `${Math.min(100, Math.max(0, attack.recall))}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic findings */}
        <div className="mt-6 rounded-xl border border-rose-400/15 bg-rose-400/[0.04] p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-rose-400" />

            <div>
              <p className="text-sm font-medium text-rose-300">
                Important finding: Categories requiring improvement
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-400">
                {lowestRecallAttacks.map((attack) => (
                  `${attack.name} (${attack.recall.toFixed(2)}% recall, ${attack.total} test samples)`
                )).join(' and ')}.
                These categories deserve further investigation and model improvement.
              </p>

              <p className="mt-2 text-[10px] leading-5 text-slate-500">
                Interpret recall alongside sample size. Categories with very few test samples may have unstable recall estimates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Additional metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5">
          <p className="text-sm text-slate-400">
            Evaluated test flows
          </p>

          <p className="mt-3 text-2xl font-semibold text-white">
            {model.total_test_records.toLocaleString('en-US')}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Total records in the held-out test evaluation.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5">
          <p className="text-sm text-slate-400">
            Benign false-positive rate
          </p>

          <p className="mt-3 text-2xl font-semibold text-amber-300">
            {modelMetrics.false_positive_rate.toFixed(2)}%
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {confusion_matrix.false_positive.toLocaleString('en-US')} normal flows were incorrectly flagged as attacks.
          </p>
        </div>
      </section>

      {/* Model information */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#101720] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white">
          Model Information
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Model</p>
            <p className="mt-1 text-sm text-slate-200">{model.name}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Classification Type</p>
            <p className="mt-1 text-sm text-slate-200">{model.type}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Dataset</p>
            <p className="mt-1 text-sm text-slate-200">{model.dataset}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Features</p>
            <p className="mt-1 text-sm text-slate-200">{model.features}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Prediction Threshold</p>
            <p className="mt-1 text-sm text-slate-200">{model.threshold.toFixed(2)}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Evaluation Type</p>
            <p className="mt-1 text-sm text-slate-200">{model.evaluation_type}</p>
          </div>
        </div>
      </section>

    </div>
  )
}

export default ModelPerformancePage
