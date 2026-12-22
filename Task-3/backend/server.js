const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
require('dotenv').config()
const pool = require('./db')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}))
app.use(express.json())

const uploadFolder = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true })
}
app.use('/uploads', express.static(uploadFolder))

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadFolder)
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1E9)

        const extension = path.extname(file.originalname).toLowerCase()

        cb(null, uniqueName + extension)
    }
})

const allowedExtensions = [
    '.pdf',
    '.doc',
    '.docx',
    '.ppt',
    '.pptx'
]

const allowedMimeTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
]

const upload = multer({
    storage,

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()

        if (
            allowedExtensions.includes(extension) &&
            allowedMimeTypes.includes(file.mimetype)
        ) {
            cb(null, true)
        } else {
            cb(new Error('Only PDF, DOC, DOCX, PPT and PPTX files are allowed.'))
        }
    }
})

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '7d'
        }
    )
}

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization

    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
        return res.status(401).json({
            message: 'Authentication required.'
        })
    }
    jwt.verify(token, process.env.JWT_SECRET, (error, user) => {
        if (error) {
            return res.status(403).json({
                message: 'Invalid or expired token.'
            })
        }

        req.user = user
        next()
    })
}

const adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access required.'
        })
    }

    next()
}

const safeUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
})

app.get('/', (req, res) => {
    res.send('Student Hub Backend is running!')
})

app.get('/api/db-test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()')

        res.json({
            message: 'Database connected successfully!',
            time: result.rows[0].now
        })
    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Database connection failed.'
        })
    }
})

app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body
        const normalizedEmail = email?.trim().toLowerCase()

        if (!name || !normalizedEmail || !password) {
            return res.status(400).json({
                message: 'Please fill in all fields.'
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters.'
            })
        }

        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        )

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: 'Email already registered.'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const result = await pool.query(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role`,
            [name, normalizedEmail, hashedPassword, 'student']
        )

        const user = result.rows[0]
        const token = generateToken(user)

        res.status(201).json({
            message: 'Registration successful!',
            user: safeUser(user),
            token
        })

    } catch (error) {
        console.error('Registration error:', error)

        res.status(500).json({
            message: 'Registration failed.'
        })
    }
})

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body
        const normalizedEmail = email?.trim().toLowerCase()

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                message: 'Please enter email and password.'
            })
        }

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [normalizedEmail]
        )

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            })
        }

        const user = result.rows[0]

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        )

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            })
        }

        const token = generateToken(user)

        res.json({
            message: 'Login successful!',
            user: safeUser(user),
            token
        })

    } catch (error) {
        console.error('Login error:', error)

        res.status(500).json({
            message: 'Login failed.'
        })
    }
})

app.get('/api/me', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, role
             FROM users
             WHERE id = $1`,
            [req.user.id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        res.json(result.rows[0])

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Unable to fetch user.'
        })
    }
})

app.get(
    '/api/admin/stats',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT
                    (SELECT COUNT(*)::int
                     FROM users
                     WHERE role = 'student') AS students,

                    (SELECT COUNT(*)::int
                     FROM announcements) AS announcements,

                    (SELECT COUNT(*)::int
                     FROM resources) AS resources,

                    (SELECT COUNT(*)::int
                     FROM events) AS events
            `)

            res.json(result.rows[0])

        } catch (error) {
            console.error('Statistics error:', error)

            res.status(500).json({
                message: 'Unable to fetch dashboard statistics.'
            })
        }
    }
)

app.get('/api/announcements', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM announcements ORDER BY created_at DESC'
        )

        res.json(result.rows)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Unable to fetch announcements.'
        })
    }
})

app.post(
    '/api/announcements',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const { title, content } = req.body

            if (!title || !content) {
                return res.status(400).json({
                    message: 'Title and content are required.'
                })
            }

            const result = await pool.query(
                `INSERT INTO announcements
                 (title, content, created_by)
                 VALUES ($1, $2, $3)
                 RETURNING *`,
                [title, content, req.user.id]
            )

            res.status(201).json(result.rows[0])

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to add announcement.'
            })
        }
    }
)

app.put(
    '/api/announcements/:id',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const { title, content } = req.body

            if (!title || !content) {
                return res.status(400).json({
                    message: 'Title and content are required.'
                })
            }

            const result = await pool.query(
                `UPDATE announcements
                 SET title = $1, content = $2
                 WHERE id = $3
                 RETURNING *`,
                [title, content, req.params.id]
            )

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Announcement not found.'
                })
            }

            res.json(result.rows[0])

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to update announcement.'
            })
        }
    }
)

app.delete(
    '/api/announcements/:id',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const result = await pool.query(
                'DELETE FROM announcements WHERE id = $1 RETURNING id',
                [req.params.id]
            )

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Announcement not found.'
                })
            }

            res.json({
                message: 'Announcement deleted successfully.'
            })

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to delete announcement.'
            })
        }
    }
)

app.get('/api/resources', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM resources ORDER BY created_at DESC'
        )

        res.json(result.rows)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Unable to fetch resources.'
        })
    }
})

app.post(
    '/api/resources/upload',
    authenticateToken,
    adminOnly,
    (req, res, next) => {
        upload.single('file')(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    message: error.message
                })
            }

            next()
        })
    },
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please select a file.'
            })
        }

        const baseUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`
        const fileUrl = `${baseUrl}/uploads/${req.file.filename}`

        res.status(201).json({
            message: 'File uploaded successfully!',
            file_url: fileUrl,
            filename: req.file.filename
        })
    }
)

app.post(
    '/api/resources',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const { title, description, category, file_url } = req.body

            if (!title || !description || !file_url) {
                return res.status(400).json({
                    message: 'Title, description and file URL are required.'
                })
            }

            const result = await pool.query(
                `INSERT INTO resources
                 (title, description, category, file_url, uploaded_by)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING *`,
                [
                    title,
                    description,
                    category || '',
                    file_url,
                    req.user.id
                ]
            )

            res.status(201).json(result.rows[0])

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to add resource.'
            })
        }
    }
)

app.put(
    '/api/resources/:id',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const { title, description, category, file_url } = req.body

            if (!title || !description || !file_url) {
                return res.status(400).json({
                    message: 'Title, description and file URL are required.'
                })
            }

            const result = await pool.query(
                `UPDATE resources
                 SET title = $1,
                     description = $2,
                     category = $3,
                     file_url = $4
                 WHERE id = $5
                 RETURNING *`,
                [
                    title,
                    description,
                    category || '',
                    file_url,
                    req.params.id
                ]
            )

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Resource not found.'
                })
            }

            res.json(result.rows[0])

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to update resource.'
            })
        }
    }
)

app.delete(
    '/api/resources/:id',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const result = await pool.query(
                'DELETE FROM resources WHERE id = $1 RETURNING id',
                [req.params.id]
            )

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Resource not found.'
                })
            }

            res.json({
                message: 'Resource deleted successfully.'
            })

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to delete resource.'
            })
        }
    }
)

app.get('/api/events', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM events ORDER BY event_date ASC'
        )

        res.json(result.rows)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Unable to fetch events.'
        })
    }
})

app.post(
    '/api/events',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const { title, description, location, event_date } = req.body

            if (!title || !description || !event_date) {
                return res.status(400).json({
                    message: 'Title, description and event date are required.'
                })
            }

            const result = await pool.query(
                `INSERT INTO events
                 (title, description, location, event_date, created_by)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING *`,
                [
                    title,
                    description,
                    location || '',
                    event_date,
                    req.user.id
                ]
            )

            res.status(201).json(result.rows[0])

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to add event.'
            })
        }
    }
)

app.put(
    '/api/events/:id',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const { title, description, location, event_date } = req.body

            if (!title || !description || !event_date) {
                return res.status(400).json({
                    message: 'Title, description and event date are required.'
                })
            }

            const result = await pool.query(
                `UPDATE events
                 SET title = $1,
                     description = $2,
                     location = $3,
                     event_date = $4
                 WHERE id = $5
                 RETURNING *`,
                [
                    title,
                    description,
                    location || '',
                    event_date,
                    req.params.id
                ]
            )

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Event not found.'
                })
            }

            res.json(result.rows[0])

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to update event.'
            })
        }
    }
)

app.delete(
    '/api/events/:id',
    authenticateToken,
    adminOnly,
    async (req, res) => {
        try {
            const result = await pool.query(
                'DELETE FROM events WHERE id = $1 RETURNING id',
                [req.params.id]
            )

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Event not found.'
                })
            }

            res.json({
                message: 'Event deleted successfully.'
            })

        } catch (error) {
            console.error(error)

            res.status(500).json({
                message: 'Unable to delete event.'
            })
        }
    }
)

app.use((error, req, res, next) => {
    console.error('Server error:', error)

    res.status(500).json({
        message: 'Internal server error.'
    })
})

app.listen(PORT, () => {
    console.log(`Student Hub backend running on port ${PORT}`)
})