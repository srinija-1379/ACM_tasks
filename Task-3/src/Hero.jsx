import { Link } from 'react-router-dom'

function Hero() {
    return (
        <section className="bg-blue-200 min-h-[450px] flex flex-col items-center justify-center text-center px-6 py-16">

            <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-6">
                Welcome to Student Hub
            </h1>

            <p className="text-lg text-gray-700 max-w-2xl mb-8">
                Your one-stop platform for academic resources, events,
                announcements and everything you need for your student journey.
            </p>

            <div className="flex flex-wrap justify-center gap-4">

                <Link
                    to="/resources"
                    className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800 transition"
                >
                    Explore Resources
                </Link>

                <Link
                    to="/events"
                    className="bg-white text-blue-700 px-6 py-3 rounded-lg hover:bg-gray-100 transition"
                >
                    Discover Events
                </Link>

            </div>

        </section>
    )
}

export default Hero