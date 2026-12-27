import PropTypes from 'prop-types'

export default function AttackDetailsTable({
  attacks,
  variant = 'overview',
}) {
  const isAnalytics = variant === 'analytics'

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr
            className={`border-b ${
              isAnalytics
                ? 'border-slate-700 text-slate-400'
                : 'border-white/10 text-gray-400'
            }`}
          >
            <th className={`py-3 ${isAnalytics ? 'px-4' : 'pr-4'} font-medium`}>
              Attack Category
            </th>

            <th className={`py-3 ${isAnalytics ? 'px-4 text-right' : 'pr-4'}`}>
              Flow Count
            </th>

            <th className={`py-3 ${isAnalytics ? 'px-4 text-right' : 'pr-4'}`}>
              Percentage
            </th>
          </tr>
        </thead>

        <tbody>
          {attacks.map((attack) => (
            <tr
              key={attack.name}
              className={
                isAnalytics
                  ? 'border-b border-slate-800 text-slate-300 hover:bg-slate-800/40 transition-colors'
                  : 'border-b border-white/5 text-gray-300'
              }
            >
              <td className={`py-3 ${isAnalytics ? 'px-4 text-slate-200' : 'pr-4'}`}>
                {attack.name}
              </td>

              <td className={`py-3 ${isAnalytics ? 'px-4 text-right' : 'pr-4'}`}>
                {Number(attack.count || 0).toLocaleString('en-IN')}
              </td>

              <td
                className={`py-3 ${
                  isAnalytics
                    ? 'px-4 text-right text-cyan-400'
                    : 'pr-4'
                }`}
              >
                {isAnalytics
                  ? `${Number(attack.percentage).toFixed(2)}%`
                  : `${attack.percentage}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

AttackDetailsTable.propTypes = {
  attacks: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      count: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      percentage: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    })
  ).isRequired,
  variant: PropTypes.oneOf(['overview', 'analytics']),
}