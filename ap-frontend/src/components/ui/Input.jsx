export function Input({
  label,
  type = 'text',
  placeholder = '',
  error = null,
  required = false,
  disabled = false,
  ...props
}) {
  return (
    <div className='w-full mb-4'>
      {label && (
        <label className='block text-sm font-semibold text-gray-700 mb-2'>
          {label}
          {required && <span className='text-red-500'>*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
        {...props}
      />
      {error && <p className='text-red-500 text-sm mt-1'>{error}</p>}
    </div>
  );
}

export default Input;
