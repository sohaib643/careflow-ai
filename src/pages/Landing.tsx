import { Link } from 'react-router-dom';
import { Activity, Bot, Shield, Zap, Users, Building2, CheckCircle2 } from 'lucide-react';

export function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-200">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold tracking-tight text-slate-900">
                CareFlow <span className="text-blue-600">AI</span>
              </span>
            </div>
            <div className="hidden md:flex space-x-8 items-center">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Features</a>
              <a href="#solutions" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Solutions</a>
              <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Pricing</a>
              <Link to="/login" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">Sign in</Link>
              <Link to="/login" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-all hover:shadow-md">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white py-20 lg:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-blue-600/20 blur-3xl" />
          <div className="absolute -bottom-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-teal-500/20 blur-3xl" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-sm font-medium mb-8">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2"></span>
            Introducing CareFlow AI 2.0
          </div>
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            Smarter Care. <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">
              Simpler Flow.
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-slate-300 mb-10 leading-relaxed">
            The next-generation Hospital Management System powered by AI. Manage multiple facilities, automate clinical workflows, and optimize patient care from a single, unified platform.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link to="/login" className="px-8 py-4 text-base font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-lg hover:shadow-blue-600/25 transition-all w-full sm:w-auto">
              Start Free Trial
            </Link>
            <a href="#features" className="px-8 py-4 text-base font-semibold text-slate-300 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors w-full sm:w-auto">
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight sm:text-4xl">Everything you need to run a modern hospital</h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">An end-to-end platform combining clinical, financial, and administrative operations.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:border-blue-100 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Multi-Tenant Architecture</h3>
              <p className="text-slate-600 leading-relaxed">Manage multiple hospital branches or clinic locations from a single master dashboard with strict data isolation.</p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:border-teal-100 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">AI Clinical Assistant</h3>
              <p className="text-slate-600 leading-relaxed">Get instant insights on operations, check inventory levels, and query appointments using natural language.</p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:border-indigo-100 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Enterprise RBAC</h3>
              <p className="text-slate-600 leading-relaxed">Strict Role-Based Access Control ensuring Doctors, Nurses, and Accountants only see what they need.</p>
            </div>

            {/* Feature 4 */}
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:border-blue-100 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Pharmacy & Labs</h3>
              <p className="text-slate-600 leading-relaxed">Integrated inventory management for medicines and complete workflow tracking for laboratory orders.</p>
            </div>

            {/* Feature 5 */}
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:border-teal-100 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Patient Portal</h3>
              <p className="text-slate-600 leading-relaxed">Comprehensive electronic health records (EHR), appointment history, and digital prescriptions.</p>
            </div>

            {/* Feature 6 */}
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:border-indigo-100 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Automated Billing</h3>
              <p className="text-slate-600 leading-relaxed">Seamlessly generate invoices from consultations, lab tests, and pharmacy purchases. Track payments effortlessly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section (Simple) */}
      <section id="pricing" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight sm:text-4xl mb-4">Simple, transparent pricing</h2>
          <p className="text-lg text-slate-600 mb-16 max-w-2xl mx-auto">Choose the plan that fits your facility's size and needs.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {/* Starter */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Clinic Starter</h3>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-slate-900">$199</span>
                <span className="text-slate-500">/mo</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 shrink-0" /><span className="text-slate-600">Up to 5 Doctors</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 shrink-0" /><span className="text-slate-600">Basic EHR & Appointments</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 shrink-0" /><span className="text-slate-600">Standard Support</span></li>
              </ul>
              <Link to="/login" className="block w-full py-3 px-4 text-center text-blue-600 bg-blue-50 font-semibold rounded-xl hover:bg-blue-100 transition-colors">Start Free Trial</Link>
            </div>
            
            {/* Professional */}
            <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-xl relative transform md:-translate-y-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-teal-400 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-sm">
                Most Popular
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Hospital Pro</h3>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white">$499</span>
                <span className="text-slate-400">/mo</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-teal-400 mr-2 shrink-0" /><span className="text-slate-300">Up to 50 Doctors</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-teal-400 mr-2 shrink-0" /><span className="text-slate-300">Pharmacy & Labs Included</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-teal-400 mr-2 shrink-0" /><span className="text-slate-300">AI Assistant Features</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-teal-400 mr-2 shrink-0" /><span className="text-slate-300">24/7 Priority Support</span></li>
              </ul>
              <Link to="/login" className="block w-full py-3 px-4 text-center text-white bg-blue-600 font-semibold rounded-xl hover:bg-blue-500 transition-colors">Start Free Trial</Link>
            </div>
            
            {/* Enterprise */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Enterprise</h3>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-slate-900">Custom</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 shrink-0" /><span className="text-slate-600">Unlimited Staff</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 shrink-0" /><span className="text-slate-600">Multi-branch Management</span></li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 shrink-0" /><span className="text-slate-600">Custom API Integrations</span></li>
              </ul>
              <Link to="/login" className="block w-full py-3 px-4 text-center text-slate-700 bg-slate-100 font-semibold rounded-xl hover:bg-slate-200 transition-colors">Contact Sales</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            <Activity className="h-6 w-6 text-blue-600" />
            <span className="ml-2 text-lg font-bold tracking-tight text-slate-900">CareFlow AI</span>
          </div>
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} CareFlow AI Systems. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
