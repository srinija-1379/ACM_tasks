import { useEffect, useState } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import { API } from '../config'

function Events() {
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const isAdmin = user?.role === 'admin'

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    event_date: ''
  })

  const [editingId, setEditingId] = useState(null)

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API}/events`)
      const data = await response.json()
      setEvents(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching events:', error)
      alert('Unable to load events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const clearForm = () => {
    setForm({
      title: '',
      description: '',
      location: '',
      event_date: ''
    })
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!token) {
      alert('Please log in as an admin.')
      return
    }

    const url = editingId
      ? `${API}/events/${editingId}`
      : `${API}/events`

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save event.')
      }

      alert(editingId ? 'Event updated successfully!' : 'Event added successfully!')
      clearForm()
      fetchEvents()
    } catch (error) {
      alert(error.message)
    }
  }

  const handleEdit = (event) => {
    const date = new Date(event.event_date)
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16)

    setForm({
      title: event.title || '',
      description: event.description || '',
      location: event.location || '',
      event_date: localDate
    })

    setEditingId(event.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return

    try {
      const response = await fetch(`${API}/events/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to delete event.')
      }

      alert('Event deleted successfully!')
      fetchEvents()
    } catch (error) {
      alert(error.message)
    }
  }

  const now = new Date()

  const filteredEvents = events.filter((event) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      event.title?.toLowerCase().includes(searchText) ||
      event.description?.toLowerCase().includes(searchText) ||
      event.location?.toLowerCase().includes(searchText)

    const eventDate = new Date(event.event_date)

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Upcoming' && eventDate >= now) ||
      (filter === 'Past' && eventDate < now)

    return matchesSearch && matchesFilter
  })

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 px-6 py-10">
        <div className="mx-auto max-w-6xl">

          <h1 className="mb-2 text-3xl font-bold text-gray-800">
            Events
          </h1>

          <p className="mb-8 text-gray-600">
            Explore upcoming events and activities.
          </p>

          {isAdmin && (
            <form
              onSubmit={handleSubmit}
              className="mb-10 rounded-xl bg-white p-6 shadow"
            >
              <h2 className="mb-5 text-xl font-semibold text-gray-800">
                {editingId ? 'Edit Event' : 'Add New Event'}
              </h2>

              <div className="grid gap-4 md:grid-cols-2">

                <input
                  type="text"
                  name="title"
                  placeholder="Event title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="rounded-lg border p-3"
                />

                <input
                  type="text"
                  name="location"
                  placeholder="Location"
                  value={form.location}
                  onChange={handleChange}
                  className="rounded-lg border p-3"
                />

                <input
                  type="datetime-local"
                  name="event_date"
                  value={form.event_date}
                  onChange={handleChange}
                  required
                  className="rounded-lg border p-3"
                />

                <textarea
                  name="description"
                  placeholder="Event description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows="3"
                  className="rounded-lg border p-3"
                />

              </div>

              <div className="mt-5 flex gap-3">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                  {editingId ? 'Update Event' : 'Add Event'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={clearForm}
                    className="rounded-lg bg-gray-200 px-5 py-2 text-gray-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="mb-6 flex flex-col gap-4 md:flex-row">

            <input
              type="text"
              placeholder="Search events by title, description or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border bg-white p-3"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border bg-white p-3"
            >
              <option value="All">All Events</option>
              <option value="Upcoming">Upcoming Events</option>
              <option value="Past">Past Events</option>
            </select>

          </div>

          {loading ? (
            <p className="text-gray-600">Loading events...</p>
          ) : filteredEvents.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-center text-gray-600 shadow">
              No events found.
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className="rounded-xl bg-white p-6 shadow transition hover:shadow-lg"
                >
                  <h2 className="mb-2 text-xl font-semibold text-gray-800">
                    {event.title}
                  </h2>

                  <p className="mb-3 text-sm text-gray-500">
                    {new Date(event.event_date).toLocaleString()}
                  </p>

                  {event.location && (
                    <p className="mb-3 text-sm text-blue-600">
                      📍 {event.location}
                    </p>
                  )}

                  <p className="mb-5 text-gray-600">
                    {event.description}
                  </p>

                  {isAdmin && (
                    <div className="flex gap-3 border-t pt-4">
                      <button
                        onClick={() => handleEdit(event)}
                        className="rounded bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(event.id)}
                        className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  )}

                </div>
              ))}

            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  )
}

export default Events