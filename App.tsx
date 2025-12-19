
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Character, EnvironmentType, SimulationStep } from './types';
import { extractCharacters, simulateInteraction } from './services/geminiService';
import CharacterCard from './components/CharacterCard';
import Dashboard from './components/Dashboard';

const ENVS = [
  { type: EnvironmentType.TUNDRA, icon: 'fa-snowflake', bg: 'bg-blue-50', color: 'text-blue-500' },
  { type: EnvironmentType.CITY, icon: 'fa-city', bg: 'bg-orange-50', color: 'text-orange-500' },
  { type: EnvironmentType.OASIS, icon: 'fa-palm-tree', bg: 'bg-green-50', color: 'text-green-500' },
  { type: EnvironmentType.VOID, icon: 'fa-ghost', bg: 'bg-purple-50', color: 'text-purple-500' },
  { type: EnvironmentType.COURT, icon: 'fa-crown', bg: 'bg-yellow-50', color: 'text-yellow-500' },
];

const App: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [environment, setEnvironment] = useState<EnvironmentType>(EnvironmentType.COURT);
  const [history, setHistory] = useState<SimulationStep[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const simulationEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    simulationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const newChars = await extractCharacters(searchQuery);
      setCharacters(prev => [...prev, ...newChars].slice(0, 12));
      setSearchQuery('');
    } catch (err) {
      console.error(err);
      alert("Failed to find literary figures for this title. Try something common like 'Pride and Prejudice'.");
    } finally {
      setIsSearching(false);
    }
  };

  const startSimulation = async () => {
    if (characters.length < 2) {
      alert("Need at least 2 characters for a simulation.");
      return;
    }

    setIsSimulating(true);
    try {
      const prevContext = history.length > 0 ? history[history.length - 1].interactionSummary : "";
      const result = await simulateInteraction(characters, environment, prevContext);

      const step: SimulationStep = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        characterIds: characters.map(c => c.id),
        environment,
        interactionSummary: result.summary,
        impacts: result.impacts.map((imp: any) => {
          const char = characters.find(c => c.name === imp.characterName);
          return {
            characterId: char?.id || 'unknown',
            traitChanges: imp.traitChanges,
            relationshipChange: imp.affinityShift
          };
        })
      };

      setHistory(prev => [...prev, step]);

      // Update character traits based on results
      setCharacters(prev => prev.map(char => {
        const impact = result.impacts.find((i: any) => i.characterName === char.name);
        if (impact) {
          return {
            ...char,
            traits: {
              agreeableness: Math.max(0, Math.min(100, char.traits.agreeableness + (impact.traitChanges.agreeableness || 0))),
              openness: Math.max(0, Math.min(100, char.traits.openness + (impact.traitChanges.openness || 0))),
              conscientiousness: Math.max(0, Math.min(100, char.traits.conscientiousness + (impact.traitChanges.conscientiousness || 0))),
              extraversion: Math.max(0, Math.min(100, char.traits.extraversion + (impact.traitChanges.extraversion || 0))),
              neuroticism: Math.max(0, Math.min(100, char.traits.neuroticism + (impact.traitChanges.neuroticism || 0))),
            }
          };
        }
        return char;
      }));

    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  const selectedChar = characters.find(c => c.id === selectedCharId) || null;

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden">
      
      {/* Left Sidebar: Character Manager */}
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col p-6 shadow-xl z-20">
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <i className="fas fa-brain text-xl"></i>
          </div>
          <h1 className="text-xl font-black text-gray-800 tracking-tight">ARCHETYPE <span className="text-indigo-600">ARENA</span></h1>
        </div>

        <form onSubmit={handleSearch} className="mb-6">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Summon Literature</label>
          <div className="relative">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. Moby Dick..."
              className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              disabled={isSearching}
            />
            <button type="submit" className="absolute right-2 top-2 text-indigo-500 hover:text-indigo-700 disabled:opacity-50">
              {isSearching ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-plus-circle text-xl"></i>}
            </button>
          </div>
        </form>

        <div className="flex-1 overflow-y-auto scrollbar-hide pr-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Laboratory Subjects ({characters.length})</label>
          {characters.map(char => (
            <CharacterCard 
              key={char.id} 
              character={char} 
              isSelected={selectedCharId === char.id}
              onSelect={() => setSelectedCharId(char.id)}
              onRemove={() => {
                setCharacters(prev => prev.filter(c => c.id !== char.id));
                if (selectedCharId === char.id) setSelectedCharId(null);
              }}
            />
          ))}
          {characters.length === 0 && (
            <div className="text-center py-12 px-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <i className="fas fa-book-open text-gray-300 text-3xl mb-3"></i>
              <p className="text-xs text-gray-400">Search for a public domain book to populate your laboratory.</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Area: Interaction Map & Log */}
      <main className="flex-1 flex flex-col relative">
        
        {/* Environment Picker (Floating Header) */}
        <header className="p-4 flex justify-between items-center bg-white/50 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10">
          <div className="flex gap-2">
            {ENVS.map(env => (
              <button
                key={env.type}
                onClick={() => setEnvironment(env.type)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  environment === env.type 
                  ? `${env.bg} ${env.color} ring-2 ring-current` 
                  : 'bg-white text-gray-500 hover:bg-gray-100'
                }`}
              >
                <i className={`fas ${env.icon}`}></i>
                {env.type}
              </button>
            ))}
          </div>
          <button 
            onClick={startSimulation}
            disabled={isSimulating || characters.length < 2}
            className="px-6 py-2 bg-indigo-600 text-white rounded-full text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all disabled:bg-gray-400 disabled:shadow-none"
          >
            {isSimulating ? <><i className="fas fa-microscope fa-spin mr-2"></i> Analyzing...</> : <><i className="fas fa-bolt mr-2"></i> Simulate Cycle</>}
          </button>
        </header>

        {/* Interaction Map / Scene */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* The Stage Visualizer */}
            <div className={`col-span-full h-80 rounded-3xl relative overflow-hidden shadow-inner border-4 border-white ${
              ENVS.find(e => e.type === environment)?.bg || 'bg-white'
            }`}>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
                <i className={`fas ${ENVS.find(e => e.type === environment)?.icon} text-[200px] text-current`}></i>
              </div>
              
              {/* Character Avatars on "Stage" */}
              <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-12 p-12">
                {characters.map(char => (
                  <div 
                    key={char.id}
                    onClick={() => setSelectedCharId(char.id)}
                    className={`relative group cursor-pointer transition-all hover:scale-110 ${selectedCharId === char.id ? 'scale-125' : ''}`}
                  >
                    <div 
                      className={`w-20 h-20 rounded-2xl shadow-xl flex items-center justify-center text-white text-3xl font-black border-4 border-white ${
                        selectedCharId === char.id ? 'ring-4 ring-indigo-500' : ''
                      }`}
                      style={{ backgroundColor: char.color }}
                    >
                      {char.name.charAt(0)}
                    </div>
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow-md text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      {char.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interaction Log */}
            <div className="col-span-full">
               <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Laboratory Narrative Log</h2>
               <div className="space-y-4">
                 {history.length === 0 ? (
                   <div className="p-8 text-center text-gray-400 bg-white rounded-3xl border-2 border-dashed border-gray-100">
                     No interactions observed yet. Click "Simulate Cycle" to begin.
                   </div>
                 ) : (
                   history.map((step, idx) => (
                     <div key={step.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                       <div className="flex-shrink-0 w-10 h-10 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center font-bold">
                         {idx + 1}
                       </div>
                       <div className="flex-1">
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wide">Environment: {step.environment}</span>
                           <span className="text-[10px] text-gray-300">{new Date(step.timestamp).toLocaleTimeString()}</span>
                         </div>
                         <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">"{step.interactionSummary}"</p>
                         <div className="flex flex-wrap gap-2">
                            {step.impacts.map((imp, i) => {
                              const char = characters.find(c => c.id === imp.characterId);
                              if (!char) return null;
                              return (
                                <div key={i} className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-lg text-[9px]">
                                  <span className="font-bold" style={{ color: char.color }}>{char.name}</span>
                                  <span className={imp.relationshipChange >= 0 ? 'text-green-500' : 'text-red-500'}>
                                    {imp.relationshipChange >= 0 ? '↑' : '↓'} {Math.abs(imp.relationshipChange)}
                                  </span>
                                </div>
                              );
                            })}
                         </div>
                       </div>
                     </div>
                   ))
                 )}
                 <div ref={simulationEndRef} />
               </div>
            </div>
          </div>
        </div>
      </main>

      {/* Right Sidebar: Attributes Dashboard */}
      <aside className="w-96 bg-white border-l border-gray-200 shadow-2xl z-20">
        <Dashboard 
          selectedCharacter={selectedChar} 
          history={history} 
          allCharacters={characters}
        />
      </aside>

    </div>
  );
};

export default App;
