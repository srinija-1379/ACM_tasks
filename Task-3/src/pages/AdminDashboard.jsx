import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../Navbar'
import Footer from '../Footer'
import { API } from '../config'


function AdminDashboard() {
    const navigate = useNavigate()

    const [admin, setAdmin] = useState(null)
    const [activeTab, setActiveTab] = useState('announcements')

    const [announcements, setAnnouncements] = useState([])
    const [resources, setResources] = useState([])
    const [events, setEvents] = useState([])

    const [stats, setStats] = useState({
        students: 0,
        resources: 0,
        events: 0,
        announcements: 0
    })

    const [editingId, setEditingId] = useState(null)

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState('')
    const [file, setFile] = useState(null)
    const [fileUrl, setFileUrl] = useState('')
    const [location, setLocation] = useState('')
    const [eventDate, setEventDate] = useState('')
    const [loading, setLoading] = useState(false)

    const token = localStorage.getItem('token')

    const authHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    }

    // Fetch dashboard data
    const fetchData = async () => {
        try {
            const [
                userRes,
                announcementRes,
                resourceRes,
                eventRes,
                statsRes
            ] = await Promise.all([
                fetch(`${API}/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),
                fetch(`${API}/announcements`),
                fetch(`${API}/resources`),
                fetch(`${API}/events`),
                fetch(`${API}/admin/stats`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ])

            if (!userRes.ok) {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                navigate('/login')
                return
            }

            const userData = await userRes.json()

            if (userData.role !== 'admin') {
                navigate('/dashboard')
                return
            }

            setAdmin(userData)

            if (announcementRes.ok) {
                setAnnouncements(await announcementRes.json())
            }

            if (resourceRes.ok) {
                setResources(await resourceRes.json())
            }

            if (eventRes.ok) {
                setEvents(await eventRes.json())
            }

            if (statsRes.ok) {
                setStats(await statsRes.json())
            }

        } catch (error) {
            console.error('Dashboard loading error:', error)
        }
    }

    useEffect(() => {
        if (!token) {
            navigate('/login')
            return
        }

        fetchData()
    }, [])

    // Clear form
    const clearForm = () => {
        setTitle('')
        setDescription('')
        setCategory('')
        setFile(null)
        setFileUrl('')
        setLocation('')
        setEventDate('')
        setEditingId(null)
    }

    // Edit item
    const handleEdit = (item) => {
        setEditingId(item.id)
        setTitle(item.title || '')
        setDescription(item.content || item.description || '')
        setCategory(item.category || '')
        setFileUrl(item.file_url || '')
        setFile(null)
        setLocation(item.location || '')

        if (item.event_date) {
            const date = new Date(item.event_date)

            const localDate = new Date(
                date.getTime() - date.getTimezoneOffset() * 60000
            ).toISOString().slice(0, 16)

            setEventDate(localDate)
        } else {
            setEventDate('')
        }

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        })
    }

    // Upload resource file
    const uploadResourceFile = async () => {
        if (!file) {
            return fileUrl
        }

        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch(`${API}/resources/upload`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.message || 'File upload failed.')
        }

        return data.file_url
    }

    // Add or update
    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            let endpoint = ''
            let body = {}

            if (activeTab === 'announcements') {
                endpoint = 'announcements'

                body = {
                    title,
                    content: description
                }
            }

            if (activeTab === 'resources') {
                if (!editingId && !file) {
                    alert('Please select a resource file.')
                    setLoading(false)
                    return
                }

                endpoint = 'resources'

                const uploadedUrl = await uploadResourceFile()

                body = {
                    title,
                    description,
                    category,
                    file_url: uploadedUrl
                }
            }

            if (activeTab === 'events') {
                endpoint = 'events'

                body = {
                    title,
                    description,
                    location,
                    event_date: eventDate
                }
            }

            const response = await fetch(
                `${API}/${endpoint}${editingId ? `/${editingId}` : ''}`,
                {
                    method: editingId ? 'PUT' : 'POST',
                    headers: authHeaders,
                    body: JSON.stringify(body)
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Operation failed.')
            }

            alert(editingId ? 'Updated successfully!' : 'Added successfully!')

            clearForm()
            await fetchData()

        } catch (error) {
            console.error('Save error:', error)
            alert(error.message || 'Could not connect to backend.')
        } finally {
            setLoading(false)
        }
    }

    // Delete item
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) {
            return
        }

        try {
            const response = await fetch(
                `${API}/${activeTab}/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Delete failed.')
            }

            await fetchData()
            alert('Deleted successfully!')

        } catch (error) {
            console.error('Delete error:', error)
            alert(error.message)
        }
    }

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    const currentItems =
        activeTab === 'announcements'
            ? announcements
            : activeTab === 'resources'
                ? resources
                : events

    if (!admin) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading admin dashboard...
            </div>
        )
    }

    return (
        <div>
            <Navbar />

            <section className="min-h-screen bg-blue-50 p-6 md:p-10">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-blue-900">
                            Admin Dashboard
                        </h1>

                        <p className="text-gray-600 mt-2">
                            Welcome, {admin.name}
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
                    >
                        Logout
                    </button>
                </div>

                {/* Statistics */}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                    {[
                        ['Registered Students', stats.students],
                        ['Announcements', stats.announcements],
                        ['Study Resources', stats.resources],
                        ['Events', stats.events]
                    ].map(([label, count]) => (
                        <div key={label} className="bg-white p-6 rounded-xl shadow">
                            <p className="text-gray-500">{label}</p>
                            <h2 className="text-3xl font-bold text-blue-800">
                                {count}
                            </h2>
                        </div>
                    ))}

                </div>

                {/* Tabs */}

                <div className="flex flex-wrap gap-3 mb-8">

                    {['announcements', 'resources', 'events'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => {
                                setActiveTab(tab)
                                clearForm()
                            }}
                            className={`px-5 py-3 rounded-lg font-semibold capitalize ${
                                activeTab === tab
                                    ? 'bg-blue-800 text-white'
                                    : 'bg-white text-blue-900'
                            }`}
                        >
                            {tab === 'resources' ? 'Study Resources' : tab}
                        </button>
                    ))}

                </div>

                {/* Form */}

                <form
                    onSubmit={handleSubmit}
                    className="bg-white p-6 rounded-xl shadow mb-10 max-w-3xl"
                >

                    <h2 className="text-2xl font-bold text-blue-900 mb-5">
                        {editingId ? 'Edit' : 'Add'}{' '}
                        {activeTab === 'resources'
                            ? 'Study Resource'
                            : activeTab === 'announcements'
                                ? 'Announcement'
                                : 'Event'}
                    </h2>

                    <input
                        type="text"
                        placeholder="Title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        required
                        className="w-full border p-3 rounded-lg mb-4"
                    />

                    <textarea
                        placeholder={
                            activeTab === 'announcements'
                                ? 'Announcement content'
                                : 'Description'
                        }
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        required
                        className="w-full border p-3 rounded-lg mb-4"
                    />

                    {/* Resource upload fields */}

                    {activeTab === 'resources' && (
                        <>
                            <input
                                type="text"
                                placeholder="Category"
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                required
                                className="w-full border p-3 rounded-lg mb-4"
                            />

                            <label className="block mb-2 font-medium">
                                Upload Resource File
                            </label>

                            <input
                                type="file"
                                accept=".pdf,.doc,.docx,.ppt,.pptx"
                                onChange={e => setFile(e.target.files[0] || null)}
                                className="w-full border p-3 rounded-lg mb-4"
                            />

                            {editingId && (
                                <p className="text-sm text-gray-500 mb-4">
                                    Leave file selection empty to keep the existing file.
                                </p>
                            )}
                        </>
                    )}

                    {/* Event fields */}

                    {activeTab === 'events' && (
                        <>
                            <input
                                type="text"
                                placeholder="Event Location"
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                required
                                className="w-full border p-3 rounded-lg mb-4"
                            />

                            <label className="block mb-2">
                                Event Date and Time
                            </label>

                            <input
                                type="datetime-local"
                                value={eventDate}
                                onChange={e => setEventDate(e.target.value)}
                                required
                                className="w-full border p-3 rounded-lg mb-4"
                            />
                        </>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800 disabled:opacity-50"
                    >
                        {loading
                            ? 'Please wait...'
                            : editingId
                                ? 'Update'
                                : 'Add'}{' '}
                        {activeTab === 'resources'
                            ? 'Resource'
                            : activeTab === 'announcements'
                                ? 'Announcement'
                                : 'Event'}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={clearForm}
                            className="bg-gray-500 text-white px-6 py-3 rounded-lg ml-3"
                        >
                            Cancel
                        </button>
                    )}

                </form>

                {/* Existing items */}

                <h2 className="text-2xl font-bold text-blue-900 mb-5">
                    Manage{' '}
                    {activeTab === 'resources'
                        ? 'Study Resources'
                        : activeTab}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    {currentItems.length === 0 ? (
                        <p className="text-gray-600">
                            No items available.
                        </p>
                    ) : (
                        currentItems.map(item => (
                            <div
                                key={item.id}
                                className="bg-white p-6 rounded-xl shadow"
                            >
                                <h3 className="text-xl font-bold text-blue-900 mb-2">
                                    {item.title}
                                </h3>

                                <p className="text-gray-700 mb-3">
                                    {item.content || item.description}
                                </p>

                                {activeTab === 'resources' && (
                                    <>
                                        <p className="text-gray-600 mb-2">
                                            Category: {item.category}
                                        </p>

                                        <a
                                            href={item.file_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-700 underline block mb-3"
                                        >
                                            View / Download Resource
                                        </a>
                                    </>
                                )}

                                {activeTab === 'events' && (
                                    <>
                                        <p className="text-gray-600">
                                            Location: {item.location}
                                        </p>

                                        <p className="text-gray-600 mb-3">
                                            Date: {new Date(item.event_date).toLocaleString()}
                                        </p>
                                    </>
                                )}

                                <button
                                    onClick={() => handleEdit(item)}
                                    className="bg-yellow-500 text-white px-4 py-2 rounded mr-2 hover:bg-yellow-600"
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        ))
                    )}

                </div>

            </section>

            <Footer />
        </div>
    )
}

export default AdminDashboard