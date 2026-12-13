import { Link } from 'react-router-dom'
import { Search, ArrowRight, Store, Users, Truck, Star, MapPin, ShoppingBag, TrendingUp, Leaf } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const CATEGORIES = [
  { name: 'Vegetables', emoji: '🥦', color: 'bg-forest-50 text-forest-700' },
  { name: 'Fruits', emoji: '🍎', color: 'bg-terracotta-50 text-terracotta-700' },
  { name: 'Dairy', emoji: '🥛', color: 'bg-gold-50 text-gold-700' },
  { name: 'Grocery', emoji: '🛒', color: 'bg-sage-100 text-earth-700' },
  { name: 'Flowers', emoji: '🌸', color: 'bg-pink-50 text-pink-700' },
  { name: 'Farm Products', emoji: '🌾', color: 'bg-gold-50 text-gold-700' },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Find Your Village', desc: 'Search for vendors and products available in your village or nearby areas.', icon: MapPin },
  { step: '02', title: 'Browse & Order', desc: 'Discover local shops, compare prices, and place your order in minutes.', icon: ShoppingBag },
  { step: '03', title: 'Pickup or Delivery', desc: 'Choose to pick up from the shop or get it delivered right to your door.', icon: Truck },
]

const TESTIMONIALS = [
  { name: 'Murugan Selvam', role: 'Vegetable Vendor, Sivaganga', text: 'GramConnect has helped me reach customers in neighbouring villages. My daily sales doubled in 3 months.', rating: 5 },
  { name: 'Kavitha Ramasamy', role: 'Customer, Karur', text: 'I can now order fresh vegetables from the village market without leaving home. Great for working mothers!', rating: 5 },
  { name: 'Senthil Kumar', role: 'Delivery Partner, Madurai', text: 'Flexible hours, transparent earnings. I make ₹600–900 daily delivering within my village cluster.', rating: 5 },
]

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchQuery)}`)
    } else {
      navigate('/marketplace')
    }
  }

  return (
    <div className="min-h-screen bg-ivory-100">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-forest-700 via-forest-600 to-forest-500 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-gold-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-terracotta-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-forest-500/50 border border-forest-400/50 rounded-full px-4 py-1.5 mb-6">
              <Leaf className="h-3.5 w-3.5 text-gold-300" />
              <span className="text-xs font-medium text-gold-200">Empowering Village Businesses</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Your Village.{' '}
              <span className="text-gold-300">Your Businesses.</span>{' '}
              One Digital Marketplace.
            </h1>
            <p className="text-lg text-forest-100 mb-10 leading-relaxed max-w-2xl">
              Discover local shops, support small businesses, and bring your village marketplace closer to home. Fresh produce, genuine prices, trusted vendors.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex gap-3 max-w-xl">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search vegetables, dairy, groceries..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-earth-800 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-gold-400 text-sm"
                />
              </div>
              <Button type="submit" variant="gold" size="lg" className="px-6">
                Search
              </Button>
            </form>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link to="/marketplace">
                <Button variant="ivory" size="lg">
                  <Store className="h-4 w-4 mr-2" /> Explore Local Shops
                </Button>
              </Link>
              <Link to="/vendor/register">
                <Button variant="terracotta" size="lg">
                  Register Your Business <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative bg-forest-800/50 border-t border-forest-500/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { label: 'Villages', value: '50+' },
                { label: 'Active Vendors', value: '500+' },
                { label: 'Products', value: '5,000+' },
                { label: 'Happy Customers', value: '10,000+' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-gold-300">{stat.value}</p>
                  <p className="text-xs text-forest-200 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title">Browse by Category</h2>
          <p className="text-muted mt-2">Find exactly what you need from your village market</p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
              className={`${cat.color} rounded-2xl p-5 text-center hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 group`}
            >
              <div className="text-3xl mb-2">{cat.emoji}</div>
              <p className="text-xs font-semibold">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">How GramConnect Works</h2>
            <p className="text-muted mt-2">Three simple steps to access your village marketplace</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.step} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-forest-50 rounded-2xl mb-5 mx-auto">
                  <step.icon className="h-7 w-7 text-forest-600" />
                </div>
                <div className="text-xs font-bold text-terracotta-500 mb-1">{step.step}</div>
                <h3 className="text-lg font-semibold text-earth-800 mb-2">{step.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits for vendors */}
      <section className="py-16 bg-gradient-to-br from-forest-50 to-sage-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold text-terracotta-500 uppercase tracking-wider">For Vendors</span>
              <h2 className="section-title mt-2 mb-4">Grow Your Village Business Digitally</h2>
              <p className="text-muted mb-8 leading-relaxed">
                GramConnect gives rural vendors the tools to manage products, track orders, handle customer credit, and reach more customers — all from a simple mobile-friendly dashboard.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Store, title: 'Digital Storefront', desc: 'Create your online shop in minutes with photos and prices.' },
                  { icon: TrendingUp, title: 'Sales Analytics', desc: 'Track revenue, bestsellers, and growth trends.' },
                  { icon: Users, title: 'Customer Credit Ledger', desc: 'Manage credit accounts and repayments digitally.' },
                  { icon: Truck, title: 'Shared Delivery Network', desc: 'Coordinate deliveries with local delivery partners.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <item.icon className="h-5 w-5 text-forest-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-earth-800 text-sm">{item.title}</h4>
                      <p className="text-muted text-xs mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link to="/vendor/register">
                  <Button size="lg">
                    Register Your Business <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Avg. Daily Orders', value: '25+', sub: 'per active vendor', color: 'bg-forest-600' },
                { label: 'Monthly Revenue', value: '₹45K', sub: 'average vendor', color: 'bg-terracotta-500' },
                { label: 'Customer Reach', value: '5x', sub: 'vs offline', color: 'bg-gold-400' },
                { label: 'Setup Time', value: '< 30 min', sub: 'to go live', color: 'bg-sage-400' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-card">
                  <div className={`w-2 h-6 ${stat.color} rounded-full mb-3`} />
                  <p className="text-2xl font-bold text-earth-800">{stat.value}</p>
                  <p className="text-xs font-medium text-earth-700 mt-0.5">{stat.label}</p>
                  <p className="text-xs text-muted">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Community Bulk Orders section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-gold-50 to-terracotta-50 rounded-3xl p-10 border border-gold-200">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-gold-100 rounded-full px-4 py-1.5 mb-4">
                <Users className="h-4 w-4 text-gold-600" />
                <span className="text-xs font-medium text-gold-700">New Feature</span>
              </div>
              <h2 className="text-3xl font-bold text-earth-800 mb-4">Community Bulk Ordering</h2>
              <p className="text-muted leading-relaxed mb-6">
                Join your neighbours to place bulk orders together and get better prices. Create campaigns, track progress, and save more as a community.
              </p>
              <Link to="/bulk-orders">
                <Button variant="gold" size="lg">
                  Explore Bulk Orders <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-ivory-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Voices from the Village</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 shadow-card border border-ivory-200">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-gold-400 fill-gold-400" />
                  ))}
                </div>
                <p className="text-sm text-earth-700 leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-forest-100 rounded-full flex items-center justify-center text-forest-700 text-sm font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-earth-800">{t.name}</p>
                    <p className="text-xs text-muted">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-forest-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to join the village marketplace?</h2>
          <p className="text-forest-200 mb-8">Whether you're a vendor, customer, or delivery partner — GramConnect is for you.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register">
              <Button variant="gold" size="xl">Start as Customer</Button>
            </Link>
            <Link to="/vendor/register">
              <Button variant="ivory" size="xl">Register as Vendor</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
