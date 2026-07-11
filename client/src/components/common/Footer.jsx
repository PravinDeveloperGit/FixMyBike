import { Link } from "react-router-dom";
import { Wrench, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-primary/20 p-2 rounded-xl">
                <Wrench className="w-6 h-6 text-primary" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">
                FixMy<span className="text-primary">Bike</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400">
              The fastest way to get your bike fixed. Real-time booking for
              roadside assistance and regular maintenance.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="hover:text-primary transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="hover:text-primary transition-colors text-sm">About Us</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-primary transition-colors text-sm">Our Services</Link>
              </li>
              <li>
                <Link to="/mechanics" className="hover:text-primary transition-colors text-sm">For Mechanics</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary transition-colors text-sm">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/privacy" className="hover:text-primary transition-colors text-sm">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-primary transition-colors text-sm">Terms of Service</Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-primary transition-colors text-sm">Cookie Policy</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li>Support: support@fixmybike.com</li>
              <li>Phone: +1 (555) 123-4567</li>
              <li>Address: 123 Bike Street, Moto City</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} FixMyBike. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
