import Navbar from '../Navbar'
import Footer from '../Footer'
import { useState, useEffect } from 'react'
import { API } from '../config'

function Resources() {
    const [resources, setResources] = useState([])
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState('')
    const [file, setFile] = useState(null)
    const [fileUrl, setFileUrl] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [search, setSearch] = useState('')
    const [filterCategory, setFilterCategory] = useState('All')
    const [loading, setLoading] = useState(false)

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const isAdmin = user?.role === 'admin'
    const token = localStorage.getItem('token')

    const fetchResources = async () => {
        try {
            const response = await fetch(`${API}/resources`)
            const data = await response.json()

            if (response.ok) {
                setResources(data)
            }
        } catch (error) {
            console.error('Error fetching resources:', error)
        }
    }

    useEffect(() => {
        fetchResources()
    }, [])

    const clearForm = () => {
        setTitle('')
        setDescription('')
        setCategory('')
        setFile(null)
        setFileUrl('')
        setEditingId(null)
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!editingId && !file) {
            alert('Please select a file to upload.')
            return
        }

        setLoading(true)

        try {
            let uploadedFileUrl = fileUrl

            if (file) {
                const formData = new FormData()
                formData.append('file', file)

                const uploadResponse = await fetch(
                    `${API}/resources/upload`,
                    {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        body: formData
                    }
                )

                const uploadData = await uploadResponse.json()

                if (!uploadResponse.ok) {
                    alert(uploadData.message || 'File upload failed.')
                    return
                }

                uploadedFileUrl = uploadData.file_url
            }

            const response = await fetch(
                `${API}/resources${editingId ? `/${editingId}` : ''}`,
                {
                    method: editingId ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title,
                        description,
                        category,
                        file_url: uploadedFileUrl
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                alert(data.message || 'Unable to save resource.')
                return
            }

            await fetchResources()
            clearForm()

            alert(editingId ? 'Resource updated successfully!' : 'Resource uploaded successfully!')

        } catch (error) {
            console.error('Error saving resource:', error)
            alert('Could not connect to the backend.')
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (resource) => {
        setEditingId(resource.id)
        setTitle(resource.title)
        setDescription(resource.description || '')
        setCategory(resource.category || '')
        setFileUrl(resource.file_url || '')
        setFile(null)

        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resource?')) {
            return
        }

        try {
            const response = await fetch(
                `${API}/resources/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                alert(data.message || 'Unable to delete resource.')
                return
            }

            await fetchResources()
            alert('Resource deleted successfully!')

        } catch (error) {
            console.error('Delete error:', error)
        }
    }

    const categories = [
        ...new Set(resources.map(item => item.category).filter(Boolean))
    ]

    const filteredResources = resources.filter(resource => {
        const searchText = search.toLowerCase()

        const matchesSearch =
            resource.title.toLowerCase().includes(searchText) ||
            (resource.description || '').toLowerCase().includes(searchText)

        const matchesCategory =
            filterCategory === 'All' ||
            resource.category === filterCategory

        return matchesSearch && matchesCategory
    })

    return (
        <div>
            <Navbar />

            <section className="min-h-screen bg-blue-50 p-6 md:p-10">

                <h1 className="text-4xl font-bold text-blue-900 mb-4">
                    Study Resources
                </h1>

                <p className="text-gray-700 mb-8">
                    Find notes, previous question papers and study materials here.
                </p>

                {isAdmin && (
                    <form
                        onSubmit={handleSubmit}
                        className="bg-white p-6 rounded-xl shadow mb-10 max-w-2xl"
                    >
                        <h2 className="text-2xl font-bold text-blue-900 mb-5">
                            {editingId ? 'Edit Resource' : 'Upload Study Resource'}
                        </h2>

                        <input
                            type="text"
                            placeholder="Resource Title"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                            className="w-full border p-3 rounded mb-4"
                        />

                        <textarea
                            placeholder="Description"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            required
                            className="w-full border p-3 rounded mb-4"
                        />

                        <input
                            type="text"
                            placeholder="Category"
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                            required
                            className="w-full border p-3 rounded mb-4"
                        />

                        <label className="block font-medium mb-2">
                            Upload File (PDF, DOC, DOCX, PPT, PPTX)
                        </label>

                        <input
                            type="file"
                            accept=".pdf,.doc,.docx,.ppt,.pptx"
                            onChange={e => setFile(e.target.files[0] || null)}
                            className="w-full border p-3 rounded mb-4"
                        />

                        {editingId && (
                            <p className="text-sm text-gray-600 mb-4">
                                Leave the file selection empty to keep the existing file.
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-700 text-white px-6 py-3 rounded hover:bg-blue-800 disabled:opacity-50"
                        >
                            {loading
                                ? 'Please wait...'
                                : editingId
                                    ? 'Update Resource'
                                    : 'Upload Resource'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={clearForm}
                                className="bg-gray-500 text-white px-6 py-3 rounded ml-3"
                            >
                                Cancel
                            </button>
                        )}
                    </form>
                )}

                <div className="bg-white p-5 rounded-xl shadow mb-8 flex flex-col md:flex-row gap-4">

                    <input
                        type="text"
                        placeholder="Search resources..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="border p-3 rounded-lg flex-1"
                    />

                    <select
                        value={filterCategory}
                        onChange={e => setFilterCategory(e.target.value)}
                        className="border p-3 rounded-lg"
                    >
                        <option value="All">All Categories</option>

                        {categories.map(item => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                    {filteredResources.length === 0 ? (
                        <p className="text-gray-600">No resources found.</p>
                    ) : (
                        filteredResources.map(resource => (
                            <div
                                key={resource.id}
                                className="bg-white p-6 rounded-xl shadow"
                            >
                                <h3 className="text-xl font-bold text-blue-900 mb-2">
                                    {resource.title}
                                </h3>

                                <p className="text-gray-700 mb-3">
                                    {resource.description}
                                </p>

                                <p className="text-sm text-gray-600 mb-4">
                                    Category: {resource.category}
                                </p>

                                <a
                                    href={resource.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-700 underline"
                                >
                                    View / Download Resource
                                </a>

                                {isAdmin && (
                                    <div className="mt-5 flex gap-2">
                                        <button
                                            onClick={() => handleEdit(resource)}
                                            className="bg-yellow-500 text-white px-4 py-2 rounded"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(resource.id)}
                                            className="bg-red-600 text-white px-4 py-2 rounded"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}

                </div>

            </section>

            <Footer />
        </div>
    )
}

export default Resources