import { ShieldAlert, RefreshCw } from 'lucide-react'
import PropTypes from 'prop-types'

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data.',
  onRetry,
  variant = 'centered',
}) {
  if (variant === 'simple') {
    return (
      <p className="text-rose-400">
        Error: {message}
      </p>
    )
  }

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 text-center">
      <ShieldAlert size={32} className="text-rose-400" />

      <h2 className="text-lg font-semibold text-white">
        {title}
      </h2>

      <p className="max-w-md text-sm text-slate-400">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-600"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      )}
    </div>
  )
}
ErrorState.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
  onRetry: PropTypes.func,
  variant: PropTypes.oneOf(['centered', 'simple']),
}