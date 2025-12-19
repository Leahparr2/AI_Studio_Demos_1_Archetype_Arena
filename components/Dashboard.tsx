
import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { Character, SimulationStep } from '../types';

interface Props {
  selectedCharacter: Character | null;
  history: SimulationStep[];
  allCharacters: Character[];
}

const Dashboard: React.FC<Props> = ({ selectedCharacter, history, allCharacters }) => {
  if (!selectedCharacter) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gray-400">
        <i className="fas fa-chart-line text-4xl mb-4"></i>
        <p>Select a character on the map or list to view their psychological dashboard.</p>
      </div>
    );
  }

  const radarData = [
    { subject: 'Agreeable', A: selectedCharacter.traits.agreeableness, fullMark: 100 },
    { subject: 'Openness', A: selectedCharacter.traits.openness, fullMark: 100 },
    { subject: 'Conscient', A: selectedCharacter.traits.conscientiousness, fullMark: 100 },
    { subject: 'Extravert', A: selectedCharacter.traits.extraversion, fullMark: 100 },
    { subject: 'Neurotic', A: selectedCharacter.traits.neuroticism, fullMark: 100 },
  ];

  const lineData = history.map((step, idx) => ({
    name: `Step ${idx + 1}`,
    impact: step.impacts.find(i => i.characterId === selectedCharacter.id)?.relationshipChange || 0,
  }));

  return (
    <div className="p-4 h-full overflow-y-auto scrollbar-hide">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl shadow-lg flex items-center justify-center text-white text-xl font-bold" style={{ backgroundColor: selectedCharacter.color }}>
          {selectedCharacter.name.charAt(0)}
        </div>
        <div>
          <h2 className="text-xl font-bold">{selectedCharacter.name}</h2>
          <p className="text-xs text-gray-500">{selectedCharacter.bookTitle}</p>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Archetypal Pulse</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#9ca3af' }} />
              <Radar
                name={selectedCharacter.name}
                dataKey="A"
                stroke={selectedCharacter.color}
                fill={selectedCharacter.color}
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Psychological Drift</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" hide />
              <YAxis domain={[-10, 10]} hide />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                itemStyle={{ color: selectedCharacter.color }}
              />
              <Line type="monotone" dataKey="impact" stroke={selectedCharacter.color} strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[10px] text-center text-gray-400 mt-2">Emotional stability over simulation iterations</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Core Attributes</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-[10px] text-gray-400 block uppercase">Archetype</span>
            <span className="text-xs font-bold">{selectedCharacter.archetype}</span>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-[10px] text-gray-400 block uppercase">MBTI</span>
            <span className="text-xs font-bold">{selectedCharacter.personalityType}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
