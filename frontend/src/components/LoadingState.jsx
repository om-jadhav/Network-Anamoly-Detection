
import { RefreshCw } from 'lucide-react'
import PropTypes from 'prop-types'

export default function LoadingState({
  message = 'Loading...',
  colorClass = 'text-cyan-400',
  variant = 'centered',
}) {
  if (variant === 'simple') {
    return (
      <p className="text-slate-400">
        {message}
      </p>
    )
  }

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
      <RefreshCw
        size={28}
        className={`animate-spin ${colorClass}`}
      />

      <p className="text-sm text-slate-400">
        {message}
      </p>
    </div>
  )
}
LoadingState.propTypes = {
  message: PropTypes.string,
  colorClass: PropTypes.string,
  variant: PropTypes.oneOf(['centered', 'simple']),
}