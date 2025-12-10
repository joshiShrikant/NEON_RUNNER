import React from 'react';
import { PitCrewMessage } from '../types';
import { MessageSquare, AlertTriangle, Zap, Radio } from 'lucide-react';

interface PitCrewHUDProps {
  message: PitCrewMessage | null;
  loading: boolean;
}

const PitCrewHUD: React.FC<PitCrewHUDProps> = ({ message, loading }) => {
  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-8 md:bottom-8 md:w-80 pointer-events-none z-20">
      <div className="bg-slate-900/90 border border-slate-700 rounded-lg p-4 shadow-[0_0_20px_rgba(59,130,246,0.2)] backdrop-blur-sm transition-all duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-cyan-400">
            <Radio className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
            <span className="text-xs font-bold tracking-wider uppercase font-orbitron">Pit Chief AI</span>
          </div>
          {loading && <span className="text-[10px] text-cyan-600 animate-pulse">TRANSMITTING...</span>}
        </div>

        {/* Message Content */}
        <div className="min-h-[3rem] flex items-center">
          {message ? (
            <div className={`text-sm md:text-base font-medium leading-snug animate-in fade-in slide-in-from-bottom-2 duration-300
              ${message.mood === 'critical' ? 'text-red-400' : 
                message.mood === 'hype' ? 'text-yellow-400' : 
                message.mood === 'warning' ? 'text-orange-400' : 'text-slate-200'
              }`}>
              <span className="mr-2 opacity-75">
                {message.mood === 'critical' && <AlertTriangle className="inline w-4 h-4 mb-1" />}
                {message.mood === 'hype' && <Zap className="inline w-4 h-4 mb-1" />}
                {message.mood === 'neutral' && <MessageSquare className="inline w-4 h-4 mb-1" />}
              </span>
              "{message.text}"
            </div>
          ) : (
            <div className="text-slate-600 text-xs italic">Channel open. Waiting for signal...</div>
          )}
        </div>

        {/* Decorative scanline */}
        <div className="absolute top-0 left-0 w-full h-full rounded-lg overflow-hidden pointer-events-none opacity-10">
          <div className="w-full h-1 bg-cyan-400 absolute top-0 animate-[scan_3s_linear_infinite]" style={{ boxShadow: '0 0 10px #22d3ee' }}></div>
        </div>
      </div>
    </div>
  );
};

export default PitCrewHUD;