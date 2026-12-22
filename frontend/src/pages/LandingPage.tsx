import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, Database, Brain, Layers, MessageSquare, 
  BarChart3, Package, Zap, ArrowRight, CheckCircle2,
  Target, Users, LineChart, FileText, Bot, Search
} from 'lucide-react';
import { ChocolateGrid, CaramelDrip, CocoaBean } from '../components/ui/Motifs';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: TrendingUp,
      title: 'Sales Analytics',
      description: 'Real-time performance tracking and insights across all product lines',
      color: 'caramel',
    },
    {
      icon: Brain,
      title: 'AI Predictions',
      description: 'Advanced machine learning models for accurate demand forecasting',
      color: 'gold',
    },
    {
      icon: Layers,
      title: 'NPD Pipeline',
      description: 'Streamline new product development from concept to launch',
      color: 'berry',
    },
    {
      icon: Database,
      title: 'Knowledge Base',
      description: 'Intelligent data repository with semantic search capabilities',
      color: 'mint',
    },
    {
      icon: MessageSquare,
      title: 'AI Chat Assistant',
      description: 'Interactive AI agent for instant insights and analysis',
      color: 'cocoa',
    },
    {
      icon: BarChart3,
      title: 'Product Intelligence',
      description: 'Comprehensive product analytics and market insights',
      color: 'caramel',
    }
  ];

  const benefits = [
    { icon: Target, text: 'Reduce time-to-market by 40%' },
    { icon: TrendingUp, text: 'Improve forecast accuracy up to 95%' },
    { icon: Users, text: 'Enhance team collaboration' },
    { icon: Zap, text: 'Automate repetitive tasks' },
  ];

  const stats = [
    { value: '1,247', label: 'Products Tracked', icon: Package },
    { value: '95%', label: 'Prediction Accuracy', icon: Target },
    { value: '4', label: 'AI Models Active', icon: Brain },
    { value: 'Live', label: 'Real-time Data', icon: Zap },
  ];

  return (
    <div className="w-full h-full overflow-y-auto bg-canvas">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-cocoa-hero">
        <ChocolateGrid opacity={0.8} />
        <CaramelDrip className="absolute -top-2 right-0 w-[420px]" />

        <div className="max-w-[1400px] mx-auto px-8 py-16 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/50 text-gold text-xs font-semibold uppercase tracking-[0.16em] mb-6">
              ✦ Confectionery Intelligence
            </div>

            <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4 leading-tight">
              Craft the next{' '}
              <span className="bg-gradient-to-r from-[#F3D08A] via-gold to-caramel bg-clip-text text-transparent">
                bestselling
              </span>{' '}
              bar.
            </h1>

            <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#F3D08A] mb-6 leading-tight">
              AI-Powered Intelligence for FMCG Innovation
            </h2>

            <p className="text-xl text-[#CDBBA8] leading-relaxed mb-8 max-w-3xl mx-auto">
              Transform your product development journey with cutting-edge AI analytics, 
              predictive insights, and intelligent automation specifically designed for the confectionery industry.
            </p>

            <div className="flex items-center justify-center gap-4 mb-12">
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-primary group px-8 py-4 text-lg flex items-center gap-2"
              >
                Open Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/products')}
                className="px-8 py-4 bg-transparent text-white rounded-xl font-semibold text-lg border-2 border-white/30 hover:bg-white/10 hover:border-gold/60 transition-all duration-300"
              >
                Explore Products
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {stats.map((stat, idx) => (
                <div key={idx} className="bg-white/5 border border-gold/20 backdrop-blur rounded-xl p-4">
                  <stat.icon className="w-6 h-6 text-gold mx-auto mb-2" />
                  <div className="font-display text-2xl font-bold text-[#F3D08A] mb-1">{stat.value}</div>
                  <div className="text-sm text-[#CDBBA8]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-canvas">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold/15 text-caramel rounded-full font-semibold text-sm mb-4">
              <Zap className="w-4 h-4" />
              Powerful Features
            </div>
            <h2 className="font-display text-4xl font-bold text-ink mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted max-w-2xl mx-auto">
              Comprehensive tools and insights to accelerate your confectionery product development
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              const tints = [
                'bg-caramel/10 text-caramel',
                'bg-gold/15 text-caramel',
                'bg-berry/10 text-berry',
                'bg-mint/10 text-mint',
                'bg-cocoa/10 text-cocoa',
              ];
              const tint = tints[idx % tints.length];

              return (
                <div
                  key={idx}
                  className="group card card-hover p-6"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`p-3 rounded-xl ${tint} transition-all duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-bold text-ink mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-surface">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold/15 text-caramel rounded-full font-semibold text-sm mb-4">
                <CheckCircle2 className="w-4 h-4" />
                Why Choose Aegis
              </div>
              <h2 className="font-display text-4xl font-bold text-ink mb-6">
                Accelerate Your Product Innovation
              </h2>
              <p className="text-lg text-muted mb-8 leading-relaxed">
                Aegis combines the power of artificial intelligence with deep industry expertise 
                to help you make data-driven decisions faster and with greater confidence.
              </p>

              <div className="space-y-4">
                {benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 bg-surface-2 rounded-xl border border-line">
                    <div className="p-2 bg-mint/10 rounded-lg">
                      <benefit.icon className="w-5 h-5 text-mint" />
                    </div>
                    <span className="text-ink font-semibold">{benefit.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="relative overflow-hidden bg-cocoa-hero rounded-3xl p-8 border border-gold/20 shadow-lift">
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <CocoaBean className="w-10 h-10 text-gold opacity-70 -rotate-12" />
                    <CocoaBean className="w-20 h-20 text-gold" />
                    <CocoaBean className="w-10 h-10 text-gold opacity-70 rotate-12" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mb-2">Sweet Success Awaits</h3>
                  <p className="text-[#CDBBA8]">Join the future of confectionery innovation</p>
                </div>
                
                <div className="bg-surface rounded-2xl p-6 shadow-lift">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-mint/10 rounded-full flex items-center justify-center">
                      <Bot className="w-6 h-6 text-mint" />
                    </div>
                    <div>
                      <div className="font-bold text-ink">AI-Powered Insights</div>
                      <div className="text-sm text-muted">24/7 Intelligent Analysis</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Analysis Complete</span>
                      <span className="text-mint font-semibold">100%</span>
                    </div>
                    <div className="w-full bg-surface-2 rounded-full h-2">
                      <div className="bg-mint h-2 rounded-full" style={{width: '100%'}} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="relative overflow-hidden py-20 bg-cocoa-hero text-white">
        <ChocolateGrid opacity={0.8} />
        <div className="relative max-w-[1400px] mx-auto px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-gold/30 text-gold rounded-full font-semibold text-sm mb-4">
              <Layers className="w-4 h-4" />
              Core Capabilities
            </div>
            <h2 className="font-display text-4xl font-bold mb-4">
              Built for Confectionery Excellence
            </h2>
            <p className="text-lg text-[#CDBBA8] max-w-2xl mx-auto">
              Industry-specific features designed to handle the unique challenges of chocolate, candy, and biscuit production
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur-sm border border-gold/20 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <LineChart className="w-12 h-12 text-gold mb-4" />
              <h3 className="font-display text-xl font-bold mb-3">Predictive Analytics</h3>
              <p className="text-[#CDBBA8] leading-relaxed">
                Forecast sales trends, identify market opportunities, and optimize inventory with ML-powered predictions
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-gold/20 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <FileText className="w-12 h-12 text-berry mb-4" />
              <h3 className="font-display text-xl font-bold mb-3">Document Intelligence</h3>
              <p className="text-[#CDBBA8] leading-relaxed">
                Extract insights from reports, specifications, and market research with RAG-powered knowledge base
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-gold/20 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <Search className="w-12 h-12 text-mint mb-4" />
              <h3 className="font-display text-xl font-bold mb-3">Semantic Search</h3>
              <p className="text-[#CDBBA8] leading-relaxed">
                Find relevant information instantly across all your product data and documentation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden py-20 bg-surface-2">
        <ChocolateGrid />
        <div className="relative max-w-[1400px] mx-auto px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-4 mb-6">
              <CocoaBean className="w-10 h-10 text-caramel -rotate-12" />
              <CocoaBean className="w-14 h-14 text-gold" />
              <CocoaBean className="w-10 h-10 text-caramel rotate-12" />
            </div>
            <h2 className="font-display text-4xl font-bold text-ink mb-6">
              Ready to Transform Your Product Development?
            </h2>
            <p className="text-xl text-muted mb-8 leading-relaxed">
              Join leading confectionery brands leveraging AI to create better products faster
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-primary group px-10 py-5 text-lg flex items-center gap-3 mx-auto"
            >
              Start Your Journey
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
