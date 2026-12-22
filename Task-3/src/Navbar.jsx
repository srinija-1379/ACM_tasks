import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
    const navigate = useNavigate()

    const token = localStorage.getItem('token')

    let user = null

    try {
        user = JSON.parse(localStorage.getItem('user') || 'null')
    } catch (error) {
        user = null
    }

    const isLoggedIn = Boolean(token && user)

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    return (
        <nav className="bg-white shadow-md px-6 md:px-8 py-4 flex items-center justify-between flex-wrap gap-4">

            <Link
                to="/"
                className="text-2xl font-bold text-blue-800"
            >
                Student Hub
            </Link>

            <div className="flex gap-4 md:gap-6 items-center flex-wrap">

                <Link
                    to="/"
                    className="text-gray-700 hover:text-blue-600 transition"
                >
                    Home
                </Link>

                <Link
                    to="/resources"
                    className="text-gray-700 hover:text-blue-600 transition"
                >
                    Resources
                </Link>

                <Link
                    to="/events"
                    className="text-gray-700 hover:text-blue-600 transition"
                >
                    Events
                </Link>

                <Link
                    to="/#announcements"
                    className="text-gray-700 hover:text-blue-600 transition"
                >
                    Announcements
                </Link>

                {isLoggedIn ? (
                    <>
                        <Link
                            to={user.role === 'admin' ? '/admin' : '/dashboard'}
                            className="text-gray-700 hover:text-blue-600 transition"
                        >
                            Dashboard
                        </Link>

                        <span className="text-gray-600">
                            Hi, {user.name}
                        </span>

                        <button
                            onClick={handleLogout}
                            className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700 transition"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link
                            to="/register"
                            className="text-gray-700 hover:text-blue-600 transition"
                        >
                            Register
                        </Link>

                        <Link
                            to="/login"
                            className="rounded-lg bg-blue-700 px-5 py-2 text-white hover:bg-blue-800 transition"
                        >
                            Login
                        </Link>
                    </>
                )}

            </div>

        </nav>
    )
}

export default Navbar