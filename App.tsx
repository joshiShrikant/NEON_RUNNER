
import React, { useState, useEffect, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import PitCrewHUD from './components/PitCrewHUD';
import { GameState, PitCrewMessage, VehicleType } from './types';
import { PROMPTS, PLAYER_COLORS, VEHICLE_PRICES } from './constants';
import { generateCommentary } from './services/geminiService';
import { Trophy, Play, RotateCcw, Zap, Car, Truck, Bus, Settings, Gauge, Rocket, Siren, Landmark, Activity, Star, Lock, ShoppingBag } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [stats, setStats] = useState({ score: 0, distance: 0, speed: 0 });
  const [pitMessage, setPitMessage] = useState<PitCrewMessage | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  
  // Persistence State
  const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('neon_highscore') || '0'));
  const [totalCoins, setTotalCoins] = useState(() => parseInt(localStorage.getItem('neon_coins') || '0'));
  const [unlockedVehicles, setUnlockedVehicles] = useState<VehicleType[]>(() => {
      const saved = localStorage.getItem('neon_vehicles');
      return saved ? JSON.parse(saved) : [VehicleType.CAR];
  });

  // Session State
  const [sessionCoins, setSessionCoins] = useState(0);

  // Customization State
  const [selectedColor, setSelectedColor] = useState(PLAYER_COLORS[0]);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>(VehicleType.CAR);
  const [maxTraffic, setMaxTraffic] = useState(5);

  // Save on changes
  useEffect(() => { localStorage.setItem('neon_highscore', highScore.toString()); }, [highScore]);
  useEffect(() => { localStorage.setItem('neon_coins', totalCoins.toString()); }, [totalCoins]);
  useEffect(() => { localStorage.setItem('neon_vehicles', JSON.stringify(unlockedVehicles)); }, [unlockedVehicles]);

  const triggerPitMessage = useCallback(async (prompt: string, mood: PitCrewMessage['mood']) => {
    setIsLoadingAi(true);
    const text = await generateCommentary(prompt);
    setIsLoadingAi(false);
    
    if (text) {
      setPitMessage({
        id: Math.random().toString(),
        text,
        mood,
        timestamp: Date.now()
      });
      setTimeout(() => {
        setPitMessage(prev => prev && Date.now() - prev.timestamp > 4500 ? null : prev);
      }, 5000);
    }
  }, []);

  const startGame = useCallback(() => {
    setStats({ score: 0, distance: 0, speed: 0 });
    setSessionCoins(0);
    setGameState(GameState.PLAYING);
    triggerPitMessage(PROMPTS.START, 'hype');
  }, [triggerPitMessage]);

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState(GameState.GAME_OVER);
    setStats(prev => ({ ...prev, score: finalScore })); 
    
    // Bank session coins
    setTotalCoins(prev => prev + sessionCoins);

    setHighScore(prev => {
      const isNewRecord = finalScore > prev;
      if (isNewRecord) {
        triggerPitMessage(`${PROMPTS.HIGHSCORE} Score: ${finalScore}`, 'hype');
        return finalScore;
      } else {
        triggerPitMessage(PROMPTS.CRASH, 'critical');
        return prev;
      }
    });
  }, [triggerPitMessage, sessionCoins]);

  const handleScoreUpdate = useCallback((score: number, distance: number, speed: number) => {
    setStats({ score, distance, speed });
  }, []);

  const handleCoinCollected = useCallback(() => {
      setSessionCoins(prev => prev + 1);
  }, []);

  const handleBuyVehicle = (type: VehicleType) => {
      const price = VEHICLE_PRICES[type];
      if (totalCoins >= price) {
          setTotalCoins(prev => prev - price);
          setUnlockedVehicles(prev => [...prev, type]);
          setSelectedVehicle(type);
          triggerPitMessage(PROMPTS.SHOP, 'hype');
      }
  };

  const getVehicleIcon = (type: VehicleType) => {
      switch(type) {
          case VehicleType.SPORTS: return Rocket;
          case VehicleType.JEEP: return Settings;
          case VehicleType.TRUCK: return Truck;
          case VehicleType.BUS: return Bus;
          case VehicleType.TAXI: return Landmark;
          case VehicleType.POLICE: return Siren;
          case VehicleType.AMBULANCE: return Activity;
          default: return Car;
      }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute inset-0 grid grid-cols-[repeat(20,minmax(0,1fr))] opacity-5 pointer-events-none">
        {Array.from({ length: 400 }).map((_, i) => (
          <div key={i} className="border border-slate-700 aspect-square"></div>
        ))}
      </div>

      {/* Main Game Container */}
      <div className="relative w-full max-w-md aspect-[9/16] max-h-[90vh] flex flex-col items-center">
        
        {/* Top HUD */}
        <div className="w-full flex justify-between items-center bg-slate-900/80 p-4 rounded-t-xl border-x border-t border-slate-700 backdrop-blur z-10 shadow-lg">
           <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-orbitron tracking-widest">DISTANCE</span>
              <span className="text-2xl font-bold text-white font-orbitron drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]">
                {Math.floor(stats.score)}
              </span>
           </div>
           
           {/* Star/Coin Wallet HUD */}
           <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-1 rounded-full border border-yellow-500/30">
                <Star className={`w-4 h-4 text-yellow-400 ${sessionCoins > 0 ? 'fill-yellow-400 animate-pulse' : ''}`} />
                <span className="text-xl font-bold text-yellow-100 font-mono">
                    {gameState === GameState.PLAYING ? sessionCoins : totalCoins}
                </span>
           </div>

           <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-orbitron tracking-widest">VELOCITY</span>
              <div className="flex items-center gap-1">
                <span className="text-2xl font-bold text-cyan-400 font-orbitron drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">
                  {Math.floor(stats.speed * 20)}
                </span>
                <span className="text-xs text-cyan-600 font-bold">KPH</span>
              </div>
           </div>
        </div>

        {/* Game Canvas Wrapper */}
        <div className="relative w-full h-full bg-slate-900 border-x border-slate-700 shadow-2xl overflow-hidden group">
          <GameCanvas 
            gameState={gameState} 
            onGameOver={handleGameOver}
            onScoreUpdate={handleScoreUpdate}
            onCoinCollected={handleCoinCollected}
            playerColor={selectedColor}
            vehicleType={selectedVehicle}
            maxTraffic={maxTraffic}
          />

          {/* Controls Overlay (Visual Hint) */}
          {gameState === GameState.PLAYING && (
            <div className="absolute inset-0 flex pointer-events-none">
               <div className="w-1/2 h-full border-r border-white/5"></div>
            </div>
          )}

          {/* Menu Overlay */}
          {gameState === GameState.MENU && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/95 backdrop-blur-sm z-20 overflow-y-auto">
               <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center mb-2 animate-pulse mt-10">
                 <Zap className="w-10 h-10 text-cyan-400" />
               </div>
               <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-blue-600 font-orbitron mb-1 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)] text-center tracking-tighter">
                 NEON RUNNER
               </h1>
               
               <div className="flex items-center gap-2 mb-4 text-yellow-400 bg-yellow-400/10 px-4 py-1 rounded-full border border-yellow-400/20">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="font-bold font-mono">{totalCoins} CREDITS</span>
               </div>
               
               {/* Customization Grid */}
               <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 mb-6 w-80 backdrop-blur space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-slate-400 font-orbitron tracking-[0.3em] text-[10px] uppercase">GARAGE</p>
                    <p className="text-cyan-400 font-orbitron text-xs uppercase font-bold">{selectedVehicle}</p>
                  </div>

                  {/* Vehicle Type Selector */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      VehicleType.CAR, VehicleType.SPORTS, VehicleType.JEEP, VehicleType.TRUCK, 
                      VehicleType.BUS, VehicleType.TAXI, VehicleType.POLICE, VehicleType.AMBULANCE
                    ].map((type) => {
                      const Icon = getVehicleIcon(type);
                      const isUnlocked = unlockedVehicles.includes(type);
                      const isSelected = selectedVehicle === type;
                      const price = VEHICLE_PRICES[type];
                      const canAfford = totalCoins >= price;

                      return (
                        <button
                          key={type}
                          onClick={() => isUnlocked ? setSelectedVehicle(type) : handleBuyVehicle(type)}
                          disabled={!isUnlocked && !canAfford}
                          className={`
                             relative p-2 rounded flex flex-col items-center justify-center transition-all h-16
                             ${isSelected ? 'bg-cyan-500 text-slate-900 shadow-[0_0_10px_#06b6d4]' : 
                               isUnlocked ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-800/50 text-slate-600 border border-slate-700'}
                             ${!isUnlocked && !canAfford ? 'opacity-50 cursor-not-allowed' : ''}
                          `}
                        >
                          {isUnlocked ? (
                              <Icon className="w-6 h-6" />
                          ) : (
                              <>
                                <Lock className="w-4 h-4 mb-1" />
                                <div className="flex items-center gap-0.5 text-[9px] font-bold text-yellow-500">
                                   <Star className="w-2 h-2 fill-current" />
                                   {price}
                                </div>
                              </>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Color Selector */}
                  <div className="grid grid-cols-6 gap-2">
                    {PLAYER_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === color ? 'border-white scale-110 shadow-[0_0_10px_currentColor]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        style={{ backgroundColor: color, color: color }}
                      />
                    ))}
                  </div>

                  {/* Traffic Density Slider */}
                  <div className="pt-2 border-t border-slate-700">
                     <div className="flex justify-between items-center mb-1 text-slate-400">
                        <span className="text-[10px] font-orbitron flex items-center gap-1">
                           <Gauge className="w-3 h-3" /> TRAFFIC DENSITY
                        </span>
                        <span className="text-xs font-bold text-cyan-400">{maxTraffic}</span>
                     </div>
                     <input 
                       type="range" 
                       min="3" 
                       max="10" 
                       step="1"
                       value={maxTraffic} 
                       onChange={(e) => setMaxTraffic(parseInt(e.target.value))}
                       className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                     />
                  </div>
               </div>
               
               <button 
                 onClick={startGame}
                 className="group relative px-10 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-black font-orbitron tracking-wider clip-path-polygon transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.5)] mb-8"
                 style={{ clipPath: 'polygon(10% 0, 100% 0, 90% 100%, 0% 100%)' }}
               >
                  <span className="flex items-center gap-3">
                    <Play className="w-5 h-5 fill-current" />
                    ENGAGE
                  </span>
               </button>
            </div>
          )}

           {/* Game Over Overlay */}
           {gameState === GameState.GAME_OVER && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-md z-20 animate-in fade-in zoom-in duration-300">
               <h2 className="text-5xl font-black text-red-500 font-orbitron mb-2 drop-shadow-[0_0_20px_rgba(239,68,68,0.6)] tracking-tighter">CRASHED</h2>
               
               <div className="flex flex-col items-center mb-6 p-6 bg-slate-900/50 rounded-lg border border-slate-800 w-64">
                 <span className="text-slate-400 font-orbitron text-xs tracking-widest mb-1">SESSION REWARDS</span>
                 
                 <div className="flex items-center gap-4 mb-4">
                     <div className="flex flex-col items-center">
                        <span className="text-3xl font-bold text-white font-mono">{Math.floor(stats.score)}</span>
                        <span className="text-[10px] text-slate-500">METERS</span>
                     </div>
                     <div className="w-px h-10 bg-slate-700"></div>
                     <div className="flex flex-col items-center">
                        <span className="text-3xl font-bold text-yellow-400 font-mono flex items-center gap-1">
                             <Star className="w-5 h-5 fill-current" /> {sessionCoins}
                        </span>
                        <span className="text-[10px] text-slate-500">CREDITS</span>
                     </div>
                 </div>

                 {stats.score >= highScore && stats.score > 0 && (
                   <div className="mt-2 px-3 py-1 bg-yellow-500/20 border border-yellow-500/50 rounded text-yellow-400 text-xs font-bold flex items-center gap-2 animate-bounce">
                     <Trophy className="w-3 h-3" /> NEW RECORD
                   </div>
                 )}
               </div>
               
               <div className="flex flex-col gap-3 w-64">
                   <button 
                     onClick={startGame}
                     className="w-full px-8 py-3 bg-slate-100 text-slate-900 hover:bg-white font-bold font-orbitron tracking-wider rounded-sm transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                   >
                      <RotateCcw className="w-4 h-4" />
                      REBOOT SYSTEM
                   </button>
                   
                   <button 
                     onClick={() => setGameState(GameState.MENU)}
                     className="w-full px-4 py-2 bg-slate-800 text-slate-400 hover:text-white font-orbitron transition-colors rounded-sm flex items-center justify-center gap-2"
                   >
                     <ShoppingBag className="w-4 h-4" />
                     GARAGE / SHOP
                   </button>
               </div>
            </div>
          )}
        </div>

        {/* Bottom Status Bar */}
        <div className="w-full bg-slate-900/80 p-3 rounded-b-xl border-x border-b border-slate-700 flex justify-between items-center text-[10px] text-slate-500 font-mono backdrop-blur">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              SYSTEM ONLINE
            </span>
            <div className="flex gap-4">
               <span>BEST: {highScore}</span>
            </div>
        </div>

        {/* Pit Crew Message Box */}
        <PitCrewHUD message={pitMessage} loading={isLoadingAi} />
        
      </div>
      
      {/* Mobile Controls Hint */}
      <div className="md:hidden fixed bottom-6 w-full max-w-md flex justify-between px-8 pointer-events-none opacity-30">
         <div className="w-20 h-20 rounded-full border-2 border-white/20 flex items-center justify-center bg-white/5">
            <span className="text-3xl text-white">←</span>
         </div>
         <div className="w-20 h-20 rounded-full border-2 border-white/20 flex items-center justify-center bg-white/5">
            <span className="text-3xl text-white">→</span>
         </div>
      </div>

    </div>
  );
};

export default App;
