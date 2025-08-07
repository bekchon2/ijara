import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/StatCard";
import { FeatureCard } from "@/components/FeatureCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { Shield, CheckCircle, BarChart3, Home, Users, DollarSign, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const { t } = useLanguage();

  const stats = [
    { title: t('managed_properties'), value: "1,247", icon: Home, delay: 0.1 },
    { title: t('active_tenants'), value: "3,892", icon: Users, delay: 0.2 },
    { title: t('monthly_income'), value: "$2.4M", icon: DollarSign, delay: 0.3 },
    { title: t('customer_satisfaction'), value: "98%", icon: TrendingUp, delay: 0.4 },
  ];

  const features = [
    {
      title: t('secure_data'),
      description: t('secure_data_desc'),
      icon: Shield,
      delay: 0.1,
    },
    {
      title: t('auto_reminders'),
      description: t('auto_reminders_desc'),
      icon: CheckCircle,
      delay: 0.2,
    },
    {
      title: t('detailed_reports'),
      description: t('detailed_reports_desc'),
      icon: BarChart3,
      delay: 0.3,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 to-primary/10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center md:text-left"
            >
              <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
                {t('hero_title')}
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                {t('hero_subtitle')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/api/login">
                  <Button size="lg" className="text-lg px-8 py-4">
                    {t('start_free')}
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="text-lg px-8 py-4">
                  {t('learn_more')}
                </Button>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <img 
                  src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&w=600&h=400&fit=crop" 
                  alt="Modern apartment buildings" 
                  className="rounded-2xl shadow-2xl w-full"
                />
              </div>
              {/* Floating Elements */}
              <motion.div
                className="absolute -top-4 -left-4 w-20 h-20 bg-primary rounded-full opacity-20"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div
                className="absolute -bottom-4 -right-4 w-16 h-16 bg-yellow-400 rounded-full opacity-30"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('our_achievements')}
            </h2>
          </motion.div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('why_choose_us')}
            </h2>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
