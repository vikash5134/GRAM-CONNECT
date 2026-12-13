import { Link } from 'react-router-dom'
import { Facebook, Twitter, Instagram, Mail, Phone } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-earth-800 text-ivory-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-forest-500 rounded-xl flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                  <polyline points="9,22 9,12 15,12 15,22"/>
                </svg>
              </div>
              <div>
                <span className="text-lg font-bold text-white">Gram</span>
                <span className="text-lg font-bold text-terracotta-400">Connect</span>
              </div>
            </div>
            <p className="text-sm text-ivory-300 leading-relaxed mb-4">
              Empowering every village business digitally. Connecting rural vendors, customers, and delivery partners.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 bg-earth-700 rounded-lg hover:bg-forest-600 transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 bg-earth-700 rounded-lg hover:bg-forest-600 transition-colors">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 bg-earth-700 rounded-lg hover:bg-forest-600 transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Marketplace', to: '/marketplace' },
                { label: 'Bulk Orders', to: '/bulk-orders' },
                { label: 'Register as Vendor', to: '/vendor/register' },
                { label: 'Become a Delivery Partner', to: '/delivery/register' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-ivory-300 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Help Centre', to: '#' },
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms of Service', to: '/terms' },
                { label: 'Report Issue', to: '#' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-ivory-300 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-ivory-300">
                <Mail className="h-4 w-4 text-sage-300 flex-shrink-0" />
                support@gramconnect.in
              </li>
              <li className="flex items-center gap-2 text-sm text-ivory-300">
                <Phone className="h-4 w-4 text-sage-300 flex-shrink-0" />
                +91 98765 43210
              </li>
            </ul>
            <div className="mt-6 p-3 bg-earth-700 rounded-xl">
              <p className="text-xs text-ivory-300 font-medium">Tamil Nadu, India</p>
              <p className="text-xs text-ivory-400 mt-1">Operating in 50+ villages across TN</p>
            </div>
          </div>
        </div>

        <div className="border-t border-earth-700 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-ivory-400">
            © {new Date().getFullYear()} GramConnect. All rights reserved.
          </p>
          <p className="text-xs text-ivory-400">
            Made with ❤️ for rural India
          </p>
        </div>
      </div>
    </footer>
  )
}
