import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../Navbar'
import Footer from '../Footer'
import { API } from '../config'

function Login() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (event) => {
        event.preventDefault()
        setLoading(true)

        try {
            const response = await fetch(`${API}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })

            const data = await response.json()

            if (!response.ok) {
                alert(data.message || 'Login failed')
                return
            }

            localStorage.setItem('token', data.token)
            localStorage.setItem('user', JSON.stringify(data.user))

            if (data.user.role === 'admin') {
                navigate('/admin')
            } else {
                navigate('/dashboard')
            }

        } catch (error) {
            console.error('Login error:', error)
            alert('Unable to connect to the backend.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <Navbar />

            <section className="min-h-screen bg-blue-50 flex items-center justify-center p-6">
                <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

                    <h1 className="text-3xl font-bold text-blue-900 text-center mb-6">
                        Student Login
                    </h1>

                    <form className="flex flex-col gap-4" onSubmit={handleLogin}>

                        <div>
                            <label className="block mb-2 font-medium">Email</label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                                className="w-full border border-gray-300 rounded-lg p-3"
                            />
                        </div>

                        <div>
                            <label className="block mb-2 font-medium">Password</label>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                                className="w-full border border-gray-300 rounded-lg p-3"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-900 text-white py-3 rounded-lg hover:bg-blue-800 disabled:opacity-50"
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </button>

                    </form>

                    <p className="text-center text-gray-600 mt-5">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-blue-700 font-semibold">
                            Register
                        </Link>
                    </p>

                </div>
            </section>

            <Footer />
        </div>
    )
}

export default Login