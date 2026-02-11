
import React, { useState, useEffect } from 'react';
import { ScreenType, ChatItem, Message, CallType, UserProfile } from './types';
import ChatListScreen from './components/ChatListScreen';
import ChatDetailScreen from './components/ChatDetailScreen';
import LiveStreamScreen from './components/LiveStreamScreen';
import AttachmentScreen from './components/AttachmentScreen';
import SettingsScreen from './components/SettingsScreen';
import CallingScreen from './components/CallingScreen';
import AuthScreen from './components/AuthScreen';

const App: React.FC = () => {
  const [isBooting, setIsBooting] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>(ScreenType.CHAT_LIST);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  const [globalMessages, setGlobalMessages] = useState<Record<string, Message[]>>({});
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 768);
  const [activeCall, setActiveCall] = useState<{ type: CallType; chat: ChatItem; isIncoming?: boolean } | null>(null);

  useEffect(() => {
    // Oturumu kontrol et
    const savedProfile = localStorage.getItem('stitch_profile');
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
      setIsAuthenticated(true);
    }

    // Açılış Animasyonu
    const timer = setTimeout(() => setIsBooting(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const large = window.innerWidth >= 768;
      setIsLargeScreen(large);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleAuthComplete = (profile: UserProfile) => {
    localStorage.setItem('stitch_profile', JSON.stringify(profile));
    setUserProfile(profile);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('stitch_profile');
    setIsAuthenticated(false);
    setUserProfile(null);
    setCurrentScreen(ScreenType.CHAT_LIST);
  };

  if (isBooting) {
    return (
      <div className="h-screen w-screen bg-background-dark flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-primary rounded-[2rem] flex items-center justify-center security-pulse mb-8 rotate-12">
          <span className="material-icons-round text-white text-5xl">bolt</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-2xl font-black tracking-tighter text-white">STITCH<span className="text-primary">SECURE</span></h1>
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 bg-stitch-green rounded-full animate-pulse"></div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Encrypted Node Initialization</p>
          </div>
        </div>
        <div className="absolute bottom-12 w-48 h-1 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-primary animate-[loading_2.5s_ease-in-out]"></div>
        </div>
        <style>{`
          @keyframes loading {
            0% { width: 0%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen onComplete={handleAuthComplete} />;
  }

  const navigateToChat = (chat: ChatItem) => {
    setSelectedChat(chat);
    if (!isLargeScreen) {
      setCurrentScreen(ScreenType.CHAT_DETAIL);
    }
  };

  const startCall = (type: CallType, chat: ChatItem) => {
    setActiveCall({ type, chat, isIncoming: false });
    setCurrentScreen(ScreenType.CALLING);
  };

  const handleNavClick = (screen: ScreenType) => {
    setCurrentScreen(screen);
  };

  return (
    <div className="flex h-screen w-screen bg-background-dark text-white overflow-hidden font-sans">
      {/* 1. SIDE NAVIGATION (Desktop Only) */}
      {isLargeScreen && (
        <aside className="w-20 bg-surface-dark border-r border-white/5 flex flex-col items-center py-8 gap-8 shrink-0">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mb-4 cursor-pointer hover:rotate-12 transition-transform">
            <span className="material-icons-round text-white text-3xl">bolt</span>
          </div>
          <NavRailButton icon="chat_bubble" active={currentScreen === ScreenType.CHAT_LIST || currentScreen === ScreenType.CHAT_DETAIL} onClick={() => handleNavClick(ScreenType.CHAT_LIST)} />
          <NavRailButton icon="explore" active={currentScreen === ScreenType.DISCOVERY} onClick={() => handleNavClick(ScreenType.DISCOVERY)} />
          <NavRailButton icon="people" active={false} onClick={() => {}} />
          <div className="mt-auto">
            <NavRailButton icon="settings" active={currentScreen === ScreenType.SETTINGS} onClick={() => handleNavClick(ScreenType.SETTINGS)} />
          </div>
        </aside>
      )}

      {/* 2. LEFT COLUMN */}
      <div className={`${isLargeScreen ? 'w-80 lg:w-96 border-r border-white/5' : (currentScreen === ScreenType.CHAT_LIST || currentScreen === ScreenType.SETTINGS || currentScreen === ScreenType.DISCOVERY ? 'w-full' : 'hidden')} flex-shrink-0 bg-background-dark relative`}>
        {currentScreen === ScreenType.SETTINGS ? (
          <SettingsScreen onNavClick={handleNavClick} activeScreen={currentScreen} hideFooter={isLargeScreen} onLogout={handleLogout} profile={userProfile} />
        ) : currentScreen === ScreenType.DISCOVERY ? (
          <DiscoveryPlaceholder onBack={() => handleNavClick(ScreenType.CHAT_LIST)} onGoLive={() => setCurrentScreen(ScreenType.LIVE_STREAM)} />
        ) : (
          <ChatListScreen 
            onSelectChat={navigateToChat} 
            onDiscovery={() => setCurrentScreen(ScreenType.DISCOVERY)}
            onNavClick={handleNavClick}
            activeScreen={currentScreen}
            hideFooter={isLargeScreen}
            selectedChatId={selectedChat?.id}
            userProfile={userProfile}
          />
        )}
      </div>

      {/* 3. MAIN AREA */}
      <main className={`flex-1 flex flex-col relative bg-background-dark ${!isLargeScreen && (currentScreen === ScreenType.CHAT_LIST || currentScreen === ScreenType.SETTINGS || currentScreen === ScreenType.DISCOVERY) ? 'hidden' : 'flex'}`}>
        {currentScreen === ScreenType.CALLING && activeCall ? (
          <CallingScreen 
            callType={activeCall.type} 
            chat={activeCall.chat} 
            isIncoming={activeCall.isIncoming}
            onEnd={() => {
              setActiveCall(null);
              setCurrentScreen(isLargeScreen ? ScreenType.CHAT_LIST : ScreenType.CHAT_DETAIL);
            }} 
          />
        ) : !selectedChat && isLargeScreen && currentScreen !== ScreenType.LIVE_STREAM ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-12 text-center">
            <div className="w-24 h-24 bg-surface-dark rounded-full flex items-center justify-center mb-6 border border-white/5">
              <span className="material-icons-round text-5xl text-primary/30">verified_user</span>
            </div>
            <h2 className="text-xl font-bold text-slate-300">StitchSecure Guard Active</h2>
            <p className="max-w-xs mt-2 text-sm text-slate-500">Hoş geldin {userProfile?.name}! Askeri düzeyde E2EE koruması aktif.</p>
          </div>
        ) : (
          <>
            {selectedChat && (currentScreen === ScreenType.CHAT_DETAIL || isLargeScreen) && currentScreen !== ScreenType.LIVE_STREAM && currentScreen !== ScreenType.ATTACHMENTS && (
              <ChatDetailScreen 
                chat={selectedChat} 
                initialMessages={globalMessages[selectedChat.id] || []}
                onUpdateMessages={(msgs) => setGlobalMessages(p => ({ ...p, [selectedChat.id]: msgs }))}
                onBack={() => isLargeScreen ? setSelectedChat(null) : setCurrentScreen(ScreenType.CHAT_LIST)}
                onOpenAttachments={() => setCurrentScreen(ScreenType.ATTACHMENTS)}
                onGoLive={() => setCurrentScreen(ScreenType.LIVE_STREAM)}
                onCall={(type) => startCall(type, selectedChat)}
                isLargeScreen={isLargeScreen}
              />
            )}

            {currentScreen === ScreenType.LIVE_STREAM && (
              <LiveStreamScreen onClose={() => isLargeScreen ? setCurrentScreen(ScreenType.CHAT_LIST) : setCurrentScreen(ScreenType.CHAT_DETAIL)} />
            )}

            {currentScreen === ScreenType.ATTACHMENTS && selectedChat && (
              <AttachmentScreen 
                onClose={() => setCurrentScreen(ScreenType.CHAT_DETAIL)} 
                onSend={(msg) => {
                  setGlobalMessages(prev => ({
                    ...prev,
                    [selectedChat.id]: [...(prev[selectedChat.id] || []), msg]
                  }));
                  setCurrentScreen(ScreenType.CHAT_DETAIL);
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

const NavRailButton: React.FC<{ icon: string; active: boolean; onClick: () => void }> = ({ icon, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-primary/20 text-primary' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
  >
    <span className="material-icons-round text-2xl">{icon}</span>
  </button>
);

const DiscoveryPlaceholder: React.FC<{onBack: () => void, onGoLive: () => void}> = ({onBack, onGoLive}) => (
  <div className="p-8 text-center h-full flex flex-col justify-center items-center bg-background-dark animate-in fade-in zoom-in-95 duration-300">
    <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 border border-primary/20">
      <span className="material-icons-round text-5xl text-primary">explore</span>
    </div>
    <h2 className="text-2xl font-bold mb-2 text-white">Discovery Portal</h2>
    <p className="text-slate-400 mb-8 max-w-xs mx-auto text-sm leading-relaxed">Trend olan yayınları ve doğrulanmış güvenlik kanallarını keşfedin.</p>
    <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
       <div onClick={onGoLive} className="bg-surface-dark p-5 rounded-2xl border border-white/5 flex items-center gap-4 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group">
          <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform"><span className="material-icons-round">campaign</span></div>
          <div className="text-left flex-1">
            <p className="font-bold text-sm">Genel Yayınlar</p>
            <p className="text-[10px] text-slate-500">Şu an 12 aktif yayın var</p>
          </div>
          <span className="material-icons-round text-slate-600 text-lg group-hover:text-primary transition-colors">arrow_forward</span>
       </div>
    </div>
    <button onClick={onBack} className="mt-10 text-slate-500 text-xs font-bold uppercase tracking-[0.2em] hover:text-white transition-colors">Geri Dön</button>
  </div>
);

export default App;
