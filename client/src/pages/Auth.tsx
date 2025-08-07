import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { Logo } from "@/components/Logo";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocation } from "wouter";

export default function Auth() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'phone' | 'sms'>('phone');
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendSMS = async () => {
    if (!phone || phone.length < 17) return; // +998 XX XXX XX XX format
    
    setIsLoading(true);
    try {
      // Here you would normally send the SMS code
      // For now, we'll just simulate a delay and move to the next step
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep('sms');
    } catch (error) {
      console.error('SMS sending failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySMS = async () => {
    if (!smsCode || smsCode.length < 6) return;
    
    setIsLoading(true);
    try {
      // Here you would normally verify the SMS code
      // For now, we'll redirect to the login endpoint which handles Replit Auth
      window.location.href = '/api/login';
    } catch (error) {
      console.error('SMS verification failed:', error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-xl">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <Logo showText={false} />
            </div>
            <CardTitle className="text-3xl font-bold">
              {t('login_title')}
            </CardTitle>
            <p className="text-muted-foreground">
              {t('login_subtitle')}
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {step === 'phone' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="phone">{t('phone_number')}</Label>
                  <PhoneInput
                    id="phone"
                    value={phone}
                    onChange={setPhone}
                    placeholder="+998 90 123 45 67"
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleSendSMS}
                  disabled={isLoading || !phone || phone.length < 17}
                >
                  {isLoading ? t('loading') : t('send_sms')}
                </Button>
              </motion.div>
            )}
            
            {step === 'sms' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="smsCode">{t('sms_code')}</Label>
                  <Input
                    id="smsCode"
                    type="text"
                    value={smsCode}
                    onChange={(e) => setSmsCode(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                  />
                </div>
                <div className="flex space-x-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setStep('phone')}
                    disabled={isLoading}
                  >
                    {t('back')}
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={handleVerifySMS}
                    disabled={isLoading || !smsCode || smsCode.length < 6}
                  >
                    {isLoading ? t('loading') : t('verify')}
                  </Button>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
