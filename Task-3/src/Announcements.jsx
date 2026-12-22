import { useEffect, useState } from 'react'
import { API } from './config'

function Announcements() {
  const [announcements, setAnnouncements] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const isAdmin = user?.role === 'admin'

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(`${API}/announcements`)
      const data = await response.json()
      setAnnouncements(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching announcements:', error)
      alert('Unable to load announcements.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const clearForm = () => {
    setTitle('')
    setContent('')
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!token) {
      alert('Please log in as an admin.')
      return
    }

    try {
      const response = await fetch(
        editingId
          ? `${API}/announcements/${editingId}`
          : `${API}/announcements`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ title, content })
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save announcement.')
      }

      alert(editingId
        ? 'Announcement updated successfully!'
        : 'Announcement added successfully!'
      )

      clearForm()
      fetchAnnouncements()
    } catch (error) {
      alert(error.message)
    }
  }

  const handleEdit = (announcement) => {
    setTitle(announcement.title)
    setContent(announcement.content)
    setEditingId(announcement.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return
    }

    try {
      const response = await fetch(
        `${API}/announcements/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to delete announcement.')
      }

      alert('Announcement deleted successfully!')
      fetchAnnouncements()
    } catch (error) {
      alert(error.message)
    }
  }

  const filteredAnnouncements = announcements.filter((announcement) =>
    `${announcement.title} ${announcement.content}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <section id="announcements" className="bg-gray-50 px-6 py-10 scroll-mt-20">
      <div className="mx-auto max-w-6xl">

        <h2 className="mb-2 text-3xl font-bold text-gray-800">
          Announcements
        </h2>

        <p className="mb-6 text-gray-600">
          Stay updated with the latest news and announcements.
        </p>

        {isAdmin && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-xl bg-white p-6 shadow"
          >
            <h3 className="mb-4 text-xl font-semibold">
              {editingId ? 'Edit Announcement' : 'Add Announcement'}
            </h3>

            <input
              type="text"
              placeholder="Announcement title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="mb-4 w-full rounded-lg border p-3"
            />

            <textarea
              placeholder="Announcement content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows="4"
              className="mb-4 w-full rounded-lg border p-3"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                {editingId ? 'Update' : 'Publish'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={clearForm}
                  className="rounded-lg bg-gray-200 px-5 py-2"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        <input
          type="text"
          placeholder="Search announcements..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-6 w-full rounded-lg border bg-white p-3"
        />

        {loading ? (
          <p>Loading announcements...</p>
        ) : filteredAnnouncements.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-center text-gray-600 shadow">
            No announcements found.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">

            {filteredAnnouncements.map((announcement) => (
              <div
                key={announcement.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <h3 className="mb-2 text-xl font-semibold text-gray-800">
                  {announcement.title}
                </h3>

                <p className="mb-4 text-gray-600">
                  {announcement.content}
                </p>

                {announcement.created_at && (
                  <p className="mb-4 text-sm text-gray-400">
                    {new Date(announcement.created_at).toLocaleString()}
                  </p>
                )}

                {isAdmin && (
                  <div className="flex gap-3 border-t pt-4">
                    <button
                      onClick={() => handleEdit(announcement)}
                      className="rounded bg-yellow-500 px-4 py-2 text-white"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(announcement.id)}
                      className="rounded bg-red-600 px-4 py-2 text-white"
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
    </section>
  )
}

export default Announcements