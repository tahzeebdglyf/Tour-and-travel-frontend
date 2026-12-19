import { useEffect, useState } from 'react'
import { ArrowRight, Plane, X } from 'lucide-react'
import { useAuth } from './AuthContext'

function AuthModal({ onClose, onAuthenticated }) {
  const { user, login, signup } = useAuth()
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [redirectAfterAuth, setRedirectAfterAuth] = useState(false)
  const isSignup = mode === 'signup'

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    if (redirectAfterAuth && user) onAuthenticated(user.role)
  }, [redirectAfterAuth, user, onAuthenticated])

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const result = isSignup ? signup(values) : login(values)

    if (result) {
      setError(result)
      return
    }

    setRedirectAfterAuth(true)
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="relative my-auto w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <button type="button" onClick={onClose} aria-label="Close sign in dialog" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-slate-500 hover:bg-slate-100">
          <X size={20} />
        </button>
        <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-600"><Plane size={23} /></div>
        <h2 id="auth-title" className="text-2xl font-bold text-slate-900">{isSignup ? 'Create your account' : 'Welcome to Safar'}</h2>
        <p className="mt-1 text-sm text-slate-500">{isSignup ? 'Sign up to start planning your next trip.' : 'Sign in to continue to your travel dashboard.'}</p>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Account options">
          <button type="button" role="tab" aria-selected={!isSignup} onClick={() => switchMode('login')} className={`rounded-lg py-2.5 text-sm font-semibold transition ${!isSignup ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
            Sign in
          </button>
          <button type="button" role="tab" aria-selected={isSignup} onClick={() => switchMode('signup')} className={`rounded-lg py-2.5 text-sm font-semibold transition ${isSignup ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isSignup && (
            <label className="block text-sm font-medium text-slate-700">
              Full name
              <input required name="name" autoComplete="name" placeholder="Your name" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
            </label>
          )}
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input required name="password" type="password" minLength={isSignup ? 8 : undefined} autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600">
            {isSignup ? 'Create customer account' : 'Sign in'} <ArrowRight size={17} />
          </button>
        </form>

        <p className="mt-5 text-center text-xs leading-5 text-slate-400">Demo authentication. Connect a secure authentication API before production use.</p>
      </section>
    </div>
  )
}

export default AuthModal
