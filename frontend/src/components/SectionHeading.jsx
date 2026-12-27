import PropTypes from 'prop-types'

export default function SectionHeading({ title, description, className = 'mb-4' }) {
  return (
    <div className={className}>
      <h2 className="text-lg font-semibold text-white">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-sm text-gray-400">
          {description}
        </p>
      )}
    </div>
  )
}

SectionHeading.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  className: PropTypes.string,
}