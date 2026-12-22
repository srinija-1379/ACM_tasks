import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../Navbar'
import Footer from '../Footer'

import { API } from '../config'

function Dashboard() {
    const navigate = useNavigate()

    const [user, setUser] = useState(null)
    const [announcements, setAnnouncements] = useState([])
    const [resources, setResources] = useState([])
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token')

        if (!token) {
            navigate('/login')
            return
        }

        const fetchDashboard = async () => {
            try {
                const headers = {
                    Authorization: `Bearer ${token}`
                }

                const userResponse = await fetch(`${API}/me`, {
                    headers
                })

                if (!userResponse.ok) {
                    localStorage.removeItem('token')
                    localStorage.removeItem('user')
                    navigate('/login')
                    return
                }

                const userData = await userResponse.json()

                if (userData.role === 'admin') {
                    navigate('/admin')
                    return
                }

                setUser(userData)

                const [
                    announcementResponse,
                    resourceResponse,
                    eventResponse
                ] = await Promise.all([
                    fetch(`${API}/announcements`),
                    fetch(`${API}/resources`),
                    fetch(`${API}/events`)
                ])

                if (!announcementResponse.ok ||
                    !resourceResponse.ok ||
                    !eventResponse.ok) {
                    throw new Error('Unable to load all dashboard information.')
                }

                const announcementData = await announcementResponse.json()
                const resourceData = await resourceResponse.json()
                const eventData = await eventResponse.json()

                setAnnouncements(announcementData)
                setResources(resourceData)
                setEvents(eventData)

            } catch (error) {
                console.error('Dashboard error:', error)
                setError('Unable to load dashboard information. Please try again.')
            } finally {
                setLoading(false)
            }
        }

        fetchDashboard()
    }, [navigate])

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    // Upcoming events
    const upcomingEvents = events
        .filter(event => new Date(event.event_date) >= new Date())
        .sort((a, b) =>
            new Date(a.event_date) - new Date(b.event_date)
        )

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-blue-50">
                <p className="text-lg text-blue-800">
                    Loading dashboard...
                </p>
            </div>
        )
    }

    if (!user) {
        return null
    }

    return (
        <div>
            <Navbar />

            <section className="min-h-screen bg-blue-50 p-6 md:p-10">

                {/* Welcome section */}

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">

                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-blue-900">
                            Welcome, {user.name}!
                        </h1>

                        <p className="text-gray-600 mt-2">
                            Here's your Student Hub dashboard.
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
                    >
                        Logout
                    </button>

                </div>

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}
                <div className="bg-white rounded-xl shadow p-6 mb-8">

                    <h2 className="text-xl font-bold text-blue-900 mb-4">
                        Your Profile
                    </h2>

                    <p className="text-gray-700 mb-2">
                        <strong>Name:</strong> {user.name}
                    </p>

                    <p className="text-gray-700 mb-2">
                        <strong>Email:</strong> {user.email}
                    </p>

                    <p className="text-gray-700">
                        <strong>Role:</strong> {user.role}
                    </p>

                </div>
                <h2 className="text-2xl font-bold text-blue-900 mb-5">
                    Your Overview
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">

                    <div className="bg-white rounded-xl shadow p-6">
                        <p className="text-gray-500">
                            Announcements
                        </p>

                        <h3 className="text-3xl font-bold text-blue-800 mt-2">
                            {announcements.length}
                        </h3>
                    </div>

                    <div className="bg-white rounded-xl shadow p-6">
                        <p className="text-gray-500">
                            Study Resources
                        </p>

                        <h3 className="text-3xl font-bold text-blue-800 mt-2">
                            {resources.length}
                        </h3>
                    </div>

                    <div className="bg-white rounded-xl shadow p-6">
                        <p className="text-gray-500">
                            Upcoming Events
                        </p>

                        <h3 className="text-3xl font-bold text-blue-800 mt-2">
                            {upcomingEvents.length}
                        </h3>
                    </div>

                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    <div className="bg-white rounded-xl shadow p-6">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-blue-900">
                                Latest Announcements
                            </h2>

                            <Link
                                to="/"
                                className="text-blue-700 text-sm hover:underline"
                            >
                                View All
                            </Link>
                        </div>

                        {announcements.length === 0 ? (
                            <p className="text-gray-500">
                                No announcements available.
                            </p>
                        ) : (
                            announcements
                                .slice(0, 5)
                                .map(item => (
                                    <div
                                        key={item.id}
                                        className="border-b py-4"
                                    >
                                        <h3 className="font-semibold text-gray-800">
                                            {item.title}
                                        </h3>

                                        <p className="text-gray-600 mt-1">
                                            {item.content}
                                        </p>

                                        {item.created_at && (
                                            <p className="text-xs text-gray-400 mt-2">
                                                {new Date(item.created_at).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                ))
                        )}

                    </div>
                    <div className="bg-white rounded-xl shadow p-6">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-blue-900">
                                Upcoming Events
                            </h2>

                            <Link
                                to="/events"
                                className="text-blue-700 text-sm hover:underline"
                            >
                                View All
                            </Link>
                        </div>

                        {upcomingEvents.length === 0 ? (
                            <p className="text-gray-500">
                                No upcoming events.
                            </p>
                        ) : (
                            upcomingEvents
                                .slice(0, 5)
                                .map(item => (
                                    <div
                                        key={item.id}
                                        className="border-b py-4"
                                    >
                                        <h3 className="font-semibold text-gray-800">
                                            {item.title}
                                        </h3>

                                        <p className="text-gray-600 mt-1">
                                            📍 {item.location}
                                        </p>

                                        <p className="text-sm text-blue-700 mt-1">
                                            {new Date(item.event_date).toLocaleString()}
                                        </p>
                                    </div>
                                ))
                        )}

                    </div>

                </div>
                <div className="bg-white rounded-xl shadow p-6 mt-8">

                    <div className="flex justify-between items-center mb-5">

                        <h2 className="text-xl font-bold text-blue-900">
                            Recently Added Study Resources
                        </h2>

                        <Link
                            to="/resources"
                            className="text-blue-700 text-sm hover:underline"
                        >
                            View All
                        </Link>

                    </div>

                    {resources.length === 0 ? (
                        <p className="text-gray-500">
                            No resources available.
                        </p>
                    ) : (
                        resources
                            .slice(0, 5)
                            .map(item => (
                                <div
                                    key={item.id}
                                    className="border-b py-4"
                                >
                                    <h3 className="font-semibold text-gray-800">
                                        {item.title}
                                    </h3>

                                    <p className="text-gray-600 mt-1">
                                        {item.description}
                                    </p>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Category: {item.category}
                                    </p>

                                    <a
                                        href={item.file_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-700 underline mt-2 inline-block"
                                    >
                                        View / Download Resource
                                    </a>
                                </div>
                            ))
                    )}

                </div>
                <div className="mt-8">

                    <h2 className="text-2xl font-bold text-blue-900 mb-5">
                        Quick Access
                    </h2>

                    <div className="flex flex-wrap gap-4">

                        <Link
                            to="/resources"
                            className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800"
                        >
                            Explore Resources
                        </Link>

                        <Link
                            to="/events"
                            className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800"
                        >
                            Explore Events
                        </Link>

                        <Link
                            to="/"
                            className="bg-white text-blue-800 px-6 py-3 rounded-lg shadow hover:bg-gray-100"
                        >
                            Home
                        </Link>

                    </div>

                </div>

            </section>

            <Footer />
        </div>
    )
}

export default Dashboard