import Link from 'next/link';

const features = [
  {
    title: "AI Meeting Assistant",
    description: "Real-time transcription, automated summaries, and action item tracking powered by advanced AI.",
    icon: "🤖",
    color: "from-purple-500 to-pink-500",
    link: "/features/ai-assistant"
  },
  {
    title: "Code Collaboration",
    description: "Real-time code editing, pair programming, and debugging sessions right in your meeting.",
    icon: "💻",
    color: "from-blue-500 to-cyan-500",
    link: "/features/code-collab"
  },
  {
    title: "Smart Recording",
    description: "AI-generated chapter markers, searchable transcripts, and automatic highlight reels.",
    icon: "🎥",
    color: "from-green-500 to-emerald-500",
    link: "/features/smart-recording"
  },
  {
    title: "Advanced Whiteboard",
    description: "Interactive whiteboard with AI shape recognition and real-time collaboration tools.",
    icon: "🖊️",
    color: "from-orange-500 to-red-500",
    link: "/features/whiteboard"
  },
  {
    title: "Breakout Rooms",
    description: "AI-powered room assignments and seamless transitions between group discussions.",
    icon: "🚪",
    color: "from-indigo-500 to-purple-500",
    link: "/features/breakout-rooms"
  },
  {
    title: "Meeting Analytics",
    description: "Engagement metrics, participation insights, and productivity tracking.",
    icon: "📊",
    color: "from-teal-500 to-blue-500",
    link: "/features/analytics"
  }
];

export default function FeatureGrid() {
  return (
    <section className="relative py-20 px-4 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Why Choose <span className="text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text">CollabSpace</span>?
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            We've reimagined video collaboration from the ground up with powerful AI features 
            that make every meeting more productive and engaging.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:scale-105 hover:rotate-1"
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-10 group-hover:opacity-20 transition-opacity duration-500`}></div>
              
              {/* Glass Card */}
              <div className="relative glass rounded-2xl p-8 h-full border border-white/10 group-hover:border-white/30 transition-all duration-500">
                {/* Icon */}
                <div className="text-4xl mb-6 transform group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-300 group-hover:to-pink-300 group-hover:bg-clip-text transition-all duration-300">
                  {feature.title}
                </h3>
                
                <p className="text-gray-300 mb-6 leading-relaxed">
                  {feature.description}
                </p>

                {/* Learn More Link */}
                <Link 
                  href={feature.link}
                  className="inline-flex items-center gap-2 text-purple-300 hover:text-purple-200 font-medium group/link transition-colors duration-300"
                >
                  Learn more
                  <svg 
                    className="w-4 h-4 group-hover/link:translate-x-1 transition-transform duration-300" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                {/* Hover Effect */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="inline-flex flex-col sm:flex-row gap-4 items-center glass rounded-2xl px-8 py-6 border border-white/20">
            <span className="text-white text-lg font-semibold">
              Ready to experience the future of collaboration?
            </span>
            <Link 
              href="/create-meeting"
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:scale-105 transition-transform duration-300 hover:shadow-2xl"
            >
              Start Your First Meeting
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}