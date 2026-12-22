import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../Navbar'
import Footer from '../Footer'
import { API } from '../config'

function Register() {
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleRegister = async (e) => {
        e.preventDefault()

        if (password !== confirmPassword) {
            alert('Passwords do not match!')
            return
        }

        if (password.length < 6) {
            alert('Password must contain at least 6 characters.')
            return
        }

        setLoading(true)

        try {
            const response = await fetch(`${API}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            })

            const data = await response.json()

            if (!response.ok) {
                alert(data.message || 'Registration failed.')
                return
            }

            localStorage.setItem('token', data.token)
            localStorage.setItem('user', JSON.stringify(data.user))

            alert('Registration successful!')
            navigate('/dashboard')

        } catch (error) {
            console.error('Registration error:', error)
            alert('Could not connect to the server.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <Navbar />

            <section className="min-h-screen bg-blue-50 flex items-center justify-center px-4 py-12">
                <div className="bg-white w-full max-w-md p-8 rounded-xl shadow-lg">

                    <h1 className="text-3xl font-bold text-blue-900 text-center mb-2">
                        Create Account
                    </h1>

                    <p className="text-gray-600 text-center mb-8">
                        Join the Student Hub community
                    </p>

                    <form onSubmit={handleRegister}>

                        <label className="block font-medium mb-2">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            required
                            className="w-full border border-gray-300 p-3 rounded-lg mb-5"
                        />

                        <label className="block font-medium mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            className="w-full border border-gray-300 p-3 rounded-lg mb-5"
                        />

                        <label className="block font-medium mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password"
                            minLength="6"
                            required
                            className="w-full border border-gray-300 p-3 rounded-lg mb-5"
                        />

                        <label className="block font-medium mb-2">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            required
                            className="w-full border border-gray-300 p-3 rounded-lg mb-6"
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-700 text-white py-3 rounded-lg font-semibold hover:bg-blue-800 disabled:opacity-50"
                        >
                            {loading ? 'Creating Account...' : 'Register'}
                        </button>

                    </form>

                    <p className="text-center text-gray-600 mt-6">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-700 font-semibold">
                            Login
                        </Link>
                    </p>

                </div>
            </section>

            <Footer />
        </div>
    )
}

export default Register