import PropTypes from 'prop-types'

export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  valueClassName = 'text-white',
  className = 'rounded-xl border border-white/10 bg-[#111827] p-5',
}) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>

        {Icon && (
          <div className={`rounded-lg p-2 ${accent || ''}`}>
            <Icon size={19} />
          </div>
        )}
      </div>

      <h2 className={`mt-4 text-2xl font-semibold ${valueClassName}`}>
        {value}
      </h2>

      {subtitle && (
        <p className="mt-2 text-xs text-gray-500">
          {subtitle}
        </p>
      )}
    </div>
  )
}

MetricCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  icon: PropTypes.elementType,
  accent: PropTypes.string,
  valueClassName: PropTypes.string,
  className: PropTypes.string,
}