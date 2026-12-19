import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plane } from 'lucide-react'
import { useAuth } from './AuthContext'
import { HomeRedirect } from './ProtectedRoute'
import SignupForm from './SignupForm'

function Signup() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  // Pehle se login ho to role ke hisaab se panel
  if (user) return <HomeRedirect />

  return (
    <div className="grid min-h-screen place-items-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold" aria-label="Safar home">
          <span className="grid size-9 place-items-center rounded-xl bg-orange-500 text-white"><Plane size={19} /></span>
          safar<span className="text-orange-500">.</span>
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">Sign up to book trips and track your applications.</p>

        <SignupForm
          error={error}
          busy={false}
          onSubmit={(values) => setError(signup(values))}
          onSwitch={() => navigate('/login')}
        />
      </div>
    </div>
  )
}

export default Signup