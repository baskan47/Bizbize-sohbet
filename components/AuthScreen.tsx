
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface AuthScreenProps {
  onComplete: (profile: UserProfile) => void;
}

type AuthStep = 'welcome' | 'phone' | 'otp' | 'profile';

const AuthScreen: React.FC<AuthScreenProps> = ({ onComplete }) => {
  const [step, setStep] = useState<AuthStep>('welcome');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length > 8) setStep('otp');
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
    
    if (newOtp.every(v => v !== '') && index === 5) {
      setTimeout(() => setStep('profile'), 500);
    }
  };

  const handleProfileSubmit = () => {
    if (name.trim()) {
      onComplete({ name, phone, avatar });
    }
  };

  return (
    <div className="min-h-[100dvh] w-screen bg-background-dark flex flex-col items-center justify-center p-6 text-white overflow-y-auto relative custom-scrollbar">
      {/* Dekoratif Arka Plan Parıltısı */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-stitch-green/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-sm z-10 py-10">
        {step === 'welcome' && (
          <div className="text-center animate-in fade-in zoom-in-95 duration-700">
            <div className="w-24 h-24 bg-primary rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(0,136,204,0.3)] rotate-12">
              <span className="material-icons-round text-white text-5xl">bolt</span>
            </div>
            <h1 className="text-4xl font-black tracking-tighter mb-4">STITCH<span className="text-primary">SECURE</span></h1>
            <p className="text-slate-400 text-sm leading-relaxed mb-12 px-4">Dünyanın en güvenli, askeri düzeyde şifrelenmiş iletişim ağına hoş geldiniz.</p>
            <button 
              onClick={() => setStep('phone')}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-5 rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              MESAJLAŞMAYA BAŞLA <span className="material-icons-round">arrow_forward</span>
            </button>
          </div>
        )}

        {step === 'phone' && (
          <div className="animate-in slide-in-from-right-8 duration-500">
            <h2 className="text-3xl font-bold mb-2">Telefon Numaran</h2>
            <p className="text-slate-400 text-sm mb-8">Lütfen ülke kodunu seçin ve telefon numaranızı girin.</p>
            <form onSubmit={handlePhoneSubmit} className="space-y-6">
              <div className="flex gap-3">
                <div className="bg-surface-dark border border-white/5 rounded-2xl px-4 py-4 text-slate-300 font-bold flex items-center">
                  +90
                </div>
                <input 
                  autoFocus
                  type="tel" 
                  placeholder="5xx xxx xx xx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="flex-1 bg-surface-dark border border-white/5 rounded-2xl px-6 py-4 text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>
              <button 
                type="submit"
                disabled={phone.length < 9}
                className="w-full bg-primary disabled:opacity-50 disabled:grayscale py-5 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 active:scale-95 transition-all"
              >
                KOD GÖNDER
              </button>
            </form>
          </div>
        )}

        {step === 'otp' && (
          <div className="animate-in slide-in-from-right-8 duration-500 text-center">
            <h2 className="text-3xl font-bold mb-2">Doğrulama</h2>
            <p className="text-slate-400 text-sm mb-10"><span className="text-primary font-bold">{phone}</span> numarasına bir kod gönderdik.</p>
            <div className="flex justify-between gap-2 mb-10">
              {otp.map((digit, i) => (
                <input 
                  key={i}
                  id={`otp-${i}`}
                  type="number"
                  inputMode="numeric"
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  className="w-12 h-14 bg-surface-dark border border-white/5 rounded-xl text-center text-xl font-bold outline-none focus:ring-2 focus:ring-primary/50 text-white"
                />
              ))}
            </div>
            <button onClick={() => setStep('phone')} className="text-primary font-bold text-sm tracking-widest uppercase hover:underline">NUMARAYI DEĞİŞTİR</button>
          </div>
        )}

        {step === 'profile' && (
          <div className="animate-in slide-in-from-right-8 duration-500 text-center">
            <h2 className="text-3xl font-bold mb-2">Profilini Kur</h2>
            <p className="text-slate-400 text-sm mb-10">Diğer kullanıcılar seni bu bilgilerle görecek.</p>
            
            <div className="relative w-28 h-28 mx-auto mb-8">
              <img src={avatar} className="w-full h-full rounded-full border-4 border-primary/20 shadow-2xl p-1 bg-surface-dark" alt="Profile" />
              <button 
                onClick={() => setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`)}
                className="absolute bottom-0 right-0 bg-primary w-9 h-9 rounded-full flex items-center justify-center border-4 border-background-dark shadow-lg"
              >
                <span className="material-icons-round text-white text-sm">cached</span>
              </button>
            </div>

            <input 
              autoFocus
              type="text" 
              placeholder="Adınız ve Soyadınız"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surface-dark border border-white/5 rounded-2xl px-6 py-4 text-white outline-none mb-6 text-center text-lg font-medium focus:ring-2 focus:ring-primary/50"
            />

            <button 
              onClick={handleProfileSubmit}
              disabled={!name.trim()}
              className="w-full bg-primary disabled:opacity-50 py-5 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 active:scale-95 transition-all"
            >
              TAMAMLA VE BAŞLAT
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;
