import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Peer } from "peerjs";
import { 
  Users, 
  Coins, 
  Dices, 
  ArrowRight, 
  Trophy, 
  Skull, 
  RefreshCcw, 
  ShieldAlert, 
  ChevronRight, 
  Gavel, 
  XCircle, 
  CheckCircle2, 
  Calculator, 
  Smartphone, 
  LayoutGrid,
  MinusCircle,
  Activity,
  Repeat,
  PhoneCall,
  List,
  ScrollText,
  Crown,
  AlertTriangle,
  Zap,
  Layers,
  TrendingUp,
  TrendingDown,
  History
} from "lucide-react";

console.log("Sabacc League Datapad: Initializing Galaxy Systems...");

// --- Types ---

type Phase = 
  | "LOBBY"
  | "ANTE" 
  | "DEALING" 
  | "BETTING" 
  | "THE_SPIKE" 
  | "SABACC_SHIFT"
  | "TRADING" 
  | "ALDERAAN"
  | "SHOWDOWN"
  | "ROUND_END_CHECK";

type PlayerStatus = "ACTIVE" | "FOLDED" | "OUT";

interface Player {
  id: string; // Peer ID or "HOST"
  name: string;
  credits: number;
  status: PlayerStatus;
  isDealer: boolean;
  actionTakenThisPhase: boolean;
  handTotal: number | null; 
  handValue?: number; 
}

interface GameState {
  phase: Phase;
  roundNumber: number;
  potHand: number;
  potSabacc: number;
  currentPlayerIndex: number;
  dealerIndex: number;
  message: string;
  lastUpdate: number;
  currentBetToMatch: number; 
  alderaanCallerName?: string; 
}

interface Message {
  type: "JOIN" | "STATE_UPDATE" | "ACTION" | "SUBMIT_HAND" | "KICK";
  payload: any;
}

interface PlayerStat {
  wins: number;
  wagered: number; 
  won: number; 
  handsPlayed: number;
}

// --- Constants ---
const STARTING_CREDITS = 450; 
const ANTE_AMOUNT = 10;
const APP_PREFIX = "sabacc-league-";
const HOST_ID = "HOST";
const STATS_KEY = "sabacc_league_stats_v1";

// --- Helper Functions ---
const generateRoomCode = () => Math.random().toString(36).substring(2, 6).toUpperCase();

const getLeagueStats = (): Record<string, PlayerStat> => {
  try {
    const data = localStorage.getItem(STATS_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
};

const updatePlayerStat = (playerName: string, type: "BET" | "WIN" | "PLAY", amount: number = 0) => {
  const stats = getLeagueStats();
  if (!stats[playerName]) {
    stats[playerName] = { wins: 0, wagered: 0, won: 0, handsPlayed: 0 };
  }
  
  const p = stats[playerName];
  if (type === "BET") {
    p.wagered += amount;
  } else if (type === "WIN") {
    p.won += amount;
    p.wins += 1;
  } else if (type === "PLAY") {
    p.handsPlayed += 1;
  }
  
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
};

// --- Components ---

const GameCalculator = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  showSubmit,
  submitLabel = "SUBMIT HAND",
  initialValue = 0 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSubmit?: (val: number) => void; 
  showSubmit: boolean; 
  submitLabel?: string;
  initialValue?: number;
}) => {
  const [cards, setCards] = useState<number[]>([]);
  
  useEffect(() => {
    if (isOpen) {
        if (initialValue !== 0) {
            setCards([initialValue]);
        } else {
            setCards([]);
        }
    }
  }, [isOpen, initialValue]);

  const total = cards.reduce((a, b) => a + b, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 p-4 flex flex-col gap-4 animate-in fade-in zoom-in duration-200 overflow-y-auto">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 shrink-0">
        <h2 className="text-xl font-bold text-amber-500 flex items-center gap-2">
          <Calculator /> Hand Calculator
        </h2>
        {!showSubmit && <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full"><XCircle /></button>}
        {showSubmit && <div className="text-xs text-slate-500 uppercase tracking-widest">Entry Required</div>}
      </div>

      <div className="bg-slate-900 p-6 rounded-xl text-right border border-slate-700 shadow-inner shrink-0">
        <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">Total Value</div>
        <div className={`text-6xl font-mono font-bold ${Math.abs(total) === 23 ? 'text-amber-500 neon-text' : 'text-white'}`}>
          {total}
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        <div className="flex flex-wrap gap-2 mb-6 shrink-0">
           {cards.map((val, idx) => (
               <button 
                 key={idx} 
                 onClick={() => setCards(cards.filter((_, i) => i !== idx))} 
                 className={`h-12 min-w-[3rem] px-2 rounded border flex items-center justify-center font-bold text-lg animate-in zoom-in-50 
                 ${idx === 0 && initialValue !== 0 ? 'bg-slate-800 border-slate-600 text-slate-400' : 
                   val === 0 ? 'bg-purple-900/50 border-purple-500' : 
                   val > 0 ? 'bg-emerald-900/50 border-emerald-500' : 'bg-red-900/50 border-red-500'}`}
               >
                 {idx === 0 && initialValue !== 0 ? `PREV: ${val}` : val}
               </button>
           ))}
           {cards.length === 0 && <span className="text-slate-600 italic">Select cards below to calculate...</span>}
        </div>

        <div className="space-y-6 pb-20">
           <div>
             <h3 className="text-emerald-500 text-xs font-bold uppercase mb-2">Add Positive (1-15)</h3>
             <div className="grid grid-cols-5 gap-2">
               {Array.from({length: 15}, (_, i) => i + 1).map(n => (
                 <button key={`pos-${n}`} onClick={() => setCards([...cards, n])} className="bg-emerald-900/30 hover:bg-emerald-800 border border-emerald-500/30 rounded py-3 font-bold text-emerald-100">
                   {n}
                 </button>
               ))}
             </div>
           </div>
           <div>
             <h3 className="text-red-500 text-xs font-bold uppercase mb-2">Add Negative (Face Cards)</h3>
             <div className="grid grid-cols-5 gap-2">
               {[2, 8, 9, 13, 14, 15, 17].map(n => (
                 <button key={`neg-${n}`} onClick={() => setCards([...cards, -n])} className="bg-red-900/30 hover:bg-red-800 border border-red-500/30 rounded py-3 font-bold text-red-100">
                   -{n}
                 </button>
               ))}
                <div className="col-span-5 flex gap-2 overflow-x-auto pt-2 pb-2">
                  {Array.from({length: 15}, (_, i) => i + 1).map(n => (
                      <button key={`gen-neg-${n}`} onClick={() => setCards([...cards, -n])} className="flex-shrink-0 w-10 h-10 bg-slate-800 rounded text-xs text-red-400">-{n}</button>
                  ))}
                </div>
             </div>
           </div>
           <div>
             <button onClick={() => setCards([...cards, 0])} className="w-full bg-purple-900/30 hover:bg-purple-800 border border-purple-500/30 rounded py-4 font-bold text-purple-100 flex items-center justify-center gap-2">
               THE IDIOT (0)
             </button>
           </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full p-4 bg-slate-950 border-t border-slate-800 flex gap-4">
        <button onClick={() => setCards([])} className="px-6 py-4 rounded bg-slate-800 text-slate-400 hover:text-white">CLEAR</button>
        {showSubmit && onSubmit && (
          <button 
            onClick={() => { onSubmit(total); onClose(); }} 
            className="flex-1 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded shadow-lg shadow-amber-900/20"
          >
            {submitLabel} ({total})
          </button>
        )}
      </div>
    </div>
  );
};

const HandRanksView = () => {
    const ranks = [
        { name: "Idiot's Array", val: "0", desc: "The Idiot (0) + 2 + 3", color: "text-purple-400", border: "border-purple-500/50", bg: "bg-purple-900/20" },
        { name: "Pure Sabacc", val: "23", desc: "Total value exactly 23", color: "text-emerald-400", border: "border-emerald-500/50", bg: "bg-emerald-900/20" },
        { name: "Full Sabacc", val: "-23", desc: "Total value exactly -23", color: "text-emerald-400", border: "border-emerald-500/50", bg: "bg-emerald-900/20" },
        { name: "Fleet", val: "4 Kind", desc: "Four cards of same value", color: "text-amber-400", border: "border-amber-500/50", bg: "bg-amber-900/20" },
        { name: "Yee-Ha", val: "Pair", desc: "The Idiot (0) + Pair", color: "text-cyan-400", border: "border-cyan-500/50", bg: "bg-cyan-900/20" },
        { name: "Rhylet", val: "3 Kind", desc: "Three of a kind + Pair", color: "text-slate-300", border: "border-slate-500/50", bg: "bg-slate-900/20" },
        { name: "Squadron", val: "4 Kind", desc: "Four of a kind w/o Idiot", color: "text-slate-300", border: "border-slate-500/50", bg: "bg-slate-900/20" },
        { name: "Nulrhek", val: "High", desc: "Closest to 23", color: "text-slate-400", border: "border-slate-600/50", bg: "bg-slate-900/10" },
    ];

    return (
        <div className="space-y-3 pb-8">
            <h3 className="text-center text-xs uppercase tracking-widest text-slate-500 mb-4">Hand Hierarchy</h3>
            {ranks.map((r, i) => (
                <div key={i} className={`flex items-center justify-between p-3 rounded border ${r.border} ${r.bg}`}>
                    <div>
                        <div className={`font-bold ${r.color}`}>{r.name}</div>
                        <div className="text-[10px] text-slate-400 uppercase">{r.desc}</div>
                    </div>
                    <div className="font-mono text-xl font-bold opacity-80">{r.val}</div>
                </div>
            ))}
        </div>
    );
};

const BettingControls = ({ 
  currentBet, 
  onAddBet, 
  onClearBet, 
  onConfirm, 
  onFold,
  onAlderaan,
  minBet = 0,
  allowAlderaan = false
}: { 
  currentBet: number, 
  onAddBet: (n:number) => void, 
  onClearBet: () => void, 
  onConfirm: (amount?: number) => void, 
  onFold: () => void,
  onAlderaan?: () => void,
  canCheck: boolean,
  minBet?: number,
  allowAlderaan?: boolean
}) => {
  const chips = [
    { val: 5, color: "orange", label: "5" },
    { val: 50, color: "slate", label: "50" },
    { val: 100, color: "yellow", label: "100" }
  ];

  return (
    <div className="bg-slate-900 p-4 md:p-6 rounded-xl border border-slate-700 shadow-2xl animate-in slide-in-from-bottom-10">
      <div className="text-center mb-4">
        <div className="text-slate-400 text-sm uppercase tracking-widest mb-1">Bet Amount</div>
        <div className="text-4xl md:text-5xl font-mono font-bold text-white">{currentBet}</div>
        {minBet > 0 && currentBet === 0 && (
             <div className="text-xs text-amber-500 mt-1">TO CALL: {minBet}</div>
        )}
      </div>
      <div className="flex justify-center gap-3 md:gap-6 mb-2">
        {chips.map(chip => (
          <button 
            key={`plus-${chip.val}`}
            onClick={() => onAddBet(chip.val)} 
            className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center font-bold shadow-lg transition-transform active:scale-95 border-2
              ${chip.color === 'orange' ? 'bg-orange-700 border-orange-400 shadow-orange-900/50' : ''}
              ${chip.color === 'slate' ? 'bg-slate-600 border-slate-400 shadow-slate-900/50' : ''}
              ${chip.color === 'yellow' ? 'bg-yellow-600 border-yellow-400 shadow-yellow-900/50 text-black' : ''}
            `}
          >
            +{chip.label}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-3 md:gap-6 mb-8">
         {chips.map(chip => (
           <button 
            key={`minus-${chip.val}`}
            onClick={() => onAddBet(-chip.val)}
            className="w-16 md:w-20 py-1 bg-slate-800 hover:bg-red-900/30 text-slate-400 hover:text-red-400 rounded-full text-xs font-bold flex items-center justify-center gap-1 border border-slate-700"
           >
             <MinusCircle size={12} /> {chip.label}
           </button>
         ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
         <div className="flex gap-2">
            {currentBet > 0 && (
                <button onClick={onClearBet} className="px-4 bg-slate-800 rounded hover:bg-slate-700 text-slate-300"><XCircle /></button>
            )}
            <button 
                onClick={() => {
                   if (currentBet === 0 && minBet > 0) {
                      onConfirm(minBet);
                   } else {
                      onConfirm();
                   }
                }} 
                className={`flex-1 py-4 rounded font-bold shadow-lg transition-colors flex items-center justify-center gap-2
                    ${currentBet > 0 ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50' : 
                      minBet > 0 ? 'bg-amber-600 hover:bg-amber-500 text-black shadow-amber-900/50' :
                      'bg-slate-700 hover:bg-slate-600 text-slate-200'}
                `}
            >
                {currentBet > 0 ? (
                    <><Coins /> BET {currentBet}</>
                ) : minBet > 0 ? (
                    <><PhoneCall /> CALL {minBet}</>
                ) : (
                    <><CheckCircle2 /> CHECK</>
                )}
            </button>
         </div>
         <button onClick={onFold} className="border border-red-900/50 hover:bg-red-950/30 text-red-500 py-4 rounded font-bold flex items-center justify-center gap-2">
            <Skull size={20} /> FOLD
         </button>
      </div>
      {allowAlderaan && onAlderaan && (
          <button 
            onClick={onAlderaan} 
            className="w-full mt-2 bg-purple-900/80 hover:bg-purple-800 border border-purple-500 text-purple-200 py-3 rounded-lg font-bold flex items-center justify-center gap-2 animate-pulse"
          >
             <Zap size={16} /> DECLARE ALDERAAN
          </button>
      )}
    </div>
  );
};

const LeaderboardView = ({ onBack }: { onBack: () => void }) => {
    const statsData = getLeagueStats();
    const sortedPlayers = Object.entries(statsData)
        .map(([name, data]) => {
            const stat = data as PlayerStat;
            return {
                name,
                ...stat,
                net: stat.won - stat.wagered
            };
        })
        .sort((a, b) => b.net - a.net);

    return (
        <div className="min-h-screen bg-black text-white p-6 flex flex-col items-center">
            <div className="w-full max-w-4xl space-y-6">
                <div className="flex justify-between items-center mb-8">
                    <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                        <ArrowRight className="rotate-180" /> BACK TO MENU
                    </button>
                    <h1 className="text-3xl md:text-5xl font-bold text-amber-500 heading-font uppercase tracking-widest">
                        League Records
                    </h1>
                </div>
                <div className="bg-slate-900/50 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-800 text-slate-400 uppercase text-xs tracking-widest font-bold">
                                <tr>
                                    <th className="p-4">Rank</th>
                                    <th className="p-4">Player</th>
                                    <th className="p-4 text-center">Hands Played</th>
                                    <th className="p-4 text-center">Wins</th>
                                    <th className="p-4 text-right">Career Winnings</th>
                                    <th className="p-4 text-right">Total Wagered</th>
                                    <th className="p-4 text-right">Net Profit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {sortedPlayers.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-slate-500 italic">
                                            No league data recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedPlayers.map((p, idx) => (
                                        <tr key={p.name} className="hover:bg-slate-800/50 transition-colors">
                                            <td className="p-4 font-mono text-slate-500">#{idx + 1}</td>
                                            <td className="p-4 font-bold text-white text-lg">{p.name}</td>
                                            <td className="p-4 text-center font-mono text-slate-300">{p.handsPlayed}</td>
                                            <td className="p-4 text-center">
                                                <span className="inline-flex items-center gap-1 bg-amber-900/30 text-amber-400 px-2 py-1 rounded text-xs font-bold border border-amber-500/20">
                                                    <Trophy size={12} /> {p.wins}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right font-mono text-emerald-400">+{p.won}</td>
                                            <td className="p-4 text-right font-mono text-red-400">-{p.wagered}</td>
                                            <td className={`p-4 text-right font-mono font-bold text-xl ${p.net >= 0 ? 'text-emerald-400' : 'text-red-500'}`}>
                                                {p.net >= 0 ? `+${p.net}` : p.net}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-xs text-slate-500 uppercase tracking-widest mt-8">
                    <div className="bg-slate-900 p-4 rounded border border-slate-800">
                        <TrendingUp className="inline mb-2 text-emerald-500" />
                        <div>Top Earner</div>
                        <div className="text-white font-bold text-lg mt-1">{sortedPlayers.length > 0 ? sortedPlayers[0].name : "--"}</div>
                    </div>
                    <div className="bg-slate-900 p-4 rounded border border-slate-800">
                        <Trophy className="inline mb-2 text-amber-500" />
                        <div>Most Wins</div>
                        <div className="text-white font-bold text-lg mt-1">{sortedPlayers.length > 0 ? [...sortedPlayers].sort((a,b) => b.wins - a.wins)[0].name : "--"}</div>
                    </div>
                     <div className="bg-slate-900 p-4 rounded border border-slate-800">
                        <History className="inline mb-2 text-cyan-500" />
                        <div>Most Games</div>
                        <div className="text-white font-bold text-lg mt-1">{sortedPlayers.length > 0 ? [...sortedPlayers].sort((a,b) => b.handsPlayed - a.handsPlayed)[0].name : "--"}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const App = () => {
  const [view, setView] = useState<"MENU" | "HOST" | "CLIENT" | "LEADERBOARD">("MENU");
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");

  if (view === "MENU") {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-8">
        <div className="space-y-2">
          <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-widest text-amber-500 neon-text heading-font">Sabacc League</h1>
          <p className="text-slate-400 font-mono">Multiplayer Datapad System</p>
        </div>
        <div className="w-full max-w-md space-y-6">
          <div className="holo-panel p-6 rounded-xl space-y-4">
             <div className="text-left text-xs text-amber-500 uppercase tracking-widest mb-2">Join Existing Table</div>
             <input 
              type="text" 
              placeholder="YOUR NAME" 
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 p-3 rounded text-white focus:border-amber-500 outline-none"
            />
             <input 
              type="text" 
              placeholder="ROOM CODE" 
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase())}
              className="w-full bg-slate-900 border border-slate-700 p-3 rounded tracking-[0.2em] text-cyan-400 font-bold uppercase focus:border-cyan-500 outline-none"
              maxLength={4}
            />
            <button 
              onClick={() => { if (playerName && roomCode) setView("CLIENT"); }}
              disabled={!playerName || !roomCode}
              className="w-full bg-cyan-800 hover:bg-cyan-700 disabled:opacity-50 text-white font-bold py-3 rounded uppercase tracking-widest"
            >
              Join Table
            </button>
          </div>
          <div className="relative flex py-2 items-center">
             <div className="flex-grow border-t border-slate-800"></div>
             <span className="flex-shrink-0 mx-4 text-slate-600 text-xs">NEW SESSION</span>
             <div className="flex-grow border-t border-slate-800"></div>
          </div>
          <button 
            onClick={() => setView("HOST")}
            className="w-full holo-panel border-amber-600/50 hover:bg-amber-900/20 text-amber-500 font-bold py-4 rounded-xl uppercase tracking-widest text-lg shadow-[0_0_15px_rgba(245,158,11,0.1)]"
          >
            Initialize as Dealer
          </button>
          <button 
            onClick={() => setView("LEADERBOARD")}
            className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 font-bold py-3 rounded uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <Trophy size={16} /> View All-Time Leaderboard
          </button>
        </div>
      </div>
    );
  }

  if (view === "HOST") return <HostLogic />;
  if (view === "LEADERBOARD") return <LeaderboardView onBack={() => setView("MENU")} />;
  return <ClientLogic name={playerName} roomCode={roomCode} onBack={() => setView("MENU")} />;
};

const HostLogic = () => {
  const [roomCode] = useState(generateRoomCode());
  const [peers, setPeers] = useState<any[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [game, setGame] = useState<GameState>({
    phase: "LOBBY",
    roundNumber: 0,
    potHand: 0,
    potSabacc: 0,
    currentPlayerIndex: 0,
    dealerIndex: 0,
    message: "Waiting for players...",
    lastUpdate: Date.now(),
    currentBetToMatch: 0
  });

  const [hostPlayerName, setHostPlayerName] = useState("");
  const [hostJoined, setHostJoined] = useState(false);
  const [hostBetAmount, setHostBetAmount] = useState(0);
  const [showCalculator, setShowCalculator] = useState(false);
  const [hostCalcContext, setHostCalcContext] = useState<"VIEW" | "SWAP">("VIEW");
  const [forceShiftPopup, setForceShiftPopup] = useState(false);

  const peerRef = useRef<Peer | null>(null);
  const handleMessageRef = useRef<(peerId: string, msg: Message) => void>(() => {});

  useEffect(() => {
    const peerId = `${APP_PREFIX}${roomCode}`;
    const peer = new Peer(peerId);
    peer.on("connection", (conn) => {
      conn.on("open", () => setPeers(prev => [...prev, conn]));
      conn.on("data", (data: any) => handleMessageRef.current(conn.peer, data));
      conn.on("close", () => setPeers(prev => prev.filter(p => p.peer !== conn.peer)));
    });
    peerRef.current = peer;
    return () => { peer.destroy(); };
  }, []);

  useEffect(() => {
    if (peers.length > 0) {
        const payload = { type: "STATE_UPDATE", payload: { game, players } };
        peers.forEach(conn => { if(conn.open) conn.send(payload); });
    }
  }, [players, game, peers]);

  const handleMessage = (peerId: string, msg: Message) => {
    if (msg.type === "JOIN") {
      setPlayers(prev => {
        if (prev.find(p => p.id === peerId)) return prev;
        return [...prev, {
          id: peerId,
          name: msg.payload.name,
          credits: STARTING_CREDITS,
          status: "ACTIVE",
          isDealer: false,
          actionTakenThisPhase: false,
          handTotal: null
        }];
      });
    } else if (msg.type === "ACTION") {
        handleGameAction(peerId, msg.payload);
    } else if (msg.type === "SUBMIT_HAND") {
        setPlayers(prev => prev.map(p => p.id === peerId ? { ...p, handValue: msg.payload.value } : p));
    }
  };
  handleMessageRef.current = handleMessage;

  const joinAsHost = () => {
      if (!hostPlayerName) return;
      const hostPlayer: Player = {
          id: HOST_ID,
          name: hostPlayerName,
          credits: STARTING_CREDITS,
          status: "ACTIVE",
          isDealer: false,
          actionTakenThisPhase: false,
          handTotal: null
      };
      setPlayers(prev => [...prev, hostPlayer]);
      setHostJoined(true);
  };

  const handleGameAction = (playerId: string, action: { type: string, amount?: number, handValue?: number }) => {
      if (action.type === "SHIFT_CONFIRM" || action.type === "SUBMIT_HAND_TOTAL") {
          setPlayers(prev => prev.map(p => p.id === playerId ? { 
              ...p, 
              actionTakenThisPhase: true,
              handTotal: action.handValue ?? null,
              handValue: action.handValue
          } : p));
          return;
      }
      if (action.type === "CALL_ALDERAAN") {
         const player = players.find(p => p.id === playerId);
         if (!player || game.roundNumber < 4) return;
         setGame(prev => ({
             ...prev,
             phase: "ALDERAAN",
             alderaanCallerName: player.name,
             message: `${player.name} DECLARED ALDERAAN!`
         }));
         return;
      }
      const pIndex = players.findIndex(p => p.id === playerId);
      if (pIndex !== game.currentPlayerIndex) return;

      const updatedPlayers = players.map((p, i) => i === pIndex ? { ...p } : p);
      const player = updatedPlayers[pIndex];

      if (action.type === "BET") {
          const amt = action.amount || 0;
          player.credits -= amt;
          let actionText = amt === 0 ? "CHECKED" : (game.currentBetToMatch > 0 && amt === game.currentBetToMatch ? `CALLED (${amt})` : `BET ${amt}`);
          if (amt > 0) updatePlayerStat(player.name, "BET", amt);
          setGame(prev => ({ 
              ...prev, 
              potHand: prev.potHand + amt, 
              message: `${player.name} ${actionText}`,
              currentBetToMatch: Math.max(prev.currentBetToMatch, amt)
          }));
      } else if (action.type === "FOLD") {
          player.status = "FOLDED";
          setGame(prev => ({ ...prev, message: `${player.name} FOLDED` }));
      } else if (action.type === "TRADE") {
          if (action.handValue !== undefined) player.handTotal = action.handValue;
          setGame(prev => ({ ...prev, message: `${player.name} SWAPPED` }));
      } else if (action.type === "STAND") {
          setGame(prev => ({ ...prev, message: `${player.name} STOOD` }));
      }

      player.actionTakenThisPhase = true;
      setPlayers(updatedPlayers);
      advanceTurn(updatedPlayers);
  };

  const advanceTurn = (currentPlayers: Player[]) => {
      const active = currentPlayers.filter(p => p.status === "ACTIVE");
      const allActed = active.every(p => p.actionTakenThisPhase);
      if (active.length <= 1) {
          setGame(prev => ({ ...prev, phase: "SHOWDOWN", message: "Winner by default!" }));
          return;
      }
      if (allActed) {
          setPlayers(currentPlayers.map(p => ({ ...p, actionTakenThisPhase: false })));
          if (game.phase === "BETTING") {
            setGame(prev => ({ ...prev, phase: "THE_SPIKE", message: "The Spike Phase", currentBetToMatch: 0 }));
          } else if (game.phase === "TRADING") {
            setGame(prev => ({ ...prev, phase: "ROUND_END_CHECK", message: "Round Complete", currentBetToMatch: 0 }));
          }
      } else {
          let next = (game.currentPlayerIndex + 1) % currentPlayers.length;
          while (currentPlayers[next].status !== "ACTIVE") next = (next + 1) % currentPlayers.length;
          setGame(prev => ({ ...prev, currentPlayerIndex: next }));
      }
  };

  const startGame = () => {
      if (players.length < 2) return;
      players.forEach(p => updatePlayerStat(p.name, "PLAY"));
      const dealerIdx = 0;
      setPlayers(players.map((p, i) => ({ ...p, isDealer: i === dealerIdx, handTotal: null })));
      setGame(prev => ({ ...prev, phase: "ANTE", dealerIndex: dealerIdx, roundNumber: 1, message: "Game Started", currentBetToMatch: 0 }));
  };

  const processAnte = () => {
      const updated = players.map(p => {
          if (p.status !== "OUT") {
              updatePlayerStat(p.name, "BET", ANTE_AMOUNT);
              return { ...p, credits: p.credits - ANTE_AMOUNT };
          }
          return p;
      });
      const pool = updated.filter(p => p.status !== "OUT").length * ANTE_AMOUNT;
      setPlayers(updated);
      setGame(prev => ({
          ...prev,
          potHand: prev.potHand + (pool/2),
          potSabacc: prev.potSabacc + (pool/2),
          phase: "DEALING",
          message: "Dealing Cards...",
          currentBetToMatch: 0
      }));
      if (hostJoined) setForceShiftPopup(true);
  };
  
  const finishDealing = () => {
      let next = (game.dealerIndex + 1) % players.length;
      while (players[next].status !== "ACTIVE") next = (next + 1) % players.length;
      setPlayers(players.map(p => ({ ...p, actionTakenThisPhase: false })));
      setGame(prev => ({ ...prev, phase: "BETTING", currentPlayerIndex: next, message: "Betting Round 1", currentBetToMatch: 0 }));
  };

  const handleSpike = (shift: boolean) => {
      if (shift) {
          setPlayers(players.map(p => ({ ...p, actionTakenThisPhase: false })));
          setGame(prev => ({ ...prev, phase: "SABACC_SHIFT", message: "SABACC SHIFT! Cards Changing...", currentBetToMatch: 0 }));
          setForceShiftPopup(true);
      } else {
          moveToTrading();
      }
  };

  const moveToTrading = () => {
      let next = (game.dealerIndex + 1) % players.length;
      while (players[next].status !== "ACTIVE") next = (next + 1) % players.length;
      setGame(prev => ({ ...prev, phase: "TRADING", currentPlayerIndex: next, message: "Trading Phase", currentBetToMatch: 0 }));
  };

  const handleRoundEnd = (call: boolean) => {
      if (call) {
          setGame(prev => ({ ...prev, phase: "SHOWDOWN", message: "Showdown!" }));
      } else {
          let next = (game.dealerIndex + 1) % players.length;
          while (players[next].status !== "ACTIVE") next = (next + 1) % players.length;
          setGame(prev => ({ ...prev, roundNumber: prev.roundNumber + 1, phase: "BETTING", currentPlayerIndex: next, message: `Round ${prev.roundNumber + 1}`, currentBetToMatch: 0 }));
      }
  };

  const awardPot = (winnerIds: string[], potType: "HAND" | "SABACC") => {
      const amount = potType === "HAND" ? game.potHand : game.potSabacc;
      if (amount === 0) return;
      const split = Math.floor(amount / winnerIds.length);
      setPlayers(prev => prev.map(p => {
          if (winnerIds.includes(p.id)) {
              updatePlayerStat(p.name, "WIN", split);
              return { ...p, credits: p.credits + split };
          }
          return p;
      }));
      setGame(prev => ({ ...prev, [potType === "HAND" ? "potHand" : "potSabacc"]: 0, message: `${potType} Pot Awarded.` }));
  };

  const rotateDealer = () => {
      players.forEach(p => { if (p.status !== "OUT") updatePlayerStat(p.name, "PLAY"); });
      let nextD = (game.dealerIndex + 1) % players.length;
      while (players[nextD].status === "OUT") nextD = (nextD + 1) % players.length;
      setPlayers(players.map((p, i) => ({ ...p, isDealer: i === nextD, status: p.status === "OUT" ? "OUT" : "ACTIVE", actionTakenThisPhase: false, handTotal: null, handValue: undefined })));
      setGame(prev => ({ ...prev, phase: "ANTE", dealerIndex: nextD, roundNumber: 1, message: "New Hand", currentBetToMatch: 0 }));
  };

  const isHostTurn = players[game.currentPlayerIndex]?.id === HOST_ID;
  const activePlayers = players.filter(p => p.status !== "OUT");
  const playersPendingShift = players.filter(p => p.status === "ACTIVE" && !p.actionTakenThisPhase);
  const playersPendingDeal = players.filter(p => p.status === "ACTIVE" && p.handTotal === null);

  return (
    <div className="min-h-screen bg-black text-slate-200 font-mono pb-32">
       <header className="p-4 bg-slate-900 border-b border-amber-600/30 sticky top-0 z-30 flex justify-between items-center shadow-lg">
         <div>
            <div className="text-[10px] text-amber-500 uppercase tracking-widest">Room Code</div>
            <div className="text-3xl font-bold text-white tracking-widest">{roomCode}</div>
         </div>
         <div className="flex items-center gap-4">
            {hostJoined && (
                <button onClick={() => { setHostCalcContext("VIEW"); setShowCalculator(true); }} className="bg-slate-800 hover:bg-slate-700 text-amber-500 p-2 rounded-lg border border-slate-600">
                    <Calculator />
                </button>
            )}
             <div className="text-right hidden md:block">
                 <div className="text-xs text-slate-400">Players</div>
                 <div className="text-xl font-bold">{players.length}</div>
             </div>
         </div>
       </header>

       <GameCalculator 
         isOpen={showCalculator} 
         onClose={() => setShowCalculator(false)} 
         showSubmit={game.phase === "SHOWDOWN" || hostCalcContext === "SWAP"}
         submitLabel={hostCalcContext === "SWAP" ? "CONFIRM NEW HAND" : "SUBMIT HAND"}
         initialValue={hostCalcContext === "SWAP" ? (players.find(p => p.id === HOST_ID)?.handTotal || 0) : 0}
         onSubmit={(val) => {
             if (hostCalcContext === "SWAP") handleGameAction(HOST_ID, { type: "TRADE", handValue: val });
             else setPlayers(prev => prev.map(p => p.id === HOST_ID ? { ...p, handValue: val } : p));
         }}
       />

       <GameCalculator 
         isOpen={(game.phase === "SABACC_SHIFT" || game.phase === "DEALING") && hostJoined && forceShiftPopup}
         onClose={() => {}}
         showSubmit={true}
         submitLabel={game.phase === "DEALING" ? "SUBMIT STARTING TOTAL" : "CONFIRM NEW TOTAL"}
         initialValue={game.phase === "SABACC_SHIFT" ? (players.find(p => p.id === HOST_ID)?.handTotal || 0) : 0}
         onSubmit={(val) => {
             const type = game.phase === "DEALING" ? "SUBMIT_HAND_TOTAL" : "SHIFT_CONFIRM";
             handleGameAction(HOST_ID, { type: type, handValue: val });
             setForceShiftPopup(false);
         }}
       />

       <main className="p-4 max-w-5xl mx-auto space-y-6">
         <div className="holo-panel p-6 rounded-xl flex flex-col md:flex-row justify-between items-center gap-4">
             <div className="text-center md:text-left">
                 <div className="text-xs text-cyan-400 tracking-widest uppercase mb-1">CURRENT PHASE</div>
                 <div className="text-2xl font-bold text-white">{game.phase.replace("_", " ")}</div>
                 <div className="text-xs text-slate-400 mt-1">{game.message}</div>
             </div>
             <div className="flex gap-8">
                 <div className="text-right">
                    <div className="text-xs text-emerald-500 uppercase font-bold">HAND POT</div>
                    <div className="text-3xl text-white font-mono">{game.potHand}</div>
                 </div>
                 <div className="text-right">
                    <div className="text-xs text-amber-500 uppercase font-bold">SABACC POT</div>
                    <div className="text-3xl text-white font-mono">{game.potSabacc}</div>
                 </div>
             </div>
         </div>

         {game.phase === "LOBBY" && (
             <div className="bg-slate-900/50 p-8 rounded-xl border border-slate-800 space-y-8">
                 <div className="flex flex-col md:flex-row gap-8">
                     <div className="flex-1">
                        <h2 className="text-slate-400 mb-4 font-bold uppercase tracking-widest">Connected Players ({players.length})</h2>
                        <div className="grid grid-cols-2 gap-3">
                            {players.map(p => (
                                <div key={p.id} className="bg-slate-800 p-3 rounded border border-slate-600 flex justify-between">
                                    <span>{p.name}</span>
                                    {p.id === HOST_ID && <span className="text-xs bg-amber-900 text-amber-200 px-2 rounded">YOU</span>}
                                </div>
                            ))}
                            {players.length === 0 && <div className="text-slate-600 italic">Waiting for joins...</div>}
                        </div>
                     </div>
                     {!hostJoined && (
                         <div className="w-full md:w-80 bg-slate-800 p-6 rounded-xl border border-slate-700">
                             <h3 className="font-bold text-amber-500 mb-4">Play as Dealer?</h3>
                             <input type="text" placeholder="Your Name" value={hostPlayerName} onChange={e => setHostPlayerName(e.target.value)} className="w-full bg-slate-900 border border-slate-600 p-3 rounded mb-4" />
                             <button onClick={joinAsHost} disabled={!hostPlayerName} className="w-full bg-amber-700 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded">JOIN GAME</button>
                         </div>
                     )}
                 </div>
                 <div className="border-t border-slate-800 pt-8 text-center">
                    <button onClick={startGame} disabled={players.length < 2} className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xl font-bold py-4 px-12 rounded-lg shadow-lg">START GAME</button>
                 </div>
             </div>
         )}

         {isHostTurn && (game.phase === "BETTING" || game.phase === "TRADING") && (
             <div className="relative">
                 <div className="absolute -top-3 left-4 bg-amber-500 text-black text-xs font-bold px-2 py-1 rounded">YOUR TURN</div>
                 {game.phase === "BETTING" ? (
                    <BettingControls currentBet={hostBetAmount} minBet={game.currentBetToMatch} onAddBet={(n) => setHostBetAmount(h => Math.max(0, h + n))} onClearBet={() => setHostBetAmount(0)} canCheck={hostBetAmount === 0} onConfirm={(amount) => { const finalAmt = amount !== undefined ? amount : hostBetAmount; handleGameAction(HOST_ID, { type: "BET", amount: finalAmt }); setHostBetAmount(0); }} onFold={() => handleGameAction(HOST_ID, { type: "FOLD" })} allowAlderaan={game.roundNumber >= 4} onAlderaan={() => handleGameAction(HOST_ID, { type: "CALL_ALDERAAN" })} />
                 ) : (
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => { setHostCalcContext("SWAP"); setShowCalculator(true); }} className="bg-cyan-800 hover:bg-cyan-700 py-6 rounded text-xl font-bold flex flex-col items-center gap-2"><Repeat /> SWAP / DRAW</button>
                        <button onClick={() => handleGameAction(HOST_ID, { type: "STAND" })} className="bg-slate-700 hover:bg-slate-600 py-6 rounded text-xl font-bold flex flex-col items-center gap-2"><CheckCircle2 /> STAND</button>
                    </div>
                 )}
             </div>
         )}

         {game.phase === "ANTE" && <button onClick={processAnte} className="w-full bg-emerald-600 py-8 rounded-xl text-3xl font-bold text-white shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-pulse">COLLECT ANTES & DEAL</button>}

         {game.phase === "DEALING" && (
             <div className="holo-panel p-6 space-y-6">
                 <h2 className="text-2xl text-amber-500 font-bold text-center">WAITING FOR PLAYER COUNTS</h2>
                 <div className="grid grid-cols-2 gap-4">
                     {activePlayers.map(p => (
                         <div key={p.id} className={`p-4 rounded border flex justify-between items-center ${p.handTotal !== null ? 'bg-emerald-900/20 border-emerald-500/50' : 'bg-slate-800 border-slate-700'}`}>
                            <span>{p.name}</span>
                            {p.handTotal !== null ? <CheckCircle2 className="text-emerald-500" /> : <span className="text-xs text-slate-500 animate-pulse">Entering...</span>}
                         </div>
                     ))}
                 </div>
                 {playersPendingDeal.length === 0 ? <button onClick={finishDealing} className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-xl font-bold text-white shadow-lg">START FIRST BETTING ROUND</button> : <div className="text-center text-slate-500 italic">Waiting for all players to submit totals...</div>}
             </div>
         )}

         {game.phase === "THE_SPIKE" && (
             <div className="grid grid-cols-2 gap-6">
                 <button onClick={() => handleSpike(true)} className="bg-red-600/80 hover:bg-red-600 py-10 rounded-xl text-2xl font-bold flex flex-col items-center gap-2"><ShieldAlert size={40} /> SHIFT (Doubles)</button>
                 <button onClick={() => handleSpike(false)} className="bg-slate-700 hover:bg-slate-600 py-10 rounded-xl text-2xl font-bold flex flex-col items-center gap-2"><Dices size={40} /> NO SHIFT (Next Phase)</button>
             </div>
         )}

         {game.phase === "SABACC_SHIFT" && (
             <div className="holo-panel p-8 text-center space-y-6">
                 <h2 className="text-3xl font-bold text-red-500 animate-pulse">SABACC SHIFT IN PROGRESS</h2>
                 <p>Players are updating their hands...</p>
                 <div className="flex flex-col gap-2 max-w-md mx-auto">
                     {playersPendingShift.length === 0 ? <div className="text-emerald-500 font-bold text-xl flex items-center justify-center gap-2"><CheckCircle2 /> ALL PLAYERS READY</div> : playersPendingShift.map(p => <div key={p.id} className="text-slate-500 italic">Waiting for {p.name}...</div>)}
                 </div>
                 {playersPendingShift.length === 0 && <button onClick={moveToTrading} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 px-12 rounded-lg text-xl shadow-lg mt-4">PROCEED TO TRADING</button>}
             </div>
         )}
        
         {game.phase === "ALDERAAN" && (
             <div className="holo-panel p-8 text-center space-y-8 animate-in zoom-in duration-300">
                 <div className="flex justify-center"><AlertTriangle size={80} className="text-red-500 animate-pulse" /></div>
                 <div>
                    <h2 className="text-5xl font-bold text-red-500 neon-text uppercase mb-4">ALDERAAN DECLARED</h2>
                    <p className="text-xl text-slate-300">By {game.alderaanCallerName}</p>
                 </div>
                 <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200">Play stops immediately. All players must reveal their hands.</div>
                 <button onClick={() => setGame(prev => ({ ...prev, phase: "SHOWDOWN", message: "Showdown via Alderaan" }))} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-6 rounded-xl text-2xl shadow-lg shadow-red-900/50">PROCEED TO SHOWDOWN</button>
             </div>
         )}

         {game.phase === "ROUND_END_CHECK" && (
             <div className="grid grid-cols-2 gap-6">
                 <button onClick={() => handleRoundEnd(true)} className="bg-amber-600 hover:bg-amber-500 text-black py-10 rounded-xl text-2xl font-bold flex flex-col items-center gap-2"><Gavel size={40} /> HAND CALLED</button>
                 <button onClick={() => handleRoundEnd(false)} className="bg-slate-700 hover:bg-slate-600 py-10 rounded-xl text-2xl font-bold flex flex-col items-center gap-2"><ArrowRight size={40} /> NEXT ROUND</button>
             </div>
         )}

         {game.phase === "SHOWDOWN" && (
             <div className="space-y-4 bg-slate-900/50 p-6 rounded-xl">
                 <h3 className="text-xl text-amber-500 font-bold mb-4 uppercase">Showdown Resolution</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {activePlayers.map(p => (
                         <div key={p.id} className="bg-slate-800 p-4 rounded border border-slate-700 flex flex-col gap-2">
                             <div className="flex justify-between items-center">
                                 <span className="font-bold text-lg">{p.name}</span>
                                 <div className="text-right">
                                    <span className="text-2xl font-mono text-cyan-400 font-bold">{p.handValue !== undefined ? p.handValue : (p.handTotal ?? "--")}</span>
                                    {p.handTotal !== null && <div className="text-[10px] text-slate-500">TRACKED: {p.handTotal}</div>}
                                 </div>
                             </div>
                             <div className="flex gap-2 mt-2">
                                <button onClick={() => awardPot([p.id], "HAND")} className="flex-1 bg-emerald-900/50 hover:bg-emerald-800 border border-emerald-500/30 py-2 rounded text-xs text-emerald-200">WIN HAND POT</button>
                                <button onClick={() => awardPot([p.id], "SABACC")} className="flex-1 bg-amber-900/50 hover:bg-amber-800 border border-amber-500/30 py-2 rounded text-xs text-amber-200">WIN SABACC POT</button>
                             </div>
                         </div>
                     ))}
                 </div>
                 <button onClick={rotateDealer} className="w-full mt-6 bg-slate-200 hover:bg-white text-black font-bold py-4 rounded text-xl"><RefreshCcw className="inline mr-2" /> NEXT HAND</button>
             </div>
         )}

         {game.phase !== "LOBBY" && (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                 {players.map((p, idx) => (
                     <div key={p.id} className={`p-4 rounded border relative ${idx === game.currentPlayerIndex ? 'bg-slate-800 border-amber-500 shadow-lg shadow-amber-900/20' : 'bg-slate-900/50 border-slate-700'}`}>
                         <div className="flex justify-between items-start mb-2">
                             <div className="flex items-center gap-2">
                                {p.isDealer && <Crown size={14} className="text-amber-500 fill-amber-500/20" />}
                                <span className={`font-bold ${p.status === 'FOLDED' ? 'line-through text-slate-600' : 'text-white'}`}>{p.name}</span>
                             </div>
                             {p.status === "ACTIVE" && p.handTotal !== null && <Layers size={14} className="text-cyan-600" title="Total Entered" />}
                         </div>
                         <div className="text-emerald-400 font-mono">{p.credits} CR</div>
                         {p.status === 'FOLDED' && <div className="text-red-500 text-xs font-bold mt-1 flex items-center gap-1"><XCircle size={12} /> FOLDED</div>}
                     </div>
                 ))}
             </div>
         )}
       </main>
    </div>
  );
};

const ClientLogic = ({ name, roomCode, onBack }: { name: string, roomCode: string, onBack: () => void }) => {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [players, setPlayers] = useState<Player[]>([]);
    const [status, setStatus] = useState<"CONNECTING" | "CONNECTED" | "ERROR">("CONNECTING");
    const [myId, setMyId] = useState<string | null>(null);
    const [betAmount, setBetAmount] = useState(0);
    const [showCalculator, setShowCalculator] = useState(false);
    const [calcContext, setCalcContext] = useState<"VIEW" | "SWAP">("VIEW");
    const [activeTab, setActiveTab] = useState<"TABLE" | "RANKS">("TABLE");

    const connRef = useRef<any>(null);

    useEffect(() => {
        const peer = new Peer(); 
        peer.on("open", (id) => {
            setMyId(id);
            const hostId = `${APP_PREFIX}${roomCode}`;
            const conn = peer.connect(hostId);
            conn.on("open", () => {
                setStatus("CONNECTED");
                conn.send({ type: "JOIN", payload: { name } });
                connRef.current = conn;
            });
            conn.on("data", (msg: any) => {
                if (msg.type === "STATE_UPDATE") {
                    setGameState(msg.payload.game);
                    setPlayers(msg.payload.players);
                }
            });
            conn.on("close", () => setStatus("ERROR"));
            conn.on("error", () => setStatus("ERROR"));
        });
        peer.on("error", () => setStatus("ERROR"));
        return () => peer.destroy();
    }, []);

    const sendAction = (type: string, payload: any = {}) => {
        if (connRef.current) connRef.current.send({ type: "ACTION", payload: { type, ...payload } });
    };

    const me = players.find(p => p.id === myId);
    const isMyTurn = gameState && players[gameState.currentPlayerIndex]?.id === myId;
    const isShiftPhase = gameState?.phase === "SABACC_SHIFT";
    const needsToShift = isShiftPhase && me?.status === "ACTIVE" && !me?.actionTakenThisPhase;
    const isDealingPhase = gameState?.phase === "DEALING";
    const needsToEnterDeal = isDealingPhase && me?.status === "ACTIVE" && me?.handTotal === null;

    if (status === "CONNECTING") return <div className="h-screen flex flex-col items-center justify-center text-amber-500 animate-pulse font-mono"><div>CONNECTING TO TABLE...</div></div>;
    if (status === "ERROR") return <div className="h-screen flex items-center justify-center text-red-500 font-mono">CONNECTION FAILED. <button onClick={onBack} className="ml-4 underline text-white">RETRY</button></div>;
    if (!gameState || !me) return <div className="h-screen flex items-center justify-center text-slate-500 font-mono">WAITING FOR HOST...</div>;

    if (gameState.phase === "ALDERAAN") {
        return (
            <div className="h-screen w-full bg-red-950 flex flex-col items-center justify-center p-6 text-center animate-in zoom-in duration-500">
                 <AlertTriangle size={120} className="text-red-500 animate-pulse mb-8" />
                 <h1 className="text-6xl font-bold text-white mb-4 heading-font">ALDERAAN</h1>
                 <div className="text-2xl text-red-300 font-bold mb-8 uppercase tracking-widest">DECLARED BY {gameState.alderaanCallerName}</div>
                 <div className="p-6 border border-red-500 bg-black/50 rounded-xl text-red-100 max-w-sm">STOP! Reveal your hands immediately.</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white flex flex-col pb-safe font-mono">
            <header className="p-4 bg-slate-900 flex justify-between items-center border-b border-slate-800">
                <div>
                    <div className="text-xl font-bold font-mono text-emerald-400">{me.credits} CR</div>
                    <div className="text-[10px] text-slate-500 uppercase">{me.name}</div>
                </div>
                <div className="flex gap-2 items-center">
                    {me.handTotal !== null && <div className="px-3 py-1 bg-slate-800 rounded border border-slate-600 text-xs text-slate-400">Total: <span className="text-white font-bold">{me.handTotal}</span></div>}
                    <button onClick={() => { setCalcContext("VIEW"); setShowCalculator(!showCalculator); }} className={`p-2 rounded border border-slate-700 ${showCalculator ? 'bg-amber-500 text-black' : 'bg-slate-800 text-amber-500'}`}><Calculator size={20} /></button>
                </div>
            </header>
            <GameCalculator isOpen={showCalculator} onClose={() => setShowCalculator(false)} showSubmit={gameState.phase === "SHOWDOWN" || calcContext === "SWAP"} submitLabel={calcContext === "SWAP" ? "CONFIRM NEW HAND" : "SUBMIT HAND"} initialValue={calcContext === "SWAP" ? (me.handTotal || 0) : 0} onSubmit={(val) => { if (calcContext === "SWAP") { sendAction("TRADE", { handValue: val }); setCalcContext("VIEW"); } else { if (connRef.current) connRef.current.send({ type: "SUBMIT_HAND", payload: { value: val } }); } }} />
            <GameCalculator isOpen={needsToShift || needsToEnterDeal} onClose={() => {}} showSubmit={true} submitLabel={needsToEnterDeal ? "SUBMIT STARTING TOTAL" : "CONFIRM NEW TOTAL"} initialValue={needsToShift ? (me.handTotal || 0) : 0} onSubmit={(val) => { if (needsToEnterDeal) sendAction("SUBMIT_HAND_TOTAL", { handValue: val }); else sendAction("SHIFT_CONFIRM", { handValue: val }); }} />
            <main className="flex-1 flex flex-col relative overflow-hidden">
                {gameState.message && <div className="absolute top-0 left-0 w-full bg-slate-800/95 backdrop-blur text-amber-500 text-center font-bold text-sm py-3 border-b border-amber-500/30 z-20 shadow-lg shadow-black/50 animate-in slide-in-from-top-4"><Activity className="inline w-4 h-4 mr-2" />{gameState.message}</div>}
                {isMyTurn ? (
                    <div className="flex-1 flex flex-col p-4 pt-16">
                        <div className="text-center animate-pulse mb-6"><div className="text-amber-500 text-2xl uppercase tracking-widest font-bold heading-font">IT'S YOUR TURN</div></div>
                        {gameState.phase === "BETTING" && <div className="mt-auto mb-auto"><BettingControls currentBet={betAmount} minBet={gameState.currentBetToMatch} onAddBet={(n) => setBetAmount(b => Math.max(0, b + n))} onClearBet={() => setBetAmount(0)} canCheck={betAmount === 0} onConfirm={(amount) => { const finalAmt = amount !== undefined ? amount : betAmount; sendAction("BET", { amount: finalAmt }); setBetAmount(0); }} onFold={() => sendAction("FOLD")} allowAlderaan={gameState.roundNumber >= 4} onAlderaan={() => sendAction("CALL_ALDERAAN")} /></div>}
                        {gameState.phase === "TRADING" && <div className="mt-auto mb-auto grid grid-cols-1 gap-4"><button onClick={() => { setCalcContext("SWAP"); setShowCalculator(true); }} className="bg-cyan-800/80 hover:bg-cyan-700 py-8 rounded-xl text-xl font-bold border border-cyan-500/30 flex flex-col items-center justify-center gap-2"><Repeat /> SWAP / DRAW</button><button onClick={() => sendAction("STAND")} className="bg-slate-800 hover:bg-slate-700 py-8 rounded-xl text-xl font-bold border border-slate-600 flex flex-col items-center justify-center gap-2"><CheckCircle2 /> STAND</button></div>}
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col min-h-0 bg-slate-900/50 relative">
                        <div className="bg-slate-900 border-b border-slate-700 p-4 shadow-lg shrink-0 pt-16">
                            <div className="text-2xl font-bold text-white mb-4">{gameState.phase.replace("_", " ")}</div>
                            <div className="grid grid-cols-2 gap-4">
                               <div className="bg-emerald-900/30 border border-emerald-500/30 p-2 rounded"><div className="text-[10px] text-emerald-400 uppercase font-bold">Hand Pot</div><div className="text-xl font-mono text-white">{gameState.potHand}</div></div>
                               <div className="bg-amber-900/30 border border-amber-500/30 p-2 rounded"><div className="text-[10px] text-amber-400 uppercase font-bold">Sabacc Pot</div><div className="text-xl font-mono text-white">{gameState.potSabacc}</div></div>
                            </div>
                        </div>
                        <div className="flex border-b border-slate-700 bg-slate-800 shrink-0"><button onClick={() => setActiveTab("TABLE")} className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${activeTab === 'TABLE' ? 'bg-slate-700 text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500'}`}><List size={14} /> Table Status</button><button onClick={() => setActiveTab("RANKS")} className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${activeTab === 'RANKS' ? 'bg-slate-700 text-amber-400 border-b-2 border-amber-400' : 'text-slate-500'}`}><ScrollText size={14} /> Hand Ranks</button></div>
                        <div className="flex-1 overflow-y-auto p-4">{activeTab === "TABLE" ? ( <div className="space-y-2">{players.map((p, idx) => { const isCurrent = idx === gameState.currentPlayerIndex; const isMe = p.id === myId; return ( <div key={p.id} className={`p-3 rounded-lg border flex justify-between items-center ${isCurrent ? 'bg-amber-950/40 border-amber-500/50' : 'bg-slate-900 border-slate-800 text-slate-400'}`}><div><div className={`font-bold text-sm flex items-center gap-2 ${isCurrent ? 'text-amber-100' : 'text-slate-300'}`}>{p.isDealer && <Crown size={14} className="text-amber-500" />}{p.name}{isMe && <span className="text-[10px] bg-cyan-900 text-cyan-300 px-1 rounded">YOU</span>}</div><div className="text-xs font-mono mt-0.5 opacity-70">{p.credits} CR</div></div></div> ); })}</div> ) : ( <HandRanksView /> )}</div>
                    </div>
                )}
            </main>
        </div>
    );
};

const rootElement = document.getElementById("root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<App />);
}
