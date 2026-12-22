import { Link } from 'react-router-dom'
function Features() {
    const features = [
        {
            title: 'Study Resources',
            description: 'Access notes, previous question papers and useful study materials.',
            link: '/resources',
            button: 'Explore Resources'
        },
        {
            title: 'Events',
            description: 'Discover workshops, hackathons and upcoming technical events.',
            link: '/events',
            button: 'Explore Events'
        },
        {
            title: 'Announcements',
            description: 'Stay updated with important news and student announcements.',
            link: '/#announcements',
            button: 'View Announcements'
        }
    ]
    return (
        <section className="py-16 px-6 md:px-8 bg-white">

            <h2 className="text-3xl font-bold text-center text-blue-900 mb-10">
                What You'll Find Here
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {features.map((feature, index) => (
                    <div
                        key={index}
                        className="bg-blue-50 p-8 rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300"
                    >
                        <h3 className="text-xl font-bold text-blue-800 mb-4">
                            {feature.title}
                        </h3>

                        <p className="text-gray-600 mb-6">
                            {feature.description}
                        </p>

                        <Link
                            to={feature.link}
                            className="inline-block bg-blue-700 text-white px-5 py-2 rounded-lg hover:bg-blue-800 transition"
                        >
                            {feature.button}
                        </Link>
                    </div>
                ))}

            </div>

        </section>
    )
}
export default Features