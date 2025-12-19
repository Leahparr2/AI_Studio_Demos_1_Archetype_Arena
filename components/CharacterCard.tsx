
import React from 'react';
import { Character } from '../types';

interface Props {
  character: Character;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

const CharacterCard: React.FC<Props> = ({ character, isSelected, onSelect, onRemove }) => {
  return (
    <div 
      onClick={onSelect}
      className={`p-3 mb-3 rounded-xl border-2 cursor-pointer transition-all ${
        isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100 bg-white hover:border-indigo-200'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div 
          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
          style={{ backgroundColor: character.color }}
        >
          {character.name.charAt(0)}
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="text-gray-400 hover:text-red-500"
        >
          <i className="fas fa-times-circle"></i>
        </button>
      </div>
      <h3 className="font-bold text-sm text-gray-800">{character.name}</h3>
      <p className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider">{character.archetype}</p>
      <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{character.description}</p>
      
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="text-[9px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{character.personalityType}</span>
      </div>
    </div>
  );
};

export default CharacterCard;
