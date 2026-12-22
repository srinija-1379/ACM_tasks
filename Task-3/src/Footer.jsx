import { Link } from 'react-router-dom'

function Footer() {
    return (
        <footer className="bg-blue-950 text-white px-8 py-10">

            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* About */}

                <div>
                    <h2 className="text-2xl font-bold mb-3">
                        Student Hub
                    </h2>

                    <p className="text-blue-200 leading-relaxed">
                        Your platform for learning, academic resources,
                        announcements and student opportunities.
                    </p>
                </div>

                {/* Quick Links */}

                <div>
                    <h3 className="font-semibold text-lg mb-3">
                        Quick Links
                    </h3>

                    <div className="flex flex-col gap-2 text-blue-200">

                        <Link to="/" className="hover:text-white transition">
                            Home
                        </Link>

                        <Link to="/resources" className="hover:text-white transition">
                            Resources
                        </Link>

                        <Link to="/events" className="hover:text-white transition">
                            Events
                        </Link>

                        <Link
                            to="/#announcements"
                            className="hover:text-white transition"
                        >
                            Announcements
                        </Link>

                        <Link to="/login" className="hover:text-white transition">
                            Login
                        </Link>

                    </div>
                </div>

                {/* Contact */}

                <div>
                    <h3 className="font-semibold text-lg mb-3">
                        Contact
                    </h3>

                    <p className="text-blue-200">
                        Email: studenthub@example.com
                    </p>
                </div>

            </div>

            <hr className="border-blue-800 my-8" />

            <p className="text-center text-blue-200 text-sm">
                © 2026 Student Hub. All rights reserved.
            </p>

        </footer>
    )
}

export default Footer